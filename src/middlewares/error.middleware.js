// error.middleware.js
import { ApiError } from "../utils/ApiError.js";

const errorMiddleware = (err, req, res, next) => {
    console.error(err); // Debugging ke liye

    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({
            success: err.success,
            statusCode: err.statusCode,
            message: err.message,
            errors: err.errors || [],
            data: err.data || null
        });
    }

    // Agar koi unknown error hua
    return res.status(500).json({
        success: false,
        statusCode: 500,
        message: err.message || "Something went wrong"
    });
};

export { errorMiddleware };
