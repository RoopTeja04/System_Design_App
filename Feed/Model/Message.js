const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema(
    {
        senderID: { type: String, required: true },
        recipientID: { type: String, required: true },
        message: { type: String, required: true, trim: true, maxlength: 2000 },
        readAt: { type: Date, default: null },
    },
    { timestamps: true }
);

MessageSchema.index({ senderID: 1, recipientID: 1, createdAt: -1 });
MessageSchema.index({ recipientID: 1, readAt: 1, createdAt: -1 });

module.exports = mongoose.model('MessageSchema', MessageSchema);
