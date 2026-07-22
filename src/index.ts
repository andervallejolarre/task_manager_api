import dotenv from "dotenv"
import mongoose from "mongoose"
import app from "./app"

dotenv.config()

const PORT = process.env.PORT || 4040
const MONGODB_URL = process.env.MONGODB_URL as string

if (!MONGODB_URL) {
    console.error("No MongoDB URL secret code");
    process.exit(1);
}

if (!process.env.JWT_SECRET) {
    console.error("No jwt secret code");
    process.exit(1);
}

mongoose.connect(MONGODB_URL)
    .then(() => {
        console.log("Connected to MongoDB")
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`)
        })
    })
    .catch((error) => {
        console.error("MongoDB connection error:", error);
        process.exit(1);
    })
