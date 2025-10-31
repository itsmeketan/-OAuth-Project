import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import cookieParser from 'cookie-parser';
import passport from './config/passport.js';
import logger from './utils/logger.js';
import authRoutes from './routes/authRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import healthRoutes from './routes/health.js';
import errorHandler from './middlewares/errorHandler.js';
import { ensureAuth } from './middlewares/authMiddleware.js';
import isAdmin from './middlewares/isAdmin.js';
import analyticsMiddleware from './middlewares/analyticsMiddleware.js';
import { connectDB } from './config/db.js';

dotenv.config();

const app = express();

// Security middlewares
app.use(helmet());

// rate limiter
const limiter = rateLimit({ windowMs: 60 * 1000, max: Number(process.env.RATE_LIMIT_MAX || 50) });
app.use(limiter);

// Logging & CORS
app.use(morgan(process.env.MORGAN_FORMAT || 'combined', { stream: logger.stream }));
app.use(
	cors({
		origin: process.env.CLIENT_URL || 'http://localhost:5173',
		credentials: true
	})
);

app.use(express.json());
app.use(cookieParser());

// DB
connectDB();

// Sessions (persisted in Mongo)
app.use(
	session({
		secret: process.env.SESSION_SECRET || 'keyboard cat',
		resave: false,
		saveUninitialized: false,
		store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
		cookie: {
			maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
			httpOnly: true,
			sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
			secure: process.env.NODE_ENV === 'production'
		}
	})
);

// Passport
app.use(passport.initialize());
app.use(passport.session());

// Analytics middleware
app.use(analyticsMiddleware);

// routes
app.use('/auth', authRoutes);
// AI endpoints
app.use('/api/ai', aiRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/search', searchRoutes);
app.use('/api', historyRoutes);
// Admin routes (protected)
app.use('/api/admin', ensureAuth, isAdmin, adminRoutes);

// error handler
app.use(errorHandler);

export default app;
