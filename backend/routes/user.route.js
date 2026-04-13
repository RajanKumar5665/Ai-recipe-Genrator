import express from "express";
import { isAtuhenticated } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validation.middleware.js";
import { changePassword, updatePreferences, updateProfile } from "../controllers/user.controller.js";
import { changePasswordValidator } from "../validator/user.validator.js";

const router = express.Router();



router.put('/profile', isAtuhenticated, updateProfile);

router.put('/preferences', isAtuhenticated, updatePreferences);

router.put('/change-password', isAtuhenticated,changePasswordValidator, validate, changePassword);



export default router;
