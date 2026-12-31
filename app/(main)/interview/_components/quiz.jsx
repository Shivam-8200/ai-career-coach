"use client";
import { toast } from "sonner";
import { useState, useEffect } from "react";

import { generateQuiz, checkAnswer, saveQuizResult } from "@/actions/interview";
import QuizResult from "./quiz-result";
import useFetch from "@/hooks/use-fetch";
import { BarLoader } from "react-spinners";
import ReaperLoader from "@/components/reaper-loader";
import "../interview.css";

export default function Quiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [reveal, setReveal] = useState(null); // { explanation, correctAnswer } from the server
  const [checking, setChecking] = useState(false);

  const {
    loading: generatingQuiz,
    fn: generateQuizFn,
    data: quiz,
  } = useFetch(generateQuiz);

  const {
    loading: savingResult,
    fn: saveQuizResultFn,
    data: resultData,
    setData: setResultData,
  } = useFetch(saveQuizResult);

   const quizData = quiz?.questions;

  useEffect(() => {
    if (quizData) setAnswers(new Array(quizData.length).fill(null));
  }, [quizData]);

  useEffect(() => {
    if (quiz?.error) toast.error(quiz.error);
  }, [quiz]);

  const handleAnswer = (answer) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < quizData.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setReveal(null);
    } else {
      finishQuiz();
    }
  };

  const showExplanation = async () => {
    setChecking(true);
    try {
      setReveal(await checkAnswer(quiz.quizId, currentQuestion, answers[currentQuestion]));
    } catch (error) {
      toast.error(error.message || "Could not load the explanation");
    } finally {
      setChecking(false);
    }
  };

  // The score is calculated on the server
  const finishQuiz = () => saveQuizResultFn(quiz.quizId, answers);

  const startNewQuiz = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setReveal(null);
    generateQuizFn();
    setResultData(null);
  };

  const font = (
    <link
      rel="stylesheet"
      precedence="default"
      href="https://fonts.googleapis.com/css2?family=Doto:wght,ROND@100..900,100&display=swap"
    />
  );

  if (generatingQuiz)
    return (
      <div className="qz mx-2 text-center">
        {font}
        <p className="dot text-2xl">Building your quiz...</p>
        <ReaperLoader />
      </div>
    );

  if (resultData)
    return (
      <div className="qz mx-2">
        {font}
        <QuizResult result={resultData} onStartNew={startNewQuiz} />
      </div>
    );

  if (!quizData)
    return (
      <div className="qz card in mx-2 text-center space-y-5">
        {font}
        <h2 className="dot text-3xl">Ready to test your knowledge?</h2>
        <p className="text-gray-400">
          This quiz contains 10 questions specific to your industry and skills.
          Take your time and choose the best answer for each question.
        </p>
        <button className="btn w-full" onClick={generateQuizFn}>Start Quiz</button>
      </div>
    );

  const question = quizData[currentQuestion];
  const selected = answers[currentQuestion];
  const optionClass = (option) => {
    if (!reveal) return "opt";
    if (option === reveal.correctAnswer) return "opt right";
    return option === selected ? "opt wrong" : "opt";
  };

  return (
    <div key={currentQuestion} className="qz card in mx-2 space-y-5">
      {font}
      <div className="flex items-center justify-between">
        <p className="dot text-2xl">Question {currentQuestion + 1} of {quizData.length}</p>
        <span className="text-sm text-gray-400">
          {Math.round(((currentQuestion + 1) / quizData.length) * 100)}%
        </span>
      </div>
      <div className="bar">
        <i style={{ width: `${((currentQuestion + 1) / quizData.length) * 100}%` }} />
      </div>
      <p className="text-lg font-medium leading-relaxed">{question.question}</p>

      <div className="space-y-3">
        {question.options.map((option, i) => (
          <button
            key={i}
            className={optionClass(option)}
            aria-pressed={selected === option}
            disabled={!!reveal}
            onClick={() => handleAnswer(option)}
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/10 text-xs">
              {"ABCD"[i]}
            </span>
            {option}
          </button>
        ))}
      </div>

      {reveal && (
        <div className="in rounded-2xl border border-white/10 bg-gray-900 p-4">
          <p className="font-medium">💡 Explanation</p>
          <p className="text-gray-300 mt-2">{reveal.explanation}</p>
          <p className="text-sm mt-2">Correct answer: {reveal.correctAnswer}</p>
          <span className="inline-block mt-2 rounded-full border border-gray-700 px-3 py-1 text-xs text-gray-400">
            Source: {question.source}
          </span>
        </div>
      )}

      <div className="flex justify-between gap-3">
        {!reveal && (
          <button className="btn ghost" onClick={showExplanation} disabled={!selected || checking}>
            Show Explanation
          </button>
        )}
        <button className="btn ml-auto" onClick={handleNext} disabled={!selected || savingResult}>
          {savingResult ? (
            <BarLoader width={100} height={3} color="#000" />
          ) : currentQuestion < quizData.length - 1 ? (
            "Next Question"
          ) : (
            "Finish Quiz"
          )}
        </button>
      </div>
    </div>
  );
}