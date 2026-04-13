import express from "express";
import { isAtuhenticated } from "../middleware/auth.middleware.js";
import {
  createRecipe,
  deleteRecipe,
  genrerateRecipe,
  getRecipeById,
  getRecipes,
  updateRecipe,
} from "../controllers/recipe.controller.js";

const router = express.Router();

router.use(isAtuhenticated);
router.post("/generate", genrerateRecipe);
router.get("/", getRecipes);
router.post("/", createRecipe);
router.get("/:id", getRecipeById);
router.put("/:id", updateRecipe);
router.delete("/:id", deleteRecipe);

export default router;
