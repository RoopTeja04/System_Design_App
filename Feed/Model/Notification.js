const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema(
    {
        userID: { type: String, required: true },
        actorID: { type: String, required: true },
        actorName: { type: String, required: true },
        type: {
            type: String,
            enum: ['follow', 'like', 'comment', 'message'],
            required: true,
        },
        postID: { type: String, default: null },
        message: { type: String, required: true },
        isRead: { type: Boolean, default: false },
    },
    { timestamps: true }
);

NotificationSchema.index({ userID: 1, createdAt: -1 });

module.exports = mongoose.model('NotificationSchema', NotificationSchema);
