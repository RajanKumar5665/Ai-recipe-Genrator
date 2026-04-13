import express from "express";
import { loginValidator, registerValidator, resetPasswordValidator } from "../validator/user.validator.js";
import { validate } from "../middleware/validation.middleware.js";
import { getCurrentUser, loginUser, registerUser, requestPasswordReset, resetPassword } from "../controllers/auth.controller.js";
import { isAtuhenticated } from "../middleware/auth.middleware.js";


const router = express.Router();

router.post("/register", registerValidator, validate, registerUser);
router.post("/login", loginValidator, validate, loginUser);

router.get("/me", isAtuhenticated, getCurrentUser);
router.post("/forget-password", requestPasswordReset);
router.post("/reset-password/:token", resetPasswordValidator, validate, resetPassword);

export default router;