const messageSchema = require("../Models/messageSchema");
const messages = require("../Models/messageSchema");
const cloudinary = require("../utilis/cloudinary")
const { io, onlineUsers } = require("../index");

exports.sendMessageController = async (req, res) => {
    console.log("inside sendMessageController");
    
  try {
    const senderId = req.user   ;
    // console.log(senderId);
    console.log(req.body);
    
    
    const { receiverId, text  } = req.body;
 let image = req.file ? req.file.path : null;
  console.log("receiverId",receiverId);
  
    if (!text && !image) {
      return res.status(400).json({ message: "Message content required" });
    }
  if(image){
    const result = await cloudinary.uploader.upload(image)
    console.log(result.secure_url);
     image = result.secure_url
  }
    const newMessage = await messages.create({
      senderId,
      receiverId,
      text,
      image,
      status: "sent",
    });
  

    res.status(201).json({
      success: true,
      message: newMessage,
    });
  } catch (error) {
    console.log(error);
    
    res.status(500).json({ message: "Failed to send message" });
  }
};

exports.getMessagesController = async (req, res) => {
    console.log("inside getMessagesController ");
    
  try {
    const loggedInUserId = req.user;
    console.log(loggedInUserId);
    
    const { receiverId } = req.params;

    const message = await messages.find({
      $or: [
        { senderId: loggedInUserId, receiverId },
        { senderId: receiverId, receiverId: loggedInUserId },
      ],
    }).sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      message,
    });
  } catch (error) {
    console.log(error);
    
    res.status(500).json({ message: "Failed to load messages" });
  }
};

exports.markMessagesAsSeenController = async (req, res) => {
  console.log("inside markMessagesAsSeenController");

  try {
    const receiverId = req.user;        // ✅ OK (userId)
    const senderId = req.params.id;     // ✅ FIXED

   const messageUpdate = await messageSchema.updateMany(
      {
        senderId,
        receiverId,
        status: { $ne: "seen" },
      },
      {
        $set: { status: "seen" },       // ✅ FIXED
      }
    );

    // 🔔 notify sender in real time
    const senderSockets = req.onlineUsers.get(senderId);

    if (senderSockets) {
      senderSockets.forEach((socketId) => {
        req.io.to(socketId).emit("messagesSeen", {
          senderId,
          receiverId,
        });
      });
    }

    res.status(200).json({ success: true ,update: messageUpdate});

  } catch (error) {
    console.error("SEEN ERROR:", error);
    res.status(500).json({ message: "Failed to update message status" });
  }
};
