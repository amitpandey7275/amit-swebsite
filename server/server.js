
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("./models/user");
const Photo = require("./models/Photo");
const { authenticateUser, adminOnly } = require("./middleware/authMiddleware");

const app = express();

app.use(express.json({ limit: "10mb" }));
app.use(cors());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Atlas connected"))
  .catch(err => console.error("MongoDB error:", err.message));

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from .env");
}

// REGISTER
app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "user"
    });

    res.status(201).json({ message: "User registered successfully" });

  } catch (err) {
    res.status(500).json({ message: "Registration failed" });
  }
});








// LOGIN
app.post("/login", async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const { password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      role: user.role,
      user: {
        name: user.name,
        email: user.email
      }
    });

  } catch (err) {
    res.status(500).json({ message: "Login failed" });
  }
});

// CHECK CURRENT LOGIN
app.get("/me", authenticateUser, (req, res) => {
  res.json({
    user: {
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});

// PHOTO UPLOAD
const uploadDir = path.join(__dirname, "Uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

app.post("/upload", authenticateUser, adminOnly, upload.single("photo"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No photo selected" });
    }

    const imagePath = "/uploads/" + req.file.filename;
    const photo = await Photo.create({ image: imagePath });

    res.json({
      message: "Photo uploaded successfully",
      image: photo.image
    });
  } catch (err) {
    res.status(500).json({ message: "Photo upload failed" });
  }
});

// GET PHOTOS - LOGGED IN USERS ONLY
app.get("/photos", authenticateUser, async (req, res) => {
  try {
    const photos = await Photo.find();
    res.json(photos);
  } catch (err) {
    res.status(500).json({ message: "Error fetching photos" });
  }
});

app.use("/uploads", express.static(uploadDir));

// JOURNEY ROUTES
const journeyRoutes = require("./routes/Journey");
app.use("/api/stories", journeyRoutes);

// REACT BUILD
app.use(express.static(path.join(__dirname, "../website/build")));

app.use((req, res, next) => {
  if (req.method === "GET" && !req.path.startsWith("/api/")) {
    return res.sendFile(path.join(__dirname, "../website/build/index.html"));
  }
  next();
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
