const asyncHandler = (requestHandler) => {
    return function asyncMiddleware(req, res, next) {
        Promise.resolve(requestHandler(req, res, next))
            .catch((err) => next(err));
    };
};

export { asyncHandler };


// const asyncHandler = (fn) => async
// (req, res, next) => {
//     try {
//         await fn(req, res, next)
//     } catch (error) {
//         // next(error)
//         res.status(error.statusCode || 500).json({
//             success: false,
//             message: error.message
//         })
//     }
// };
