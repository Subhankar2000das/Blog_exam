const jwt = require("jsonwebtoken");

const User = require("../models/user");
const Blog = require("../models/blog");

const StatusCode = require("../utils/statuscode");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/generateToken");

const AuthService = require("../services/auth.service");
const BlogService = require("../services/blog.service");

const AuthValidator = require("../validators/auth.validator");
const isApiRequest = require("../utils/isApiRequest");


const registerPage = async (req, res) => {
  try {
    return res.render("auth/register");
  } catch (error) {
    console.error("Register page error:", error.message);

    req.flash("error", "Unable to load register page.");

    return res.redirect("/blogs");
  }
};


const loginPage = async (req, res) => {
  try {
    return res.render("auth/login");
  } catch (error) {
    console.error("Login page error:", error.message);

    req.flash("error", "Unable to load login page.");

    return res.redirect("/blogs");
  }
};

//REGISTER

const register = async (req, res) => {
  try {
    const { error, value } = AuthValidator.register.validate(req.body);

    if (error) {
      if (isApiRequest(req)) {
        return res.status(StatusCode.BAD_REQUEST).json({
          status: false,
          message: error.details[0].message,
        });
      }

      req.flash("error", error.details[0].message);
      return res.redirect("/register");
    }

    const user = await AuthService.registerUser(value);

    // API request
    if (isApiRequest(req)) {
      return res.status(StatusCode.CREATED).json({
        status: true,
        message: "User registered successfully.",
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    }

    // ==============================
    // EJS REGISTER
    // ==============================

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    req.flash("success", "Registration successful.");

    return res.redirect("/dashboard");

  } catch (error) {
    console.error("Register error:", error.message);

    if (isApiRequest(req)) {
      return res.status(StatusCode.BAD_REQUEST).json({
        status: false,
        message: error.message,
      });
    }

    req.flash("error", error.message);

    return res.redirect("/register");
  }
};

//LOGIN

const login = async (req, res) => {
  try {
    const { error, value } = AuthValidator.login.validate(req.body);

    if (error) {
      if (isApiRequest(req)) {
        return res.status(StatusCode.BAD_REQUEST).json({
          status: false,
          message: error.details[0].message,
        });
      }

      req.flash("error", error.details[0].message);
      return res.redirect("/login");
    }

    const user = await AuthService.loginUser(value.email, value.password);

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    if (isApiRequest(req)) {
      return res.status(StatusCode.OK).json({
        status: true,
        message: "Login successful.",
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    }

    req.flash("success", "Login successful.");

    if (user.role === "admin") {
      return res.redirect("/admin/dashboard");
    }

    return res.redirect("/dashboard");
  } catch (error) {
    console.error("Login error:", error.message);

    if (isApiRequest(req)) {
      return res.status(StatusCode.UNAUTHORIZED).json({
        status: false,
        message: error.message,
      });
    }

    req.flash("error", error.message);
    return res.redirect("/login");
  }
};

//LOGOUT

const logout = async (req, res) => {
  try {
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    if (req.session) {
      req.session.destroy((sessionError) => {
        if (sessionError) {
          console.error("Session destroy error:", sessionError);
        }
      });
    }

    if (isApiRequest(req)) {
      return res.status(StatusCode.OK).json({
        status: true,
        message: "Logout successful.",
      });
    }

    req.flash("success", "Logout successful.");
    return res.redirect("/blogs");
  } catch (error) {
    console.error("Logout error:", error.message);

    if (isApiRequest(req)) {
      return res.status(StatusCode.INTERNAL_SERVER_ERROR).json({
        status: false,
        message: "Logout failed.",
      });
    }

    req.flash("error", "Logout failed.");
    return res.redirect("/blogs");
  }
};

// REFRESH ACCESS TOKEN

const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    if (!token) {
      return res.status(StatusCode.UNAUTHORIZED).json({
        status: false,
        message: "Refresh token not found.",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      res.clearCookie("accessToken");
      res.clearCookie("refreshToken");

      return res.status(StatusCode.UNAUTHORIZED).json({
        status: false,
        message: "Invalid or expired refresh token.",
      });
    }

    const user = await AuthService.findUserById(decoded.id);

    if (!user) {
      res.clearCookie("accessToken");
      res.clearCookie("refreshToken");

      return res.status(StatusCode.NOT_FOUND).json({
        status: false,
        message: "User not found.",
      });
    }

    if (!user.isActive) {
      res.clearCookie("accessToken");
      res.clearCookie("refreshToken");

      return res.status(StatusCode.FORBIDDEN).json({
        status: false,
        message: "Your account has been deactivated.",
      });
    }

    const newAccessToken = generateAccessToken(user);

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
    });

    return res.status(StatusCode.OK).json({
      status: true,
      message: "Access token refreshed successfully.",
    });
  } catch (error) {
    console.error("Refresh token error:", error.message);

    return res.status(StatusCode.INTERNAL_SERVER_ERROR).json({
      status: false,
      message: "Unable to refresh access token.",
    });
  }
};

// USER DASHBOARD

const dashboard = async (req, res) => {
  try {
    const user = await AuthService.findUserById(req.user.id);

    if (!user) {
      req.flash("error", "User not found.");
      return res.redirect("/login");
    }

    const blogCount = await BlogService.getBlogCount(req.user.id);
    const deletedBlogCount = await BlogService.getDeletedBlogCount(req.user.id);

    const blogs = await BlogService.getUserBlogs(req.user.id);

    return res.render("user/dashboard", {
      user,
      blogs,
      blogCount,
      deletedBlogCount,
    });
  } catch (error) {
    console.error("Dashboard error:", error.message);

    req.flash("error", "Unable to load dashboard.");
    return res.redirect("/login");
  }
};

// ADMIN DASHBOARD

const adminDashboard = async (req, res) => {
  try {
    const user = await AuthService.findUserById(req.user.id);

    if (!user) {
      req.flash("error", "Admin not found.");
      return res.redirect("/login");
    }

    const totalUsers = await User.countDocuments();

    const activeUsers = await User.countDocuments({
      isActive: true,
    });

    const inactiveUsers = await User.countDocuments({
      isActive: false,
    });

    const totalBlogs = await Blog.countDocuments({
      isDeleted: false,
    });

    const deletedBlogs = await Blog.countDocuments({
      isDeleted: true,
    });

    return res.render("admin/dashboard", {
      user,
      totalUsers,
      activeUsers,
      inactiveUsers,
      totalBlogs,
      deletedBlogs,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error.message);

    req.flash("error", "Unable to load admin dashboard.");
    return res.redirect("/login");
  }
};

// PROFILE

const profile = async (req, res) => {
  try {
    const user = await AuthService.findUserById(req.user.id);

    if (!user) {
      if (isApiRequest(req)) {
        return res.status(StatusCode.NOT_FOUND).json({
          status: false,
          message: "User not found.",
        });
      }

      req.flash("error", "User not found.");
      return res.redirect("/login");
    }

    const blogCount = await BlogService.getBlogCount(req.user.id);

    if (isApiRequest(req)) {
      return res.status(StatusCode.OK).json({
        status: true,
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
          blogCount,
          createdAt: user.createdAt,
        },
      });
    }

    if (user.role === "admin") {
      return res.render("admin/profile", {
        user,
        blogCount,
      });
    }

    return res.render("user/profile", {
      user,
      blogCount,
    });
  } catch (error) {
    console.error("Profile error:", error.message);

    if (isApiRequest(req)) {
      return res.status(StatusCode.INTERNAL_SERVER_ERROR).json({
        status: false,
        message: "Unable to load profile.",
      });
    }

    req.flash("error", "Unable to load profile.");
    return res.redirect("/dashboard");
  }
};

// UPDATE PROFILE

const updateProfile = async (req, res) => {
  try {
    const { error, value } = AuthValidator.updateProfile.validate(req.body);

    if (error) {
      if (isApiRequest(req)) {
        return res.status(StatusCode.BAD_REQUEST).json({
          status: false,
          message: error.details[0].message,
        });
      }

      req.flash("error", error.details[0].message);
      return res.redirect("/profile");
    }

    const user = await AuthService.updateProfile(req.user.id, value);

    if (isApiRequest(req)) {
      return res.status(StatusCode.OK).json({
        status: true,
        message: "Profile updated successfully.",
        data: user,
      });
    }

    req.flash("success", "Profile updated successfully.");

    if (req.user.role === "admin") {
      return res.redirect("/admin/profile");
    }

    return res.redirect("/profile");
  } catch (error) {
    console.error("Update profile error:", error.message);

    if (isApiRequest(req)) {
      return res.status(StatusCode.BAD_REQUEST).json({
        status: false,
        message: error.message,
      });
    }

    req.flash("error", error.message);
    return res.redirect("/profile");
  }
};

// UPDATE PASSWORD

const updatePassword = async (req, res) => {
  try {
    const { error, value } = AuthValidator.updatePassword.validate(req.body);

    if (error) {
      if (isApiRequest(req)) {
        return res.status(StatusCode.BAD_REQUEST).json({
          status: false,
          message: error.details[0].message,
        });
      }

      req.flash("error", error.details[0].message);
      return res.redirect("/profile");
    }

    await AuthService.updatePassword(
      req.user.id,
      value.currentPassword,
      value.newPassword,
    );

    if (isApiRequest(req)) {
      return res.status(StatusCode.OK).json({
        status: true,
        message: "Password updated successfully.",
      });
    }

    req.flash("success", "Password updated successfully.");

    if (req.user.role === "admin") {
      return res.redirect("/admin/profile");
    }

    return res.redirect("/profile");
  } catch (error) {
    console.error("Update password error:", error.message);

    if (isApiRequest(req)) {
      return res.status(StatusCode.BAD_REQUEST).json({
        status: false,
        message: error.message,
      });
    }

    req.flash("error", error.message);
    return res.redirect("/profile");
  }
};

const editProfilePage = async (req, res) => {
  try {
    const user = await AuthService.findUserById(req.user.id);

    if (!user) {
      req.flash("error", "User not found.");
      return res.redirect("/blogs");
    }

    if (user.role === "admin") {
      return res.render("admin/edit-profile", {
        user,
      });
    }

    return res.render("user/edit-profile", {
      user,
    });
  } catch (error) {
    console.error("Edit profile page error:", error.message);

    req.flash("error", "Something went wrong.");
    return res.redirect(
      req.user.role === "admin" ? "/admin/profile" : "/profile"
    );
  }
};

// CHANGE PASSWORD PAGE
const changePasswordPage = async (req, res) => {
  try {
    const user = await AuthService.findUserById(req.user.id);

    if (!user) {
      req.flash("error", "User not found.");
      return res.redirect("/blogs");
    }

    if (user.role === "admin") {
      return res.render("admin/change-password", {
        user,
      });
    }

    return res.render("user/change-password", {
      user,
    });
  } catch (error) {
    console.error("Change password page error:", error.message);

    req.flash("error", "Something went wrong.");
    return res.redirect(
      req.user.role === "admin" ? "/admin/profile" : "/profile"
    );
  }
};

// GET ALL USERS

// GET ALL USERS
const getAllUsers = async (req, res) => {
  try {
    const users = await AuthService.getAllUsers();

    // API request
    if (isApiRequest(req)) {
      return res.status(StatusCode.OK).json({
        status: true,
        count: users.length,
        data: users,
      });
    }

    // EJS request
    return res.render("admin/users", {
      users,
      currentUser: req.user,
    });
  } catch (error) {
    console.error("Get users error:", error.message);

    if (isApiRequest(req)) {
      return res.status(StatusCode.INTERNAL_SERVER_ERROR).json({
        status: false,
        message: "Unable to get users.",
      });
    }

    req.flash("error", "Unable to load users.");
    return res.redirect("/admin/dashboard");
  }
};
// DELETE USER

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.user.id.toString()) {
      if (isApiRequest(req)) {
        return res.status(StatusCode.BAD_REQUEST).json({
          status: false,
          message: "Admin cannot delete their own account.",
        });
      }

      req.flash("error", "Admin cannot delete their own account.");
      return res.redirect("/users");
    }

    const user = await AuthService.findUserById(id);

    if (!user) {
      if (isApiRequest(req)) {
        return res.status(StatusCode.NOT_FOUND).json({
          status: false,
          message: "User not found.",
        });
      }

      req.flash("error", "User not found.");
      return res.redirect("/users");
    }

    await AuthService.deleteUser(id);

    if (isApiRequest(req)) {
      return res.status(StatusCode.OK).json({
        status: true,
        message: "User deleted successfully.",
      });
    }

    req.flash("success", "User deleted successfully.");
    return res.redirect("/users");
  } catch (error) {
    console.error("Delete user error:", error.message);

    if (isApiRequest(req)) {
      return res.status(StatusCode.INTERNAL_SERVER_ERROR).json({
        status: false,
        message: "Unable to delete user.",
      });
    }

    req.flash("error", "Unable to delete user.");
    return res.redirect("/users");
  }
};

