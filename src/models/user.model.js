import mongoose  from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import {video} from './video.model.js';

const userSchema=new mongoose.Schema({
    username:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true,
        index:true,
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true,
       // index:true,
    },
    fullname:{
        type:String,
        required:true,
       // unique:true,
        //lowercase:true,
        trim:true,
        index:true,
    },
    avatar:{
        type:String,//cloudinary url 
        required:true,
        //unique:true,
       // lowercase:true,
       // trim:true,
       // index:true,
    },
    coverimage:{
        type:String,//cloudnary url
       // required:true,
       // unique:true,
       // lowercase:true,
       // trim:true,
       // index:true,
    },
    watchhistory :[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:{video},
        }
    ],
    password:{
        type:String,
    },
    reftoken:{
        type:String,
    }
},{timestamps:true})

userSchema.pre("save",async function(){
    //if(!this.ismodified("password")) return next();// negative check 
    if(this.isModified("password")){
    this.password=await bcrypt.hash(this.password,10);
   // next();
   }
});
userSchema.methods.isPasswordCorrect=async function (password){
    return await bcrypt.compare(password,this.password);
}

userSchema.methods.generateAccessToken=function(){
    return jwt.sign({id:this._id,
        email:this.email,
        username:this.username,
        fullname:this.fullname},
    process.env.ACCESS_TOKEN_SECRET,
    {expiresIn:process.env.ACCESS_TOKEN_EXPIRES_IN})
}
userSchema.methods.generateRefreshToken=function(){
    return jwt.sign({_id:this._id},
    process.env.REFRESH_TOKEN_SECRET,
    {expiresIn:process.env.REFRESH_TOKEN_EXPIRES_IN})
}


export const user=mongoose.model("user",userSchema);