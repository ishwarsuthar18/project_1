import mongoose from 'mongoose'
import mongooseAggregatePaginate from 'mongoose-aggregate-paginate-v2';

const videoschema= new mongoose.Schema({
    video:{
        type:String,//cloudnary url
        required:true,
    },
    title:{
        type:String,
        required:true,
    },
    description:{
        type:String,// cloudnary url
        required:true,
    },
    duration:{
        type:Number, //cloudnary url
        required:true,
    },
    views:{
        type:Number,
        default:0,
    },
    ispublished :{
        type:Boolean,
        default:true,
    },
    owner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
    }
},{timestamps:true})
videoschema.plugin(mongooseAggregatePaginate)

export const video =mongoose.model("video",videoschema);