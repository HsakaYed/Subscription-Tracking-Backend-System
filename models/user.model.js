import mongoose from "mongoose";
import { Schema } from 'mongoose'

const userSchema = new Schema({
    name: {
        type: String,
        required: [true, 'User name is required'],
        trim: true,
        minLength: 2,
        maxLength: 50
    },
    email: {
        type: String,
        required: [true, 'User email is required'],
        unique: [true, 'User email must be unique'],
        trim: true,
        lowercase: [true, 'Email must be i lowercase'],
        match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
            'Please provide a valid email address'],
        minLength: 5,
        maxLength: 255
    },
    password: {
        type: String,
        required: [true, 'User Password is required'],
        minLength: 6
    }
}, { timestamps: true });

const userModel = mongoose.model('User', userSchema);

export default userModel;