import mongoose from 'mongoose';
import {DB_NAME} from '../constants.js';
const connectdb=async ()=>{
    try{
        console.log("Connecting to MongoDB...")
        await mongoose.connect(process.env.MONGODB_URI, { dbName: DB_NAME })
        console.log(`\nMongoDB connected successfully to  and port \n`)
    }catch(error){
   console.log("mongodb connection error ", error);
   process.exit(1);
    }
}
export default connectdb;
