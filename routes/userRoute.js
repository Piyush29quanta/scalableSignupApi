import express from "express";
import { signup } from "../controllers/userController.js";
import { verifyEmail } from "../controllers/emailController.js";
const userRouter = express.Router();

userRouter.post('/signup', signup);
userRouter.get("/verify", verifyEmail);

export default userRouter;