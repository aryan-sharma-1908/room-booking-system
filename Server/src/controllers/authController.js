const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");

dotenv.config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set and at least 32 characters');
}
const sign = async (user) =>
  jwt.sign({ _id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
});
const isText = (value) => typeof value === "string" && value.trim() !== "";

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Please enter all required credentials." });
    }

    if (!isText(name) || !isText(email) || !isText(password)) {
      return res
        .status(400)
        .json({ message: "Invalid input. Please provide valid credentials." });
    }

    if (password.length < 8 || password.length > 72) {
      return res
        .status(400)
        .json({ message: "Password must be 8 to 72 characters." });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    return res.status(201).json({
      message: "User registered successfully.",
      user: publicUser(newUser),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "User already exists." });
    }
    console.error(error);
    res.status(500).json({ message: "Internal Server error." });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please enter all required credentials." });
    }

    if (!isText(email) || !isText(password)) {
      return res
        .status(400)
        .json({ message: "Invalid input. Please provide valid credentials." });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    const token = await sign(user);

    return res
      .status(200)
      .json({ message: "Login successful.", user: publicUser(user), token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server error." });
  }
};

module.exports = { registerUser, loginUser };
