import User from "../models/user.model.js";

const getUser = async (userId, username = null) => {
    const matchCondition = {};
    if (userId) {
        matchCondition._id = userId;
    } else if (username) {
        matchCondition.username = username;
    } else {
        return null; // Or throw an error if an identifier is always required
    }

    const user = await User.aggregate([
        {
            $match: matchCondition
        }, {
            $lookup: {
                from: "posts",
                localField: "_id",
                foreignField: "author",
                as: "posts",
                pipeline: [
                    {
                        $project: {
                            title: 1,
                            description: 1,
                            tags: 1,
                            images: 1,

                        }
                    },{
                        $sort: {
                            createdAt: 1
                        }
                    }
                ]

            }
        },
        {
            $project: {
                name: 1,
                username: 1,
                email: 1,
                photoURL: 1,
                coverPhotoURL: 1,
                followers: 1,
                following: 1,
                posts: 1
            }
        }
    ]);

    return user.length > 0 ? user[0] : null;
};

export { getUser };
