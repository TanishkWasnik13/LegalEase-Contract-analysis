import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { User, USER_ROLE_VALUES } from '../models/User.js';
import { env } from '../config/env.js';
import { sanitizeUser } from '../utils/users.js';
import { signAccessToken } from '../utils/tokens.js';

const googleClient = new OAuth2Client(
  env.googleClientId || undefined,
  env.googleClientSecret || undefined,
);

function isValidRole(role) {
  return USER_ROLE_VALUES.includes(role);
}

function badRequest(res, message) {
  return res.status(400).json({ message });
}

function createAuthResponse(user) {
  return {
    token: signAccessToken(user),
    user: sanitizeUser(user),
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;

    if (!name?.trim()) return badRequest(res, 'Full name is required.');
    if (!email?.trim()) return badRequest(res, 'Email is required.');
    if (!password) return badRequest(res, 'Password is required.');
    if (password.length < 8) return badRequest(res, 'Password must be at least 8 characters long.');
    if (role && !isValidRole(role)) return badRequest(res, 'Invalid role selected.');

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser?.passwordHash) {
      return res.status(409).json({ message: 'An account already exists for this email.' });
    }

    if (existingUser && !existingUser.passwordHash) {
      existingUser.name = name.trim();
      existingUser.passwordHash = await bcrypt.hash(password, 12);
      existingUser.role = role || existingUser.role;
      existingUser.lastLoginAt = new Date();
      await existingUser.save();
      return res.status(200).json(createAuthResponse(existingUser));
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: await bcrypt.hash(password, 12),
      role: role || 'individual',
      lastLoginAt: new Date(),
    });

    return res.status(201).json(createAuthResponse(user));
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email?.trim()) return badRequest(res, 'Email is required.');
    if (!password) return badRequest(res, 'Password is required.');

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (!user.passwordHash) {
      return res.status(400).json({ message: 'This account uses Google sign-in. Continue with Google instead.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    return res.status(200).json(createAuthResponse(user));
  } catch (error) {
    return next(error);
  }
}

export async function loginWithGoogle(req, res, next) {
  try {
    if (!env.googleClientId) {
      return res.status(503).json({ message: 'Google sign-in is not configured on the server.' });
    }

    const { credential, role } = req.body;

    if (!credential) {
      return badRequest(res, 'Google credential is required.');
    }

    if (role && !isValidRole(role)) {
      return badRequest(res, 'Invalid role selected.');
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.googleClientId,
    });

    const payload = ticket.getPayload();

    if (!payload?.email) {
      return res.status(400).json({ message: 'Google account did not include an email address.' });
    }

    if (payload.email_verified === false) {
      return res.status(400).json({ message: 'Google email address is not verified.' });
    }

    const normalizedEmail = payload.email.toLowerCase();
    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      user = await User.create({
        name: payload.name || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        googleId: payload.sub,
        avatar: payload.picture || null,
        role: role || 'individual',
        lastLoginAt: new Date(),
      });
    } else {
      user.googleId = user.googleId || payload.sub;
      user.avatar = payload.picture || user.avatar;
      user.name = user.name || payload.name || normalizedEmail.split('@')[0];
      user.lastLoginAt = new Date();
      await user.save();
    }

    return res.status(200).json(createAuthResponse(user));
  } catch (error) {
    if (error?.message?.toLowerCase().includes('wrong number of segments')) {
      return res.status(400).json({ message: 'Invalid Google credential.' });
    }

    return next(error);
  }
}

export async function getCurrentUser(req, res, next) {
  try {
    const user = await User.findById(req.auth.userId);

    if (!user) {
      return res.status(401).json({ message: 'User account no longer exists.' });
    }

    return res.status(200).json({ user: sanitizeUser(user) });
  } catch (error) {
    return next(error);
  }
}

