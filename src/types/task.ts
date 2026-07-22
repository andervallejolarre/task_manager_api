import mongoose, { Document } from "mongoose";
import { ParamsDictionary } from 'express-serve-static-core';

export interface taskFormat extends Document {
    task: string;
    description: string;
    completed?: boolean;
    userId: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

export interface authBody {
    task: string;
    description: string;
    completed?: boolean;
}

export interface taskParams extends ParamsDictionary{
    taskId: string  
}
