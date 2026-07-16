import { Document } from "mongoose";

export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface RegisterBody {
  name?: string;
  email?: string;
  password?: string;
  password2?: string;
}

export interface LoginBody {
  email?: string;
  password?: string;
}
