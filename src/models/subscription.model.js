import mongoose from "mongoose";

const subscriptionschema=new mongoose.Schema(
    {subscriber:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user"
    },
    channel:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user"
    }
},{timestamps:true})





export const subscription=mongoose.model("subscription",subscriptionschema)