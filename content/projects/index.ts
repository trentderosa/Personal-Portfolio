import type { Project } from "../project";
import clientAiSystems from "./client-ai-systems";
import cortexEngine from "./cortex-engine";
import simmer from "./simmer";
import tradingBot from "./trading-bot";

// Display order on the home page. Each entry also generates a static route.
export const projects: Project[] = [cortexEngine, tradingBot, clientAiSystems, simmer];
