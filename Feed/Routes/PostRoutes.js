const express = require('express');
const {
    addPost,
    getAllPost,
    addBookmarks,
    getUserBookmarks,
    deleteBookmarks,
    getBookmarksByUserID,
    AddToLike,
    RemoveLike,
    getLikesByUserID,
    deletePost,
    UpdatePost,
    getLikesDataInfo,
    AddComments,
    RemoveComments,
    updateComment,
    getCommentsByPostID,
    AddFollow,
    getPostsByFollowing,
    getConversations,
    getConversationMessages,
    sendMessage,
    markConversationRead,
    getNotifications,
    markNotificationsRead,
} = require('../Controller/FeedController');
const { subscribeToFeedUpdates } = require('../realtime');
const FeedRouter = express.Router();

FeedRouter.get('/events', subscribeToFeedUpdates);

// Post Requests
FeedRouter.post('/upload-post', addPost);
FeedRouter.post('/add-bookmarks', addBookmarks);
FeedRouter.post('/add-like', AddToLike);
FeedRouter.post('/add-comment', AddComments);
FeedRouter.post('/add-follow', AddFollow);

// Get Requests
FeedRouter.get('/all-posts', getAllPost);
FeedRouter.get('/user-bookmarks/:userID', getUserBookmarks);
FeedRouter.get('/user-bookmarks-by-user/:userID', getBookmarksByUserID);
FeedRouter.get('/user-likes/:userID', getLikesByUserID);
FeedRouter.get('/likes-data/:postID', getLikesDataInfo);
FeedRouter.get('/comments/:postID', getCommentsByPostID);
FeedRouter.get('/user-feed/:userID', getPostsByFollowing);
FeedRouter.get('/conversations/:userID', getConversations);
FeedRouter.get('/messages/:userID/:otherUserID', getConversationMessages);
FeedRouter.get('/notifications/:userID', getNotifications);

FeedRouter.post('/messages', sendMessage);

//update Requests
FeedRouter.put('/update-post', UpdatePost);
FeedRouter.put('/update-comment', updateComment);
FeedRouter.put('/messages/read', markConversationRead);
FeedRouter.put('/notifications/read', markNotificationsRead);

// Delete Requests
FeedRouter.delete('/delete-bookmark', deleteBookmarks);
FeedRouter.delete('/remove-like', RemoveLike);
FeedRouter.delete('/delete-post/:postID', deletePost);
FeedRouter.delete('/remove-comment/:commentID/:userID', RemoveComments);

module.exports = FeedRouter;
