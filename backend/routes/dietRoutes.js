import { requireAuth } from '../middleware/requireAuth.js';
import { requireDatabase } from '../config/db.js';
import { readFoodRecord, serveFoodPhoto } from '../middleware/foodPhoto.js';
import DietPlan from '../models/dietModel.js';
import express from 'express';
import {
    createDietPlan,
    getDietPlans,
    updateDietPlan,
    deleteDietPlan
} from '../controllers/dietController.js';

const router = express.Router();
router.use(requireAuth, requireDatabase);

// Create a new diet plan
router.post('/', readFoodRecord, createDietPlan);
router.get('/:id/image', serveFoodPhoto(DietPlan));

// Get all diet plans
router.get('/', getDietPlans);

// Update a diet plan by ID
router.put('/:id', readFoodRecord, updateDietPlan);

// Delete a diet plan by ID
router.delete('/:id', deleteDietPlan);

export default router;
