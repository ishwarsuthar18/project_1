import { asyncHandler } from "../utilis/asynchandler.js"
import {Apierror} from "../utilis/Apierror.js"
import {user} from "../models/user.model.js"// for check for is it allready  exists ?
import {uploadoncloudinary} from "../utilis/cloudinary.js"// for checking if cloudnary me gya ki nahi 
import { Apiresponse } from "../utilis/Apiresponse.js"// ok ok hai 







const registeruser=asyncHandler(async(req,res)=>{
/* res.status(200).json({
        message:"ok"
    })*/
   // user details from frontend(done)
   // validation-not empty(done)
   //check if user already exists :username,email
   //check for images,check for avatar
   //create user object- create entry in db
   //remove password and refresh token field from reponse
   //check for user creation
   //return res 
  // console.log("hello u r in user")
   const {fullname,email,username,password}=req.body
   //console.log("email:"+email);

  /* if(fullname===""){
    throw new Apierror(400,"fullname is required ")
   }*/

    // try another way 
    if(
        [fullname,email,username,password].some((field)=>field?.trim()==="")
    ){
        throw new Apierror(400,"all fields are required")
    }
    const existeduser= await user.findOne({
        $or:[{ username },{ email }]
    })

    if(existeduser){
        throw new Apierror(409,"user with email or username already exists")

    }
    const avatarlocalpath=req.files?.avatar[0]?.path;
    const coverimagelocalpath=req.files?.coverimage[0]?.path;

    if(!avatarlocalpath){
        throw new Apierror(400,"avatar file si required ")
    }
//    coverimagelocalpa
   const avatar=await uploadoncloudinary(avatarlocalpath);// will upload on cloudnary 
  const coverimage=await uploadoncloudinary(coverimagelocalpath) // will upload on cloudnary

  if(!avatar){
    throw new Apierror(400,"avatar file is required ")
  }

 const newuser= await user.create({
    fullname,
    avatar:avatar.url,
    coverimage:coverimage?.url ||"",
    email,
    password,
    username:username.toLowerCase(),


  })
  const createduser=await user.findById(newuser._id).select(
    "-password -reftoken"// syntax thoda ajeeb hai lekin kam chal jayega 
  )
  //console.log("created user is ",createduser);// return null but why ?->solved 
  if(!createduser){
    throw new Apierror("500","something went wrong while registering the user ");
  }

  return res.status(200).json(
    new Apiresponse(200,"registration successfull wow😀")
  )




})
export {registeruser}
