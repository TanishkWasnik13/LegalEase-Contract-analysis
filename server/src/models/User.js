import mongoose from 'mongoose';

const ROLE_VALUES = ['individual', 'business', 'lawyer'];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      default: null,
    },
    googleId: {
      type: String,
      default: null,
    },
    avatar: {
      type: String,
      default: null,
    },
    role: {
      type: String,
      enum: ROLE_VALUES,
      default: 'individual',
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export const USER_ROLE_VALUES = ROLE_VALUES;
export const User = mongoose.model('User', userSchema);

