import mongoose from "mongoose";

const shoppingSchema = new mongoose.Schema({
       user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
       },
       ingredient_name: {
        type: String,
        required: true,
        trim: true,
       },
       quantity: {
        type: Number,
        required: true,
       },
         unit: {
        type: String,
        required: true,
       },
       category: {
        type: String,
        default: "Other",
       },
       is_checked: {
        type: Boolean,
        default: false,
       },
       from_meal_plan: {
        type: Boolean,
        default: false,
       }
       
},{timestamps: true});

export default mongoose.model("ShoppingListItem", shoppingSchema);