import mongoose, { Schema } from 'mongoose';


const dietPlanSchema = new mongoose.Schema({

    mealType: { type: String, required: true },
    foodItem: { type: String, required: true },
    servingSize: { type: String, required: true },
    calories: { type: Number, min: 0, required: true },
    protein: { type: Number, min: 0, required: true },
    carbs: { type: Number, min: 0, required: true },
    fats: { type: Number, min: 0, required: true },
    fiber: { type: Number, min: 0, required: true },
    notes: { type: String },
    category: { type: Schema.Types.ObjectId, ref: 'DietCategory', required: true }, // Reference to DietCategory

});

const DietPlan = mongoose.model('DietPlan', dietPlanSchema);
export default DietPlan;

