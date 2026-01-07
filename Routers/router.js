const express = require('express')
const userController = require('../Controller/userController')
const router = express.Router()

// ------------------------- user ---------------------

router.post('/signUp-user',userController.signUpUserController)
router.post('/logIn-user',userController.logInUserController)

module.exports = router