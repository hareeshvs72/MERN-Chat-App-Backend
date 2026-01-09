const jwt = require("jsonwebtoken")

exports.jwtMiddleWare = async (req, res, next)=>{
    console.log("inside jwt MiddleWare");
    try {
        const token = req.headers["authorization"]?.split(" ")[1]
        console.log(token);
        
     if(token){
          const response =  jwt.verify(token, process.env.JWT_SECRET_KEY)
    console.log(response);
    // res.status(200).json(response)
    req.user = response.id
    req.payload = response.email
    console.log(token);
    next()
     }else{
        res.status(404).json("inavlid Token")
     }
  

    } catch (error) {
      res.status(500).json(error)   
      console.log(error);
      
    }
    
}