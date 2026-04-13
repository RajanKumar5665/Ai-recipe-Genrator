import mongoose from "mongoose";

const mealPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recipe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Recipe",
      required: true,
    },
    meal_date: { type: Date, required: true },
    meal_type: {
      type: String,
      enum: ["breakfast", "lunch", "dinner"],
      required: true,
    },
    servings: { type: Number, default: 1, min: 1 },
    notes: { type: String, maxlength: 200, default: "" },
  },
  { timestamps: true },
);

// Prevent duplicate meal slot per user per day
mealPlanSchema.index({ user: 1, meal_date: 1, meal_type: 1 }, { unique: true });

export default mongoose.model("MealPlan", mealPlanSchema);
