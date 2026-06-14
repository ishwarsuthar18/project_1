//require('dotenv').config()
import dotenv from "dotenv"
import mongoose from "mongoose";
import { DB_NAME } from "./constants.js";
import express from "express";
const app = express();
import connectdb from "./db/index.js";
dotenv.config({
    path:'./env'
})

connectdb()
.then(()=>{
    app.listen(process.env.PORT||8000,()=>{
        console.log(`server is running on port ${process.env.PORT}`)
    })
})
.catch((err)=>{
    console.log("MONGODB CONNECTION FAILED",err)
})





/*// its first approach to connect to mongodb
;(async ()=>{
    try{ 
      await mongoose.connect(`${process.env.MONGODB_URI}`)
      app.on("error",(error)=>{
        console.log("Error connecting to MongoDB");
        throw error
      })
      app.listen(process.env.PORT,()=>{
        console.log(` app is running on port ${process.env.PORT}`);
    })
}
    catch(error){
        console.log("Error connecting to MongoDB:", error)
        throw err
    }
})( )*/
