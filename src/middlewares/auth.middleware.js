//its like Authorization:Bearer <token>
import { Apierror } from "../utilis/Apierror.js";
import { asyncHandler } from "../utilis/asynchandler.js";
import jwt from "jsonwebtoken";
import {user} from  "../models/user.model.js"

export const verifyJWT=asyncHandler(async(req,res,next)=>{
    try{
    const token =req.cookies?.accessToken ||req.header
    ("Authorization")?.replace("Bearer","")

    if(!token){
        throw new Apierror(401,"unauthorized action")
    }

    const decodedToken= jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)


    const newuser=await user.findByID(decodedToken?._id).select("-password  -refreshToken")

    if(!newuser){
        throw new Apierror(401,"no user with this access token ")
    }

    req.newuser=newuser;
    next()
    }catch(error){
        throw new Apierror(401,error?.message ||"invalid access Token")
    }
})