import fs from 'fs'
import foodModel from '../models/foodModel.js'

//add food item

const addFood = async (req,res) =>{

    let image_url = req.body.image;
    console.log("image_url:", image_url);
    const food = new foodModel({
        name: req.body.name,
        description:req.body.description,
        price:req.body.price,
        category:req.body.category,
        image: image_url
    })

    try {
        await food.save();
        res.json({success:true,message:'Food Added'})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:'Error'})
    }
}

// All food list

const listFood = async (req,res) =>{
    try {
        const foods = await foodModel.find().sort({ _id: -1 });
        res.json({success:true,data:foods})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:'Error'})
    }
}
// Update food item

const updateFood = async (req,res) =>{
    try {
        const food = await foodModel.findById(req.body.id);
        if(!food) return res.json({success:false,message:'Food not found'})

        food.name = req.body.name;
        food.description = req.body.description;
        food.price = req.body.price;
        food.category = req.body.category;
        food.image = req.body.image;

        await food.save();
        res.json({success:true,message:'Food Updated'})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:'Error'})
    }
}

// remove food item

const removeFood = async (req,res)=>{
    try {
        const food = await foodModel.findById(req.body.id);
        fs.unlink(`uploads/${food.image}`,()=>{})

        await foodModel.findByIdAndDelete(req.body.id)
        res.json({success:true,message:'Food Removed'})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:'Error'})
    }
}

export {addFood, listFood, removeFood, updateFood}