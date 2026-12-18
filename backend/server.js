import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import customerRoutes from './routes/customerRoutes.js';
import authRoutes from './routes/authRoutes.js';
import dietRoutes from './routes/dietRoutes.js';
import nutritionRoutes from './routes/nutritionRoutes.js';
import dietcategoryRoutes from './routes/dietCategoryRoutes.js'
dotenv.config(); // Load environment variables

const app = express();
app.use(cors());
app.use(['/api/auth', '/api/customers', '/api/dietcategory'], express.json());

const mongoURI = process.env.MONGODB_URI; // Ensure your .env has this
console.log('MongoDB URI loaded:', mongoURI ? 'Yes (length: ' + mongoURI.length + ')' : 'No');
let isConnected = false; // Flag to track connection

const connectDB = async () => {
    if (isConnected) {
        return; // Prevent multiple connections
    }

    try {
        
        await mongoose.connect(mongoURI, {
            serverSelectionTimeoutMS: 10000, // Timeout after 10 seconds
            socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
        });

        // Test the connection with an actual DB operation
        await mongoose.connection.db.admin().ping();

        isConnected = true; // Set flag to true after successful connection
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        isConnected = false; // Reset flag if connection fails
        // Optionally, you can retry connection logic here if needed
    }
};

// Listen for connection events
mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected. Attempting to reconnect...');
    isConnected = false;
    connectDB(); // Attempt to reconnect
});


connectDB();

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
