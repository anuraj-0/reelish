import type { Recipe } from "@/lib/recipe/schema";

// SYNTHETIC: written by hand for tests, not taken from any video or creator. It exists to exercise
// an ingredient divided between steps (schema v2 `portions`) until real imports produce them (part 05).
// Served only in fixtures mode (offline and e2e), never in live mode: see lib/fixtures/index.ts.
const desc = (excerpt: string) => ({ source: "description" as const, excerpt });
const q = (raw: string, amount: number | null, unit: string | null) => ({ raw, amount, amountMax: null, unit });

export const dividedButterSynthetic: Recipe = {
  id: "yt-synthDivid",
  schemaVersion: 2,
  source: {
    platform: "youtube",
    videoId: "synthDivid0",
    url: "https://www.youtube.com/watch?v=synthDivid0",
    creator: { name: "Reelish test recipe", handle: null },
    videoTitle: "Test: garlic butter green beans",
    thumbnailUrl: null,
    linkedRecipeUrls: [],
  },
  title: "Garlic Butter Green Beans (test)",
  servings: null,
  prepTime: null,
  cookTime: null,
  totalTime: null,
  ingredients: [
    { id: "butter", name: "Butter", group: null, quantity: q("40 g", 40, "g"), quantityStatus: "stated", preparation: null, optional: false, evidence: [desc("40 g butter, divided")] },
    { id: "beans", name: "Green beans", group: null, quantity: q("300 g", 300, "g"), quantityStatus: "stated", preparation: "trimmed", optional: false, evidence: [desc("300 g green beans, trimmed")] },
    { id: "garlic", name: "Garlic", group: null, quantity: q("2 cloves", 2, "cloves"), quantityStatus: "stated", preparation: "sliced", optional: false, evidence: [desc("2 cloves garlic, sliced")] },
  ],
  steps: [
    {
      id: "s1",
      text: "Melt half the butter in a pan and add the green beans.",
      ingredientIds: ["butter", "beans"],
      portions: [{ ingredientId: "butter", quantity: q("20 g", 20, "g") }],
      duration: { raw: "5 minutes", minMinutes: 5, maxMinutes: 5 },
      temperature: null,
      heat: "medium-high",
      doneCue: "bright green",
      videoTimestampSec: null,
      evidence: [desc("Melt 20 g of the butter and cook the beans for 5 minutes.")],
    },
    {
      id: "s2",
      text: "Push the beans aside, then add the rest and the garlic and stir.",
      ingredientIds: ["butter", "garlic"],
      portions: [{ ingredientId: "butter", quantity: q("20 g", 20, "g") }],
      duration: { raw: "1 minute", minMinutes: 1, maxMinutes: 1 },
      temperature: null,
      heat: null,
      doneCue: "fragrant",
      videoTimestampSec: null,
      evidence: [desc("Add the remaining 20 g butter and the garlic.")],
    },
  ],
  notes: [],
  conflicts: [],
  gaps: [],
  extraction: { status: "complete", pipelineVersion: "synthetic", stages: ["metadata", "linked_recipe", "video", "normalize"], createdAt: "2026-12-05T00:00:00.000Z" },
};
