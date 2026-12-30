import type { Project } from "../project";

const repoUrl = "https://github.com/trentderosa/Ai-Club-Simmer";

export default {
  slug: "simmer",
  title: "Simmer — JMU AI Club",
  summary:
    "Simmer teaches weeknight cooking in 10 lessons. I built the backend that picks dishes for each cook and turns feedback from earlier lessons into coaching tips.",
  repoUrl,
  demoVideo: {
    src: "/demos/simmer.mp4",
    poster: "/demos/simmer-poster.jpg",
    label: "Watch Live Mode Demo",
    caption:
      "In this 42-second Live Mode recording, I sign in with Jordan’s demo account and open the fifth lesson on the personalized Weeknight Basics path. Simmer has already generated the Pan-Toasted Grilled Cheese recipe. It includes a Wikimedia Commons photo, a Coach’s Note and YouTube videos on heat control and making grilled cheese.",
    note:
      "Recipe Book shows how many times Jordan has cooked each dish. Profile shows 413 total XP and 4 of 11 badge seals earned. Simmer has no streaks by design.",
  },
  stack: [
    "TypeScript", "Node.js", "Express", "Ollama", "llama3.2", "Zod",
    "Expo", "React Native", "Supabase Postgres", "GitHub Actions", "GitHub Pages",
  ],
  links: [
    { label: "GitHub", href: repoUrl },
  ],
  built: [
    "Our JMU AI Club team built Simmer as a guided cooking app. I owned AI and personalization. I built the Ollama recipe pipeline in ai-server, handled external media lookup and caching, and wrote the backend for check-ins, XP and badges. My teammates designed the user experience and game content.",
    "Everyone learns the same skills in order, even when they cook different dishes. Weeknight Basics starts with knife skills, heat control, boiling and timing, then moves on to high-heat sautéing, pan toasting, rice cooking, roasting, searing proteins and building flavor. In slot 10, the Mastery Challenge asks cooks to make a complete meal. Only safety steps are visible at first. Cooks can reveal the others one at a time. “Cook anything” lets cooks choose a dish outside the path.",
    "The demo account has already been through onboarding. The five-step wizard starts with account creation and asks about cooking experience and goals. Cooks choose favorites from 10 cuisines and 5 meal types, flag dietary restrictions and allergies from 13 options, select from 10 pieces of kitchen equipment and set a budget tier. They also choose how many days a week to cook and how long each session should last, from 15 to 60 minutes. Simmer uses that schedule to suggest a weekly pace. Cooks can edit all these preferences in Profile.",
  ],
  diagram: {
    nodes: [
      { title: "Onboarding & Profile", subtitle: "Expo app · 5-step tastes & kitchen" },
      { title: "Path Personalization", subtitle: "Postgres RPC · 81-dish catalog" },
      {
        title: "AI Recipe Engine",
        subtitle: "Express + Ollama (llama3.2) · Guardrails",
        entry: '"Cook anything" prompt →',
        tag: "Zod + diet-guard + 165°F safety",
      },
      { title: "Cached Media Pipeline", subtitle: "YouTube API v3 + Wikimedia · Quota-safe" },
      { title: "Cook Mode & Check-In", subtitle: "Safety steps · Idempotent feedback" },
      { title: "Coach's Note, XP & Badges", subtitle: "Server RPCs · XP reconciliation" },
    ],
    edges: [
      { from: 1, to: 2, label: "saves preferences" },
      { from: 2, to: 3, label: "10 personalized dishes" },
      { from: 3, to: 4, label: "saves recipe & media" },
      { from: 4, to: 5, label: "renders recipe + videos" },
      { from: 5, to: 6, label: "idempotent check-in" },
      { from: 6, to: 3, label: "last 3 check-ins → next Coach's Note" },
    ],
  },
  architecture: {
    overview: "Simmer personalizes the meals while keeping the same sequence of skills for everyone.",
    bullets: [
      "Onboarding filters dishes by dietary restrictions, then ranks them by preferred cuisines and meal types.",
      "Ollama generates recipes locally. The server retries on dietary conflicts and keeps safety steps visible.",
      "Simmer caches dish photos from Wikimedia Commons and YouTube results for dishes and techniques.",
      "The last three check-ins shape the Coach’s Note on the next new Weeknight Basics recipe.",
    ],
  },
  tradeoffs: {
    overview: "I prioritized keeping lessons consistent and available once a cook starts.",
    bullets: [
      "New preferences change only lessons the cook hasn’t started.",
      "Reopening a recipe loads the saved version, so new feedback waits until the next recipe.",
      "If YouTube hits its daily quota, video searches pause while recipes stay available.",
    ],
  },
  results: ["The team gave a live club demo on November 30, 2026."],
} satisfies Project;
