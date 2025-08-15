import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import User from "../models/user.model.js";
import validator from 'validator';
import { uploadCloudinary } from "../utils/cloudinary.js";

const getUser = async (userId, username = null) => {
    // const user = await User.findById(userId).select("-password -refreshToken")
    const user = await User.aggregate([
        {
            $match: { $or: [{ _id: userId }, { username: username }] }
        },
        {
            $project: {
                name: 1,
                username: 1,
                email: 1,
                photoURL: 1,
                coverPhotoURL: 1,
                followers: 1,
                following: 1
            }
        }
    ])
    return user
}

const generateTokens = async (user) => {
    const accessToken = user.generateAccessToken(user._id)
    const refreshToken = user.generateRefreshToken(user._id)
    return { accessToken, refreshToken }

}


const registerUser = asyncHandler(async (req, res) => {
    const { username, name, email, password } = req.body;

    if (!username || !name || !email || !password) {
        throw new ApiError(400, "All fields are required");
    }

    if (!validator.isEmail(email)) {
        throw new ApiError(400, "Invalid email");
    }

    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
        throw new ApiError(400, "User already exists");
    }

    const user = await User.create({
        username: username.trim().toLowerCase(),
        name,
        email: email.trim().toLowerCase(),
        password
    });

    const { accessToken, refreshToken } = await generateTokens(user);
    user.refreshToken = refreshToken;
    await user.updateOne({ refreshToken });

    res
        .status(200)
        .cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: true,
            maxAge: 24 * 60 * 60 * 1000 // 1d 
        })
        .cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: true,
            maxAge: 30 * 24 * 60 * 60 * 1000 // 30d
        })
        .json(new ApiResponse(200, "User registered successfully"));
});



const loginUser = asyncHandler(async (req, res) => {

    const { username, email, password } = req.body;
    if (!username && !email || !password) {
        throw new ApiError(400, "All fields are required")
    }
    const user = await User.findOne({ $or: [{ username }, { email }] })
    if (!user) {
        throw new ApiError(400, "User not found")
    }
    const isPasswordMatched = await user.comparePassword(password)
    if (!isPasswordMatched) {
        throw new ApiError(400, "Invalid credentials")
    }
    const { accessToken, refreshToken } = await generateTokens(user)
    user.refreshToken = refreshToken;
    await user.updateOne({ refreshToken });

    res
        .status(200)
        .cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: true,
            maxAge: 24 * 60 * 60 * 1000 // 1d 
        })
        .cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: true,
            maxAge: 30 * 24 * 60 * 60 * 1000 // 30d
        })
        .json(new ApiResponse(200, "User logged in successfully"))
})
const logoutUser = asyncHandler(async (req, res) => {
    const loggedInUser = req.user;

    loggedInUser.refreshToken = "";
    await loggedInUser.updateOne({ refreshToken: "" });


    res.status(200)
        .clearCookie("accessToken")
        .clearCookie("refreshToken")
        .json(new ApiResponse(200, "User logged out successfully"))
})


const protectedRoute = asyncHandler(async (req, res) => {
    const user = req.user;
    const getUser = await getUser(user._id)
    if (!getUser) {
        throw new ApiError(400, "User not found")
    }
    res.json(new ApiResponse(200, "Protected route accessed successfully", getUser))
})


const getUserByParams = asyncHandler(async (req, res) => {
    const { username } = req.params;
    const getUser = await getUser(null, username)
    if (!getUser) {
        throw new ApiError(400, "User not found")
    }
    res.json(new ApiResponse(200, "User found successfully", getUser))
})

const changeProfilePhoto = asyncHandler(async (req, res) => {
    const file = req.file;
    if (!file) {
        throw new ApiError(400, "No file uploaded")
    }
    const uploadResponse = await uploadCloudinary(file.path)
    if (!uploadResponse) {
        throw new ApiError(400, "Failed to upload file")
    }
    const loggedInUser = req.user;
    loggedInUser.photoURL = uploadResponse.secure_url;
    await loggedInUser.updateOne({ photoURL: uploadResponse.secure_url });
    const user = await getUser(loggedInUser._id)
    res.json(new ApiResponse(200, "Profile photo changed successfully", user))
})

const changeCoverPhoto = asyncHandler(async (req, res) => {
    const file = req.file;
    if (!file) {
        throw new ApiError(400, "No file uploaded")
    }
    const uploadResponse = await uploadCloudinary(file.path)
    if (!uploadResponse) {
        throw new ApiError(400, "Failed to upload file")
    }
    const loggedInUser = req.user;
    loggedInUser.coverPhotoURL = uploadResponse.secure_url;
    await loggedInUser.updateOne({ coverPhotoURL: uploadResponse.secure_url });
    const user = await getUser(loggedInUser._id)
    res.json(new ApiResponse(200, "Cover photo changed successfully", user))
})
const changePassword = asyncHandler(async (req, res) => {
    const { password, newPassword } = req.body;
  
    if (!password || !newPassword) {
      throw new ApiError(400, "All fields are required");
    }
  
    const loggedInUser = req.user;
    const user = await User.findById(loggedInUser._id);
  
    const isPasswordMatched = await user.comparePassword(password);
    console.log("",isPasswordMatched)
    if (!isPasswordMatched) {
      throw new ApiError(400, "Current password is incorrect");
    }
  
    if (password === newPassword) {
      throw new ApiError(400, "New password must be different from old password");
    }
    
    user.password = newPassword;
    await user.save();
  
    res.json(new ApiResponse(200, "Password changed successfully"));
  });
  

export {
    registerUser,
    loginUser,
    logoutUser,
    protectedRoute,
    getUserByParams,
    changeProfilePhoto,
    changeCoverPhoto,
    changePassword
}
