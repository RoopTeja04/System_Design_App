const mongoose = require('mongoose');

const BookmarksSchema = new mongoose.Schema(
    {
        userID: {
            type: String,
            required: true,
        },
        postID: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'PostSchema',
            required: true,
        },
    },
    { timestamps: true }
);

BookmarksSchema.index({ userID: 1, postID: 1 }, { unique: true });

module.exports = mongoose.model('BookmarksSchema', BookmarksSchema);
