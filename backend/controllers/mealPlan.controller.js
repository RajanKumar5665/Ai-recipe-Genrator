import MealPlan from "../models/mealPlan.model.js";
import ShoppingListItem from "../models/shopingListItem.model.js";

export const getMealPlans = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = { user: req.user.id };

    if (startDate || endDate) {
      filter.meal_date = {};
      if (startDate) filter.meal_date.$gte = new Date(startDate);
      if (endDate) filter.meal_date.$lte = new Date(endDate);
    }

    const meals = await MealPlan.find(filter)
      .populate("recipe", "name")
      .sort({ meal_date: 1 });
    return res
      .status(200)
      .json({ success: true, count: meals.length, data: meals });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error fetching meal plans" });
  }
};

export const addMealPlan = async (req, res) => {
  try {
    const meal = await MealPlan.create({ ...req.body, user: req.user.id });
    const populated = await meal.populate("recipe", "name");
    return res.status(201).json({ success: true, data: populated });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Meal slot already exists for this day",
      });
    }
    return res
      .status(500)
      .json({ success: false, message: "Error creating meal plan" });
  }
};

export const removeMealPlan = async (req, res) => {
  try {
    const meal = await MealPlan.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!meal) {
      return res
        .status(404)
        .json({ success: false, message: "Meal plan not found" });
    }
    return res
      .status(200)
      .json({ success: true, message: "Meal removed successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error removing meal plan" });
  }
};

export const addMealIngredientsToShopping = async (req, res) => {
  try {
    const meal = await MealPlan.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).populate("recipe");
    if (!meal || !meal.recipe) {
      return res
        .status(404)
        .json({ success: false, message: "Meal or recipe not found" });
    }

    const items = (meal.recipe.ingredients || []).map((ing) => ({
      user: req.user.id,
      ingredient_name: ing.name,
      quantity: Number(ing.amount) || 1,
      unit: ing.unit || "piece",
      category: "Other",
      from_meal_plan: true,
    }));

    if (items.length) {
      await ShoppingListItem.insertMany(items);
    }

    return res.status(200).json({
      success: true,
      message: "Ingredients added to shopping list",
      count: items.length,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error adding ingredients to shopping list",
    });
  }
};
