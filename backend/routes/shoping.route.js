import express from "express";
import { isAtuhenticated } from "../middleware/auth.middleware.js";
import {
  addShoppingItem,
  checkedToPantry,
  clearCheckedItems,
  deleteShoppingItem,
  getShoppingItems,
  updateShoppingItem,
} from "../controllers/shopingListItem.controller.js";

const router = express.Router();

router.use(isAtuhenticated);
router.get("/", getShoppingItems);
router.post("/", addShoppingItem);
router.put("/:id", updateShoppingItem);
router.delete("/:id", deleteShoppingItem);
router.delete("/checked/clear", clearCheckedItems);
router.post("/checked/to-pantry", checkedToPantry);

export default router;
