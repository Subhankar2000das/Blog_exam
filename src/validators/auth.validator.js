const Joi = require("joi");

const register = Joi.object({
  name: Joi.string()
    .trim()
    .min(3)
    .max(50)
    .required()
    .messages({
      "string.empty": "Name is required.",
      "string.min": "Name must be at least 3 characters.",
      "string.max": "Name must not exceed 50 characters.",
      "any.required": "Name is required.",
    }),

  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({
      "string.empty": "Email is required.",
      "string.email": "Please enter a valid email.",
      "any.required": "Email is required.",
    }),

  password: Joi.string()
    .min(6)
    .max(30)
    .required()
    .messages({
      "string.empty": "Password is required.",
      "string.min": "Password must be at least 6 characters.",
      "string.max": "Password must not exceed 30 characters.",
      "any.required": "Password is required.",
    }),

    confirmPassword: Joi.any()
    .valid(Joi.ref("password"))
    .required()
    .messages({
      "any.only": "Passwords do not match.",
      "any.required": "Confirm password is required.",
    }),
});

const login = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({
      "string.empty": "Email is required.",
      "string.email": "Please enter a valid email.",
      "any.required": "Email is required.",
    }),

  password: Joi.string()
    .required()
    .messages({
      "string.empty": "Password is required.",
      "any.required": "Password is required.",
    }),

});

const updateProfile = Joi.object({
  name: Joi.string()
    .trim()
    .min(3)
    .max(50)
    .required()
    .messages({
      "string.empty": "Name is required.",
      "string.min": "Name must be at least 3 characters.",
      "string.max": "Name must not exceed 50 characters.",
      "any.required": "Name is required.",
    }),

  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({
      "string.empty": "Email is required.",
      "string.email": "Please enter a valid email.",
      "any.required": "Email is required.",
    }),
});

const updatePassword = Joi.object({
  currentPassword: Joi.string()
    .required()
    .messages({
      "string.empty": "Current password is required.",
      "any.required": "Current password is required.",
    }),

  newPassword: Joi.string()
    .min(6)
    .max(30)
    .required()
    .messages({
      "string.empty": "New password is required.",
      "string.min": "New password must be at least 6 characters.",
      "string.max": "New password must not exceed 30 characters.",
      "any.required": "New password is required.",
    }),

  confirmPassword: Joi.any()
    .valid(Joi.ref("newPassword"))
    .required()
    .messages({
      "any.only": "Passwords do not match.",
      "any.required": "Confirm password is required.",
    }),
});

module.exports = {
  register,
  login,
  updateProfile,
  updatePassword,
};