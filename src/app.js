import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
const app = express();

app.use(express.json({ limit: "50mb" }));
app.use(cookieParser());
app.use(cors());
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(express.static("public"));

// api routes
import userRouter from "./routes/user.routes.js";
import postRouter from "./routes/post.routes.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

app.use("/api/v1/user", userRouter);
app.use("/api/v1/post", postRouter);


app.use(errorMiddleware)
export default app;