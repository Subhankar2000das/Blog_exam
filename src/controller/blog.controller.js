const cloudinary = require("../config/cloudinary");

const StatusCode = require("../utils/statuscode");

const BlogService = require("../services/blog.service");

const BlogValidator = require("../validators/blog.validator");

const isApiRequest = require("../utils/isApiRequest");


// =====================================================
// CLOUDINARY DELETE HELPER
// =====================================================

const deleteCloudinaryImage = async (publicId) => {
  try {
    if (!publicId) {
      return;
    }

    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error(
      "Cloudinary image delete error:",
      error.message
    );
  }
};


// =====================================================
// GET ALL BLOGS
// PUBLIC
// GET /api/blogs
// GET /blogs
// =====================================================

const getAllBlogs = async (req, res) => {
  try {
    const blogs = await BlogService.getAllBlogs();

    if (isApiRequest(req)) {
      return res.status(StatusCode.OK).json({
        status: true,
        count: blogs.length,
        data: blogs,
      });
    }

    return res.render("blogs/index", {
      blogs,
    });

  } catch (error) {
    console.error(
      "Get all blogs error:",
      error.message
    );

    if (isApiRequest(req)) {
      return res.status(
        StatusCode.INTERNAL_SERVER_ERROR
      ).json({
        status: false,
        message: "Unable to get blogs.",
      });
    }

    req.flash(
      "error",
      "Unable to load blogs."
    );

    return res.redirect("/blogs");
  }
};


// =====================================================
// GET SINGLE BLOG
// PUBLIC
// GET /api/blogs/:id
// GET /blogs/:id
// =====================================================

const getBlogById = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await BlogService.getBlogById(id);

    if (!blog) {
      if (isApiRequest(req)) {
        return res.status(StatusCode.NOT_FOUND).json({
          status: false,
          message: "Blog not found.",
        });
      }

      req.flash(
        "error",
        "Blog not found."
      );

      return res.redirect("/blogs");
    }

    if (isApiRequest(req)) {
      return res.status(StatusCode.OK).json({
        status: true,
        data: blog,
      });
    }

    return res.render("blogs/show", {
      blog,
    });

  } catch (error) {
    console.error(
      "Get blog error:",
      error.message
    );

    if (isApiRequest(req)) {
      return res.status(
        StatusCode.INTERNAL_SERVER_ERROR
      ).json({
        status: false,
        message: "Unable to get blog.",
      });
    }

    req.flash(
      "error",
      "Unable to load blog."
    );

    return res.redirect("/blogs");
  }
};


// =====================================================
// CREATE BLOG
// PROTECTED
// POST /api/blogs
// POST /blogs
// =====================================================

const createBlog = async (req, res) => {
  try {
    const {
      error,
      value,
    } = BlogValidator.createBlog.validate(req.body);

    if (error) {

      if (req.file) {
        await deleteCloudinaryImage(
          req.file.filename
        );
      }

      if (isApiRequest(req)) {
        return res.status(
          StatusCode.BAD_REQUEST
        ).json({
          status: false,
          message: error.details[0].message,
        });
      }

      req.flash(
        "error",
        error.details[0].message
      );

      return res.redirect(
        "/blogs/create"
      );
    }

    const blogData = {
      title: value.title,
      content: value.content,
      author: req.user.id,
    };

    if (req.file) {
      blogData.image = req.file.path;
      blogData.imagePublicId =
        req.file.filename;
    }

    const blog =
      await BlogService.createBlog(
        blogData
      );

    if (isApiRequest(req)) {

      const populatedBlog =
        await BlogService.getBlogById(
          blog._id
        );

      return res.status(
        StatusCode.CREATED
      ).json({
        status: true,
        message:
          "Blog created successfully.",
        data: populatedBlog,
      });
    }

    req.flash(
      "success",
      "Blog created successfully."
    );

    return res.redirect("/dashboard");

  } catch (error) {

    console.error(
      "Create blog error:",
      error.message
    );

    if (req.file) {
      await deleteCloudinaryImage(
        req.file.filename
      );
    }

    if (isApiRequest(req)) {
      return res.status(
        StatusCode.INTERNAL_SERVER_ERROR
      ).json({
        status: false,
        message: "Unable to create blog.",
      });
    }

    req.flash(
      "error",
      "Unable to create blog."
    );

    return res.redirect(
      "/blogs/create"
    );
  }
};


// =====================================================
// CREATE BLOG PAGE
// PROTECTED
// GET /blogs/create
// =====================================================

const createBlogPage = async (req, res) => {
  try {
    return res.render(
      "blogs/create"
    );

  } catch (error) {

    console.error(
      "Create blog page error:",
      error.message
    );

    req.flash(
      "error",
      "Unable to load create blog page."
    );

    return res.redirect(
      "/dashboard"
    );
  }
};


// =====================================================
// EDIT BLOG PAGE
// PROTECTED
// GET /blogs/edit/:id
// =====================================================

