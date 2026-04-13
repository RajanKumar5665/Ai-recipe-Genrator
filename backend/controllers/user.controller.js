import User from "../models/user.model.js";



export const updateProfile = async(req, res) =>{
     try {
         const {name, email, password} = req.body;
         const user = await User.findById(req.user.id);
         if(name) user.name = name;
         if(email) user.email = email;
         if(password) user.password = password;
         await user.save();
         res.status(200).json({
           success: true,
           data: user
         });
     } catch (error) {
         console.error("Error updating user profile:", error);
         res.status(500).json({
           success: false,
           message: "Server error",
         });
     }
}

// console.log(" updatePreferences API HIT");
export const updatePreferences = async (req, res) => {
  try {
    const {
      dietary_restrictions,
      allergies,
      preferred_cuisines,
      default_servings,
      measurement_unit,
    } = req.body;

    //   Check request body
    // console.log("BODY:", req.body);

    const user = await User.findById(req.user.id);

    //  Check user exists
    // console.log("USER BEFORE:", user?.preferences);

    // Apply updates
    if (dietary_restrictions !== undefined)
      user.preferences.dietary_restrictions = dietary_restrictions;

    if (allergies !== undefined)
      user.preferences.allergies = allergies;

    if (preferred_cuisines !== undefined)
      user.preferences.preferred_cuisines = preferred_cuisines;

    if (default_servings !== undefined)
      user.preferences.default_servings = default_servings;

    if (measurement_unit !== undefined)
      user.preferences.measurement_unit = measurement_unit;

    //  Check after update (memory)
    // console.log("AFTER UPDATE:", user.preferences);

    //  Check mongoose detection
    // console.log("Modified:", user.isModified("preferences"));

    // IMPORTANT FIX
    user.markModified("preferences");

    await user.save();

    //  Check DB after save
    const updated = await User.findById(user._id);
    // console.log("AFTER SAVE (DB):", updated.preferences);

    res.status(200).json({
      success: true,
      data: updated,
    });

  } catch (error) {
    console.error("Error updating user preferences:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const changePassword = async(req, res) =>{
     try {
        const userId = req.user.id; // middleware se aayega

    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "All fields required",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match",
      });
    }

    const user = await User.findById(userId).select("+password");

    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({
        message: "Current password incorrect",
      });
    }

    user.password = newPassword;

    await user.save(); //  auto hash

    res.json({
      success: true,
      message: "Password changed successfully",
    });
     } catch (error) {
        console.error("Error changing password:", error);
        res.status(500).json({
          success: false,
          message: "Server error",
        });
     }
}