# PromptOptima AI

Transform vague, messy prompts into production-ready AI instructions using a structured optimization workflow.

PromptOptima AI acts as a prompt engineering assistant that:

* Analyzes incomplete prompts
* Identifies missing information
* Generates targeted clarification questions
* Produces an optimized prompt using the TCREI framework
* Tracks token consumption through a configurable budget system

---

## Features

### Prompt Clarification Engine

Before optimization, the system analyzes the user's prompt and asks 3–6 high-value questions to remove ambiguity.

### TCREI-Based Optimization

Every prompt is optimized using:

* **T** — Task
* **C** — Context
* **R** — Role
* **E** — Execution
* **I** — Output

### Multi-Model Ready

Optimized prompts can be tailored for different AI models.

### Budget Protection

A configurable token budget prevents excessive API usage.

### Local History

Stores optimization history locally for future reference.

### OpenRouter Integration

Uses OpenRouter to access multiple AI models through a single API.

---

## Tech Stack

### Frontend

* Next.js 16
* React 19
* TypeScript
* Tailwind CSS 4
* Framer Motion

### Storage

* Dexie.js
* IndexedDB

### AI Layer

* OpenRouter API

---

## How It Works

### Step 1 — Input

User enters a raw prompt.

Example:

```text
Create a landing page for my SaaS.
```

### Step 2 — Clarification

PromptOptima AI identifies missing information and asks targeted questions.

Example:

```text
Who is the target audience?
What is the primary goal?
What tone should be used?
```

### Step 3 — Optimization

The system combines:

* Original prompt
* User answers
* Desired output type
* Target model

and generates a production-ready prompt.

### Step 4 — Result

User receives:

* Optimized prompt
* Key improvements made

---

## Environment Variables

Create a `.env.local` file in the project root.

```env
OPENROUTER_API_KEY=your_openrouter_api_key
STARTING_BUDGET=20000
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### Required Variables

| Variable             | Description                                     |
| -------------------- | ----------------------------------------------- |
| OPENROUTER_API_KEY   | Your personal OpenRouter API key                |
| STARTING_BUDGET      | Maximum token budget available per user/session |
| NEXT_PUBLIC_BASE_URL | Local or deployed application URL               |

---

## OpenRouter API Key Setup

This project does **not** provide an OpenRouter API key.

To use PromptOptimaAI locally:

### 1. Create an OpenRouter Account

Visit:

https://openrouter.ai

### 2. Generate an API Key

Navigate to:

```text
Dashboard → Keys → Create Key
```

### 3. Add Key to Environment Variables

```env
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxxxxx
```

### 4. Start the Application

The application will automatically use your API key for all AI requests.

---

## Local Installation

### Clone Repository

```bash
git clone https://github.com/your-username/prompt-optima-ai.git
```

### Navigate Into Project

```bash
cd prompt-optima-ai
```

### Install Dependencies

```bash
npm install
```

### Create Environment File

```bash
touch .env.local
```

Add:

```env
OPENROUTER_API_KEY=your_openrouter_api_key
STARTING_BUDGET=20000
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### Run Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

## Budget System

PromptOptima AI uses a configurable budget mechanism to control AI usage.

Example:

```env
STARTING_BUDGET=20000
```

This value determines the total token budget available before requests are blocked.

When the budget is exhausted:

```json
{
  "error": "Budget exhausted. You have used all your tokens for today."
}
```

---

## API Flow

### Clarify Endpoint

```text
POST /api/clarify
```

Purpose:

* Analyze prompt quality
* Generate clarification questions

---

### Optimize Endpoint

```text
POST /api/optimize
```

Purpose:

* Combine user input and clarifications
* Generate optimized prompt

---

## Project Structure

```text
app/
├── api/
│   ├── clarify/
│   ├── optimize/
│   └── budget/
│
├── optimize/
├── history/
│
components/
├── optimize/
├── history/
├── layout/
└── ui/

hooks/
lib/
types/
utils/
```

---

## Example Workflow

```text
User Prompt
      │
      ▼
Clarification Engine
      │
      ▼
User Answers Questions
      │
      ▼
Prompt Optimization Engine
      │
      ▼
Optimized Prompt + Improvements
```

---

## Notes

* You must provide your own OpenRouter API key.
* The repository does not include any paid API credits.
* The default token budget is configured through `STARTING_BUDGET`.
* For local development, a budget value of `20000` is recommended.
* Free OpenRouter models can be used when available.

---

## License

By Nikhil Baraiya 😂
