const users = require("../Models/userSchema")
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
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
                const CreateToken = jwt.sign({ email }, process.env.JWT_SECRET_KEY)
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