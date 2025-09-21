// server.js
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// ---------- helpers ----------
function stubResponse({ timeLimit, skill, servings, diet } = {}) {
  return {
    recipes: [
      {
        title: "Stubbed Spinach & Cheddar Scramble",
        ready_in_minutes: Number(timeLimit) || 15,
        difficulty: skill || "beginner",
        servings: Number(servings) || 2,
        ingredients: [
          { item: "eggs", amount: "4" },
          { item: "spinach", amount: "2 cups" },
          { item: "cheddar", amount: "3/4 cup" },
          { item: "oil", amount: "1 tbsp" },
          { item: "salt", amount: "to taste" },
          { item: "pepper", amount: "to taste" }
        ],
        steps: [
          "Heat oil in a pan on medium.",
          "Wilt spinach 1–2 minutes.",
          "Add beaten eggs with salt and pepper; scramble softly.",
          "Fold in cheddar to melt and serve."
        ],
        nutrition_estimate: { kcal_per_serving: 320, protein_g: 22, carbs_g: 6, fat_g: 22 },
        tags: [diet || "vegetarian", "stovetop", "quick"],
        notes: "Falling back to stub due to model error (if any)."
      }
    ],
    shopping_suggestions: ["hot sauce", "tortillas"]
  };
}

// Generate one image for a recipe (returns a URL or data URL)
async function generateRecipeImage(openai, { title, ingredients }) {
  try {
    const ingList = (ingredients || []).map(i => i.item).join(", ");
    const prompt =
      `Photorealistic food photo of "${title}" made with ${ingList}. ` +
      `Plated, natural lighting, appetizing, shallow depth of field. ` +
      `No text, no people, no hands.`;

    const resp = await openai.images.generate({
      model: "gpt-image-1",
      prompt,
      size: "512x512",
      n: 1
    });

    const first = resp?.data?.[0];
    if (!first) return null;

    if (first.url) return first.url;
    if (first.b64_json) return `data:image/png;base64,${first.b64_json}`;
    return null;
  } catch (err) {
    console.error("image-gen error:", err?.message || err);
    return null;
  }
}

// ---------- routes ----------
app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/api/recipes", async (req, res) => {
  const {
    ingredients,
    diet,
    timeLimit,
    skill,
    servings,
    appliance,
    allergies,
    cuisine
  } = req.body || {};

  // No key? Just return the stub
  if (!process.env.OPENAI_API_KEY) {
    return res.json(stubResponse({ timeLimit, skill, servings, diet }));
  }

  // Load SDK
  let OpenAI, openai;
  try {
    OpenAI = require("openai");
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  } catch (e) {
    console.error("OpenAI SDK load error:", e?.message);
    return res.json(stubResponse({ timeLimit, skill, servings, diet }));
  }

  // Prompts
  const SYSTEM_PROMPT = `
You are a culinary assistant. Generate 2–4 practical recipes using only the provided ingredients plus common pantry items (salt, pepper, oil, basic spices).
Keep steps short and return STRICT JSON matching the schema.
If an ingredient is missing for safety (e.g., raw chicken but no heat source), warn in "notes".
`.trim();

  const SCHEMA = `
{
  "recipes": [
    {
      "title": "string",
      "ready_in_minutes": 0,
      "difficulty": "beginner | intermediate | advanced",
      "servings": 0,
      "ingredients": [{"item":"string","amount":"string"}],
      "steps": ["string"],
      "nutrition_estimate": {"kcal_per_serving": 0,"protein_g": 0,"carbs_g": 0,"fat_g": 0},
      "tags": ["string"],
      "notes": "string"
    }
  ],
  "shopping_suggestions": ["string"]
}
`.trim();

  const RULES = `
- Use ONLY the user's ingredients + pantry items by default.
- If an extra ingredient would massively improve the dish, include it under "shopping_suggestions", not in the recipe.
- Prefer 6–8 steps max. Fit within "Time limit" and "Appliance".
- Respect "Diet" and "Allergies". Scale to "Servings".
- Output VALID JSON ONLY. No backticks, no commentary.
`.trim();

  const userBlock = `
Ingredients: ${ingredients || ""}
Diet: ${diet || "none"}
Time limit: ${timeLimit || "none"}
Skill level: ${skill || "beginner"}
Servings: ${servings || 2}
Appliance: ${appliance || "any"}
Allergies: ${allergies || "none"}
Cuisine preference: ${cuisine || "none"}
`.trim();

  try {
    // 1) Get recipes as JSON
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.7,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userBlock },
        { role: "user", content: `Return ONLY JSON matching this schema:\n${SCHEMA}` },
        { role: "user", content: `Rules:\n${RULES}` }
      ],
      max_tokens: 900
    });

    const text = completion.choices?.[0]?.message?.content?.trim() || "{}";

    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error("JSON parse error:", e?.message);
      return res.json(stubResponse({ timeLimit, skill, servings, diet }));
    }

    // 2) Generate an image for each recipe (simple, no caching)
    if (Array.isArray(data?.recipes) && data.recipes.length) {
      await Promise.all(
        data.recipes.map(async (r) => {
          try {
            const url = await generateRecipeImage(openai, {
              title: r.title,
              ingredients: r.ingredients || []
            });
            if (url) r.image = url;
          } catch (e) {
            // ignore image failures; keep the recipe data
          }
        })
      );
    }

    return res.json(data);
  } catch (err) {
    console.error("OpenAI error:", {
      message: err?.message,
      status: err?.status || err?.response?.status,
      data: err?.response?.data || err?.data,
      code: err?.code
    });
    return res.json(stubResponse({ timeLimit, skill, servings, diet }));
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () =>
  console.log(`API listening on http://localhost:${PORT}`)
);
