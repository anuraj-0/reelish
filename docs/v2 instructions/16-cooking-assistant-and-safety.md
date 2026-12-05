# 16 — Contextual AI cooking assistant and cooking safety

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §5.7 (Phase 2)
>
> **Priority (§16):** P1 — "Contextual AI cooking assistant."
>
> **Architecture (`architecture.md`, wins over S4):** §2, §5 (Cooking assistant), §7, §9, §10, §11, §12, §16 (Level 4), §17, §20
>
> **Build after (suggested, not from the master):** 12, 15
>
> **Also follow:** the shared docs `S1`–`S6` (they apply to every part).

### Phase 2: Intelligent cooking experience

#### 5.7 Contextual AI cooking assistant

Build an assistant that understands the current recipe and cooking session.

It should be able to answer questions such as:

- What should this look like?
- Why is my sauce too thick?
- Can I use milk instead of cream?
- What does folding mean?
- How do I know when the onions are ready?
- I accidentally added too much water. What should I do?
- I do not have an oven. Is there an alternative?
- What ingredients do I need to prepare next?

The assistant should understand:

- Original recipe.
- Active recipe adaptation.
- Current cooking step.
- Previous cooking steps.
- Relevant ingredient quantities.
- Available equipment.
- Active timers.
- User preferences.
- Relevant previous conversation.

Retrieve only the context necessary to answer the question.

Keep responses concise, actionable and appropriate for someone actively cooking.

Do not allow ordinary assistant responses to silently modify recipes, cooking progress or timers.

For state-changing actions, use typed tools and explicit confirmation where appropriate.

Suggested tools include:

- `get_current_recipe`
- `get_current_step`
- `get_ingredient_details`
- `get_source_evidence`
- `get_cooking_session`
- `suggest_substitution`
- `propose_recipe_adaptation`
- `set_timer`
- `get_active_timers`
- `update_cooking_step`
- `save_recipe_note`

These are suggested boundaries, not mandatory names.

#### Cooking safety

Implement appropriate safeguards for:

- Food allergies.
- Cross-contamination.
- Raw meat and poultry.
- Unsafe cooking temperatures.
- Food spoilage.
- Storage and reheating.
- Unsafe equipment usage.
- Ingredient toxicity.

Do not infer food safety from appearance alone.

Do not claim that a photograph establishes internal temperature or doneness.

Distinguish user preferences from medical restrictions and allergies.

Never guarantee an ingredient substitution is allergen-free without sufficient evidence.

Use authoritative food safety references where necessary.

## Analytics events for this part (from §11)

- Cooking assistant used.
