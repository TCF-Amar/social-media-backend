import { Router } from "express";
import { verifyJwt as authMiddleware } from "../middlewares/auth.middleware.js";
import { createPost, 
    deletePost,
     getPost, 
     getPosts, 
     updatePost ,
     getPostByUserId,
     likePost,
     dislikePost,
     commentPost,
     updateComments,
     deleteComments
    } from "../controllers/post.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
const router = Router();

router.route("/").post(authMiddleware, upload.array("images", 15), createPost)
router.route("/").get(authMiddleware, getPosts)
router.route("/:id").get(authMiddleware, getPost)
router.route("/user/:id").get(authMiddleware, getPostByUserId)
router.route("/:id").put(authMiddleware, updatePost)
router.route("/:id").delete(authMiddleware, deletePost)
router.route("/like/:id").post(authMiddleware, likePost)
router.route("/dislike/:id").post(authMiddleware, dislikePost)
router.route("/comment/:id").post(authMiddleware, commentPost)
router.route("/comment/:id").put(authMiddleware, updateComments)
router.route("/comment/:id").delete(authMiddleware, deleteComments)

export default router;
