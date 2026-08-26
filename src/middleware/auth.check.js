const jwt = require("jsonwebtoken");

const authCheck = (req, res, next) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      if (req.originalUrl.startsWith("/api/")) {
        return res.status(401).json({
          status: false,
          message: "Access token not found.",
        });
      }

      req.flash("error", "Please login first.");
      return res.redirect("/login");
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (userTokenError) {
      try {
        decoded = jwt.verify(token, process.env.ADMIN_JWT_SECRET);
      } catch (adminTokenError) {
        if (req.originalUrl.startsWith("/api/")) {
          return res.status(401).json({
            status: false,
            message: "Invalid or expired access token.",
          });
        }

        req.flash("error", "Session expired. Please login again.");
        return res.redirect("/login");
      }
    }

    req.user = decoded;

    next();
  } catch (error) {
    console.error("Auth middleware error:", error);

    if (req.originalUrl.startsWith("/api/")) {
      return res.status(500).json({
        status: false,
        message: "Authentication failed.",
      });
    }

    req.flash("error", "Authentication failed.");
    return res.redirect("/login");
  }
};

module.exports = authCheck;
