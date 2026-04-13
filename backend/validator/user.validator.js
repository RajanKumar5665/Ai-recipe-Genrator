import { body } from "express-validator";

//  REGISTER VALIDATOR
export const registerValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Enter a valid email")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6, max: 20 })
    .withMessage("Password must be 6-20 characters")
    .matches(/[A-Z]/)
    .withMessage("Must contain at least 1 uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Must contain at least 1 lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Must contain at least 1 number")
    .matches(/[@$!%*?&]/)
    .withMessage("Must contain at least 1 special character"),
];


//  LOGIN VALIDATOR
export const loginValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Enter valid email"),

  body("password")
    .notEmpty()
    .withMessage("Password is required"),
];


//  RESET PASSWORD VALIDATOR
export const resetPasswordValidator = [
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6, max: 20 })
    .withMessage("Password must be 6-20 characters")
    .matches(/[A-Z]/)
    .withMessage("Must contain 1 uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Must contain 1 lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Must contain 1 number")
    .matches(/[@$!%*?&]/)
    .withMessage("Must contain 1 special character"),

  body("confirmPassword")
    .notEmpty()
    .withMessage("Confirm password is required")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match"),
];

export const changePasswordValidator = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),

  body("newPassword")
   .notEmpty()
    .withMessage("New Password is required")
    .isLength({ min: 6, max: 20 })
    .withMessage("Password must be 6-20 characters")
    .matches(/[A-Z]/)
    .withMessage("Must contain 1 uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Must contain 1 lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Must contain 1 number")
    .matches(/[@$!%*?&]/)
    .withMessage("Must contain 1 special character"),

  body("confirmPassword")
    .notEmpty()
    .withMessage("Confirm password is required")
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage("Passwords do not match"),
];