const express = require("express")
const cors  = require("cors")
require("dotenv").config()
require("./DB/connection")
const router = require('./Routers/router')
const chatServer = express()

chatServer.use(cors())
chatServer.use(express.json())
chatServer.use(router)
const PORT = 3000

chatServer.listen(PORT,()=>{
    console.log("server is running on port 3000");
    
})

chatServer.get('/',(req,res)=>{
    res.send("<h1>server is running </h1>")
})