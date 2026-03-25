---
name: brand-illustration
description: Use when someone asks to generate a brand-consistent illustration, character, or decorative image asset for use in a UI component or page. Calls the kie.ai Nano Banana 2 image generation API and saves a PNG to static/illustrations/. Do not invoke for component scaffolding alone — only when an illustration or image asset is explicitly needed.
argument-hint: [description of what to illustrate]
allowed-tools: Bash(curl *), Bash(mkdir *), Bash(sleep *), Read
---

## What This Skill Does

Generates a brand-consistent PNG illustration using the kie.ai Nano Banana 2 API and saves it to `static/illustrations/`. Returns the SvelteKit-compatible file path (`/illustrations/filename.png`) to the main context for immediate use in component code.

This skill generates the image only. Component scaffolding happens in the main conversation using the returned path.

**API cost notice**: Each invocation makes a paid external API call. Only invoke when an illustration asset is explicitly requested.

---

## Step 1: Prerequisites Check

Run the following checks before any generation. Halt immediately if either fails.

**Check 1 — API key:**
```bash
echo $KIE_AI_API_KEY
```
If the output is empty, stop and tell the user:
> `KIE_AI_API_KEY` is not set. Add it to your shell environment or `.env` file before running this skill.

**Check 2 — Brand style guide:**
Read `brand_assets/illustration-style.md`. If the file does not exist, stop and tell the user:
> `brand_assets/illustration-style.md` is missing. Copy the template from `.claude/skills/brand-illustration/illustration-style-template.md` to `brand_assets/illustration-style.md` and fill it in before running this skill.

**Check 3 — Design tokens (for color extraction):**
Read `brand_assets/design-tokens.md` and extract the values for: `--brand`, `--background`, `--success`. Hold these in context for Step 3.

---

## Step 2: Resolve Output Path

The user's request is: `$ARGUMENTS`

1. Derive a short kebab-case filename from the request (max 40 characters, no special characters, no spaces).
   Example: "person celebrating at desk" → `person-celebrating-desk`

2. Append a timestamp to avoid collisions:
   ```bash
   TIMESTAMP=$(date +%Y%m%d-%H%M%S)
   FILENAME="<derived-name>-$TIMESTAMP"
   OUTPUT_PATH="static/illustrations/$FILENAME.png"
   ```

3. Create the output directory:
   ```bash
   mkdir -p static/illustrations
   ```

---

## Step 3: Build the API Prompt

Construct the final prompt string by combining all five sections below in order. Keep the total under 1500 characters.

**Section A — Style anchor** (from `illustration-style.md`):
> "[Overall Style field]. [Character Style field, if the request involves a person or character]."

**Section B — Scene description** (from `$ARGUMENTS`):
Rephrase the user's request as a concrete, specific visual scene. Describe what is in frame, what is happening, position, and angle. Be precise — the model performs better with specific descriptions than vague ones.

**Section C — Brand color guidance** (from design tokens):
> "Color palette: warm off-white backgrounds matching --background token. Brand red accents ([--brand value] — a warm crimson) used sparingly. Soft green [--success value] for positive-sentiment moments. Avoid blues, purples, cold grays, and dark backgrounds."

**Section D — Avoid block** (from `illustration-style.md` → Avoid section):
> "Do not include: [Avoid field content]."

**Section E — Technical output spec**:
> "PNG format. Clean, well-defined edges suitable for compositing on white or light card backgrounds. No watermarks, no signatures, no UI chrome."

Combine all five sections into one `PROMPT` variable.

---

## Step 4: Choose Aspect Ratio

Select based on the context described in `$ARGUMENTS`:

| Context | Ratio |
|---------|-------|
| Portrait character / side panel | `9:16` |
| Square avatar / icon illustration | `1:1` |
| Wide banner / landscape scene | `16:9` |
| Default / unclear | `1:1` |

---

## Step 5: Submit Image Generation Task

Run this curl command. Replace `<PROMPT>` with the constructed prompt and `<ASPECT_RATIO>` with the chosen ratio.

