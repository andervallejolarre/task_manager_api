import express from "express";
import {newUser, login} from "../controllers/userController";

const userRoute = express.Router();

userRoute.post("/new", newUser);
userRoute.post("/login", login);

export default userRoute;