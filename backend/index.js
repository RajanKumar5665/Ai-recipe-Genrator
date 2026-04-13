import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import morgan from 'morgan';
import authRoutes from './routes/auth.route.js';
import userRoutes from './routes/user.route.js';
import pantryRoutes from './routes/pantry.route.js';
import recipeRoutes from './routes/recipe.route.js';
import mealPlanRoutes from './routes/mealPlan.route.js';
import shopingRoutes from './routes/shoping.route.js';


dotenv.config();

const app = express();

if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}
//middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const allowedOrigins = [process.env.FRONTEND_URL || 'http://localhost:5173'];

app.use(cors({
    origin: allowedOrigins
}));
const PORT = process.env.PORT || 8000;

//define routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/pantry', pantryRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/meal-plans', mealPlanRoutes);
app.use('/api/shopping-list', shopingRoutes);

app.listen(PORT, async () => {
    console.log(`Server is running on port ${PORT}`);
});

connectDB();