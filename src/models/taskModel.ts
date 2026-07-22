import mongoose, { Schema, Model } from "mongoose";
import { taskFormat } from "../types/task"

const taskSchema = new Schema<taskFormat>({
    task: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    completed: { type: Boolean, required: false },
    userId: {type: mongoose.Schema.Types.ObjectId, required: true }
}, {
    timestamps: true
});

const taskModel: Model<taskFormat> = mongoose.model<taskFormat>("Task", taskSchema);

export default taskModel;