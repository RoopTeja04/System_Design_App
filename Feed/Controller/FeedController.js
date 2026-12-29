const Bookmarks = require('../Model/Bookmarks');
const CommentModel = require('../Model/Comment');
const Likes = require('../Model/Likes');
const PostModel = require('../Model/post');
const UserModel = require('../Model/UserModel');
const FollowModel = require('../Model/Follow');
const { publishFeedUpdate } = require('../realtime');
const MessageModel = require('../Model/Message');
const NotificationModel = require('../Model/Notification');

const createNotification = async ({ userID, actorID, type, postID = null, message }) => {
    if (!userID || !actorID || userID === actorID) return null;

    const actor = await UserModel.findById(actorID).select('name username').lean();
    const notification = await NotificationModel.create({
        userID,
        actorID,
        actorName: actor?.username || actor?.name || 'Someone',
        type,
        postID,
        message,
    });
    publishFeedUpdate('notification-created', null, userID);
    return notification;
};

exports.addPost = async (req, res) => {
    try {
        const { title, des, userID, profileName, mediaURL } = req.body;

        if (!title?.trim() || !userID || !profileName?.trim()) {
            return res.status(400).json({ message: 'A title and signed-in profile are required' });
        }
        const createdPost = await PostModel.create({
            title,
            des,
            userID,
            profileName,
            mediaURL,
        });
        publishFeedUpdate('post-created', String(createdPost._id));

        return res
            .status(200)
            .json({ message: 'Post Created Successfully', createdPost });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down' });
    }
};

exports.getAllPost = async (req, res) => {
    try {
        const allPosts = await PostModel.find().sort({ createdAt: -1 });
        return res.status(200).json({ message: 'All Posts', allPosts });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down' });
    }
};

exports.addBookmarks = async (req, res) => {
    try {
        const { userID, postID } = req.body;

        if (!userID || !postID) {
            return res
                .status(400)
                .json({ message: 'Unable to Add in Bookmarks' });
        }

        const CreatedBookmarks = await Bookmarks.findOneAndUpdate(
            { userID, postID },
            { $setOnInsert: { userID, postID } },
            { upsert: true, new: true }
        );
        publishFeedUpdate('bookmark-added', postID);

        return res
            .status(200)
            .json({ message: 'Added to Bookmarks', CreatedBookmarks });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down' });
    }
};

exports.getUserBookmarks = async (req, res) => {
    try {
        const { userID } = req.params;

        if (!userID) {
            return res.status(400).json({ message: 'Unable to Get Bookmarks' });
        }

        const bookmarks = await Bookmarks.find({ userID });
        return res.status(200).json({ message: 'User Bookmarks', bookmarks });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down' });
    }
};

