const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

// Resolve the backend env file from this file's location so the server works
// whether it is started from the project root or from backend/.
dotenv.config({ path: path.join(__dirname, ".env") });

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");
const topicRoutes = require("./routes/topicRoutes");

const app = express();

/*
|--------------------------------------------------------------------------
| Middleware
|--------------------------------------------------------------------------
*/

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.FRONTEND_URL || "").split(",").map((origin) => origin.trim().replace(/\/$/, "")),
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "25mb" }));

/*
|--------------------------------------------------------------------------
| Database
|--------------------------------------------------------------------------
*/



/*
|--------------------------------------------------------------------------
| Routes
|--------------------------------------------------------------------------
*/

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api", topicRoutes);
app.use("/api/users", require("./routes/userRoutes"));

/*
|--------------------------------------------------------------------------
| Health Check
|--------------------------------------------------------------------------
*/

app.get("/", (req, res) => {
  res.json({
    message: "Hashnode backend is running.",
  });
});

/*
|--------------------------------------------------------------------------
| Server
|--------------------------------------------------------------------------
*/

const PORT = process.env.PORT || 5000;

app.use((error, req, res, next) => {
  if (error.type === "entity.too.large") return res.status(413).json({ message: "Request is too large." });
  if (error.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid JSON." });
  if (error.message === "Not allowed by CORS") return res.status(403).json({ message: error.message });
  console.error(error.message);
  res.status(500).json({ message: "Server error." });
});

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing.");
  process.exit(1);
}
connectDB().then(() => app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}));
