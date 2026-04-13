import express from "express";
import { isAtuhenticated } from "../middleware/auth.middleware.js";
import {
  addMealIngredientsToShopping,
  addMealPlan,
  getMealPlans,
  removeMealPlan,
} from "../controllers/mealPlan.controller.js";

const router = express.Router();

router.use(isAtuhenticated);
router.get("/", getMealPlans);
router.post("/", addMealPlan);
router.delete("/:id", removeMealPlan);
router.post("/:id/add-to-shopping", addMealIngredientsToShopping);

export default router;
