import axios from "axios";

const buildFallbackRecipe = ({
  ingredients = [],
  dietary_restrictions = [],
  preferred_cuisines = "Any",
  servings = 2,
  cooking_time = "medium",
}) => {
  const cleanIngredients = ingredients.filter(Boolean).slice(0, 8);
  const main = cleanIngredients[0] || "Mixed Veg";
  const cuisine = preferred_cuisines || "Any";

  const cookTimeMap = {
    quick: { prep: 10, cook: 15 },
    medium: { prep: 15, cook: 30 },
    long: { prep: 20, cook: 50 },
  };

  const timings = cookTimeMap[cooking_time] || cookTimeMap.medium;

  return {
    name: `${cuisine === "Any" ? "" : `${cuisine} `}${main} Delight`.trim(),
    description: `A simple ${cuisine} style dish generated from your selected ingredients.`,
    ingredients: cleanIngredients.map((name) => ({
      name,
      amount: "1",
      unit: "cup",
    })),
    instructions: [
      "Prepare and wash all ingredients.",
      "Heat oil in a pan and add aromatic base ingredients.",
      "Add the main ingredients and cook on medium heat.",
      "Season to taste and simmer until cooked.",
      "Serve hot and enjoy.",
    ],
    cuisine_type: cuisine,
    cuisineType: cuisine,
    dietary_info: dietary_restrictions,
    dietaryTags: dietary_restrictions,
    prepTime: timings.prep,
    cookTime: timings.cook,
    cook_time: timings.prep + timings.cook,
    servings,
    difficulty: cooking_time === "quick" ? "easy" : cooking_time === "long" ? "hard" : "medium",
    nutrition: {
      calories: 350,
      protein: 12,
      carbs: 40,
      fat: 14,
      fats: 14,
      fiber: 6,
    },
    cookingTips: ["Taste and adjust seasoning at the end.", "Use fresh ingredients for better flavor."],
    is_ai_generated: true,
  };
};

const parseGeminiJson = (rawText) => {
  const text = rawText
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  return JSON.parse(text);
};

export const generateRecipeFromInputs = async (payload) => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GEMINIA_API_KEY;
  if (!apiKey) {
    return buildFallbackRecipe(payload);
  }

  const { ingredients = [], dietary_restrictions = [], preferred_cuisines = "Any", servings = 2, cooking_time = "medium" } = payload;

  const prompt = `
Generate one cooking recipe in valid JSON only (no markdown).

Inputs:
- ingredients: ${JSON.stringify(ingredients)}
- dietary_restrictions: ${JSON.stringify(dietary_restrictions)}
- preferred_cuisine: ${preferred_cuisines}
- servings: ${servings}
- cooking_time_preference: ${cooking_time}

Return EXACT JSON shape:
{
  "name": "string",
  "description": "string",
  "ingredients": [{ "name": "string", "amount": "string", "unit": "string" }],
  "instructions": ["string"],
  "cuisine_type": "string",
  "cuisineType": "string",
  "dietary_info": ["string"],
  "dietaryTags": ["string"],
  "prepTime": 10,
  "cookTime": 20,
  "cook_time": 30,
  "servings": 2,
  "difficulty": "easy|medium|hard",
  "nutrition": { "calories": 300, "protein": 10, "carbs": 35, "fat": 12, "fats": 12, "fiber": 5 },
  "cookingTips": ["string"],
  "is_ai_generated": true
}
`;

  try {
    const response = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent",
      {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 1200 },
      },
      {
        params: { key: apiKey },
        headers: { "Content-Type": "application/json" },
      },
    );

    const rawText =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    if (!rawText) {
      return buildFallbackRecipe(payload);
    }

    const parsed = parseGeminiJson(rawText);
    return {
      ...parsed,
      is_ai_generated: true,
      cuisineType: parsed.cuisineType || parsed.cuisine_type || preferred_cuisines,
      cuisine_type: parsed.cuisine_type || parsed.cuisineType || preferred_cuisines,
      dietaryTags: parsed.dietaryTags || parsed.dietary_info || dietary_restrictions,
      dietary_info: parsed.dietary_info || parsed.dietaryTags || dietary_restrictions,
    };
  } catch (error) {
    return buildFallbackRecipe(payload);
  }
};
