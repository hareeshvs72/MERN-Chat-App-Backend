const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true,

    },
    bio: {
        type: String,
        default: ""

    },
    profilepic: {
        type: String,
        default: ""

    }

}, { timestamps: true })


const users = mongoose.model('users', userSchema)
module.exports = users