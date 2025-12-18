import mongoose from "mongoose";

export const connectDB = async () =>{
    await mongoose.connect('mongodb+srv://kuldeep345356_db_user:moDOdslLar78On4X@cluster0.9kiq6lk.mongodb.net/?appName=Cluster0').then(()=>{
       console.log('DB connected') ;
    })
}