import express from "express";
import {auth} from "../middleware/authMiddleware";
import {newTask, getAll, getOne, updateOne, deleteOne} from "../controllers/taskController";

const taskRoute = express.Router();

taskRoute.post("/new", auth, newTask);
taskRoute.get("/all", auth, getAll);
taskRoute.get("/findOne/:taskId", auth, getOne);
taskRoute.put("/update/:taskId", auth, updateOne);
taskRoute.delete("/delete/:taskId", auth, deleteOne);

export default taskRoute;