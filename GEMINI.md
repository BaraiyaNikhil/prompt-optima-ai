@AGENTS.md

# Antigravity Instructions for PromptOptimaAi

This repository is a Next.js 16 project using React 19 and Tailwind CSS v4. ALWAYS follow these rules when generating or modifying code:

## Stack & Architecture

1. **Next.js App Router**: Use the App Router (`app/` directory) for all routing.
2. **React 19**: Leverage React 19 features where appropriate.
3. **Tailwind CSS v4**: Use Tailwind for all styling. Ensure you adhere to Tailwind v4 conventions.
4. **TypeScript**: Write all code in strict TypeScript. Avoid using `any`.
5. **Framer Motion**: Use Framer Motion for all animations and transitions.

## General Guidelines

1. **Server vs Client Components**: Use Server Components by default. Add `'use client'` only when React hooks (`useState`, `useEffect`, etc.) or browser APIs are required.
2. **API Routes**: Write API routes in the `app/api/` directory using Next.js Route Handlers (`route.ts`).
3. **Component Structure**: Keep components modular and reusable. Place shared components in the `components/` directory.
4. **Database**: Use Dexie for IndexedDB management.
5. **Type folder**: All types must be in the `types/` directory.
6. **Library folder**: All library code must be in the `lib/` directory.
7. **Utility folder**: All utility code must be in the `utils/` directory.
8. **components**: Don't make subcomponents inside one file. Make them in separate files and import them.

## Skills & Agents

1. Always check if any skill is available for the task in the `.gemini` or `.agents` folder before starting.
