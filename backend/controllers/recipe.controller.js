import Recipe from "../models/recipe.model.js";
import PantryItem from "../models/pantryItem.model.js";
import { generateRecipeFromInputs } from "../utils/aiHelper.js";

export const genrerateRecipe = async (req, res) => {
  try {
    const {
      ingredients = [],
      usePantry = false,
      dietary_restrictions = [],
      preferred_cuisines = "Any",
      servings = 2,
      cooking_time = "medium",
    } = req.body;

    let allIngredients = Array.isArray(ingredients) ? ingredients : [];
    if (usePantry) {
      const pantryItems = await PantryItem.find({ user: req.user.id }).select(
        "name",
      );
      allIngredients = [...allIngredients, ...pantryItems.map((i) => i.name)];
    }

    if (!allIngredients.length) {
      return res.status(400).json({
        success: false,
        message: "Please provide ingredients or enable pantry usage",
      });
    }

    const generated = await generateRecipeFromInputs({
      ingredients: allIngredients,
      dietary_restrictions,
      preferred_cuisines,
      servings,
      cooking_time,
    });

    return res.status(200).json({ success: true, data: generated });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error generating recipe" });
  }
};

export const createRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.create({ ...req.body, user: req.user.id });
    return res.status(201).json({ success: true, data: recipe });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error creating recipe" });
  }
};

export const getRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    return res
      .status(200)
      .json({ success: true, count: recipes.length, data: recipes });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error fetching recipes" });
  }
};

export const getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findOne({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!recipe) {
      return res
        .status(404)
        .json({ success: false, message: "Recipe not found" });
    }
    return res.status(200).json({ success: true, data: recipe });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error fetching recipe" });
  }
};

export const updateRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true, runValidators: true },
    );
    if (!recipe) {
      return res
        .status(404)
        .json({ success: false, message: "Recipe not found" });
    }
    return res.status(200).json({ success: true, data: recipe });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error updating recipe" });
  }
};

export const deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!recipe) {
      return res
        .status(404)
        .json({ success: false, message: "Recipe not found" });
    }
    return res
      .status(200)
      .json({ success: true, message: "Recipe deleted successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error deleting recipe" });
  }
};
