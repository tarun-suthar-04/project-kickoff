# Stack Decision Guide

The agent uses this guide to reason from the user's constraints to a stack recommendation.
Never recommend a stack based on trends alone. Work through the steps below in order.

---

## Step 1 — Start from the user's existing skills

A familiar stack beats a better one the user must learn, **unless learning is an explicit goal**.

- If the user already knows a language well, default to that ecosystem.
- If the user wants to learn something specific, treat that as a hard constraint.
- If the user has no preference, proceed to Step 2.

---

## Step 2 — Match stack to project type

| Project type | Primary pick | When to choose the alternative instead |
|---|---|---|
| Static site or portfolio | Astro | Plain HTML/CSS if zero JS needed |
| Web app with accounts and data | Next.js (full-stack) | FastAPI + Postgres if the team prefers Python or the UI is minimal |
| CLI or automation script | Python | Go if distribution as a single binary matters or concurrency is heavy |
| Cross-platform mobile | React Native | Flutter if the team knows Dart or the UI is highly custom |
| Native mobile (platform feature required) | Swift (iOS) / Kotlin (Android) | — |
| AI-integrated feature | Thin wrapper over provider SDK | LangChain/LlamaIndex only if orchestration complexity justifies it |
| Data pipeline or batch job | Python + standard lib or Pandas | DuckDB if SQL is clearer for the transforms |

---

## Step 3 — Prefer boring, well-documented tools

AI coding agents write better code for popular, stable stacks because they appear more often in training data.

- Prefer tools with active communities and recent documentation.
- Avoid alpha/beta dependencies in v0.1 — flag them as a risk if the user insists.
- Check current version numbers from docs at the time of the kickoff; do not rely on memory.

---

## Step 4 — Output format (required for every recommendation)

Every recommendation the agent gives must include all four of these:

1. **Primary pick and why** — one paragraph, tied to the user's specific constraints.
2. **One alternative and when to choose it instead** — one sentence each.
3. **Main tradeoff or risk** — be honest; do not bury it.
4. **Hosting and cost estimate** — name the platform and give a realistic monthly cost at zero or low scale.

Example output shape:

```
Primary: Next.js deployed on Vercel.
Why: You know React, the project needs server-side rendering for SEO, and Vercel's
     free tier covers the expected traffic.

Alternative: Remix on Fly.io — choose this if you need more control over the server
             or want to avoid vendor lock-in.

Tradeoff: Next.js ties you to Vercel's deployment model for the best DX; self-hosting
          adds operational overhead.

Hosting: Vercel Hobby (free) for development; Pro (~$20/month) if you need team
         members or custom domains beyond the free limit.
```

---

## Step 5 — Version numbers are unknown

Do not state specific version numbers from memory. Instead, tell the agent:

> "Check the current stable version in the official docs before pinning dependencies."

This applies to every framework, library, and tool named in ARCHITECTURE.md.
