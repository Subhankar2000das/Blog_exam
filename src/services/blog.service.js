const Blog = require("../models/blog");

const createBlog = async (blogData) => {
  return await Blog.create(blogData);
};

const getAllBlogs = async () => {
  return await Blog.find({
    isDeleted: false,
  })
    .populate("author", "name email")
    .sort({ createdAt: -1 });
};

const getBlogById = async (blogId) => {
  return await Blog.findOne({
    _id: blogId,
    isDeleted: false,
  }).populate("author", "name email");
};

const getUserBlogs = async (userId) => {
  return await Blog.find({
    author: userId,
    isDeleted: false,
  })
    .populate("author", "name email")
    .sort({ createdAt: -1 });
};

const getDeletedBlogs = async (userId, isAdmin) => {
  const query = {
    isDeleted: true,
  };

  if (!isAdmin) {
    query.author = userId;
  }

  return await Blog.find(query)
    .populate("author", "name email")
    .sort({ deletedAt: -1 });
};

const getBlogForUpdate = async (blogId) => {
  return await Blog.findById(blogId);
};

const updateBlog = async (blogId, updateData) => {
  return await Blog.findByIdAndUpdate(
    blogId,
    updateData,
    {
      new: true,
      runValidators: true,
    }
  ).populate("author", "name email");
};

const softDeleteBlog = async (blogId) => {
  return await Blog.findByIdAndUpdate(
    blogId,
    {
      isDeleted: true,
      deletedAt: new Date(),
    },
    {
      new: true,
    }
  );
};

const permanentDeleteBlog = async (blogId) => {
  return await Blog.findByIdAndDelete(blogId);
};

const getBlogCount = async (userId) => {
  return await Blog.countDocuments({
    author: userId,
    isDeleted: false,
  });
};

const getDeletedBlogCount = async (userId) => {
  return await Blog.countDocuments({
    author: userId,
    isDeleted: true,
  });
};

module.exports = {
  createBlog,
  getAllBlogs,
  getBlogById,
  getUserBlogs,
  getDeletedBlogs,
  getBlogForUpdate,
  updateBlog,
  softDeleteBlog,
  permanentDeleteBlog,
  getBlogCount,
  getDeletedBlogCount,
};