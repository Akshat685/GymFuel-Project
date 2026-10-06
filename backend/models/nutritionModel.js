import mongoose from 'mongoose';

const nutritionSchema = new mongoose.Schema({
    foodItem: { type: String, required: true },
    protein: { type: Number, min: 0, required: true },
    carbs: { type: Number, min: 0, required: true },
    fats: { type: Number, min: 0, required: true },
    calories: { type: Number, min: 0, required: true },
    servingSize: { type: String, required: true },
    category: { 
        type: String, 
        enum: ['Vegetable', 'Fruit', 'Meat', 'Dairy', 'Grains', 'Nuts', 'Other'], 
        required: true 
    },
    dietaryRestrictions: { 
        type: [String], 
        enum: ['Vegan', 'Vegetarian', 'Gluten-Free', 'Dairy-Free', 'Nut-Free', 'None'] 
    },
    fiber: { type: Number, min: 0 },
    sugar: { type: Number, min: 0 },
    micronutrients: {
        
        calcium: { type: Number, min: 0 },
        iron: { type: Number, min: 0 }
    },
    foodType: { type: String, enum: ['Veg', 'Non-Veg'], required: true }
});

const Nutrition = mongoose.model('Nutrition', nutritionSchema);
export default Nutrition;
