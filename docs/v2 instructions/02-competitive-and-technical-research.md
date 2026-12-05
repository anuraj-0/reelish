# 02 — Competitive and technical research

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §4
>
> **Priority (§16):** not listed in §16; §17 says to do this after discovery
>
> **Architecture (`architecture.md`, wins over S4):** §2, §20 (framework research from §1 is step F1, right after this part)
>
> **Build after (suggested, not from the master):** 01
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

## 4. Competitive and technical research

Investigate the following products before finalizing implementation decisions:

- ReciMe — https://www.recime.app/
- Deglaze — https://www.deglaze.app/
- Flavorish — https://www.flavorish.ai/
- MealClip — https://mealclip.com/
- RecipeClip — https://recipeclip.app/
- Paprika — https://www.paprikaapp.com/
- Pestle — https://pestlechef.app/
- Samsung Food
- Recipe Keeper
- Any newer, relevant competitors discovered during research.

Investigate:

- Recipe extraction quality.
- Multimodal video understanding.
- Mobile recipe capture workflows.
- Recipe management and organization.
- Cooking mode UX.
- Ingredient substitutions.
- Recipe scaling.
- Search and discovery.
- Pricing and subscription restrictions.
- App Store and Google Play reviews.
- Reddit complaints and feature requests.

Pay particular attention to:

- Missing or incorrect ingredients.
- Hallucinated quantities.
- Incomplete instructions.
- Imports that depend excessively on captions.
- Poor handling of silent cooking videos.
- Difficulty finding saved recipes.
- Lack of step-specific timers.
- Inconsistent recipe scaling.
- Subscription lock-in.
- Poor portability and export options.
- The gap between saving a recipe and actually cooking it.

Investigate relevant open-source repositories, including:

- Tandoor Recipes
- Mealie
- Recipe Scrapers
- Relevant multimodal extraction frameworks
- Recipe parsing and ingredient normalization libraries
- Semantic search and retrieval frameworks

Assess their architecture, licenses, maintainability and suitability before adopting anything.

Use current official documentation and credible engineering resources for architectural decisions. Treat competitor-published benchmarks as potentially biased.

Do not blindly copy competitor implementations or interfaces.
