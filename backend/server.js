import express from 'express';
import connectDB from './config/db.js';
import cors from 'cors';
import dotenv from 'dotenv';
import customerRoutes from './routes/customerRoutes.js';
import authRoutes from './routes/authRoutes.js';
import dietRoutes from './routes/dietRoutes.js';
import nutritionRoutes from './routes/nutritionRoutes.js';
import dietcategoryRoutes from './routes/dietCategoryRoutes.js'
dotenv.config(); // Load environment variables

const app = express();
app.locals.connectDB = connectDB;
app.use(cors());
app.use(['/api/auth', '/api/customers', '/api/dietcategory'], express.json());

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/nutrition', nutritionRoutes);
app.use('/api/dietcategory',dietcategoryRoutes);
app.use('/api/diets', dietRoutes);

const PORT = process.env.PORT || 5000;
if (!process.env.VERCEL) {
    app.listen(PORT, () => {
    });
}

export default app;
