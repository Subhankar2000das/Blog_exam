const express = require("express");

const router = express.Router();

const BlogController = require("../controller/blog.controller");
const authCheck = require("../middleware/auth.check");
const adminAuthCheck = require("../middleware/admin.auth.check");
const fileUpload = require("../utils/fileUpload");


// =====================================================
// ALL BLOGS
// =====================================================

// All blogs - EJS
router.get(
  "/blogs",
  BlogController.getAllBlogs
);

// All blogs - API
router.get(
  "/api/blogs",
  BlogController.getAllBlogs
);


// =====================================================
// TRASH
// =====================================================

// Trash - API
router.get(
  "/api/blogs/trash",
  authCheck,
  BlogController.trash
);

// Trash - EJS
router.get(
  "/blogs/trash",
  authCheck,
  BlogController.trash
);


// =====================================================
// CREATE BLOG
// =====================================================

// Create blog page - EJS
router.get(
  "/blogs/create",
  authCheck,
  BlogController.createBlogPage
);

// Create blog - EJS
router.post(
  "/blogs/create",
  authCheck,
  fileUpload.single("image"),
  BlogController.createBlog
);

// Create blog - API
router.post(
  "/api/blogs",
  authCheck,
  fileUpload.single("image"),
  BlogController.createBlog
);


// =====================================================
// EDIT BLOG
// =====================================================

// Edit blog page
router.get(
  "/blogs/edit/:id",
  authCheck,
  BlogController.editBlogPage
);

// Update blog - EJS
router.put(
  "/blogs/edit/:id",
  authCheck,
  fileUpload.single("image"),
  BlogController.updateBlog
);


// =====================================================
// SINGLE BLOG
// =====================================================

// Single blog - API
router.get(
  "/api/blogs/:id",
  BlogController.getBlogById
);

// Single blog - EJS
router.get(
  "/blogs/:id",
  BlogController.getBlogById
);


// =====================================================
// DELETE BLOG
// =====================================================

// Delete blog - API
router.delete(
  "/api/blogs/:id",
  authCheck,
  BlogController.deleteBlog
);

// Delete blog - EJS
router.delete(
  "/blogs/:id",
  authCheck,
  BlogController.deleteBlog
);


// =====================================================
// PERMANENT DELETE
// =====================================================

// Permanent delete - API
router.delete(
  "/api/blogs/:id/permanent",
  authCheck,
  adminAuthCheck,
  BlogController.permanentDeleteBlog
);

// Permanent delete - EJS
router.delete(
  "/blogs/:id/permanent",
  authCheck,
  adminAuthCheck,
  BlogController.permanentDeleteBlog
);


module.exports = router;