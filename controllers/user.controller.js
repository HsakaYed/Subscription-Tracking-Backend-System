import userModel from "../models/user.model.js";

export const getUsers = async (req, res, next) => {

    try {
        const users = await userModel.find({}, { password: 0 });

        res.status(200).json({
            success: true,
            data: users
        });
    }
    catch (error) {
        next(error);
    }
}

export const getUser = async (req, res, next) => {

    try {
        const user = await userModel.findById(req.params.id, { password: 0 });

        if (!user) {
            const error = new Error('User not found');
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            data: user
        });
    }
    catch (error) {
        next(error);
    }
}