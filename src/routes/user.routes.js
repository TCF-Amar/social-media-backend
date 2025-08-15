import { Router } from "express";
import {
    registerUser,
    loginUser,
    logoutUser,
    protectedRoute,
    getUserByParams,
    changeProfilePhoto,
    changeCoverPhoto,
    changePassword
} from "../controllers/user.controller.js";
import { verifyJwt as authMiddleware } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
const router = Router();

router.route("/register").post(registerUser)
router.route("/login").post(loginUser)
router.route("/logout").post(authMiddleware, logoutUser)
router.route("/protected").get(authMiddleware, protectedRoute)
router.route("/:username").get(authMiddleware, getUserByParams)
router.route("/change-profile-photo").post(authMiddleware, upload.single("photo"), changeProfilePhoto)
router.route("/change-cover-photo").post(authMiddleware, upload.single("cover-photo"), changeCoverPhoto)
router.route("/change-password").post(authMiddleware, changePassword)
export default router;
