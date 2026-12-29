const UserModel = require('../Model/UserModel');
const cache = require('../../Shared/Cache');
const PostModel = require('../Model/post');
const FollowModel = require('../Model/Follow');
const LikeModel = require('../../Feed/Model/Likes');
const BookmarkModel = require('../../Feed/Model/Bookmarks');
const CommentModel = require('../../Feed/Model/Comment');
const MessageModel = require('../../Feed/Model/Message');
const NotificationModel = require('../../Feed/Model/Notification');

const removeAccountData = async (userID) => {
    const userPosts = await PostModel.find({ userID }).select('_id').lean();
    const postIDs = userPosts.map((post) => post._id);

    await Promise.all([
        PostModel.deleteMany({ userID }),
        FollowModel.deleteMany({ $or: [{ followerID: userID }, { followingID: userID }] }),
        LikeModel.deleteMany({ $or: [{ userID }, { postID: { $in: postIDs.map(String) } }] }),
        BookmarkModel.deleteMany({ $or: [{ userID }, { postID: { $in: postIDs } }] }),
        CommentModel.deleteMany({ $or: [{ userID }, { postID: { $in: postIDs.map(String) } }] }),
        MessageModel.deleteMany({ $or: [{ senderID: userID }, { recipientID: userID }] }),
        NotificationModel.deleteMany({ $or: [{ userID }, { actorID: userID }] }),
        UserModel.findByIdAndDelete(userID),
    ]);
};

exports.DeleteExpiredAccounts = async () => {
    const expiredUsers = await UserModel.find({
        isDeletionScheduled: true,
        scheduledDeletionAt: { $lte: new Date() },
    }).select('_id').lean();

    for (const user of expiredUsers) {
        await removeAccountData(String(user._id));
    }
};

exports.RequestAccountDeletion = async (req, res) => {
    try {
        const { userID, reason } = req.body;
        if (!userID) {
            return res.status(400).json({ message: 'Unable to schedule account deletion' });
        }

        const user = await UserModel.findById(userID);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const scheduledDeletionAt = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000);
        user.isDeactived = true;
        user.isDeletionScheduled = true;
        user.scheduledDeletionAt = scheduledDeletionAt;
        user.deactiveUntill = scheduledDeletionAt;
        user.deactivateReason = reason || 'Account deletion requested';
        await user.save();

        return res.status(200).json({
            message: 'Account deletion is scheduled. Sign in and reactivate within 15 days to cancel it.',
            scheduledDeletionAt,
        });
    } catch {
        return res.status(500).json({ message: 'Unable to schedule account deletion' });
    }
};

exports.getProfileByID = async (req, res) => {
    try {
        const { userID } = req.params;

        if (!userID) {
            return res.status(401).json({ message: 'Unaurthozied Access' });
        }

        const cacheKey = `profile:${userID}`;

        const CachedData = await cache.get(cacheKey);

        if (CachedData) {
            return res.status(200).json({
                message: 'Data from Cache',
                User: JSON.parse(CachedData),
            });
        }

        const user = await UserModel.findById(userID);

        if (!user) {
            return res.status(404).json({ message: 'User Not Found' });
        }

        const safeUser = user.toObject();
        delete safeUser.password;
        await cache.setEx(cacheKey, 60, JSON.stringify(safeUser));

        return res.status(200).json({ message: 'Success', User: safeUser });
    } catch (err) {
        res.status(500).json({ message: err });
    }
};

exports.getPostsByUserID = async (req, res) => {
    try {
        const { userID } = req.params;

        const cacheKey = `posts:${userID}`;

        const findUser = await UserModel.findById(userID);

        if (!findUser) {
            return res.status(404).json({ message: 'User Not Found' });
        }

        const CachePosts = await createRedisClient.get(cacheKey);

        if (CachePosts) {
            return res.status(200).json({
                message: 'Data from Cache',
                Posts: JSON.parse(CachePosts),
            });
        }

        const Posts = await PostModel.find({ userID }).sort({ createdAt: -1 });

        await cache.setEx(cacheKey, 60, JSON.stringify(Posts));

        return res.status(200).json({ message: 'Success', Posts });
    } catch (err) {
        res.status(500).json({ message: err });
    }
};

exports.getFollowingById = async (req, res) => {
    try {
        const { userID } = req.params;

        if (!userID) {
            return res
                .status(400)
                .json({ message: 'unable to fetch following' });
        }

        const following = await FollowModel.find({
            followerID: userID,
        }).populate('followingID', '-password -email');

        return res
            .status(200)
            .json({ message: 'Following', Count: following.length, following });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.getFollowersByID = async (req, res) => {
    try {
        const { userID } = req.params;

        if (!userID) {
            return res
                .status(400)
                .json({ message: 'unable to fetch following' });
        }

        const followers = await FollowModel.find({
            followingID: userID,
        }).populate('followerID', '-password -email');

        return res
            .status(200)
            .json({ message: 'Followers', Count: followers.length, followers });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.removeFollowing = async (req, res) => {
    try {
        const { id } = req.params;

        const removeFollowing = await FollowModel.findByIdAndDelete(id);

        if (!removeFollowing) {
            return res.status(404).json({ message: 'Following Not Found' });
        }

        return res
            .status(200)
            .json({ message: 'Following Removed Successfully' });
    } catch (err) {
        return res.status(500).json({ message: 'Server Down', err });
    }
};

exports.DeactivateAccount = async (req, res) => {
    try {
        const { reason, days, userID } = req.body;

        const FindUser = await UserModel.findById(userID);

        if (!FindUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        const deactivateTill = new Date();
        deactivateTill.setDate(deactivateTill.getDate() + Number(days));

        FindUser.isDeactived = true;
        FindUser.deactiveUntill = deactivateTill;
        FindUser.deactivateReason = reason;

        await FindUser.save();

        res.status(200).json({
            message: 'Your Account is Deactivated Successfully',
            deactiveUntill: FindUser.deactiveUntill || deactivateTill,
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server Down', err });
    }
};

exports.ReactivateAccount = async (req, res) => {
    try {
        const { userID, status } = req.body;

        if (!userID || !status) {
            return res.status(400).json({ message: 'Invalid Request' });
        }

        const findUser = await UserModel.findById(userID);

        if (!findUser) {
            return res.status(404).json({ message: 'User Not Found' });
        }

        if (
            findUser.isDeletionScheduled &&
            findUser.scheduledDeletionAt &&
            findUser.scheduledDeletionAt <= new Date()
        ) {
            return res.status(410).json({ message: 'The account recovery period has ended.' });
        }

        if (status) {
            findUser.isDeactived = false;
            findUser.deactiveUntill = null;
            findUser.deactivateReason = null;
            findUser.isDeletionScheduled = false;
            findUser.scheduledDeletionAt = null;
        }

        await findUser.save();

        res.status(200).json({
            message: 'Your Account is Reactivated Successfully',
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server Down', err });
    }
};

exports.UpdateAccount = async (req, res) => {
    try {
        const { userID, name, username, email, bio } = req.body;

        const findUser = await UserModel.findById(userID);

        if (!findUser) {
            return res.status(404).json({ message: 'User Not Founded!' });
        }

        findUser.name = name;
        findUser.username = username;
        findUser.email = email;
        findUser.bio = bio;

        await findUser.save();

        res.status(200).json({ message: 'User Updated Successfully!' });
    } catch (err) {
        return res.status(500).json({ message: 'Server Down', err });
    }
};
