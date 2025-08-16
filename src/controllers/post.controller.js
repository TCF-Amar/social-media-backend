import { asyncHandler } from "../utils/AsyncHandler.utils.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse..utils.js";
import Post from "../models/post.model.js";
import { uploadCloudinary } from "../utils/cloudinary.utils.js";
import Comment from "../models/comments.model.js";
import Like from "../models/likes.model.js";
const createPost = asyncHandler(async (req, res) => {
    const { title, description, tags } = req.body;
    const files = req.files;

    if (!title && (!files || files.length === 0)) {
        throw new ApiError(400, "Post must have title or at least one image.");
    }

    let imageUrls = [];
    if (files && files.length > 0) {
        const uploadPromises = files.map(file => uploadCloudinary(file.path));
        const uploadResults = await Promise.all(uploadPromises);
        imageUrls = uploadResults.map(result => result.secure_url);
    }

    const post = await Post.create({
        title,
        description,
        tags,
        images: imageUrls,
        author: req.user._id
    });

    if (!post) {
        throw new ApiError(500, "Failed to create post.");
    }

    res.status(201).json(new ApiResponse(201, "Post created successfully", post));
});

const getPosts = asyncHandler(async (req, res) => {
    const posts = await Post.aggregate([
        {
            $lookup: {
                from: "users",
                localField: "author",
                foreignField: "_id",
                as: "author"
            },
        },
        {
        $lookup: {
            from: "likes",
            localField: "_id",
            foreignField: "post",
            as: "likes"
        }
        },
        {
            $lookup: {
                from: "comments",
                localField: "_id",
                foreignField: "post",
                as: "comments"
            }
        },
        {
            $project: {
                title: 1,
                description: 1,
                tags: 1,
                images: 1,
                author: {
                    _id: 1,
                    name: 1,
                    username: 1,
                    photoURL: 1
                },
                likes: 1,
                comments: 1
            }
        }
    ])

    res.status(200).json(new ApiResponse(200, "Posts fetched successfully", posts))
})

const getPost = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const post = await Post.findById(id)
    if (!post) {
        throw new ApiError(400, "Post not found")
    }
    res.status(200).json(new ApiResponse(200, "Post fetched successfully", post))
})

const getPostByUserId = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const post = await Post.find({ author: id })
    if (!post) {
        throw new ApiError(400, "Post not found")
    }
    res.status(200).json(new ApiResponse(200, "Post fetched successfully", post))
})

const updatePost = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const post = await Post.findById(id)
    if (!post) {
        throw new ApiError(400, "Post not found")
    }
    post.title = req.body.title || post.title;
    post.description = req.body.description || post.description;
    post.tags = req.body.tags || post.tags;
    post.images = req.body.images || post.images;
    await post.save();
    res.status(200).json(new ApiResponse(200, "Post updated successfully"))
})

const deletePost = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const post = await Post.findById(id)
    if (!post) {
        throw new ApiError(400, "Post not found")
    }
    await post.remove();
    res.status(200).json(new ApiResponse(200, "Post deleted successfully"))
})


const likePost = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const post = await Post.findById(id)
    if (!post) {
        throw new ApiError(400, "Post not found")
    }

    const alreadyLike = await Like.findOne({ post: id, user: req.user._id })
    if (alreadyLike) {
        throw new ApiError(400, "Post already liked")
    }
    const like = await Like.create({
        post: id,
        user: req.user._id
    })
    await like.save();
    res.status(200).json(new ApiResponse(200, "Post liked successfully"))
})

const dislikePost = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const post = await Post.findById(id)

    if (!post) {
        throw new ApiError(400, "Post not found")
    }
    const like = await Like.findOne({ post: id, user: req.user._id })
    if (!like) {
        throw new ApiError(400, "Post not liked")
    }
    await Like.deleteOne({ post: id, user: req.user._id })

    res.status(200).json(new ApiResponse(200, "Post disliked successfully"))
})

const commentPost = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const post = await Post.findById(id)
    if (!post) {
        throw new ApiError(400, "Post not found")
    }
    const comment = await Comment.create({
        post: id,
        user: req.user._id,
        comment: req.body.comment
    })
    await comment.save()
    res.status(200).json(new ApiResponse(200, "Post commented successfully"))
})

const updateComments = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const post = await Post.findById(id)
    if (!post) {
        throw new ApiError(400, "Post not found")
    }
    const comment = await Comment.findOne({ post: id, user: req.user._id })
    if (!comment) {
        throw new ApiError(400, "Post not commented")
    }
    comment.comment = req.body.comment
    await comment.save()
    res.status(200).json(new ApiResponse(200, "Post commented successfully"))
})

const deleteComments = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const comment = await Comment.findById(id)
    if (!comment) {
        throw new ApiError(400, "Comment not found")
    }
 
    await Comment.deleteOne({ _id: id })
    res.status(200).json(new ApiResponse(200, "Comment deleted successfully"))
})

export {
    createPost,
    getPosts,
    getPost,
    getPostByUserId,
    updatePost,
    deletePost,
    likePost,
    dislikePost,
    commentPost,
    updateComments,
    deleteComments
}
