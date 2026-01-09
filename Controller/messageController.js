const messageSchema = require("../Models/messageSchema");
const messages = require("../Models/messageSchema");


exports.sendMessageController = async (req, res) => {
    console.log("inside sendMessageController");
    
  try {
    const senderId = req.user   ;
    // console.log(senderId);
    console.log(req.body);
    
    
    const { receiverId, text ,image } = req.body;
    // const {image} = req.file
  console.log("receiverId",receiverId);
  
    if (!text && !image) {
      return res.status(400).json({ message: "Message content required" });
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
    const receiverId = req.user;
    const { senderId } = req.params;

    await messageSchema.updateMany(
      {
        senderId,
        receiverId,
        status: { $ne: "seen" },
      },
      { status: "seen" }
    );

    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ message: "Failed to update message status" });
  }
};
