const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");

const User = require("./models/User");
const Donation = require("./models/Donation");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/foodbridge")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// Serve images
app.use("/uploads", express.static("uploads"));

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// ================= AUTH =================

// Signup
app.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  const hashed = await bcrypt.hash(password, 10);

  const user = new User({ name, email, password: hashed });
  await user.save();

  res.send("User Registered");
});

// Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).send("User not found");

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).send("Wrong password");

  const token = jwt.sign({ id: user._id }, "secretkey");

  res.json({ token });
});

// ================= DONATIONS =================

// Add donation with image
app.post("/donate", upload.single("image"), async (req, res) => {
  const donation = new Donation({
    food: req.body.food,
    quantity: req.body.quantity,
    location: req.body.location,
    image: req.file.filename,
    status: "Available"
  });

  await donation.save();
  res.send("Donation Added");
});

// Get all donations
app.get("/donations", async (req, res) => {
  const data = await Donation.find();
  res.json(data);
});

// Start server
app.listen(3000, () =>
  console.log("Server running at http://localhost:3000")
);