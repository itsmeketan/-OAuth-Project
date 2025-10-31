import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import User from '../models/User.js';

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Serialize / deserialize
passport.serializeUser((user, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id).exec();
    done(null, user);
  } catch (err) {
    done(err);
  }
});

async function findOrCreate(profile, provider) {
  const providerId = profile.id;
  const email = profile.emails && profile.emails[0] && profile.emails[0].value;
  const name = profile.displayName || profile.username || '';
  const avatar = profile.photos && profile.photos[0] && profile.photos[0].value;

  let user = await User.findOne({ provider, providerId }).exec();
  if (!user) {
    user = await User.create({ provider, providerId, email, name, avatar });
  }
  return user;
}

// Google
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL:
          (process.env.CALLBACK_URL || `${process.env.BASE_URL || 'http://localhost:5000'}/auth`) +
          '/google/callback'
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const user = await findOrCreate(profile, 'google');
          done(null, user);
        } catch (err) {
          done(err);
        }
      }
    )
  );
}

// GitHub
if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        callbackURL:
          (process.env.CALLBACK_URL || `${process.env.BASE_URL || 'http://localhost:5000'}/auth`) +
          '/github/callback'
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const user = await findOrCreate(profile, 'github');
          done(null, user);
        } catch (err) {
          done(err);
        }
      }
    )
  );
}

// Facebook
if (process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET) {
  passport.use(
    new FacebookStrategy(
      {
        clientID: process.env.FACEBOOK_CLIENT_ID,
        clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
        callbackURL:
          (process.env.CALLBACK_URL || `${process.env.BASE_URL || 'http://localhost:5000'}/auth`) +
          '/facebook/callback',
        profileFields: ['id', 'displayName', 'photos', 'email']
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const user = await findOrCreate(profile, 'facebook');
          done(null, user);
        } catch (err) {
          done(err);
        }
      }
    )
  );
}

export default passport;
