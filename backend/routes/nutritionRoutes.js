import { requireAuth } from '../middleware/requireAuth.js';
import { requireDatabase } from '../config/db.js';
import { readFoodRecord, serveFoodPhoto } from '../middleware/foodPhoto.js';
import Nutrition from '../models/nutritionModel.js';
import express from 'express';
import { createNutrition, getNutrition, getOneNutrition, updateNutrition, deleteNutrition } from '../controllers/nutritionController.js';

const router = express.Router();
router.use(requireAuth, requireDatabase);

// Create a new nutrition item
router.post('/', readFoodRecord, createNutrition);
router.get('/:id/image', serveFoodPhoto(Nutrition));

// Get all nutrition items
router.get('/', getNutrition);

// Get one nutrition item by ID
router.get('/:id', getOneNutrition);

// Update a nutrition item by ID
router.put('/:id', readFoodRecord, updateNutrition);

// Delete a nutrition item by ID
router.delete('/:id', deleteNutrition);

export default router;
