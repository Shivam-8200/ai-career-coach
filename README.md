<div align="center">

# 🎯 AI Career Coach (Sensai)

**Retrieval-grounded interview quizzes, career roadmaps, AI resume builder, cover letters and industry insights**

[![Build](https://github.com/Shivam-8200/ai-career-coach/actions/workflows/docker.yml/badge.svg)](https://github.com/Shivam-8200/ai-career-coach/actions/workflows/docker.yml)
![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs)
![Postgres](https://img.shields.io/badge/Postgres-pgvector-4169E1?logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-cache-DC382D?logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-EC2-FF9900)

### [🚀 Live Demo](https://ai-career-coach-nu-liard.vercel.app/)

**Also deployed on AWS EC2:** [3-110-165-83.sslip.io](https://3-110-165-83.sslip.io) *(temporary: runs on free-tier credits)*

[Highlights](#-highlights) • [Features](#-features) • [Architecture](#-architecture) • [Results](#-results) • [Run locally](#-run-locally) • [Deployment](#-deployment)

</div>

---

> [!TIP]
> **In one line:** with Redis caching, p95 retrieval latency at 50 concurrent users fell from **4.32 s to 326 ms** (cache hits, k6).

## ✨ Highlights

- **Career roadmap:** from your profile or a target role, with a flow diagram, to-do list, focus timer and PDF download
- **Resume and cover letters:** one-click PDF with selectable text; prompts tell the AI not to invent facts
- **RAG quizzes:** questions are generated from retrieved study notes (pgvector), and each shows its source
- **Server-side grading:** answers stay in Redis and are not sent to the browser before you lock or submit
- **Reliability:** retry with backoff, a lighter Gemini model, then Groq as backup
- **Performance:** Redis caching for retrieval, measured with k6
- **Deployment:** Docker, GitHub Actions, GHCR, AWS EC2 with HTTPS (also on Vercel)

## 🧭 Features

| Feature | What you can do |
|---|---|
| Industry insights | Salary ranges, skills and trends for your industry (AI-generated estimates) |
| Interview quiz | Take a quiz, see explanations and sources, track scores over time |
| Career roadmap | Stages, suggested and optional skills, learning links, tasks, XP and PDF |
| Resume builder | Fill a form, improve text with AI, save and download as PDF |
| Cover letter | Paste a job description, get a letter from your profile and saved resume, download as PDF |

Roadmaps and their ticks are saved in the browser, not in the database. AI output can be wrong, so check it before using it.

## 🏗 Architecture

```mermaid
flowchart TB
  U([👤 User browser])

  subgraph CICD[🔁 CI/CD]
    direction LR
    DEV[💻 git push] --> GH[⚙️ GitHub Actions] --> REG[📦 GHCR image]
  end

  subgraph EC2[☁️ AWS EC2 - Docker Compose]
    C[🔒 Caddy - HTTPS]
    subgraph APP[▲ Next.js app]
      direction LR
      QZ[📝 Quiz + grading]
      RS[📄 Resume + cover letter]
      DB1[📈 Dashboard]
      RM[🗺️ Career roadmap]
    end
    R[(⚡ Redis<br/>sessions, rate limit, cache)]
  end

  subgraph DATA[🗄️ Data]
    PG[(Neon Postgres<br/>+ pgvector)]
  end

  subgraph AI[🤖 AI providers]
    direction LR
    G[Gemini<br/>main] -.if unavailable.-> Q[Groq<br/>backup]
  end

  CL[🔑 Clerk auth]

  U -->|HTTPS| C --> APP
  U -.sign in.-> CL
  APP --> R
  APP --> PG
  APP --> G
  REG -->|docker pull| EC2
```

The diagram shows the AWS setup. On Vercel, the app uses Upstash Redis and needs no Caddy.

### User flow

```mermaid
flowchart TD
  S([Start: open app]) --> L{Signed in?}
  L -- No --> SI[Sign in / Sign up with Clerk] --> L
  L -- Yes --> O{Profile complete?}
  O -- No --> ON[Onboarding: industry, skills] --> D
  O -- Yes --> D[Dashboard: industry insights]
  D --> M{Choose a feature}
  M -- Career roadmap --> RM1[Choose profile or target role] --> RM2[AI builds stages and tasks] --> RM3[Tick tasks / download PDF] --> N
  M -- Resume --> RE[Build or improve resume] --> SV[Save / download PDF]
  M -- Cover letter --> CV[Enter job details] --> CG[AI writes letter] --> SV2[Save letter]
  M -- Interview quiz --> Q1{Under 10 quizzes this hour?}
  Q1 -- No --> E1[Show: limit reached]
  Q1 -- Yes --> Q2{Search in cache?}
  Q2 -- Yes --> Q4[Use cached notes]
  Q2 -- No --> Q3[Search pgvector, save to cache]
  Q3 --> G{AI generated quiz?}
  Q4 --> G
  G -- "No (Gemini and Groq fail)" --> E2[Show: AI is busy]
  G -- Yes --> A[Answer questions] --> SU[Submit] --> SC[Server grades, saves score]
  SV --> N{Do more?}
  SV2 --> N
  E1 --> N
  E2 --> N
  SC --> N
  N -- Yes --> M
  N -- No --> OUT[Sign out] --> END([End])
```

### Data flow diagrams

Rectangles are external entities, rounded boxes are processes, cylinders are data stores and arrows are data flows.

<details>
<summary><b> Account, dashboard and documents</b></summary>

```mermaid
flowchart LR
  U[User]
  CL[Clerk]
  IN[Inngest weekly job]
  AI[Gemini / Groq]
  P1(1.0 Authentication)
  P2(2.0 Profile and dashboard)
  P3(3.0 Resume and cover letter)
  D1[(D1 Users)]
  D2[(D2 Industry insights)]
  D3[(D3 Resumes and letters)]

  U -->|login| P1
  P1 <-->|verify identity| CL
  P1 -->|session| P2
  U -->|industry, skills| P2
  P2 <-->|profile| D1
  D2 -->|insights| P2
  IN <-->|prompt, insights| AI
  IN -->|weekly update| D2
  U -->|details| P3
  P3 <-->|prompt, text| AI
  P3 -->|save| D3
```

</details>

<details>
<summary><b> Interview quiz</b></summary>

```mermaid
flowchart LR
  U[User]
  AI[Gemini / Groq]
  P4(4.0 Generate quiz)
  P5(5.0 Grade quiz)
  D1[(D1 Users)]
  D4[(D4 Notes and vectors)]
  D5[(D5 Redis)]
  D6[(D6 Assessments)]

  U -->|start quiz| P4
  D1 -->|skills| P4
  D4 -->|matching notes| P4
  P4 <-->|prompt, questions| AI
  P4 -->|questions only| U
  P4 -->|quiz, rate limit, cache| D5
  U -->|answers| P5
  D5 -->|correct answers| P5
  P5 -->|score| D6
  P5 -->|result| U
```

</details>

## 📊 Results

### Retrieval quality
60 questions over 156 note sections.

| Search mode | Recall@5 | MRR |
|---|---|---|
| **Vector (used)** | **1.000** | **0.983** |
| Keyword | 0.758 | 0.610 |
| Hybrid (RRF) | 0.975 | 0.844 |

Hybrid was expected to win, but measured worse here, so the app uses vector search.

*Limits:* the notes are synthetic (AI-generated), the topics are clearly separate and the questions were written from section titles, so real-world scores would likely be lower.

### Load test (retrieval only)
k6, 30 s per run, from a laptop to AWS `t3.micro` (Mumbai), database in the US.

| Users | Cache | p95 latency | Requests/sec | Errors |
|---|---|---|---|---|
| 10 | No | 1.06 s | 11.6 | 0% |
| 10 | Yes | 113 ms | 91 | 0% |
| 50 | No | 4.32 s | 11.8 | 0% |
| 50 | Yes | 326 ms | 255 | 0% |

*Limits:* this excludes LLM generation and embedding calls, and repeats 4 queries, so cached results are best-case cache hits.

## 🧰 Tech stack

| Area | Tools |
|---|---|
| App | Next.js 15, React, Tailwind CSS, shadcn/ui, Recharts |
| Auth | Clerk |
| Data | Neon Postgres, Prisma, pgvector, Redis |
| AI | Gemini (generation and embeddings), Groq (backup) |
| Jobs | Inngest |
| DevOps | Docker, Docker Compose, GitHub Actions, GHCR, AWS EC2, Caddy, k6 |

## 🧠 How the quiz works

Questions come only from retrieved notes, and grading happens on the server. Each user is limited to 10 quizzes per hour.

<details>
<summary><b>▶ Click to see the full quiz flow</b></summary>

```mermaid
sequenceDiagram
  participant U as User
  participant A as App
  participant P as pgvector
  participant M as LLM
  participant R as Redis
  U->>A: Start quiz
  A->>R: Check rate limit
  A->>P: Search notes by skills (cached)
  A->>M: Write questions from these notes
  A->>R: Store quiz with answers (1 hour)
  A-->>U: Questions only
  U->>A: Submit answers
  A->>R: Read and delete quiz
  A-->>U: Score and explanations
```

</details>

## 💻 Run locally

<details>
<summary><b>▶ Click for setup steps</b></summary>

```bash
git clone https://github.com/Shivam-8200/ai-career-coach.git
cd ai-career-coach
npm install
```

Create `.env`:

```
DATABASE_URL=
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
GEMINI_API_KEY=
GROQ_API_KEY=
REDIS_URL=redis://localhost:6379
INNGEST_EVENT_KEY=
LOAD_TEST_KEY=
```

```bash
docker run -d -p 6379:6379 redis:7-alpine
npx prisma migrate deploy
node --env-file=.env scripts/ingest.js
npm run dev
```

Or run the app and Redis together:

```bash
docker compose up --build
```

</details>

## 🚢 Deployment

A push to `main` makes GitHub Actions build the image and publish it to GHCR. On the server:

```bash
docker compose pull && docker compose up -d
```

## 📜 Scripts

| File | Purpose |
|---|---|
| `scripts/ingest.js` | Embed the notes and store them |
| `scripts/eval.js` | Measure Recall@5 and MRR |
| `loadtest/rag.js` | k6 load test |

---

<div align="center">

Built by [Shivam Prasad](https://github.com/Shivam-8200) • [LinkedIn](https://linkedin.com/in/shivam-prasad-8a3920269) • [Portfolio](https://shivam-og-port.vercel.app)

⭐ **Star the repo if you found it useful** • [Back to top](#-ai-career-coach-sensai)

</div>