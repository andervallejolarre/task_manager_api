import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import validator from "validator";
import jwt from "jsonwebtoken";
import UserModel from "../models/UserModel";
//types for our body messages
import { RegisterBody, LoginBody } from "../types/user";

const jwtSecret = process.env.JWT_SECRET;

class UserController {
    //Method for error message handling
    private sendError(res: Response, status: number, message: string) {
        return res.status(status).send({ ok: false, payload: message });
    }
    //Method for success message handling
    private sendSuccess(res: Response, status: number, payload: unknown, token?: string) {
        return res.status(status).send({ ok: true, payload, token });
    }
    //Method for normalizing email data before reaching DB
    private normalizeEmail(email: string) {
        return email.trim().toLowerCase();
    }

    /*Here we state the type of message we are passing the request (Params, ResBody, ReqBody)
    In this case we are not passing params, nor resBody, but we are passing ReqBody with our 
    RegisterBody Interface format*/
    async newUser(req: Request<{}, {}, RegisterBody>, res: Response) {
        const { name, email, password, password2 } = req.body;

        if (!name || !email || !password || !password2) {
            //calling our error handling method with especific data
            return this.sendError(res, 400, "All fields are required");
        }

        if (password !== password2) {
            return this.sendError(res, 400, "Passwords do not match");
        }

        //Normalizing email
        const normalizedEmail = this.normalizeEmail(email);
        if (!validator.isEmail(email)) {
            return this.sendError(res, 400, "Email invalid" );
        }

        try {
            const existingUser = await UserModel.findOne({ email: normalizedEmail });
            if (existingUser) {
                return this.sendError(res, 409, "This email is already registered");
            }
            //Hashing Password
            const salt = await bcrypt.genSalt(12);
            const hash = await bcrypt.hash(password, salt);

            const newUser = await UserModel.create({
                name,
                email: normalizedEmail,
                password: hash,
            });

            const token = jwt.sign({ id: newUser._id, email: newUser.email }, jwtSecret as string, { expiresIn: "1h" });
            //calling our success handling method with especific data
            return this.sendSuccess(res, 201, `User ${name} created successfully`, token);

            //DB Error handling
        } catch (error: unknown) {
            //type variables for our error
            const mongoError = error as { code?: number; name?: string };

            if (mongoError.code === 11000 || mongoError.name === "MongoServerError") {
                return this.sendError(res, 409, "This email is already registered");
            }

            return this.sendError(res, 500, "Unable to register user right now");
        }
    }

    /*Here we state the type of message we are passing the request (Params, ResBody, ReqBody)
    In this case we are not passing params, nor resBody, but we are passing ReqBody with our 
    LoginBody Interface format*/
    async login(req: Request<{}, {}, LoginBody>, res: Response) {
        const { email, password } = req.body;

        if (!email || !password) {
            return this.sendError(res, 400, "Email and password are required");
        }

        try {
            //Normalizing email before comparing DB
            const normalizedEmail = this.normalizeEmail(email);
            const userLog = await UserModel.findOne({ email: normalizedEmail });
            if (!userLog) {
                return this.sendError(res, 401, "Invalid email or password");
            }

            const match = await bcrypt.compare(password, userLog.password);
             if (!match) {
                return this.sendError(res, 401, 'Invalid credentials');
            }
 
            const token = jwt.sign({ id: userLog._id, email: userLog.email }, jwtSecret as string, { expiresIn: "1h" });

            return this.sendSuccess(res, 200, "Welcome back", token);

            //DB Error handling
        } catch (error: unknown) {
            console.error(error);
            return this.sendError(res, 500, "Unable to login right now");
        }
    }
}

export default new UserController();