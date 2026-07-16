import express from "express";
import middleWare from "../middleware/authMiddleware";

const userRoute = express.Router();

userRoute.post("/new", middleWare);

export default userRoute;