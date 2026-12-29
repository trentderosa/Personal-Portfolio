import type { Project } from "../project";
const repoUrl = "https://github.com/trentderosa/Ai-Club-Simmer";

export default {
  slug: "simmer",
  title: "Simmer — JMU AI Club",
  summary:
    '“Duolingo of cooking” mobile/web app built with a student team; I owned the AI and personalization backend (Express, local Ollama, Supabase).',
  repoUrl,
  demoVideo: {
    src: "/demos/simmer.mp4",
    label: "Watch Simmer Demo",
    caption: "The live AI backend runs llama3.2 locally through Ollama.",
    note: "The GitHub Pages demo runs in mock mode.",
  },
  stack: [
    "Express", "Ollama", "llama3.2", "Expo", "React Native",
    "Supabase Postgres", "GitHub Actions", "GitHub Pages",
  ],
  links: [
    { label: "GitHub", href: repoUrl },
    { label: "Mock-mode demo", href: "https://trentderosa.github.io/Ai-Club-Simmer/" },
  ],
  built: [
    "Our JMU AI Club team built a cooking app with a 10-dish Weeknight basics path, XP, badges, check-ins, and Cook anything.",
    "I owned the AI and personalization layer, including recipe generation, food-preference personalization, safety checks, and check-in coaching.",
  ],
  architecture: [
    "The AI backend uses Express and runs llama3.2 locally through Ollama.",
    "The team app uses Expo and React Native, Supabase Postgres with migrations and row-level security, and GitHub Actions for CI. The GitHub Pages demo runs in mock mode.",
  ],
  results: ["The team gave a live club demo on November 30, 2026."],
} satisfies Project;
