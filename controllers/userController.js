import { userModel } from "../models/userModel.js";
import bcryptjs from "bcryptjs";
import validator from "validator";
import { generateToken } from "../utils/tokenUtil.js";
import { emailQueue } from "../jobs/emailQueue.js";


export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required" });

    if (!validator.isEmail(email))
      return res.status(400).json({ message: "Invalid email format" });

    if (password.length < 8)
      return res.status(400).json({ message: "Password must be at least 8 characters long" });

    const existingUser = await userModel.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Email already exists" });

    const hashedPassword = await bcryptjs.hash(password, 10);
    const newUser = new userModel({
      name,
      email,
      password: hashedPassword,
      isVerified: false,
    });
    await newUser.save();

  
    const token = generateToken(newUser._id);

    const verificationLink = `http://localhost:3000/api/v1/users/verify?token=${token}`;

    // Queue email job
    await emailQueue.add("sendVerificationEmail", {
      to: email,
      subject: "Verify your email",
      html: `<p>Click below to verify your email:</p>
             <a href="${verificationLink}">${verificationLink}</a>`,
    });

    res.status(201).json({
      success: true,
      message: "User registered. Verification email sent!",
    });
  } catch (error) {
    console.error("Error during signup:", error);
    res.status(500).json({ message: "Server error" });
  }
};

