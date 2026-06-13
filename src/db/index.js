import mongoose from 'mongoose';
import { DB_NAME } from '../constants.js';
const connectdb=async ()=>{
    try{
        console.log(process.env.MONGODB_URI);
        const connectioninstance=await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
        console.log(`/n MongoDB connected successfully to ${connectioninstance.connection.host} and port ${connectioninstance.connection.port} /n`)
    }catch(error){
   console.log("mongodb connection error ", error);
   process.exit(1);
    }
}
export default connectdb;