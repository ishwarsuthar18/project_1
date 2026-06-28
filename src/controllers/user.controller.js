import { asyncHandler } from "../utilis/asynchandler.js"
import {Apierror} from "../utilis/Apierror.js"
import {user, user} from "../models/user.model.js"// for check for is it allready  exists ?
import {uploadoncloudinary} from "../utilis/cloudinary.js"// for checking if cloudnary me gya ki nahi 
import { Apiresponse } from "../utilis/Apiresponse.js"// ok ok hai ;
import jwt from "jsonwebtoken"
import mongoose from "mongoose"



const generateAccessAndRefereshTokens=async(userID)=>{
  try{
    const founduser =await user.findById(userID);
    const accessToken=founduser.generateAccessToken();
    const refreshToken=founduser.generateRefreshToken();
    founduser.refreshToken=refreshToken
    await founduser.save({ValidateBeforeSave:false})//check nahi krega sidha save kr lega 
    return {accessToken,refreshToken}

  }catch(error){
    throw new Apierror(500,"something went wrong while generating refresh and access token")
  }
}// no need of async handler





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





const loginuser = asyncHandler(async(req,res)=>{
// take input 
//  username or email
// find the user 
//password chack
//access and refresh token
//send cookie
const {email,username,password}=req.body

if(!(username ||email)){
  throw new Apierror(400,"username or password is required")
}
const newuser=await user.findOne({
  $or:[{username},{email}]
})
if(!newuser){
  console.log("no user found with this username or email")
}
const isPasswordvalid=await newuser.isPasswordCorrect(password)

if(!isPasswordvalid){
  throw new Apierror(401,"invalid user credentials")
}

const {accessToken,refreshToken}=await generateAccessAndRefereshTokens(newuser._id)

const loggedinuser=await user.findById(newuser._id).
select("-password -refreshToken")

const options={
  httpOnly:true,
  secure:true
}

return res
.status(200)
.cookie("accessToken",accessToken,options)
.cookie("refreshToken",refreshToken,options)
.json(
  new Apiresponse(
    200,
    {
      user:loggedinuser,accessToken,
      refreshToken

    },
    "user logged in sucessfully"
  )
)


 

})




const logoutuser=asyncHandler(async(req,res)=>{
// verify jwt ke bad likhna start karunga 
// likh diya varifyjwt 
console.log("user is ",req.newuser)
 await user.findByIdAndUpdate(
  req.newuser.id,
  {
    $set:{
      refreshToken:undefined
    }
  },
  {
    new:true
  }
 )

 //options
 const options={
  httpOnly:true,
  secure:true
 }

 return res.status(200)
 .clearCookie("accessToken",options)
 .clearCookie("refreshToken",options)
 .json(new Apiresponse(200,{},"user logged out successfully"))
})




const refreshAccessToken=asyncHandler(async(req,res)=>{
try{
  const incomingRefreshToken=req.cookies.refreshToken||req.body.refreshToken

  if(incomingRefreshToken){
    throw new Apierror(401,"unauthorized request")
  }

  const decodedToken=jwt.verify(
    incomingRefreshToken,
    process.env.REFRESH_TOKEN_SECRET
  )
  const newuser=await user.findById(decodedToken?._id)

  if(!user){
    throw new Apierror(401,"invalid refresh Token")
  }
  
  if(incomingRefreshToken!==newuser?.refreshtoken){
    throw new Apierror(401,"invalid refresh Token")
  }
  const option={
    httpOnly:true,
    secure:true
  }
 const {accessToken,newrefreshToken}= await generateAcessAndRefereshTokens(user._id)
 
  return res
  .status(200)
  .cookie("accessToken",accessToken,option)
  .cookie("refreshToken",newrefreshToken,option)
  .json(
    new Apiresponse(
      200,
      {accessToken,refreshToken:newrefreshToken}
    )
  )
  


}catch(error){
     throw new Apierror(401,error.message||"invalid refresh Token")
}

})




const changecurrentpassword=asyncHandler(async(req,res)=>{
   const {oldpassword,newpassword}=req.body

   const newuser= await user.findById(req.newuser?._id)// ek middleware lg denge jisse pta chal jayega user ka to 
   const ispasswordcorrect=await newuser.isPasswordCorrect(oldpassword)

   if(!ispasswordcorrect){
    throw new Apierror(400,"invalid old password ")
   }
   newuser.password=newpassword
   newuser.save({ValidateBeforeSave:false})//save to kr diya ab response bhej deta hu 

   return res
   .status(200)
   .json(new Apiresponse(200,{},"password changed successfully"))

})




