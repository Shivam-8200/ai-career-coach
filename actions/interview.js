"use server";

import { cachedRetrieve } from "@/lib/rag/cache";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { Type } from "@google/genai";
import { generateText, generateJSON } from "@/lib/gemini";
import { retrieve } from "@/lib/rag/retrieve";
import { redis, rateLimit } from "@/lib/redis";

const QUIZ_TTL = 3600;
const quizKey = (userId, quizId) => `quiz:${userId}:${quizId}`;
const lockKey = (userId, quizId) => `lock:${userId}:${quizId}`;

async function currentUserRow() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  const user = await db.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) throw new Error("User not found");
  return user;
}

const str = { type: Type.STRING };
const quizSchema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: str,
          options: { type: Type.ARRAY, items: str },
          correctAnswer: str,
          explanation: str,
          sourceId: str,
        },
        required: ["question", "options", "correctAnswer", "explanation", "sourceId"],
      },
    },
  },
  required: ["questions"],
};

// Retrieve study notes that match the user's skills
async function findSources(user) {
  const topics = user.skills?.length
    ? user.skills.slice(0, 5)
    : ["JavaScript fundamentals", "data structures", "databases", "system design"];
  const k = Math.ceil(12 / topics.length);
  const results = await Promise.all(topics.map((t) => cachedRetrieve(`${t} interview concepts`, { k })));
  return [...new Map(results.flat().map((c) => [c.id, c])).values()];
}

export async function generateQuiz() {
  const user = await currentUserRow();
    try {
    await rateLimit("quiz", user.id, 10);
  } catch {
    return { error: "Quiz limit reached. Please try again later." };
  }

  try {
    const chunks = await findSources(user);
    if (!chunks.length) throw new Error("Knowledge base is empty");

    const sources = chunks.map((c, i) => `[S${i + 1}] ${c.content}`).join("\n\n");
    const prompt = `You are an interviewer for a ${user.industry} role.
Write 10 multiple choice questions using ONLY the facts in the sources below.
Rules:
- Test understanding with small scenarios or code behaviour, not "what is the definition of".
- Exactly 4 options, plausible and of similar length. correctAnswer must equal one option exactly.
- explanation: 1-2 sentences saying why. Do not mention "the source".
- sourceId: the id of the source used, such as "S3".
- Spread the questions across different sources.

SOURCES:
${sources}`;

    const { questions } = await generateJSON(prompt, quizSchema);

    // Drop anything that is not grounded or not answerable
    const valid = questions
      .map((q) => {
        const chunk = chunks[Number(String(q.sourceId).replace(/\D/g, "")) - 1];
        return chunk && { ...q, source: chunk.content.split("\n")[0] };
      })
      .filter((q) => q && q.options?.length === 4 && q.options.includes(q.correctAnswer))
      .slice(0, 10);

    if (valid.length < 5) throw new Error("Too few valid questions");

    const quizId = randomUUID();
    await redis.set(quizKey(user.id, quizId), JSON.stringify(valid), "EX", QUIZ_TTL);

    // Answers never leave the server
    return {
      quizId,
      questions: valid.map(({ question, options, source }) => ({ question, options, source })),
    };
  } catch (error) {
    console.error("Error generating quiz:", error);
      return { error: "AI is busy right now. Please try again in a minute." };
  }
}

// "Show Explanation": locks the answer first, so it cannot be changed after seeing it
export async function checkAnswer(quizId, index, answer) {
  const user = await currentUserRow();
  const raw = await redis.get(quizKey(user.id, quizId));
  const question = raw && JSON.parse(raw)[index];
  if (!question) throw new Error("Quiz expired. Start a new one.");

  const key = lockKey(user.id, quizId);
  await redis.hsetnx(key, index, answer);
  await redis.expire(key, QUIZ_TTL);
  return { explanation: question.explanation, correctAnswer: question.correctAnswer };
}

export async function saveQuizResult(quizId, answers) {
  const user = await currentUserRow();

  // GETDEL: a quiz can be submitted only once
  const raw = await redis.getdel(quizKey(user.id, quizId));
  if (!raw) throw new Error("Quiz expired or already submitted");

  const locked = await redis.hgetall(lockKey(user.id, quizId));
  const questionResults = JSON.parse(raw).map((q, i) => {
    const userAnswer = locked[i] ?? answers[i] ?? null;
    return {
      question: q.question,
      answer: q.correctAnswer,
      userAnswer,
      isCorrect: q.correctAnswer === userAnswer,
      explanation: q.explanation,
      source: q.source,
    };
  });

  const wrong = questionResults.filter((q) => !q.isCorrect);
  const score = ((questionResults.length - wrong.length) / questionResults.length) * 100;

  let improvementTip = null;
  if (wrong.length) {
    const list = wrong.map((q) => `- ${q.question} (topic: ${q.source})`).join("\n");
    try {
      improvementTip = await generateText(
        `A ${user.industry} candidate missed these interview questions:\n${list}\n
Give one encouraging, specific study tip in under 2 sentences. Say what to practise.`
      );
    } catch (error) {
      console.error("Error generating improvement tip:", error);
    }
  }

  try {
    const assessment = await db.assessment.create({
      data: { userId: user.id, quizScore: score, questions: questionResults, category: "Technical", improvementTip },
    });
    await redis.del(lockKey(user.id, quizId));
    return assessment;
  } catch (error) {
    await redis.set(quizKey(user.id, quizId), raw, "EX", QUIZ_TTL); // allow a retry
    console.error("Error saving quiz result:", error);
    throw new Error("Failed to save quiz result");
  }
}

export async function getAssessments() {
  const user = await currentUserRow();
  return db.assessment.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" } });
}