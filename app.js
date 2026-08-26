const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const flash = require("connect-flash");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const methodOverride = require("method-override");

const connectDB = require("./src/config/db");


// =====================================================
// ENVIRONMENT
// =====================================================

dotenv.config();


// =====================================================
// APP
// =====================================================

const app = express();


// =====================================================
// DATABASE
// =====================================================

connectDB();


// =====================================================
// VIEW ENGINE
// =====================================================

app.set("view engine", "ejs");

app.set(
  "views",
  path.join(__dirname, "views")
);


// =====================================================
// BODY PARSER
// =====================================================

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);


// =====================================================
// COOKIES
// =====================================================

app.use(cookieParser());


// =====================================================
// METHOD OVERRIDE
// Allows PUT / DELETE from EJS forms
// =====================================================

app.use(
  methodOverride("_method")
);


// =====================================================
// STATIC FILES
// =====================================================

app.use(
  express.static(
    path.join(__dirname, "public")
  )
);


// =====================================================
// CORS
// =====================================================

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);


// =====================================================
// HELMET
// =====================================================

app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);


// =====================================================
// MORGAN
// =====================================================

app.use(
  morgan("dev")
);


// =====================================================
// SESSION
// =====================================================

app.use(
  session({
    secret: process.env.SESSION_SECRECT,

    resave: false,

    saveUninitialized: false,

    cookie: {
      httpOnly: true,

      secure:
        process.env.NODE_ENV === "production",

      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);


// =====================================================
// FLASH
// =====================================================

app.use(
  flash()
);


// =====================================================
// FLASH MESSAGES TO EJS
// =====================================================

app.use(
  (req, res, next) => {

    res.locals.success =
      req.flash("success");

    res.locals.error =
      req.flash("error");

       res.locals.currentUser = req.user || null;

    next();
  }
);


// =====================================================
// RATE LIMIT
// =====================================================

const limiter = rateLimit({

  windowMs:
    15 * 60 * 1000,

  max: 100,

  message: {
    status: false,
    message:
      "Too many requests. Please try again later.",
  },
});


// =====================================================
// ROUTES
// =====================================================

const userRoutes =
  require("./src/routes/user.routes");

const blogRoutes =
  require("./src/routes/blog.routes");


// API rate limiter

app.use(
  "/api",
  limiter
);


// User routes

app.use(
  "/",
  userRoutes
);


// Blog routes

app.use(
  "/",
  blogRoutes
);


// =====================================================
// HOME
// =====================================================

app.get(
  "/",
  (req, res) => {
    return res.redirect("/blogs");
  }
);


// =====================================================
// 404 ERROR
// =====================================================
app.get("/favicon.ico", (req, res) => {
    res.status(204).end();
});

app.use(
  (req, res) => {

    if (
      req.originalUrl.startsWith("/api/")
    ) {

      return res.status(404).json({
        status: false,
        message:
          "API route not found.",
      });
    }

    return res.status(404).render("errors/404");
  }
);


// =====================================================
// GLOBAL ERROR HANDLER
// =====================================================

app.use(
  (err, req, res, next) => {

    console.error(
      "Global error:",
      err
    );


    if (
      req.originalUrl.startsWith("/api/")
    ) {

      return res.status(500).json({
        status: false,
        message:
          "Internal server error.",
      });
    }


    req.flash(
      "error",
      "Something went wrong."
    );


    return res.status(500).render("errors/500");
  }
);


const PORT = process.env.port || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});