const getCurrentuser=asyncHandler(async(req,res)=>{
   return res
   .status(200)
   .json(200,req.newuser,"current user fethched successfully")
})




const updateAccountdetails=asyncHandler(async(req,res)=>{
  const {fullname,email}=req.body

  if(!fullname||!email){
    throw new Apierror(400,"all fields are required")
  }

  const newuser=user.findByIdAndUpdate(
    req.newuser?._id,
    {$set :{
       fullname,
       email:email,//konsa bhi syntax use kro ye wala ya ye wala sb sahi hi hai
    }},
    {new:true}
  ).select("-password")

  return res
  .status(200)
  .json(new Apiresponse(200,newuser,"account details updated successfully"))
})




const updateuseravatar=asyncHandler(async(req,res)=>{
  const avatarlocalpath=req.file?.path

  if(!avatarlocalpath){
    throw new Apierror(400,"avatar file is missing")
  }
  
  const avatar=await uploadoncloudinary(avatarlocalpath)

  await user.findByIdAndUpdate(
    req.newuser._id,
    {
      $set:{
        avatar:avatar.url,
      }
    },
    {new:true}
  ).select("-password")

 return res
 .status(200)
 .json(
  new Apiresponse(200,user,"avatar image updated successfully")
 )
})




const updateusercoverimage=asyncHandler(async(req,res)=>{
  const coverimagelocalpath=req.file?.path

  if(!coverimagelocalpathlocalpath){
    throw new Apierror(400,"avatar file is missing")
  }
  
  const coverimage=await uploadoncloudinary(coverimagelocalpath)

  await user.findByIdAndUpdate(
    req.newuser._id,
    {
      $set:{
        coverimage:coverimage.url,
      }
    },
    {new:true}
  ).select("-password")

 return res
 .status(200)
 .json(
  new Apiresponse(200,user,"cover image updated successfully")
 )
})






const getUserchannelprofile=asyncHandler(async(req,res)=>{
  const username=req.params //params se hi le lete hai

  if(!username?.trim()){
    throw new Apierror(400,"username is missing");
  }
  //generate channel ye gpt krke vaos smj lena 
  const channel=await user.aggregate([
    {
      $match:{
           username:username?.toLowerCase()
      }
    },
    {
      $lookup:{
        from:"subscriptions",
        localField:"_id",
        foreignField:"channel",
        as:"subscribers"
      }
    },
    {
      $lookup:{
        from:"subscriptions",
        localField:"_id",
        foreignField:"channel",
        as:"subscriberto"
      }
    },
    {
      $addFields:{
        subscriberscount:{
          $size:"$subscribers"
        },
        channelssubscribedtocount:{
          $size:"$subscribedto"
        },
        issubscribed:{
          $cond:{
            if:{$in:[req.user?._id,"$subscribers.subscriber"]},
            than:true,
            else:false,
          }
        }
      }
    },
    {
      $project:{
        fullname:1,
        username:1,
        subscriberscount:1,
        channelssubscribedtocount:1,
        issubscribed:1,
        avatar:1,
        coverimage:1,
        email:1,
      }

    }
  ])

  if(!channel?.length){
    throw new Apierror(400,"channel doees not exists")
  }

  return res
  .status(200)
  .json(
    new Apiresponse(200,channel[0],"user channel fetched successfully")
  )
})





const getwatchhistory=asyncHandler(async(req,res)=>{
  // write pipelines 
  const user=await user.aggregate([
    {
      $match:{
        _id:new mongoose.Types.ObjectId(req.user._id),
      }
    },
    {
      $lookup:{
        from:"video",
        localField:"watchhistory",
        foreignField:"_id",
        as:"watchhistory",
        pipline:[
          {
            $lookup:{
              from:"users",
              localField:"owner",
              foreignField:"_id",
              as:"owner",
              pipeline:[
                {
                  $project:{
                    fullname:1,
                    username:1,
                    avatar:1
                  }
                }
              ]
            }
          },
          {
            $addFields:{
              owner:{
                $first:"$owner"
              }
            }
          }
        ]
      }
    }
  ])

  return res
  .status(200)
  .json(
    new Apiresponse(
      200,
      user[0].watchhistory,
      "watch history fatched successfully"
    )
  )
})





export {
  registeruser,
  loginuser,
  logoutuser,
  refreshAccessToken,
  changecurrentpassword,
  getCurrentuser,
  updateAccountdetails,
  updateuseravatar,
  updateusercoverimage,
  getUserchannelprofile,
  getwatchhistory,
}
