import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { getUser } from "../utils/user.utils.js";

const verifyJwt = async (req, res, next) => {
    const token = req.cookies?.accessToken || req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
        return next(new ApiError(401, "Unauthorized: No token provided"));
    }

    try {
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        const user = await User.findById(decoded.id).select("-password -refreshToken");

        if (!user) {
            return next(new ApiError(401, "Unauthorized: Invalid user"));
        }

        req.user = user;
        return next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            try {
                const refreshToken = req.cookies?.refreshToken;
                if (!refreshToken) {
                    return next(new ApiError(401, "Unauthorized: No refresh token"));
                }

                const decodedRefreshToken = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
                const user = await User.findById(decodedRefreshToken.id);

                if (!user || user.refreshToken !== refreshToken) {
                    return next(new ApiError(401, "Unauthorized: Invalid refresh token"));
                }

                const newAccessToken = user.generateAccessToken();
                
                res.cookie("accessToken", newAccessToken, {
                    httpOnly: true,
                    secure: true,
                    maxAge: 24 * 60 * 60 * 1000 // 1d
                });

                req.user = user;
                return next();

            } catch (refreshError) {
                return next(new ApiError(401, "Unauthorized: Refresh token expired or invalid"));
            }
        }
        return next(new ApiError(401, "Unauthorized: Invalid token"));
    }
};

export { verifyJwt }
