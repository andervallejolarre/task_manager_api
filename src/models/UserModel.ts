import mongoose, { Schema, Model } from "mongoose";
import validator from "validator";
import { IUser } from "../types/user"

const userSchema = new Schema<IUser>({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, validate:[validator.isEmail, "Invalid email"] },
    password: { type: String, required: true, minlength: 6 }
}, {
    timestamps: true
});

const UserModel: Model<IUser> = mongoose.model<IUser>("User", userSchema);

export default UserModel;