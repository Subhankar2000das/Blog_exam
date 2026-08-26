const Joi = require("joi");

const createBlog = Joi.object({
  title: Joi.string()
    .trim()
    .min(3)
    .max(150)
    .required()
    .messages({
      "string.empty": "Blog title is required.",
      "string.min": "Blog title must be at least 3 characters.",
      "string.max": "Blog title must not exceed 150 characters.",
      "any.required": "Blog title is required.",
    }),

  content: Joi.string()
    .trim()
    .min(10)
    .required()
    .messages({
      "string.empty": "Blog content is required.",
      "string.min": "Blog content must be at least 10 characters.",
      "any.required": "Blog content is required.",
    }),
});

const updateBlog = Joi.object({
  title: Joi.string()
    .trim()
    .min(3)
    .max(150)
    .required()
    .messages({
      "string.empty": "Blog title is required.",
      "string.min": "Blog title must be at least 3 characters.",
      "string.max": "Blog title must not exceed 150 characters.",
      "any.required": "Blog title is required.",
    }),

  content: Joi.string()
    .trim()
    .min(10)
    .required()
    .messages({
      "string.empty": "Blog content is required.",
      "string.min": "Blog content must be at least 10 characters.",
      "any.required": "Blog content is required.",
    }),
});

module.exports = {
  createBlog,
  updateBlog,
};