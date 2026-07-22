import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import validator from "validator";
import jwt from "jsonwebtoken";
import UserModel from "../models/UserModel";
//types for our body messages
import { RegisterBody, LoginBody } from "../types/user";

    //Method for error message handling
    function sendError(res: Response, status: number, message: string) {
        return res.status(status).send({ ok: false, payload: message });
    }
    //Method for success message handling
    function sendSuccess(res: Response, status: number, payload: unknown, token?: string) {
        return res.status(status).send({ ok: true, payload, token });
    }
    //Method for normalizing email data before reaching DB
    function normalizeEmail(email: string) {
        return email.trim().toLowerCase();
    }

    /*Here we state the type of message we are passing the request (Params, ResBody, ReqBody)
    In this case we are not passing params, nor resBody, but we are passing ReqBody with our 
    RegisterBody Interface format*/
    export const newUser = async (req: Request<{}, {}, RegisterBody>, res: Response) => {
        const { name, email, password, password2 } = req.body ?? {};

        if (!name || !email || !password || !password2) {
            //calling our error handling method with especific data
            return sendError(res, 400, "All fields are required");
        }

        if (password !== password2) {
            return sendError(res, 400, "Passwords do not match");
        }

        //Normalizing email
        const normalizedEmail = normalizeEmail(email);
        if (!validator.isEmail(normalizedEmail)) {
            return sendError(res, 400, "Invalid email" );
        }

        try {
            const existingUser = await UserModel.findOne({ email: normalizedEmail });
            if (existingUser) {
                return sendError(res, 409, "This email is already registered");
            }
            //Hashing Password
            const salt = await bcrypt.genSalt(12);
            const hash = await bcrypt.hash(password, salt);

            const newUser = await UserModel.create({
                name,
                email: normalizedEmail,
                password: hash,
            });

            const token = jwt.sign({ id: newUser._id, email: newUser.email }, (process.env.JWT_SECRET || "test-secret") as string, { expiresIn: "1h" });
            //calling our success handling method with especific data
            return sendSuccess(res, 201, `User ${name} created successfully`, token);

            //DB Error handling
        } catch (error: unknown) {
            //type variables for our error
            const mongoError = error as { code?: number; name?: string };

            if (mongoError.code === 11000 || mongoError.name === "MongoServerError") {
                return sendError(res, 409, "This email is already registered");
            }

            return sendError(res, 500, "Unable to register user right now");
        }
    }

    /*Here we state the type of message we are passing the request (Params, ResBody, ReqBody)
    In this case we are not passing params, nor resBody, but we are passing ReqBody with our 
    LoginBody Interface format*/
    export const login = async(req: Request<{}, {}, LoginBody>, res: Response) => {
        const { email, password } = req.body ?? {};

        if (!email || !password) {
            return sendError(res, 400, "Email and password are required");
        }

        try {
            //Normalizing email before comparing DB
            const normalizedEmail = normalizeEmail(email);
            const userLog = await UserModel.findOne({ email: normalizedEmail });
            if (!userLog) {
                return sendError(res, 401, "Invalid email or password");
            }

            const match = await bcrypt.compare(password, userLog.password);
             if (!match) {
                return sendError(res, 401, 'Invalid credentials');
            }
 
            const token = jwt.sign({ id: userLog._id, email: userLog.email }, (process.env.JWT_SECRET || "test-secret") as string, { expiresIn: "1h" });

            return sendSuccess(res, 200, "Welcome back", token);

            //DB Error handling
        } catch (error: unknown) {
            console.error(error);
            return sendError(res, 500, "Unable to login right now");
        }
    }