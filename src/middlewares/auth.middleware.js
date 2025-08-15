import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const verifyJwt = async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken || req.headers.authorization?.replace("Bearer ", "");
        if (!token) {
            throw new ApiError(401, "Unauthorized");
        }
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

        if(!decoded){
            
            const refreshToken = req.cookies?.refreshToken;
            const decodedRefreshToken = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

            const verifyUser = await User.findById(decodedRefreshToken.id)
            if(!verifyUser){
                throw new ApiError(401, "Unauthorized");
            }
            if(verifyUser.refreshToken !== refreshToken){
                throw new ApiError(401, "Unauthorized");
            }
            const accessToken = await jwt.sign({ id: verifyUser._id }, process.env.ACCESS_TOKEN_SECRET, {
                expiresIn: process.env.ACCESS_TOKEN_EXPIRY
            });
            
            res
                .status(200)
                .cookie("accessToken", accessToken, {
                    httpOnly: true,
                    secure: true,
                    maxAge: 24 * 60 * 60 * 1000 // 1d 
                })
              
                .json(new ApiResponse(200, "User logged in successfully"))
                return next();
        }



        const loggedInUser = await User.findById(decoded.id).select("-password -refreshToken");
        if (!loggedInUser) {
            throw new ApiError(401, "Unauthorized");
        }
        req.user = loggedInUser;
        return next();
    } catch (error) {
        throw new ApiError(401, "Unauthorized");
    }
}

export { verifyJwt }
