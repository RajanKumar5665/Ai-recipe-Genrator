import mongoose from "mongoose";

const ingredientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  amount: String,
  unit: String,
});

const recipeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId,
       ref: "User", 
       required: true
       },
    name: { type: String,
       required: true,
        trim: true,
         maxlength: 100 
        },
    description: { type: String, 
      maxlength: 500
     },
    ingredients: [ingredientSchema],
    instructions: [{ type: String }],
    cuisine_type: { type: String, default: "Any" },
    dietary_info: [String],
    cook_time: { type: Number, min: 1 },
    servings: { type: Number, min: 1, max: 50 },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    nutrition: {
      calories: Number,
      protein: Number,
      carbs: Number,
      fat: Number,
    },
    is_ai_generated: { type: Boolean, default: false },
    rating: { type: Number, min: 1, max: 5, default: null },
  },
  { timestamps: true },
);

export default mongoose.model("Recipe", recipeSchema);
