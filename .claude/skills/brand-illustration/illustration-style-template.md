# Illustration Style Guide — Template

Copy this file to `brand_assets/illustration-style.md` and fill in each section.
The `brand-illustration` skill reads `brand_assets/illustration-style.md` at runtime.
This template file is never read by the skill — it is for setup only.

---

## Overall Style

Describe the visual language of your illustrations. Consider:
- Rendering approach: flat vector, soft gradients, painterly, line art, geometric, etc.
- Line weight: thick outlines, hairlines, no outlines at all
- Level of detail: minimal/iconic vs. detailed/rich
- Overall warmth/temperature of the palette

Example:
> Clean flat-vector with subtle radial gradients. Rounded, friendly shapes. Moderate line weight
> with soft edges. Warm and approachable — feels like a modern fintech app, not a bank.

**Your style:**
> [Fill in here]

---

## Character Style

If your illustrations include people or characters, describe them. Skip this section if your brand uses abstract or object-only illustrations.

- Figure style: simple silhouettes, cartoon, semi-realistic, geometric shapes
- Face detail: expressive with full features, minimal dot-eyes, no faces
- Body proportions: normal, slightly stylized, chibi/small
- Diversity: default diverse representation, specific ethnicities, etc.
- Expression range: upbeat/positive only, full range of emotions

Example:
> Simple rounded figures with expressive faces (full features, soft lines). Slightly stylized
> proportions — heads a bit larger than realistic. Default diverse representation across skin
> tones and hair types. Expressions lean upbeat and confident.

**Your character style:**
> [Fill in here]

---

## Brand Color Usage

Reference the exact token values from `brand_assets/design-tokens.md`. Tell the model how colors should appear in illustrations.

Example:
> Primary brand red (oklch(0.553 0.218 27) ≈ #C0392B): appears as accent color on clothing,
> objects, or UI elements in the scene — never as the dominant fill.
> Backgrounds and large fills: warm off-whites and light grays matching --background and --card tokens.
> Positive/success accents: soft green matching --success token for charts-up moments.
> Avoid: electric blues, purples, cold corporate grays, or colors not in the design token palette.

**Your color usage:**
> [Fill in here]

---

## Setting / Context

Describe the environments and objects that appear in your illustrations. This shapes the scenes the model generates.

Example:
> Modern, tidy home office or living space. Smartphones and laptops showing financial
> dashboards. Charts trending upward. Simple objects: piggy banks, wallets, coins, envelopes.
> Light and airy spaces — natural light, minimal clutter. No stock-photography clichés.

**Your setting/context:**
> [Fill in here]

---

## Mood / Tone

Describe the emotional register the illustrations should convey.

Example:
> Optimistic and empowering. Confident but not intimidating. Personal and human — feels
> like a friend helping you manage money, not an institution. Warm, never cold or clinical.

**Your mood/tone:**
> [Fill in here]

---

## Avoid

List what the model should explicitly NOT include or do. Be specific.

Example:
> No dark, moody, or dramatic lighting. No photorealistic rendering. No overly complex
> or cluttered scenes. No purple or blue as primary colors. No generic stock-photo
> poses (crossed arms, thumbs up). No text or legible UI elements within the illustration.

**Your avoid list:**
> [Fill in here]

---

## Aesthetic Reference

Name existing brands, design systems, or illustrators whose style is close to your target. The model uses these as anchors.

Example:
> Similar to Mailchimp's character illustrations but cleaner and more modern. Stripe's
> illustration tone — professional but human. Headspace's warmth and geometric simplicity.

**Your aesthetic reference:**
> [Fill in here]
