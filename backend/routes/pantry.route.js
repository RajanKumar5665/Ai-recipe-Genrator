import express from "express";
import { isAtuhenticated } from "../middleware/auth.middleware.js";
import {
  addPantryItem,
  deletePantryItem,
  getPantryItems,
  getPantryStats,
  updatePantryItem,
} from "../controllers/pantry.controller.js";

const router = express.Router();

router.use(isAtuhenticated);
router.get("/", getPantryItems);
router.get("/stats", getPantryStats);
router.post("/", addPantryItem);
router.put("/:id", updatePantryItem);
router.delete("/:id", deletePantryItem);

export default router;
