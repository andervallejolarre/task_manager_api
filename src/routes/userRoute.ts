import express from "express";
import controller from "../controllers/userController";

const userRoute = express.Router();

userRoute.post("/new", controller.newUser);
userRoute.post("/login", controller.login);

export default userRoute;