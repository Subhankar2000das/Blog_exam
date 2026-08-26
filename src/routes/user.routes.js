const express = require("express");

const router = express.Router();

const UserController = require("../controller/user.controller");

const authCheck = require("../middleware/auth.check");
const adminAuthCheck = require("../middleware/admin.auth.check");

// =====================================================
// AUTH ROUTES
// =====================================================

// -------------------- Register --------------------

// Register page
router.get(
  "/register",
  UserController.registerPage
);

// Register API
router.post(
  "/api/auth/register",
  UserController.register
);

// Register EJS form submit
router.post(
  "/register",
  UserController.register
);


// -------------------- Login --------------------

// Login page
router.get(
  "/login",
  UserController.loginPage
);

// Login API
router.post(
  "/api/auth/login",
  UserController.login
);

// Login EJS form submit
router.post(
  "/login",
  UserController.login
);


// -------------------- Refresh Token --------------------

router.get(
  "/api/auth/refresh-token",
  UserController.refreshToken
);


// -------------------- Logout --------------------

router.get(
  "/api/auth/logout",
  authCheck,
  UserController.logout
);


// =====================================================
// USER DASHBOARD
// =====================================================

router.get(
  "/dashboard",
  authCheck,
  UserController.dashboard
);


// =====================================================
// USER PROFILE
// =====================================================

// Profile page
router.get(
  "/profile",
  authCheck,
  UserController.profile
);

// Edit profile page
router.get(
  "/profile/edit",
  authCheck,
  UserController.editProfilePage
);

// Update profile
router.post(
  "/profile/edit",
  authCheck,
  UserController.updateProfile
);

// Change password page
router.get(
  "/profile/password",
  authCheck,
  UserController.changePasswordPage
);

// Update password
router.post(
  "/profile/password",
  authCheck,
  UserController.updatePassword
);


// =====================================================
// ADMIN DASHBOARD
// =====================================================

router.get(
  "/admin/dashboard",
  authCheck,
  adminAuthCheck,
  UserController.adminDashboard
);


// =====================================================
// ADMIN PROFILE
// =====================================================

// Admin profile
router.get(
  "/admin/profile",
  authCheck,
  adminAuthCheck,
  UserController.profile
);

// Admin edit profile page
router.get(
  "/admin/profile/edit",
  authCheck,
  adminAuthCheck,
  UserController.editProfilePage
);

// Admin update profile
router.post(
  "/admin/profile/edit",
  authCheck,
  adminAuthCheck,
  UserController.updateProfile
);

// Admin change password page
router.get(
  "/admin/profile/password",
  authCheck,
  adminAuthCheck,
  UserController.changePasswordPage
);

// Admin update password
router.post(
  "/admin/profile/password",
  authCheck,
  adminAuthCheck,
  UserController.updatePassword
);


// =====================================================
// ADMIN USER MANAGEMENT
// =====================================================

// Get all users - API
router.get(
  "/api/users",
  authCheck,
  adminAuthCheck,
  UserController.getAllUsers
);

// Get all users - EJS
router.get(
  "/users",
  authCheck,
  adminAuthCheck,
  UserController.getAllUsers
);

// Delete user - API
router.delete(
  "/api/users/:id",
  authCheck,
  adminAuthCheck,
  UserController.deleteUser
);

// Delete user - EJS
router.delete(
  "/users/:id",
  authCheck,
  adminAuthCheck,
  UserController.deleteUser
);

// Activate / Deactivate user - API
router.put(
  "/api/users/:id/status",
  authCheck,
  adminAuthCheck,
  UserController.toggleUserStatus
);

// Activate / Deactivate user - EJS
router.put(
  "/users/:id/status",
  authCheck,
  adminAuthCheck,
  UserController.toggleUserStatus
);


module.exports = router;