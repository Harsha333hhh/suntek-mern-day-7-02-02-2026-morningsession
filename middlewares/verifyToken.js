import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";

export function verifyToken(req,res,next){
    //token verification logic
    console.log(req.cookies);
    //1.get token from cookies
    let signedToken=req.cookies.token;
    if(!signedToken){
        return res.status(401).json({message:"please login first"});
    }

    //2.verify token 
        let decodedToken=jwt.verify(signedToken,'secretkey')
        console.log("decoded token",decodedToken);
        next();
    }
