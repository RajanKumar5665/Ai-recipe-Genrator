import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },

    preferences: {
      type: {
        dietary_restrictions: {
          type: [String],
          default: [],
          enum: [
            "Vegetarian",
            "Vegan",
            "Gluten-Free",
            "Dairy-Free",
            "Keto",
            "Paleo",
          ],
        },
        allergies: {
          type: [String],
          default: [],
        },
        preferred_cuisines: {
          type: [String],
          default: [],
          enum: [
            "Any",
            "Rajasthani",
            "Bihari",
            "Bengali",
            "Hydrabadi",
            "Punjabi",
            "Gujarati",
            "Maharashtrian",
            "South Indian",
            "North Indian",
          ],
        },
        default_servings: {
          type: Number,
          default: 4,
        },
        measurement_unit: {
          type: String,
          enum: ["metric", "imperial"],
          default: "metric",
        },
      },
      default: {},
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
        return;
  }
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;