exports.deleteBookmarks = async (req, res) => {
    try {
        const { userID } = req.query;
        const { postID } = req.query;

        if (!userID || !postID) {
            return res
                .status(400)
                .json({ message: 'Unable to Remove Bookmark' });
        }

        const deletedBookmark = await Bookmarks.deleteOne({ userID, postID });
        if (deletedBookmark.deletedCount) publishFeedUpdate('bookmark-removed', postID);

        return res.status(200).json({
            message: 'Bookmark Removed Successfully',
            deletedBookmark,
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down' });
    }
};

exports.getBookmarksByUserID = async (req, res) => {
    try {
        const { userID } = req.params;

        if (!userID) {
            return res.status(401).json({ message: 'Unable to Get Bookmarks' });
        }

        const bookmarks = await Bookmarks.find({ userID }).populate('postID');

        return res.status(200).json({ message: 'User Bookmarks', bookmarks });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.AddToLike = async (req, res) => {
    try {
        const { userID, postID } = req.body;

        if (!userID || !postID) {
            return res.status(400).json({ message: 'Unable to Add Like' });
        }
        const likeResult = await Likes.updateOne(
            { userID, postID },
            { $setOnInsert: { userID, postID } },
            { upsert: true }
        );

        if (likeResult.upsertedCount) {
            await PostModel.updateOne({ _id: postID }, { $inc: { likesCount: 1 } });
            publishFeedUpdate('like-added', postID);
            const post = await PostModel.findById(postID).select('userID').lean();
            await createNotification({
                userID: post?.userID,
                actorID: userID,
                type: 'like',
                postID,
                message: 'liked your post',
            });
        }
        const createdLike = await Likes.findOne({ userID, postID });

        return res
            .status(200)
            .json({ message: 'Like Added Successfully', createdLike });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.RemoveLike = async (req, res) => {
    try {
        const { userID, postID } = req.body;

        if (!userID || !postID) {
            return res.status(400).json({ message: 'Unable to dislike' });
        }

        const deleteLike = await Likes.deleteOne({ postID, userID });

        if (deleteLike.deletedCount) {
            await PostModel.updateOne(
                { _id: postID, likesCount: { $gt: 0 } },
                { $inc: { likesCount: -1 } }
            );
            publishFeedUpdate('like-removed', postID);
        }

        return res
            .status(200)
            .json({ message: 'Like Removed Successfully', deleteLike });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.getLikesByUserID = async (req, res) => {
    try {
        const { userID } = req.params;

        if (!userID) {
            return res.status(401).json({ message: 'Unable to Get Likes' });
        }

        const likes = await Likes.find({ userID });

        return res.status(200).json({ message: 'User Likes', likes });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.deletePost = async (req, res) => {
    try {
        const { postID } = req.params;

        if (!postID) {
            return res.status(400).json({ message: 'Unable to Delete Post' });
        }

        const deletedPost = await PostModel.findByIdAndDelete(postID);
        if (!deletedPost) {
            return res.status(404).json({ message: 'Post Not Found' });
        }
        await Promise.all([
            Likes.deleteMany({ postID }),
            Bookmarks.deleteMany({ postID }),
            CommentModel.deleteMany({ postID }),
        ]);
        publishFeedUpdate('post-deleted', postID);

        res.status(200).json({ message: 'Post Deleted Successfully' });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.UpdatePost = async (req, res) => {
    try {
        const { title, des, postID } = req.body;

        if (!title || !postID) {
            return res.status(400).json({ message: 'Unable to Update Post' });
        }

        const updatedPost = await PostModel.findByIdAndUpdate(
            { _id: postID },
            { title, des },
            { new: true }
        );

        if (updatedPost) publishFeedUpdate('post-updated', postID);

        return res
            .status(200)
            .json({ message: 'Post Updated Successfully', updatedPost });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.getLikesDataInfo = async (req, res) => {
    try {
        const { postID } = req.params;

        if (!postID) {
            return res.status(400).json({ message: 'Unable Get Likes Data' });
        }

        const LikesData = await Likes.find({ postID }).lean();

        if (LikesData.length === 0) {
            return res.status(200).json({ message: 'No likes found' });
        }

        const userIDs = [...new Set(LikesData.map((like) => like.userID))];

        const FetchUserInfos = await UserModel.find({ _id: userIDs }).select(
            '-password -email'
        );

        return res.status(200).json({
            message: 'Likes Data',
            Total_Likes: LikesData.length,
            FetchUserInfos,
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.AddComments = async (req, res) => {
    try {
        const { postID, userID, userName, comment } = req.body;

        if (!postID || !userID || !userName || !comment) {
            return res.status(400).json({ message: 'Unable to Add Comments' });
        }

        const createdComment = await CommentModel.create({
            postID,
            userID,
            userName,
            comment,
        });

        await PostModel.updateOne({ _id: postID }, { $inc: { commentsCount: 1 } });
        publishFeedUpdate('comment-added', postID);
        const post = await PostModel.findById(postID).select('userID').lean();
        await createNotification({
            userID: post?.userID,
            actorID: userID,
            type: 'comment',
            postID,
            message: `commented: ${comment.slice(0, 120)}`,
        });

        return res
            .status(200)
            .json({ message: 'Comment added Successfully', createdComment });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.RemoveComments = async (req, res) => {
    try {
        const { commentID, userID } = req.params;

        const findComment = await CommentModel.findById(commentID);

        if (!findComment) {
            return res.status(404).json({ message: 'Comment Not Found' });
        }

        if (userID !== findComment.userID) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const DeletedComment = await CommentModel.findByIdAndDelete(commentID);

        await PostModel.updateOne(
            { _id: findComment.postID, commentsCount: { $gt: 0 } },
            { $inc: { commentsCount: -1 } }
        );
        publishFeedUpdate('comment-removed', findComment.postID);

        return res
            .status(200)
            .json({ message: 'Comment Deleted Successfully', DeletedComment });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.updateComment = async (req, res) => {
    try {
        const { commentID, userID, comment } = req.body;

        const findComment = await CommentModel.findById(commentID);

        if (!findComment) {
            return res.status(404).json({ message: 'Comment Not Found' });
        }

        if (userID !== findComment.userID) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const updatedComment = await CommentModel.findByIdAndUpdate(
            commentID,
            { comment },
            { new: true }
        );
        publishFeedUpdate('comment-updated', findComment.postID);

        return res
            .status(200)
            .json({ message: 'Comment Updated Successfully', updatedComment });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.getCommentsByPostID = async (req, res) => {
    try {
        const { postID } = req.params;

        if (!postID) {
            return res.status(400).json({ message: 'Unable to Get Comments' });
        }

        const comments = await CommentModel.find({ postID }).lean();

        return res.status(200).json({
            message: 'Comments',
            commentsCount: comments.length,
            comments,
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.AddFollow = async (req, res) => {
    try {
        const { followerID, followingID, userName } = req.body;

        if (!followerID || !followingID) {
            return res.status(400).json({ message: 'Unable to Follow' });
        }

        if (followerID === followingID) {
            return res.status(400).json({ message: 'You cannot follow yourself' });
        }
        const CreatedFollow = await FollowModel.findOneAndUpdate(
            { followerID, followingID },
            { $setOnInsert: { followerID, followingID, userName: userName || '' } },
            { upsert: true, new: true }
        );
        publishFeedUpdate('follow-added');
        await createNotification({
            userID: followingID,
            actorID: followerID,
            type: 'follow',
            message: 'started following you',
        });

        return res
            .status(200)
            .json({ message: 'Following Successfully', CreatedFollow });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.getPostsByFollowing = async (req, res) => {
    try {
        const { userID } = req.params;

        const FollowingList = await FollowModel.find({
            followerID: userID,
        })
            .select('followingID')
            .lean();

        const followingIDs = FollowingList.map((f) => String(f.followingID));

        const feedPost = await PostModel.find({
            userID: { $in: [...new Set([userID, ...followingIDs])] },
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            message: followingIDs.length ? 'Your Feed' : 'Your Posts',
            feedPost,
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server Down', error });
    }
};

exports.getConversations = async (req, res) => {
    try {
        const { userID } = req.params;
        if (!userID) return res.status(400).json({ message: 'User ID is required' });

        const messages = await MessageModel.find({
            $or: [{ senderID: userID }, { recipientID: userID }],
        }).sort({ createdAt: -1 }).limit(500).lean();

        const latestByPerson = new Map();
        const unreadByPerson = new Map();
        for (const message of messages) {
            const personID = message.senderID === userID ? message.recipientID : message.senderID;
            if (!latestByPerson.has(personID)) latestByPerson.set(personID, message);
            if (message.recipientID === userID && !message.readAt) {
                unreadByPerson.set(personID, (unreadByPerson.get(personID) || 0) + 1);
            }
        }

        const people = await UserModel.find({ _id: { $in: [...latestByPerson.keys()] } })
            .select('name username profilePic').lean();
        const peopleByID = new Map(people.map((person) => [String(person._id), person]));
        const conversations = [...latestByPerson.entries()]
            .map(([personID, lastMessage]) => ({
                user: peopleByID.get(personID) || { _id: personID, name: 'Former member' },
                lastMessage,
                unreadCount: unreadByPerson.get(personID) || 0,
            }))
            .sort((a, b) => new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt));

        return res.status(200).json({ conversations });
    } catch {
        return res.status(500).json({ message: 'Unable to load conversations' });
    }
};

exports.getConversationMessages = async (req, res) => {
    try {
        const { userID, otherUserID } = req.params;
        if (!userID || !otherUserID || userID === otherUserID) {
            return res.status(400).json({ message: 'A valid conversation is required' });
        }

        const messages = await MessageModel.find({
            $or: [
                { senderID: userID, recipientID: otherUserID },
                { senderID: otherUserID, recipientID: userID },
            ],
        }).sort({ createdAt: 1 }).limit(500).lean();

        return res.status(200).json({ messages });
    } catch {
        return res.status(500).json({ message: 'Unable to load messages' });
    }
};

exports.sendMessage = async (req, res) => {
    try {
        const { senderID, recipientID } = req.body;
        const message = String(req.body.message || '').trim();
        if (!senderID || !recipientID || senderID === recipientID || !message || message.length > 2000) {
            return res.status(400).json({ message: 'Enter a message of 1 to 2,000 characters' });
        }

        const [sender, recipient] = await Promise.all([
            UserModel.findById(senderID).select('_id'),
            UserModel.findById(recipientID).select('_id'),
        ]);
        if (!sender || !recipient) {
            return res.status(404).json({ message: 'Sender or recipient not found' });
        }

        const createdMessage = await MessageModel.create({ senderID, recipientID, message });
        await createNotification({
            userID: recipientID,
            actorID: senderID,
            type: 'message',
            message: 'sent you a message',
        });
        publishFeedUpdate('message-created', String(createdMessage._id), recipientID, senderID);

        return res.status(201).json({ message: createdMessage });
    } catch {
        return res.status(500).json({ message: 'Unable to send message' });
    }
};

exports.markConversationRead = async (req, res) => {
    try {
        const { userID, otherUserID } = req.body;
        if (!userID || !otherUserID) {
            return res.status(400).json({ message: 'A valid conversation is required' });
        }

        const messagesUpdated = await MessageModel.updateMany(
            { senderID: otherUserID, recipientID: userID, readAt: null },
            { $set: { readAt: new Date() } }
        );
        const notificationsUpdated = await NotificationModel.updateMany(
            { userID, actorID: otherUserID, type: 'message', isRead: false },
            { $set: { isRead: true } }
        );
        if (messagesUpdated.modifiedCount || notificationsUpdated.modifiedCount) {
            publishFeedUpdate('notifications-read', null, userID);
        }
        return res.status(200).json({ message: 'Messages marked as read' });
    } catch {
        return res.status(500).json({ message: 'Unable to update messages' });
    }
};

exports.getNotifications = async (req, res) => {
    try {
        const { userID } = req.params;
        if (!userID) return res.status(400).json({ message: 'User ID is required' });

        const [notifications, unreadCount] = await Promise.all([
            NotificationModel.find({ userID }).sort({ createdAt: -1 }).limit(100).lean(),
            NotificationModel.countDocuments({ userID, isRead: false }),
        ]);
        return res.status(200).json({ notifications, unreadCount });
    } catch {
        return res.status(500).json({ message: 'Unable to load notifications' });
    }
};

exports.markNotificationsRead = async (req, res) => {
    try {
        const { userID, notificationID } = req.body;
        if (!userID) return res.status(400).json({ message: 'User ID is required' });

        const filter = { userID, isRead: false };
        if (notificationID) filter._id = notificationID;
        const updated = await NotificationModel.updateMany(filter, { $set: { isRead: true } });
        if (updated.modifiedCount) publishFeedUpdate('notifications-read', null, userID);
        return res.status(200).json({ message: 'Notifications marked as read' });
    } catch {
        return res.status(500).json({ message: 'Unable to update notifications' });
    }
};