const editBlogPage = async (req, res) => {
  try {

    const { id } = req.params;

    const blog =
      await BlogService.getBlogForUpdate(
        id
      );

    if (!blog) {
      req.flash(
        "error",
        "Blog not found."
      );

      return res.redirect(
        "/dashboard"
      );
    }

    if (blog.isDeleted) {
      req.flash(
        "error",
        "Deleted blogs cannot be edited."
      );

      return res.redirect(
        "/dashboard"
      );
    }

    const isOwner =
      blog.author.toString() ===
      req.user.id.toString();

    if (
      !isOwner &&
      req.user.role !== "admin"
    ) {
      req.flash(
        "error",
        "You cannot edit this blog."
      );

      return res.redirect(
        "/dashboard"
      );
    }

    return res.render(
      "blogs/edit",
      {
        blog,
      }
    );

  } catch (error) {

    console.error(
      "Edit blog page error:",
      error.message
    );

    req.flash(
      "error",
      "Unable to load edit page."
    );

    return res.redirect(
      "/dashboard"
    );
  }
};


// =====================================================
// UPDATE BLOG
// PROTECTED
// PUT /api/blogs/:id
// PUT /blogs/:id
// =====================================================

const updateBlog = async (req, res) => {

  let oldImagePublicId = null;

  try {

    const { id } = req.params;

    const {
      error,
      value,
    } = BlogValidator.updateBlog.validate(
      req.body
    );

    if (error) {

      if (req.file) {
        await deleteCloudinaryImage(
          req.file.filename
        );
      }

      if (isApiRequest(req)) {
        return res.status(
          StatusCode.BAD_REQUEST
        ).json({
          status: false,
          message:
            error.details[0].message,
        });
      }

      req.flash(
        "error",
        error.details[0].message
      );

      return res.redirect(
        `/blogs/edit/${id}`
      );
    }

    const blog =
      await BlogService.getBlogForUpdate(
        id
      );

    if (!blog) {

      if (req.file) {
        await deleteCloudinaryImage(
          req.file.filename
        );
      }

      if (isApiRequest(req)) {
        return res.status(
          StatusCode.NOT_FOUND
        ).json({
          status: false,
          message: "Blog not found.",
        });
      }

      req.flash(
        "error",
        "Blog not found."
      );

      return res.redirect(
        "/dashboard"
      );
    }

    if (blog.isDeleted) {

      if (req.file) {
        await deleteCloudinaryImage(
          req.file.filename
        );
      }

      if (isApiRequest(req)) {
        return res.status(
          StatusCode.BAD_REQUEST
        ).json({
          status: false,
          message:
            "Deleted blogs cannot be updated.",
        });
      }

      req.flash(
        "error",
        "Deleted blogs cannot be updated."
      );

      return res.redirect(
        "/dashboard"
      );
    }

    const isOwner =
      blog.author.toString() ===
      req.user.id.toString();

    if (
      !isOwner &&
      req.user.role !== "admin"
    ) {

      if (req.file) {
        await deleteCloudinaryImage(
          req.file.filename
        );
      }

      if (isApiRequest(req)) {
        return res.status(
          StatusCode.FORBIDDEN
        ).json({
          status: false,
          message:
            "You cannot update this blog.",
        });
      }

      req.flash(
        "error",
        "You cannot update this blog."
      );

      return res.redirect(
        "/dashboard"
      );
    }

    const updateData = {
      title: value.title,
      content: value.content,
    };

    if (req.file) {

      oldImagePublicId =
        blog.imagePublicId;

      updateData.image =
        req.file.path;

      updateData.imagePublicId =
        req.file.filename;
    }

    const updatedBlog =
      await BlogService.updateBlog(
        id,
        updateData
      );

    if (
      req.file &&
      oldImagePublicId
    ) {
      await deleteCloudinaryImage(
        oldImagePublicId
      );
    }

    if (isApiRequest(req)) {
      return res.status(
        StatusCode.OK
      ).json({
        status: true,
        message:
          "Blog updated successfully.",
        data: updatedBlog,
      });
    }

    req.flash(
      "success",
      "Blog updated successfully."
    );

    return res.redirect(
      `/blogs/${id}`
    );

  } catch (error) {

    console.error(
      "Update blog error:",
      error.message
    );

    if (req.file) {
      await deleteCloudinaryImage(
        req.file.filename
      );
    }

    if (isApiRequest(req)) {
      return res.status(
        StatusCode.INTERNAL_SERVER_ERROR
      ).json({
        status: false,
        message:
          "Unable to update blog.",
      });
    }

    req.flash(
      "error",
      "Unable to update blog."
    );

    return res.redirect(
      `/blogs/edit/${req.params.id}`
    );
  }
};


// =====================================================
// SOFT DELETE BLOG
// PROTECTED
// DELETE /api/blogs/:id
// DELETE /blogs/:id
// =====================================================

