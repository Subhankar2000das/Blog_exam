const adminAuthCheck = (req, res, next) => {
  try {
    if (!req.user) {
      if (req.originalUrl.startsWith("/api/")) {
        return res.status(401).json({
          status: false,
          message: "Authentication required.",
        });
      }

      req.flash("error", "Please login first.");
      return res.redirect("/login");
    }

    if (req.user.role !== "admin") {
      if (req.originalUrl.startsWith("/api/")) {
        return res.status(403).json({
          status: false,
          message: "Admin access required.",
        });
      }

      req.flash("error", "Access denied. Admin only.");
      return res.redirect("/dashboard");
    }

    next();
  } catch (error) {
    console.error("Admin middleware error:", error);

    return res.status(500).json({
      status: false,
      message: "Authorization failed.",
    });
  }
};

module.exports = adminAuthCheck;