// ACTIVATE / DEACTIVATE USER

const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.user.id.toString()) {
      if (isApiRequest(req)) {
        return res.status(StatusCode.BAD_REQUEST).json({
          status: false,
          message: "You cannot deactivate your own account.",
        });
      }

      req.flash("error", "You cannot deactivate your own account.");
      return res.redirect("/users");
    }

    const user = await AuthService.findUserById(id);

    if (!user) {
      if (isApiRequest(req)) {
        return res.status(StatusCode.NOT_FOUND).json({
          status: false,
          message: "User not found.",
        });
      }

      req.flash("error", "User not found.");
      return res.redirect("/users");
    }

    const updatedUser = await AuthService.toggleUserStatus(id, !user.isActive);

    if (isApiRequest(req)) {
      return res.status(StatusCode.OK).json({
        status: true,
        message: updatedUser.isActive
          ? "User activated successfully."
          : "User deactivated successfully.",
        data: updatedUser,
      });
    }

    req.flash(
      "success",
      updatedUser.isActive
        ? "User activated successfully."
        : "User deactivated successfully.",
    );

    return res.redirect("/users");
  } catch (error) {
    console.error("Toggle user status error:", error.message);

    if (isApiRequest(req)) {
      return res.status(StatusCode.INTERNAL_SERVER_ERROR).json({
        status: false,
        message: "Unable to update user status.",
      });
    }

    req.flash("error", "Unable to update user status.");
    return res.redirect("/users");
  }
};

module.exports = {
  register,
  registerPage,
  login,
  loginPage,
  logout,
  refreshToken,
  dashboard,
  adminDashboard,
  profile,
  editProfilePage,
  changePasswordPage,
  updateProfile,
  updatePassword,
  getAllUsers,
  deleteUser,
  toggleUserStatus,
};
