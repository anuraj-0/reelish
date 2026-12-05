# Competitive and technical research

**As of:** 2026-12-05 (every source below was checked on this date unless another date is given). Written for v2 part 02 (master §4).
**Living doc:** update it when a competitor changes something that matters to a v2 decision.

**How to read it:**
- **Claim** = what a company says about its own product. **Review** = what users wrote. **Test** = someone's measured result, with who ran it.
- "Not stated" means the pages I read don't say. It doesn't mean the feature is missing.
- Competitor benchmarks are treated as biased (master §4). The only head-to-head test found was run by a competitor (Deglaze) and is labelled that way.

## 1. Summary: what matters for Reelish

1. **Importing from social video is now table stakes.** At least 25 apps advertise it (§2.3). Saving recipes alone doesn't set Reelish apart. Trust and cooking do.
2. **Most apps read text, not video.** Flavorish, MealClip, the RecipeClip Chrome extension and (secondhand) ReciMe work from the caption, description or transcript. Only Deglaze and the RecipeClip web app claim to watch the video itself (claims). Reelish already watches YouTube videos with Gemini, but its **Instagram path is text-only** (caption, transcript, Supadata visual notes). Silent Reels with the recipe shown only as on-screen text are where text-only apps fail in the one test found (§3.2). That's Reelish's weakest import case.
3. **Inventing recipes is a known failure, and some apps do it by design.** Flavorish's own blog says that when details are missing it "may use AI to create a suggested recipe" from the title, caption and hashtags. In Deglaze's test, Honeydew added amounts "often" and Flavorish saved a different recipe once. **No product I found shows where each amount came from.** RecipeClip only marks video quantities as "estimated". Reelish's per-ingredient source labels ("From the creator / Estimated / Not provided / Added by you") are a real differentiator. Keep them and make them more visible.
4. **Paywalls are the top complaint.** Pricing or paywall comes up in 7 of the 40 App Store reviews sampled (§4). Free tiers cap imports (5/week for ReciMe and Deglaze, 5 in total for Flavorish, none for MealClip). Deglaze also puts scaling, unit conversion and step timers behind Pro.
5. **Portability is weak.** Deglaze has no library export (a review complains it can't print, copy or export), ReciMe shares recipe by recipe, and Flavorish exports to its own format. Umami (listing) and RecipeSage (open source) are the exceptions. Standard schema.org JSON-LD export (part 24) would stand out cheaply.
6. **Cook Mode and step timers are common, but often paid.** Deglaze (timers from a tap, Pro), RecipeClip, Crouton, Paprika (voice timers) and Samsung Food (sends settings to the oven) all have them. Reelish has Cook Mode but no timers (part 12).
7. **Scaling is easy to get wrong.** Deglaze's test says ReciMe scaled "2 to 3 ounces" to "4 to 3 ounces" and passed 5 of 15 phrases (vendor test). Ranges, "1 5kg"-style counts and "to taste" need deterministic rules and tests (part 13). Reelish's parser already flags ambiguous amounts.
8. **Nobody closes the gap between saving and cooking.** Competitors sell organizing, meal plans and grocery lists. None that I found tracks whether a recipe was actually cooked, or helps when a step goes wrong mid-cook. That's the "execution" pillar (parts 12, 16, 21).
9. **"Recipe in bio" links defeat every app.** In Deglaze's test no app reached a recipe linked from a profile bio. Reelish only follows links in the description or caption, so it has the same limit.

## 2. Competitors

### 2.1 Profiles

| Product | What it is | Video handling | Free tier | Paid (US) | Rating | Sources |
|---|---|---|---|---|---|---|
| **ReciMe** | Mobile recipe organizer (iOS, Android, beta web, Chrome extension). Imports from IG, TikTok, FB, YouTube, Pinterest, photos, text, web | Not stated on its pages. Deglaze's blog quotes ReciMe help: caption → audio → search for the original site (secondhand) | 5 imports/week; meal plan, grocery list, cookbooks free | "ReciMe Plus", 7-day trial. App Store purchases listed at $29.99–$59.99 (period not shown) and $6.99 | 4.8, 348K ratings (App Store US) | [site](https://www.recime.app/), [App Store](https://apps.apple.com/us/app/recime-recipes-meal-planner/id1593779280) |
| **Deglaze** | Mobile + web recipe manager. Share sheet from TikTok, IG, FB, YouTube (incl. Shorts), Pinterest, web; photos; text. Videos ≤ 15 min | **Claims** caption first, then audio, on-screen text and scenes. Admits "extremely fast cuts or stylized fonts occasionally trip us up" | 20 imports, then 5/week; 3 collections; Cook Mode; household sharing | Pro $49.99/yr, 7-day trial: timers, per-step ingredients, scaling, conversion, meal plan, Instacart, AI connectors | 4.9, 4.2K ratings | [site](https://www.deglaze.app/), [vs ReciMe](https://www.deglaze.app/blog/deglaze-vs-recime), [IG how-to](https://www.deglaze.app/how-to/save-recipes-from-instagram), [App Store](https://apps.apple.com/us/app/-/id6443578246) |
| **Flavorish** | iOS, Android, web. IG, FB, TikTok, YouTube, web, photos, text; migration from Paprika, CookBook, Recipe Keeper and others | Captions, descriptions, links and audio transcription. Blog: "works best when the post or video caption includes a full written recipe". **May generate a "suggested recipe"** when details are missing | Unlimited recipes; 5 social, 5 photo and 5 text imports; 5 AI recipes | $4.99/mo or $49.99/yr | 4.7, 1.7K ratings | [site](https://www.flavorish.ai/), [blog](https://www.flavorish.ai/blog/save-recipes-from-social-media), [App Store](https://apps.apple.com/app/id6478546136) |
| **MealClip** | Web app. YouTube, IG Reels, TikTok URLs | "from the video transcript" | No free extraction (public recipes readable) | $3.59/mo (15/mo) or $23.99/yr unlimited; no trial | None shown | [site](https://mealclip.com/), [pricing](https://mealclip.com/pricing) |
| **RecipeClip** (recipeclip.app) | Web app / PWA. TikTok, Reels, FB video, YouTube, photos, links | **Claims** it "watches the … video itself" and "works even without a caption". Video quantities are labelled "estimated from the video" | 50 recipes, 20 AI imports/mo, 3 collections | Pro $6.99/mo or $59/yr; Family $11.99/mo or $99/yr; 14-day trial | None shown | [site](https://recipeclip.app/) |
| RecipeClip (Chrome extension, a **different product**) | YouTube only, side panel | Description + transcript. Scaling ½/1/2×, US↔metric, substitutions, step timestamps, Markdown export | Free (no prices listed) | — | 0 ratings | [Chrome Web Store](https://chromewebstore.google.com/detail/plmeedodafjgfddlfnegnlijgpaahbcd) |
| **Paprika** | Long-standing recipe manager: iPhone, iPad, Mac, Android, Windows | Social posts import is Premium. Video method not stated | Web import free. The pricing table and one FAQ say 50 recipes on Free; another FAQ says the free "Standard" tier has "unlimited recipes" (**inconsistent page**) | "Premium" subscription, 1-week trial; prices regional, not shown | Not shown | [site](https://www.paprikaapp.com/) |
| **Pestle** | iPhone/iPad (one-person developer). Web, IG Reels, TikTok, FB, YouTube; PDFs and photos Pro | TechCrunch: Reels import "using on-device AI" (2024) | 15 recipes; guided cooking, scaling, conversion, shopping list | Pro $24.99/yr; monthly $2.99 and lifetime $39.99/$49.99 (listing summary); 14-day trial | 4.7, 1.9K ratings | [site](https://pestlechef.app/), [App Store](https://apps.apple.com/app/apple-store/id1574776971), [TechCrunch](https://techcrunch.com/2024/07/08/pestles-app-can-now-save-recipes-from-reels-using-on-device-ai) |
| **Samsung Food** | Recipe + meal-planning platform (formerly Whisk) | Video import not mentioned in any source found | Core app free | Food+ $6.99/mo or $59.99/yr (US App Store listing, via search snippet) | Not checked | [Samsung](https://www.samsung.com/us/explore/brand/samsung-food/), [newsroom](https://news.samsung.com/global/samsung-announces-global-launch-of-samsung-food-an-ai-powered-personalized-food-and-recipe-service). samsungfood.com returned 403 and the App Store id I tried returned 404 |
| **Recipe Keeper** | iOS, Android, Windows, Mac, offline. Web import, IG/TikTok search, OCR of photos and PDFs, import from other apps | Not stated | Free trial; limits not stated | Not stated on site | "50,000+ 5-star ratings" (claim, all stores) | [site](https://www.recipekeeperonline.com/) |

### 2.2 Newer and adjacent products

These come from listings and maker posts only (claims). Honeydew's and Umami's App Store pages were read directly in the spot-check. Osta comes from its App Store listing as surfaced by search.

| Product | Notes | Source |
|---|---|---|
| Osta | IG, TikTok and web import. Reviews say imports "aren't always accurate" and ingredients sometimes don't show after saving a video. 8/10 in Deglaze's test | [App Store](https://apps.apple.com/app/id6739286231) |
| Honeydew | "AI-powered" recipes, grocery list, meal plan; YouTube, FB, IG Reels. Plus $6.99/mo or $39.99/yr. A reviewer says video import misses ingredients shown in the video; Deglaze's test says it made amounts up "often" | [App Store](https://apps.apple.com/app/id6714449541) |
| Umami | Recipe manager; IG, TikTok and FB import. **Export to PDF, Markdown, HTML, plain text and Recipe JSON schema.** 30-day free, then subscription or lifetime (purchases listed $0.99–$3.99/mo, $9.99–$19.99/yr, lifetime $19.99–$59.99) | [App Store](https://apps.apple.com/app/umami-recipes/id1597523594), [umami.recipes](https://umami.recipes) |
| Crouton | Apple-only. Web, photo and book scanning, **multiple timers by tapping times in steps**, scaling, metric/imperial. No video import | [crouton.app](https://crouton.app/) |
| RecipePT | iOS and Android. TikTok, Pinterest, IG, YouTube. $4.99/mo, $39.99/yr, $99.99 lifetime. Its own blog says a text-paste test "added [details] that were not specified by the source" | [site](https://recipept.com/), [blog](https://recipept.com/blog/recipe-app-imports-instagram/) |
| ReelRecipes | Maker claims it "listens to the video, reads the description and comments"; free, unlimited imports, scaler, aisle-sorted grocery list | [Product Hunt](https://www.producthunt.com/p/reelrecipes/reelrecipes) |

### 2.3 How crowded the category is

Searches on 2026-12-05 surfaced at least 25 apps advertising video-to-recipe import, most launched in 2025–2026: Plated, Wecipe (1 free recipe/week), CookTheFeed, Clipzi, Pluck, ClipCook, Pare (50 clips/mo paid), SousChef AI, Snagbite, Hemogry, ReciReel, Plum, MealReel, aMEALi, Recipedia, RecipeSnap, ReelDish, RecipeBro, plus the products above. A RecipeBro maker reply on Product Hunt calls amounts "usually the tricky part". I didn't evaluate these one by one. Most are thin wrappers that compete on price.

## 3. Feature and pain-point matrices

### 3.1 Features (✓ = stated, Pro = paid only, – = not stated on the pages read)

| | ReciMe | Deglaze | Flavorish | MealClip | RecipeClip (web) | Paprika | Pestle | Samsung Food | Recipe Keeper | **Reelish today** |
|---|---|---|---|---|---|---|---|---|---|---|
| Social video import | ✓ (5/wk free) | ✓ (5/wk free) | ✓ (5 free) | Pro | ✓ (20/mo free) | Pro | ✓ | – | ✓ | ✓ YouTube + IG |
| Claims to watch the video | – | ✓ claim | Audio only | Transcript | ✓ claim | – | – | – | – | ✓ YouTube; IG text only |
| Photo / text import | ✓ | ✓ | ✓ | – | ✓ | Pro | Pro | – | ✓ | – |
| Per-amount source shown | – | – | – | – | "estimated" label | – | – | – | – | **✓** |
| Cook Mode | ✓ | ✓ | ✓ multi-recipe | – | ✓ | ✓ voice | ✓ + SharePlay | ✓ + oven | Alexa only | ✓ |
| Step timers | – | Pro | – | – | ✓ | ✓ voice | ✓ | ✓ | – | – |
| Scaling | ✓ | Pro | ✓ | – | ✓ | – | ✓ | – | ✓ | – |
| Unit conversion | ✓ | Pro | ✓ | – | – | – | ✓ | – | – | – |
| Substitutions | AI assistant (secondhand) | – | – | – | – | Apple Intelligence | – | – | – | – |
| Search saved recipes | Title, ingredient, tag (secondhand) | Title, ingredient, author, source | Name, ingredient (Meilisearch) | ✓ | Ingredient | Advanced Pro | – | – | Name, ingredient, directions | – (no library) |
| Meal plan / grocery list | ✓ / ✓ | Pro / ✓ | ✓ / ✓ | – | Pro / ✓ | ✓ / ✓ | Pro / ✓ | ✓ / ✓ | ✓ / ✓ | – |
| Library export | Share per recipe | PDF per recipe; no library export | Own file + PDF | – | "Export your data anytime" | – | – | – | PDF cookbooks | – |
| Account needed to start | – | – | – | Yes (Google) | No card | – | – | – | – | **No** |

### 3.2 Master §4 pain points

| Pain point | Evidence | Reelish today |
|---|---|---|
| Missing or incorrect ingredients | Deglaze test: Deglaze itself missed 1 ingredient on 2 of 10 videos. Reviews: Flavorish ~20% of TikToks needed fixing; Osta and Honeydew miss ingredients shown in video (reviews) | M4: 49/49 ingredients on 4 recipes with a written source; video-only recipes not verified |
| Hallucinated quantities | Flavorish generates a "suggested recipe" by design (own blog); Honeydew "often" (Deglaze test); RecipePT added unspecified details (own blog) | Model estimates dropped; amounts checked against text sources. YouTube video amounts can't be checked |
| Incomplete instructions | Deglaze test counts "full recipe" only; 2 of 10 videos only had "in bio" recipes no app reached | Gaps listed; steps not verified for video-only recipes |
| Over-reliance on captions | Flavorish, MealClip, RecipeClip extension are text-based (own pages). Text-only apps scored 0–3/10 on Deglaze's mixed set (Recipe Keeper 3, Paprika 2, Umami 2, Samsung Food 0/3) | YouTube watched; IG relies on caption, then transcript, then visual notes |
| Silent videos | Deglaze test's on-screen-text-only video: Flavorish and Honeydew saved a different recipe; ReciMe found nothing (vendor test) | YouTube silent videos handled (M4 row 2, no amounts invented); IG silent uses paid Supadata visual notes |
| Finding saved recipes | 2 Paprika reviews (hard to find by name; bulk categories wanted) | No library yet (part 10) |
| No step timers | Deglaze puts them in Pro; 0 complaints in sample, and Deglaze reviews praise them | None (part 12) |
| Inconsistent scaling | ReciMe 5/15, Deglaze 15/15 on 15 phrases (Deglaze's test) | None yet (part 13); parser flags ambiguous amounts |
| Subscription lock-in | 7 of 40 reviews; import caps on every free tier | Free, no account; global cost caps only |
| Poor export | Deglaze review: can't print, copy or export; Paprika review: no PDF export | None (part 24) |
| Saving vs cooking | No competitor tracks cooks or helps mid-cook; RecipePT and Samsung Food focus on suggestions and plans | Cook Mode with progress resume; no completion or history (part 21) |

## 4. User complaints and requests

**Sample:** the 10 most recent visible App Store (US) reviews each for ReciMe, Paprika, Deglaze and Flavorish (40 reviews). Star ratings weren't readable from the pages, and some reviews are old (Paprika's go back to 2017). **Reddit was not reachable:** the fetch tool refuses reddit.com, and searches surfaced no threads. **Trustpilot** for ReciMe returned 404. Treat the counts as indicative only.

| Theme | Reviews (of 40) | Examples |
|---|---|---|
| Paywall / pricing | 7 | Paste import should be free (ReciMe); scaling became paid (Deglaze); Instagram saving advertised but paywalled (Flavorish); want a one-time purchase (Flavorish) |
| Import fails or needs fixing | 5 | "Some recipes still error" (ReciMe); ~20% of TikToks needed manual fixes (Flavorish); imports fail "about half the time" (Flavorish) |
| Bugs / UI / speed | 4 | Tags don't save, editing locks (ReciMe); slow photo uploads (Flavorish) |
| Export / print / lock-in | 3 | Can't print, copy or export, no computer use (Deglaze); no PDF export (Paprika) |
| Grocery workflow requests | 3 | Send the list to an online grocer; add a whole week to the list |
| AI says no recipe / misreads | 2 | Says no recipe in the caption when there is one; struggles with accents and slang (ReciMe) |
| Finding recipes | 2 | Hard to find by name; bulk category editing (Paprika) |
| Invented amounts, timers, wrong scaling | 0 each | Not raised in this sample. Invented amounts show up in tests and vendor blogs instead (§3.2) |

App Store review pages: [ReciMe](https://apps.apple.com/us/app/recime-recipes-meal-planner/id1593779280?see-all=reviews), [Paprika](https://apps.apple.com/us/app/paprika-recipe-manager-3/id1303222628?see-all=reviews), [Deglaze](https://apps.apple.com/us/app/-/id6443578246?see-all=reviews), [Flavorish](https://apps.apple.com/app/id6478546136?see-all=reviews). Pestle's listing adds two older complaints: URL imports failing "about half of the time" (2022), and recipes lost after logging out (2024, fixed by the developer).

## 5. The one head-to-head test found (vendor-run)

[Deglaze: "We Tested 10 Recipe Apps on 10 TikTok and Instagram Videos"](https://www.deglaze.app/compare/recipe-app-video-import-test), 16–18 Nov 2026, one Pixel 8a. **Run by Deglaze**, which says "we built this test around where it's strongest". The answer key was the post's caption, speech, on-screen text and linked recipe, and the rules were written before the first import (their claim).

| App | Full recipe from 10 videos | Carousels (15 recipes) | Websites (5) | Made things up |
|---|---|---|---|---|
| Deglaze | 10 | 15 | 5 | No |
| Osta | 8 | 0 | 5 | No |
| Flavorish | 8 | 0 | 5 | Once |
| Honeydew | 8 | 0 | 3 | Often |
| ReciMe | 7 | 0 | 5 | No |
| Recipe Keeper | 3 | 0 | 2 | No |
| Paprika 4 | 2 | 0 | 5 | No |
| Umami | 2 | 0 | 5 | No |
| Samsung Food | 0 of 3 | 0 | 3 | No |
| AnyList | 0 of 2 | 0 | 5 | No |

**What's useful for us:** the video mix (caption recipe, on-screen text only, music plus footage, spoken with no amounts, "comment for recipe", "in bio") is a good template for our own eval set (part 04). "Made up" was defined as an ingredient or amount found nowhere in the post or the creator's recipe, which matches our "no unsupported quantities" metric. Deglaze's median video import took 31 s (Reelish: 6–18 s per job, §8 of [current-state.md](current-state.md); different videos, not comparable).

**Why it's weak evidence:** one vendor, one device, 10 videos, no per-ingredient accuracy, and apps that failed the first 2 videos got fewer chances.

## 6. Pricing and lock-in

| Product | Model | Free import limit | Paid (US) |
|---|---|---|---|
| ReciMe | Subscription | 5/week | $29.99–$59.99 listed (periods not shown) |
| Deglaze | Subscription | 20, then 5/week | $49.99/yr |
| Flavorish | Subscription | 5 social (+5 photo, 5 text) | $4.99/mo, $49.99/yr |
| MealClip | Subscription | 0 | $3.59/mo (15), $23.99/yr |
| RecipeClip | Subscription | 20 AI imports/mo, 50 recipes | $6.99/mo, $59/yr; Family $99/yr |
| Paprika | Subscription (was one-time) | Web import free; social Premium | Regional, not shown |
| Pestle | Subscription or lifetime | 15 recipes | $2.99/mo, $24.99/yr, lifetime $39.99–$49.99 |
| Samsung Food | Freemium | – | Food+ $6.99/mo, $59.99/yr (snippet) |
| Honeydew | Subscription | – | $6.99/mo, $39.99/yr |
| Umami | Subscription or lifetime | 30-day trial | $9.99–$19.99/yr, lifetime $19.99–$59.99 |
| RecipePT | Subscription or lifetime | Not stated | $4.99/mo, $39.99/yr, $99.99 lifetime |
| **Reelish** | Free | Rate limit 10 new jobs/hour/visitor; global $1/day AI cap | — |

Typical paid price: **$24–60 a year** (Umami is cheaper at $10–20). Reelish's measured AI cost of about $0.009 per recipe (current-state §8) means even 100 imports a month cost about $0.90 in AI. Import caps at competitors are a pricing choice, not a cost need. That's useful input for part 30.

## 7. Open source

Checked with the GitHub API and `npm view` on 2026-12-05. **Verdict** is a suggestion for F1, not a decision.

| Project | What | Stack | License | Activity | Verdict for Reelish |
|---|---|---|---|---|---|
| [Tandoor](https://github.com/TandoorRecipes/recipes) | Self-hosted recipe manager, meal plan, shopping | Django, Vue 3, Postgres (full-text + trigram search) | AGPL-3.0 with a Commons Clause selling exception (README); not plain OSI | 8.8k stars; 2.7.9 on 2026-12-01 | **Learn from** (search, units/food merging). Don't copy code: license, Python stack |
| [Mealie](https://github.com/mealie-recipes/mealie) | Self-hosted recipe manager, meal plan, aisle shopping lists | Python, Vue | AGPL-3.0 | 14.1k stars; v3.32.0 on 2026-12-02 | **Learn from** (data model, shopping lists). Don't copy: AGPL, stack |
| [Norish](https://github.com/norish-recipes/norish) | Realtime family recipe app; imports recipe sites, YouTube, Instagram, photos, text | pnpm monorepo, Postgres 17, Valkey, headless-browser service | AGPL-3.0 | 1.6k stars; v0.27.0-beta on 2026-11-21 | **Learn from.** [Issue #790](https://github.com/norish-recipes/norish/issues/790) asks for exactly our rules: read on-screen text, flag conflicts, leave missing amounts blank |
| [RecipeSage](https://github.com/julianpoy/RecipeSage) | Collaborative recipe keeper, PWA | TypeScript, Prisma, tRPC | AGPL for personal use; commercial license separate; CLA | 1.0k stars; v4.1.6 on 2026-11-14 | **Learn from** (JSON-LD import/export, offline). License rules out reuse |
| [recipe-scrapers](https://github.com/hhursev/recipe-scrapers) | Extracts recipes from HTML (schema.org JSON-LD, microdata, RDFa, per-site) | Python | MIT | 2.3k stars; 15.14.0 on 2026-11-15 | **Learn from** (site quirks) for part 17. Python; we already read JSON-LD in TS (`lib/sources/linked-recipe.ts`) |
| [ingredient-parser](https://github.com/strangetom/ingredient-parser) | Ingredient sentence → name, amount, unit, prep; sequence-labelling model on 88k sentences; self-reported 95.15% sentence / 98.08% word accuracy | Python | MIT | 175 stars; 2.10.0 on 2026-11-09 | **Consider for evals only** (a second opinion on parsing). A Python sidecar for production would add a runtime |
| [parse-ingredient](https://github.com/jakeboone02/parse-ingredient) | Ingredient string parser | JS/TS | MIT | npm 3.2.1, updated 2026-11-17 | **Evaluate in F1** against our `lib/recipe/quantity.ts` (ranges, fractions, "1 5kg") |
| recipe-ingredient-parser-v3 | Ingredient parser | JS | MIT | npm 1.5.0, last change 2025-02-18 | **Skip** (low activity) |
| [convert-units](https://github.com/ben-ng/convert-units) | Unit conversion | JS | MIT | npm 2.3.4, updated 2026-12-04 | **Evaluate in F1 / part 14.** Cooking needs extra rules (cup → grams depends on the ingredient) |
| [sqlite-vec](https://github.com/asg017/sqlite-vec) | Vector search as a SQLite extension | C, npm package | MIT or Apache-2.0 | 8.3k stars; v0.1.9 on 2026-03-31; last push 2026-05-18; README says pre-v1, "expect breaking changes" | **Defer** to part 19, and only if keyword search proves insufficient |
| SQLite FTS5 | Built-in full-text search (bm25 ranking, prefix, porter stemming, trigram) | Built into SQLite | Public domain | — | **Strong candidate for part 19.** Verified locally: Node 22.23.5's SQLite 3.54.1 has FTS5; `porter unicode61` matched "tomato" to "tomatoes" with bm25 ranking |

npm's website refused automated reads, so the npm data comes from `npm view` (the registry). Release dates are from the GitHub releases API.

**Multimodal extraction frameworks:** I found none worth adding. The capability we need (video plus schema-constrained output) comes from the model API itself (§8). A framework would add a layer without solving a problem we have (`architecture.md` §2, §20).

## 8. Technical notes for F1

| Topic | Finding | Why it matters | Source |
|---|---|---|---|
| Gemini YouTube input | YouTube URLs are a **preview** feature, "available at no charge"; **public videos only**; free tier ≤ 8 h of video a day; ≤ 10 videos per request | Our YouTube pipeline depends on a preview feature. That's a dependency risk to record in F1 | [Gemini video understanding](https://aistudio.google.com/docs/video-understanding) |
| Gemini sampling | Default 1 frame/s. "Static" (default) or opt-in "agentic" processing (listed for 3.5 Flash Lite, our model). Static allows custom fps in (0, 24] and clipping. Timestamps in MM:SS. Roughly 100 tokens/s at low resolution and 300 at high (from the page summary; verify) | Higher fps could help fast on-screen text, at higher cost. A candidate eval experiment for part 05 (paid, needs approval) | same |
| Structured output (Gemini) | JSON schema output; some keywords (`minLength`, `maxLength`, `uniqueItems`…) are ignored; the docs say to "always validate" | Keep zod validation even with a schema | [Gemini structured output](https://aistudio.google.com/docs/structured-output) |
| Structured output (OpenRouter) | `response_format: json_schema` with `strict: true`; support varies by endpoint; `require_parameters: true` routes only to endpoints that support it; unsupported → error; "exact compliance is not guaranteed on every endpoint" | Fixes current-state risk #4 (we use plain JSON mode plus a repair call). Needs a check that Google AI Studio supports it for our model | [OpenRouter structured outputs](https://openrouter.ai/docs/features/structured-outputs) |
| Workflows vs agents | Anthropic: workflows use "predefined code paths"; start with "the simplest solution possible". Patterns: prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer | Supports keeping extraction as a deterministic workflow; the assistant (part 16) is the only agent candidate | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) (2024-12-19) |
| When to build an agent | OpenAI: only for complex decisions, brittle rules or heavy unstructured data, "otherwise, a deterministic solution may suffice"; "maximize a single agent's capabilities first"; layered guardrails; human review on failure thresholds and high-risk actions | Same conclusion. Matches `architecture.md` §20 | [OpenAI practical guide](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/) |
| `node:sqlite` | Current Node docs (v26): stability 1.2 "release candidate" since v25.7.0; `DatabaseSync` is now a deprecated alias of `Database` (DEP0210); extensions load with `allowExtension` + `loadExtension()` (from v22.13.0) | Our Node 22 use is fine; plan the rename when we upgrade Node. sqlite-vec could load later if needed | [Node sqlite docs](https://nodejs.org/api/sqlite.html) |

## 9. Implications by v2 part

| Part | Build | Avoid |
|---|---|---|
| 03 Data model | Keep per-field evidence; add per-step quantities (Deglaze sells them as Pro); keep the original separate from user edits | Free-text-only ingredients |
| 04 Evaluation | Use Deglaze's video mix as a template: caption recipe, on-screen-text only, music + footage, spoken without amounts, link in caption, "in bio". Count "made up" exactly as we count unsupported quantities | Vendor-style "10/10" without per-ingredient scoring |
| 05 Extraction | Close the Instagram on-screen-text gap; test fps and agentic mode on silent videos (paid, needs approval); try strict JSON schema | Generating a "suggested recipe" when sources are thin |
| 06 Incomplete recipes | Say clearly what's missing (we do); offer to search the creator's site or let the user paste the recipe (fixes "in bio") | Filling gaps silently |
| 07 Validation | Keep deterministic checks; add scaling-safe parsing tests from real phrases | — |
| 10 Library | Search by title, ingredient, creator and source from day one (Deglaze, Flavorish, Recipe Keeper all do); FTS5 | Sign-up before the first import |
| 12 Cook Mode | Timers from step durations, per-step amounts (both exist in our data) | Paywalling the basics |
| 13–14 Scaling, conversion | Deterministic; ranges and ambiguous counts handled; keep weights in parentheses (Deglaze) | ReciMe's "4 to 3 ounces" kind of failure |
| 15–16 Substitutions, assistant | Bounded, grounded in the recipe; few competitors have this (ReciMe "Ask ReciMe", Paprika via Apple Intelligence, RecipeClip extension) | A generic chatbot |
| 17 More sources | TikTok, websites (JSON-LD first), photos, pasted text: table stakes everywhere | Scraping that bypasses bot protection (recipe-scrapers refuses to as well) |
| 21 Completion | Track cooks and notes; nobody else does | — |
| 24 Portability | Library export as schema.org JSON-LD, plus PDF/Markdown (Umami's list) | Proprietary-only formats |
| 30 Monetization | Market prices are mostly $24–60/yr; AI cost per import is about a cent, so free imports can be generous | Import caps as the main paywall (the top complaint) |

## 10. Limitations

- **No hands-on testing.** I can't install mobile apps or create accounts. Extraction quality comes from one vendor test, reviews and claims. Optional follow-up for the owner: run the same 6–10 links through 3–4 competitors and Reelish, and add the results to the part 04 eval set.
- **Reddit wasn't reachable** (fetch refused; no threads in search). Trustpilot had no ReciMe page. Complaint themes rest on 40 App Store reviews without star ratings.
- **Samsung Food** official pages refused automated access; its row uses Samsung's own pages and search snippets.
- Some numbers came from tool summaries of long pages, not verbatim text: Pestle's monthly and lifetime prices, Gemini tokens per second. They're marked where they appear.
- App Store prices are US, and periods weren't always shown. Pricing changes often.
- No competitor performance (speed, reliability) was measured, apart from what Deglaze's test reports.
- **Spot-check:** 10 claims were re-read against their pages by a second fetch (MealClip, RecipeClip, Flavorish and Honeydew prices; Deglaze test rows; Pestle; Paprika; Gemini YouTube preview; OpenRouter `require_parameters`; Umami export). 9 were confirmed as written. The Paprika wording was corrected.

## 11. Master §4 checklist

- Products: ReciMe ✓, Deglaze ✓, Flavorish ✓, MealClip ✓, RecipeClip ✓, Paprika ✓, Pestle ✓, Samsung Food ✓ (partial: official site refused), Recipe Keeper ✓, newer competitors ✓ (§2.2–2.3).
- Investigate: extraction quality ✓ (§3.2, §5, test-based only), multimodal video ✓, mobile capture ✓, management and organization ✓, Cook Mode ✓, substitutions ✓, scaling ✓, search ✓, pricing ✓, App Store reviews ✓, Google Play reviews ✗ (the page returned no content), Reddit ✗ (not reachable).
- Pay attention to: all 11 items ✓ (§3.2).
- Open source: Tandoor ✓, Mealie ✓, recipe-scrapers ✓, multimodal frameworks ✓ (none adopted, §7), parsing and normalization ✓, semantic search ✓.
