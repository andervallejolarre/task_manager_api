import mongoose from 'mongoose';
import { Request, Response } from "express";
import { JwtPayload } from "jsonwebtoken";
import taskModel from "../models/taskModel";
import { CustomRequest } from "../middleware/authMiddleware"
//types for our body messages
import { authBody, taskParams } from "../types/task";

//Method for error message handling
function sendError(res: Response, status: number, message: string) {
    return res.status(status).send({ ok: false, payload: message });
}
//Method for success message handling
function sendSuccess(res: Response, status: number, payload: unknown, token?: string) {
    return res.status(status).send({ ok: true, payload, token });
}

export const newTask = async (req: Request<{}, {}, authBody>, res: Response) => {
    const { id } = (req as CustomRequest).token as JwtPayload;
    const { task, description, completed } = req.body ?? {}; //if no body messahe we don't want the app to crash, but to tell us the real problem

    if (!task || !description) {
        return sendError(res, 400, "Task and description fields are required");
    }

    try {
        const newTask = await taskModel.create({
            task,
            description,
            completed,
            userId: id,
        });

        //calling our success handling method with especific data
        return sendSuccess(res, 201, `${task} added to your tasks`);

        //DB Error handling
    } catch (error: unknown) {
        return sendError(res, 500, "Unable to add task right now");
    }
}

export const getAll = async (req: Request, res: Response) => {
    const { id } = (req as CustomRequest).token as JwtPayload;

    try {
        const allTasks = await taskModel.find({userId:id});

        //calling our success handling method with especific data
        return sendSuccess(res, 200, allTasks);

        //DB Error handling
    } catch (error: unknown) {
        return sendError(res, 500, "Unable to do the search");
    }
}

export const getOne = async (req: Request<taskParams, {}, {}>, res: Response) => {
    const { id } = (req as unknown as CustomRequest).token as JwtPayload;
    const { taskId} = req.params ?? {};

    if (!taskId) {
        return sendError(res, 400, "TaskId is required");
    }

    if (!mongoose.Types.ObjectId.isValid(taskId)){
        return sendError(res, 400, "TaskId is malformed");
    }

    try {
        const taskInfo = await taskModel.findOne({userId:id, _id: taskId});

        if(!taskInfo){
            return sendError(res, 404, "This task doesn't exist");
        }

        return sendSuccess(res, 200, taskInfo);

    } catch (error: unknown) {
        return sendError(res, 500, "Unable to do the search");
    }
}

export const updateOne = async (req: Request<taskParams, {}, Partial<authBody>>, res: Response) => {
    const { id } = (req as unknown as CustomRequest).token as JwtPayload;
    const { taskId} = req.params ?? {};

    if (!taskId) {
        return sendError(res, 400, "Task ID is required");
    }

        if (!mongoose.Types.ObjectId.isValid(taskId)){
        return sendError(res, 400, "TaskId is malformed");
    }

    //Check If the update request came without data
    if(!req.body || Object.keys(req.body).length === 0){
        return sendError(res, 400, "There are no changes requested");
    }

    try {
        const updateTask = await taskModel.findOneAndUpdate(
            {userId:id, _id: taskId},
            //Only what is inside req.body will be updated
            {$set: req.body},
            {new:true}
        );

        if(!updateTask){
            return sendError(res, 404, "This task doesn't exist");
        }

        return sendSuccess(res, 200, updateTask);

    } catch (error: unknown) {
        return sendError(res, 500, "Unable to do the search");
    }
}

export const deleteOne = async (req: Request<taskParams, {}, {}>, res: Response) => {
    const { id } = (req as unknown as CustomRequest).token as JwtPayload;
    const { taskId } = req.params ?? {};

    if (!taskId) {
        return sendError(res, 400, "Task ID is required");
    }

        if (!mongoose.Types.ObjectId.isValid(taskId)){
        return sendError(res, 400, "TaskId is malformed");
    }

    try {
        const deleteTask = await taskModel.findOneAndDelete({userId:id, _id: taskId});

        if(!deleteTask){
            return sendError(res, 404, "This task doesn't exist");
        }

        return sendSuccess(res, 200, `Task ${deleteTask.task} has been deleted`);

    } catch (error: unknown) {
        return sendError(res, 500, "Unable to do the search");
    }
}
