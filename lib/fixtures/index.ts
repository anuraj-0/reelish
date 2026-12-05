import { pipelineMode } from "@/lib/env";
import type { Recipe } from "@/lib/recipe/schema";
import { dividedButterSynthetic } from "./divided-butter-synthetic";
import { kajuKatliYoutube } from "./kaju-katli-youtube";
import { pastaSaladInstagram } from "./pasta-salad-instagram";
import { soupYoutube } from "./soup-youtube";
import { turkeyInstagram } from "./turkey-instagram";

/** Saved test recipes from the feasibility spike. Used until the live pipeline lands (M2/M3). */
export const FIXTURE_RECIPES: readonly Recipe[] = [soupYoutube, pastaSaladInstagram, turkeyInstagram, kajuKatliYoutube];

/** Hand-written recipes that come from no real video. Served only in fixtures mode, never on the live site. */
export const SYNTHETIC_RECIPES: readonly Recipe[] = [dividedButterSynthetic];

const served = (): readonly Recipe[] => (pipelineMode() === "fixtures" ? [...FIXTURE_RECIPES, ...SYNTHETIC_RECIPES] : FIXTURE_RECIPES);

export function getFixtureRecipe(id: string): Recipe | undefined {
  return served().find((r) => r.id === id);
}

export function findFixtureByKey(key: string): Recipe | undefined {
  return served().find((r) => `${r.source.platform}:${r.source.videoId}` === key);
}
