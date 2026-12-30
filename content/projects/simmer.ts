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
    "Our JMU AI Club team built Simmer as a guided cooking app. I owned AI and personalization. I built the Ollama recipe pipeline in ai-server, handled external media lookup and caching, and wrote the backend for check-ins, XP and badges. My teammates designed the interface, user experience and game content.",
    "Everyone learns the same skills in order, even when they cook different dishes. Weeknight Basics starts with knife skills, heat control, boiling and timing, then moves on to high-heat sautéing, pan toasting, rice cooking, roasting, searing proteins and building flavor. In slot 10, the Mastery Challenge asks cooks to make a complete meal. Only safety steps are visible at first. Cooks can reveal the others one at a time. “Cook anything” lets cooks choose a dish outside the path.",
    "The demo account has already been through onboarding. The five-step wizard starts with account creation and asks about cooking experience and goals. Cooks choose favorites from 10 cuisines and 5 meal types, flag dietary restrictions and allergies from 13 options, select from 10 pieces of kitchen equipment and set a budget tier. They also choose how many days a week to cook and how long each session should last, from 15 to 60 minutes. Simmer uses that schedule to suggest a weekly pace. Cooks can edit all these preferences in Profile.",
  ],
  architecture: [
    "Saving preferences calls personalize_my_path, a Postgres RPC that picks a dish for each of the 10 slots. It filters an 81-dish catalog against dietary restrictions, then awards two points per matching cuisine and one per matching meal type. To keep selection deterministic, the function breaks ties using the slot’s default dish, then a stable hash for that cook. Changing preferences leaves started and completed dishes alone.",
    "When a cook opens a slot, ai-server checks Postgres for a cached recipe. I wrote this service in TypeScript using Node.js and Express. For a new recipe on the path or in “Cook anything,” it runs llama3.2 locally through Ollama. Both prompts include the cook’s skill level, equipment, budget and dietary needs and ask the model to estimate the cooking time in minutes.",
    "I sanitize user text and wrap it in <user_data> tags to separate it from prompt instructions. Zod validates the recipe structure. A deterministic check called diet-guard scans ingredients and steps for known conflicts and retries generation with a correction if it finds one.",
    "The server automatically flags food safety steps so they stay visible during the Mastery Challenge. It adds missing doneness checks for foods such as ground beef. For poultry, the prompt asks for a step that checks whether the thickest part has reached 165°F.",
    "I cache dish photos from Wikimedia Commons and technique and dish video results from the YouTube Data API v3. If YouTube runs out of quota, Postgres records a cooldown until midnight Pacific. Even after a server restart, Simmer can serve recipes without repeating failed searches.",
    "After cooking, users rate the difficulty and can add notes under “What went well” and “What was hard.” The next time Simmer generates a new Weeknight Basics recipe, it includes the cook’s last three check-ins in the prompt. That lets the Coach’s Note address a specific problem from an earlier lesson.",
    "Each check-in carries an idempotency_key. If the connection drops after a save, a retry with the same key returns the original check-in without awarding XP twice. Server-side Postgres RPCs handle XP and the 11 badge seals. A background reconciliation job retries missing XP awards when a check-in succeeds but the award fails.",
  ],
  results: ["The team gave a live club demo on November 30, 2026."],
} satisfies Project;
