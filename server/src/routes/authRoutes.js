import express from 'express';
import passport from '../config/passport.js';
import { status, logout } from '../controllers/authController.js';

const router = express.Router();

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: `${CLIENT_URL}/login` }),
  (req, res) => {
    // successful auth
    res.redirect(`${CLIENT_URL}/search`);
  }
);

// GitHub
router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));
router.get(
  '/github/callback',
  passport.authenticate('github', { failureRedirect: `${CLIENT_URL}/login` }),
  (req, res) => {
    res.redirect(`${CLIENT_URL}/search`);
  }
);

// Facebook
router.get('/facebook', passport.authenticate('facebook', { scope: ['email'] }));
router.get(
  '/facebook/callback',
  passport.authenticate('facebook', { failureRedirect: `${CLIENT_URL}/login` }),
  (req, res) => {
    res.redirect(`${CLIENT_URL}/search`);
  }
);

// logout
router.get('/logout', logout);

// status
router.get('/status', status);

export default router;
