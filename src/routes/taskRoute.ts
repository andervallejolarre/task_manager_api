import express from "express";
import {auth} from "../middleware/authMiddleware";
import {newTask, getAll, getOne, updateOne, deleteOne} from "../controllers/taskController";

const taskRoute = express.Router();

taskRoute.post("/", auth, newTask);
taskRoute.get("/", auth, getAll);
taskRoute.get("/:taskId", auth, getOne);
taskRoute.put("/:taskId", auth, updateOne);
taskRoute.delete("/:taskId", auth, deleteOne);

export default taskRoute;