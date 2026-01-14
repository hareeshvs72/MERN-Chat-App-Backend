const users = require("../Models/userSchema")
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken');
const messageSchema = require("../Models/messageSchema");
const cloudinary = require("../utilis/cloudinary");
exports.signUpUserController = async (req, res) => {
    console.log("Inside signUpUserController");

    const { username, email, password } = req.body
    console.log(req.body);


    try {
        const existingUser = await users.findOne({ email })
        console.log(existingUser);

        if (existingUser) {
            return res.status(409).json("User ALready Exist Please Login")
        }

        const hashPassword = await bcrypt.hash(password, 10)
        console.log(hashPassword);

        const newUser = new users({
            username, email, password: hashPassword
        })
        await newUser.save()
        res.status(200).json(newUser)
    } catch (error) {
        res.status(500).json(error)
        console.log(error);

    }


}

exports.logInUserController = async (req, res) => {
    console.log("Inside logInUserController");

    const { email, password } = req.body

    try {
        const existingUser = await users.findOne({ email })
        console.log(existingUser);
        if (!existingUser) {
            res.status(404).json("Inavlid Email !!!")


        }
        else {
            const decodePassword = await bcrypt.compare(password, existingUser.password)
            console.log(decodePassword);

            if (decodePassword) {
                const CreateToken = jwt.sign({ email, id:existingUser._id }, process.env.JWT_SECRET_KEY)
                res.status(200).json({ user: existingUser, token: CreateToken })
            }
            else {
                res.status(401).json("Inavlid Password")
            }
        }

    } catch (error) {
        res.status(500).json(error)
        console.log(error);

    }

}

exports.getAllUsersForSidebarController = async (req, res) => {
  console.log("inside getAllUsersForSidebarController");
  
  try {
    const loggedInUserId = req.user;
    const email = req.payload;

    // 1️⃣ Get all users except logged-in user
    const allUsers = await users
      .find({ email: { $ne: email } })
      .select("-password");

    // 2️⃣ Add last message + unseen count
    const usersWithChatInfo = await Promise.all(
      allUsers.map(async (user) => {

        // 🔹 Last message between logged-in user & this user
        const lastMessage = await messageSchema
          .findOne({
            $or: [
              { senderId: loggedInUserId, receiverId: user._id },
              { senderId: user._id, receiverId: loggedInUserId },
            ],
          })
          .sort({ createdAt: -1 });

        // 🔹 Unseen message count
        const unseenCount = await messageSchema.countDocuments({
          senderId: user._id,
          receiverId: loggedInUserId,
          status: { $ne: "seen" },
        });

        return {
          ...user.toObject(),

          // last message preview
          lastMessage: lastMessage?.text || "",
          lastMessageType: lastMessage?.image ? "image" : "text",
          lastMessageTime: lastMessage?.createdAt || null,

          // unseen info
          unseen: unseenCount > 0,
          unseenCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      users: usersWithChatInfo,
    });
  } catch (error) {
    console.error("Sidebar user error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load sidebar users",
    });
  }
};


exports.updateProfileController = async (req, res) => {
  console.log("inside updateProfileController");
  
  try {
    const userId = req.user; // from JWT middleware
    const { username, bio } = req.body;

    let updatedData = {};

    /* ========== TEXT FIELDS ========== */
    if (username) updatedData.username = username;
    if (bio) updatedData.bio = bio;

    /* ========== IMAGE UPLOAD ========== */
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "profile_pictures",
      });

      updatedData.profilepic = result.secure_url;
    }

    /* ========== UPDATE USER ========== */
    const updatedUser = await users.findByIdAndUpdate(
      userId,
      { $set: updatedData },
      { new: true, select: "-password" }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });

  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
};