const deleteBlog = async (req, res) => {
  try {

    const { id } = req.params;

    const blog =
      await BlogService.getBlogForUpdate(
        id
      );

    if (!blog) {

      if (isApiRequest(req)) {
        return res.status(
          StatusCode.NOT_FOUND
        ).json({
          status: false,
          message: "Blog not found.",
        });
      }

      req.flash(
        "error",
        "Blog not found."
      );

      return res.redirect(
        "/blogs"
      );
    }

    if (blog.isDeleted) {

      if (isApiRequest(req)) {
        return res.status(
          StatusCode.BAD_REQUEST
        ).json({
          status: false,
          message:
            "Blog is already in trash.",
        });
      }

      req.flash(
        "error",
        "Blog is already in trash."
      );

      return res.redirect(
        "/blogs"
      );
    }

    const isOwner =
      blog.author.toString() ===
      req.user.id.toString();

    if (
      !isOwner &&
      req.user.role !== "admin"
    ) {

      if (isApiRequest(req)) {
        return res.status(
          StatusCode.FORBIDDEN
        ).json({
          status: false,
          message:
            "You can only delete your own blogs.",
        });
      }

      req.flash(
        "error",
        "You can only delete your own blogs."
      );

      return res.redirect(
        "/dashboard"
      );
    }

    await BlogService.softDeleteBlog(
      id
    );

    if (isApiRequest(req)) {
      return res.status(
        StatusCode.OK
      ).json({
        status: true,
        message:
          "Blog moved to trash successfully.",
      });
    }

    req.flash(
      "success",
      "Blog moved to trash successfully."
    );

    if (req.user.role === "admin") {
      return res.redirect(
        "/blogs"
      );
    }

    return res.redirect(
      "/dashboard"
    );

  } catch (error) {

    console.error(
      "Delete blog error:",
      error.message
    );

    if (isApiRequest(req)) {
      return res.status(
        StatusCode.INTERNAL_SERVER_ERROR
      ).json({
        status: false,
        message:
          "Unable to delete blog.",
      });
    }

    req.flash(
      "error",
      "Unable to delete blog."
    );

    return res.redirect(
      "/blogs"
    );
  }
};


// =====================================================
// TRASH
// PROTECTED
// GET /api/blogs/trash
// GET /blogs/trash
// =====================================================

const trash = async (req, res) => {
  try {

    const isAdmin =
      req.user.role === "admin";

    const blogs =
      await BlogService.getDeletedBlogs(
        req.user.id,
        isAdmin
      );

    if (isApiRequest(req)) {
      return res.status(
        StatusCode.OK
      ).json({
        status: true,
        count: blogs.length,
        data: blogs,
      });
    }

    return res.render(
      "blogs/trash",
      {
        blogs,
        isAdmin,
      }
    );

  } catch (error) {

    console.error(
      "Trash error:",
      error.message
    );

    if (isApiRequest(req)) {
      return res.status(
        StatusCode.INTERNAL_SERVER_ERROR
      ).json({
        status: false,
        message:
          "Unable to load trash.",
      });
    }

    req.flash(
      "error",
      "Unable to load trash."
    );

    return res.redirect(
      "/blogs"
    );
  }
};


// =====================================================
// PERMANENT DELETE BLOG
// ADMIN ONLY
// DELETE /api/blogs/:id/permanent
// DELETE /blogs/:id/permanent
// =====================================================

const permanentDeleteBlog = async (req, res) => {
  try {

    const { id } = req.params;

    const blog =
      await BlogService.getBlogForUpdate(
        id
      );

    if (!blog) {

      if (isApiRequest(req)) {
        return res.status(
          StatusCode.NOT_FOUND
        ).json({
          status: false,
          message: "Blog not found.",
        });
      }

      req.flash(
        "error",
        "Blog not found."
      );

      return res.redirect(
        "/blogs/trash"
      );
    }

    if (!blog.isDeleted) {

      if (isApiRequest(req)) {
        return res.status(
          StatusCode.BAD_REQUEST
        ).json({
          status: false,
          message:
            "Only blogs in trash can be permanently deleted.",
        });
      }

      req.flash(
        "error",
        "Only blogs in trash can be permanently deleted."
      );

      return res.redirect(
        "/blogs/trash"
      );
    }

    if (blog.imagePublicId) {
      await deleteCloudinaryImage(
        blog.imagePublicId
      );
    }

    await BlogService.permanentDeleteBlog(
      id
    );

    if (isApiRequest(req)) {
      return res.status(
        StatusCode.OK
      ).json({
        status: true,
        message:
          "Blog permanently deleted.",
      });
    }

    req.flash(
      "success",
      "Blog permanently deleted."
    );

    return res.redirect(
      "/blogs/trash"
    );

  } catch (error) {

    console.error(
      "Permanent delete blog error:",
      error.message
    );

    if (isApiRequest(req)) {
      return res.status(
        StatusCode.INTERNAL_SERVER_ERROR
      ).json({
        status: false,
        message:
          "Unable to permanently delete blog.",
      });
    }

    req.flash(
      "error",
      "Unable to permanently delete blog."
    );

    return res.redirect(
      "/blogs/trash"
    );
  }
};


// =====================================================
// EXPORT
// =====================================================

module.exports = {
  getAllBlogs,
  getBlogById,
  createBlog,
  createBlogPage,
  editBlogPage,
  updateBlog,
  deleteBlog,
  trash,
  permanentDeleteBlog,
};