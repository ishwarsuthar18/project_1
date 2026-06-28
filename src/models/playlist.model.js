import mongoose,{Schema} from "mongoose";

const playlistSchema=new Schema({
    name:{
        type: String,
        required:true,
    },
    description:{
        type:String,
        required:true,
    },
    videos:[{
        type:String,
        ref:"video"
       // required:true,
    }],
    owner:{
        type:Schema.Types.ObjectId,
        ref:"user"
    }
},{timestamps:true})

export const playlist=mongoose.model("playlist",playlistSchema)