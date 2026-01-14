const express = require('express')
const userController = require('../Controller/userController')
const { jwtMiddleWare } = require('../utilis/jwtMiddleWare')
const router = express.Router()
const messageController = require('../Controller/messageController')
const upload = require('../utilis/multer')

// ------------------------- user ---------------------

router.post('/signUp-user',userController.signUpUserController)
router.post('/logIn-user',userController.logInUserController)

router.get("/sidebar", jwtMiddleWare,userController.getAllUsersForSidebarController);

router.post("/send", jwtMiddleWare,upload.single("image"), messageController.sendMessageController);
router.put("/update-profile",jwtMiddleWare,upload.single("profilepic"),userController.updateProfileController
);

// Get messages between two users
router.get("/:receiverId", jwtMiddleWare,messageController.getMessagesController);

// Mark messages as seen
router.put("/seen/:senderId", jwtMiddleWare,messageController.markMessagesAsSeenController);


module.exports = router