```bash
TASK_RESPONSE=$(curl -s -X POST "https://api.kie.ai/api/v1/jobs/createTask" \
  -H "Authorization: Bearer $KIE_AI_API_KEY" \
  -H "Content-Type: application/json" \
  -d "{
    \"model\": \"nano-banana-2\",
    \"prompt\": \"<PROMPT>\",
    \"aspect_ratio\": \"<ASPECT_RATIO>\",
    \"resolution\": \"1K\",
    \"output_format\": \"PNG\"
  }")

echo "API response: $TASK_RESPONSE"

TASK_ID=$(echo "$TASK_RESPONSE" | grep -o '"taskId":"[^"]*"' | cut -d'"' -f4)
echo "Task ID: $TASK_ID"
```

If `TASK_ID` is empty after parsing, halt and show the raw `$TASK_RESPONSE` to the user for debugging.

---

## Step 6: Poll for Completion

Check task status every 5 seconds. Timeout after 36 attempts (3 minutes total).

```bash
ATTEMPTS=0
MAX_ATTEMPTS=36
STATE="waiting"

while [ "$STATE" != "success" ] && [ "$STATE" != "fail" ] && [ $ATTEMPTS -lt $MAX_ATTEMPTS ]; do
  sleep 5
  POLL_RESPONSE=$(curl -s "https://api.kie.ai/api/v1/jobs/recordInfo?taskId=$TASK_ID" \
    -H "Authorization: Bearer $KIE_AI_API_KEY")

  STATE=$(echo "$POLL_RESPONSE" | grep -o '"state":"[^"]*"' | cut -d'"' -f4)
  ATTEMPTS=$((ATTEMPTS + 1))
  echo "Attempt $ATTEMPTS/$MAX_ATTEMPTS — state: $STATE"
done
```

After the loop:
- If `STATE` is `fail`: halt and show the raw `$POLL_RESPONSE` to the user.
- If `ATTEMPTS` reached `MAX_ATTEMPTS` without `success`: halt with a timeout message and suggest retrying.
- If `STATE` is `success`: continue to Step 7.

---

## Step 7: Download and Save the PNG

The success response contains a `resultJson` field which is a **stringified JSON string** (JSON inside JSON). Extract the image URL from it:

```bash
# resultJson is a stringified JSON string — extract the URL from within it
IMAGE_URL=$(echo "$POLL_RESPONSE" | grep -o '"resultUrls":\["[^"]*"' | grep -o 'https://[^"]*')

echo "Downloading from: $IMAGE_URL"

curl -s -L "$IMAGE_URL" -o "$OUTPUT_PATH"
```

Verify the file saved correctly:
```bash
if [ ! -s "$OUTPUT_PATH" ]; then
  echo "ERROR: File was not saved or is empty at $OUTPUT_PATH"
  echo "Image URL was: $IMAGE_URL"
  exit 1
fi

echo "Saved: $OUTPUT_PATH ($(wc -c < "$OUTPUT_PATH") bytes)"
```

---

## Step 8: Return Path to Main Context

Output the following so the main conversation can immediately use the result:

```
Illustration generated successfully.

File saved:     static/illustrations/<filename>.png
SvelteKit path: /illustrations/<filename>.png

Use in a Svelte component:
<img src="/illustrations/<filename>.png" alt="[describe the illustration content]" />
```

The main conversation should now proceed with component scaffolding using this path.

---

## Error Reference

| Scenario | Action |
|----------|--------|
| `KIE_AI_API_KEY` not set | Halt, show setup instructions |
| `brand_assets/illustration-style.md` missing | Halt, point to template file |
| API returns no `taskId` | Show raw response, halt |
| Poll state is `fail` | Show raw poll response, halt |
| Poll times out (36 attempts) | Report timeout, suggest retrying with a more specific prompt |
| Downloaded file is empty | Report failure, show image URL for manual debugging |

---

## Notes

- Never log or display the value of `$KIE_AI_API_KEY`.
- SvelteKit serves all files under `static/` at the root URL: `static/illustrations/foo.png` → `/illustrations/foo.png`.
- Consider adding `static/illustrations/` to `.gitignore` to avoid committing generated assets.
- Resolution is `1K` by default. For hero or splash images, change to `2K` — note this increases generation time and cost.
- If the result is unsatisfactory, invoke `/brand-illustration` again with a more specific `$ARGUMENTS` description. There is no review loop by design.
- For reference: supporting template at `.claude/skills/brand-illustration/illustration-style-template.md`.
