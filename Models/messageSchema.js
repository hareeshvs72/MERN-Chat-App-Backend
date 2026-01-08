const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    // Who sent the message
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    // Who receives the message
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },

    // Optional text message
    text: {
      type: String,
      trim: true,
    },

    // Optional image (Cloudinary / S3 URL)
    image: {
      type: String,
    },

    // Message status
    status: {
      type: String,
      enum: ["sent", "delivered", "seen"],
      default: "sent",
    },
  },
  {
    timestamps: true, // adds createdAt & updatedAt
  }
);

/* 🔥 Index for fast chat fetching */
messageSchema.index({ senderId: 1, receiverId: 1 });

module.exports = mongoose.model("messages", messageSchema);
