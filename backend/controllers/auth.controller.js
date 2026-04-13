import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { transporter } from "../utils/mail.js";


const genrateToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

export const  registerUser = async(req, res) => {
  try {
    const { name, email, password, preferences } = req.body;
    //valoidate input
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    const exitingUser = await User.findOne({ email });
    if (exitingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }
    //create user
    const user = await User.create({ 
      name,
      email,
      password,
      preferences,  // this is optional field
    });

     const token = genrateToken(user);
    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        preferences: user.preferences,
      },
    });
    
  } catch (error) {
    console.error("Error in registerUser:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const loginUser = async(req, res) => {
  try {
    const { email, password } = req.body;
    if(!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }
    const user = await User.findOne({ email });
    if(!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    const isMatch = await user.comparePassword(password);
    if(!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }
        const token = genrateToken(user);
    res.status(200).json({
      success: true,
      message: "Login successful",
        data: { 
            _id: user._id,
            name: user.name,
            email: user.email,
            preferences: user.preferences,
            token,
        },
    });
  }catch (error) {
    console.error("Error in loginUser:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const logoutUser = async(req, res) => {
  // for JWT we can't invalidate token on server side, we can only delete it from client side
  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

export const getCurrentUser = async(req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if(!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    res.status(200).json({
      success: true,
      data: user,
    });
  }catch (error) {
    console.error("Error in getCurrentUser:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

export const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Please provide email",
      });
    }

    const user = await User.findOne({ email });

    // security (same response always)
    if (!user) {
      return res.json({
        success: true,
        message: "If account exists, reset link sent",
      });
    }

    // generate token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // hash token
    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    await user.save();

    //  link (Point to Frontend URL instead of Backend/5000)
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;

    //  email
    await transporter.sendMail({
      to: user.email,
      subject: "Password Reset",
      text: `Reset your password: ${resetUrl}`,
    });

    res.status(200).json({
      success: true,
      message: "If account exists, reset link sent",
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired token",
      });
    }

    user.password = password;

    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save(); //  hash automatically

    res.status(200).json({
      success: true,
      message: "Password reset successful",
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};