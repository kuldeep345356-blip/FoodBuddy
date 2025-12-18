import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Food from './models/foodModel.js';
import { uploadImage } from './config/cloudinary.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const food_list = [
    {
        _id: "1",
        name: "Greek salad",
        imageName: "greek-salad.jpg",
        price: 12,
        description: "Fresh Greek salad with feta cheese, olives, and olive oil dressing",
        category: "Salad"
    },
    // ... Add the rest of your food items here with proper image names
];

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB...'))
    .catch(err => console.error('Could not connect to MongoDB...', err));

async function uploadFoodImage(imageName) {
    if (!imageName) return null;
    
    const imagePath = path.join(__dirname, 'uploads', 'food-images', imageName);
    
    try {
        // Check if image exists
        if (!fs.existsSync(imagePath)) {
            console.log(`Image not found: ${imagePath}`);
            return null;
        }
        
        // Upload to Cloudinary
        const imageUrl = await uploadImage(imagePath);
        return imageUrl;
    } catch (error) {
        console.error(`Error uploading image ${imageName}:`, error);
        return null;
    }
}

async function seedFoodData() {
    try {
        // Clear existing food data
        await Food.deleteMany({});
        console.log('Cleared existing food data');

        // Create uploads/food-images directory if it doesn't exist
        const uploadDir = path.join(__dirname, 'uploads', 'food-images');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        // Process and seed each food item
        for (const food of food_list) {
            console.log(`Processing food item: ${food.name}`);
            
            // Upload image to Cloudinary
            const imageUrl = await uploadFoodImage(food.imageName);
            
            const foodItem = new Food({
                name: food.name,
                price: food.price,
                description: food.description,
                category: food.category,
                image: imageUrl || "" // Use uploaded image URL or empty string if upload failed
            });

            await foodItem.save();
            console.log(`Added food item: ${food.name} with image: ${imageUrl || 'no image'}`);
        }

        console.log('Food data seeding completed successfully');
    } catch (error) {
        console.error('Error seeding food data:', error);
    } finally {
        await mongoose.connection.close();
    }
}

// Run the seeder
seedFoodData();