import ShoppingListItem from "../models/shopingListItem.model.js";
import PantryItem from "../models/pantryItem.model.js";

export const getShoppingItems = async (req, res) => {
  try {
    const items = await ShoppingListItem.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    return res
      .status(200)
      .json({ success: true, count: items.length, data: items });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error fetching shopping list" });
  }
};

export const addShoppingItem = async (req, res) => {
  try {
    const item = await ShoppingListItem.create({
      ...req.body,
      user: req.user.id,
    });
    return res.status(201).json({ success: true, data: item });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error adding shopping item" });
  }
};

export const updateShoppingItem = async (req, res) => {
  try {
    const item = await ShoppingListItem.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true, runValidators: true },
    );
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    }
    return res.status(200).json({ success: true, data: item });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error updating shopping item" });
  }
};

export const deleteShoppingItem = async (req, res) => {
  try {
    const item = await ShoppingListItem.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    }
    return res
      .status(200)
      .json({ success: true, message: "Item deleted successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error deleting shopping item" });
  }
};

export const clearCheckedItems = async (req, res) => {
  try {
    const result = await ShoppingListItem.deleteMany({
      user: req.user.id,
      is_checked: true,
    });
    return res.status(200).json({
      success: true,
      message: "Checked items cleared",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error clearing checked items" });
  }
};

export const checkedToPantry = async (req, res) => {
  try {
    const checkedItems = await ShoppingListItem.find({
      user: req.user.id,
      is_checked: true,
    });
    if (!checkedItems.length) {
      return res
        .status(400)
        .json({ success: false, message: "No checked items found" });
    }

    const pantryDocs = checkedItems.map((item) => ({
      user: req.user.id,
      name: item.ingredient_name,
      quantity: item.quantity,
      unit: item.unit,
      category: item.category || "Other",
    }));
    await PantryItem.insertMany(pantryDocs);
    await ShoppingListItem.deleteMany({ user: req.user.id, is_checked: true });

    return res.status(200).json({
      success: true,
      message: "Checked items moved to pantry",
      count: pantryDocs.length,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Error moving items to pantry" });
  }
};
