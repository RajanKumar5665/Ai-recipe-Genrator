import mongoose from "mongoose";

const pantryItemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, default: "piece" },
    is_running_low: { type: Boolean, default: false },
    category: {
      type: String,
      enum: [
        "Vegetables",
        "Fruits",
        "Dairy",
        "Meat",
        "Grains",
        "Spices",
        "Other",
      ],
      default: "Other",
    },
    expiry_date: { type: Date, default: null },
  },
  { timestamps: true },
);

// Index for expiry queries
pantryItemSchema.index({ user: 1, expiry_date: 1 });

export default mongoose.model("PantryItem", pantryItemSchema);
