import express from "express";
import userRoute from "./routes/userRoute";
import taskRoute from "./routes/taskRoute";

const app = express();

app.use(express.json());

app.use("/user", userRoute);
app.use("/tasks", taskRoute);

export default app;