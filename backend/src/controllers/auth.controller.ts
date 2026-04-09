import { Request, Response } from 'express';
import admin from '../config/firebase';
import { UserModel } from '../models/User';

// POST /api/auth/verify — verify Firebase ID token
export const verifyToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      res.status(400).json({ error: 'ID token is required' });
      return;
    }

    // Check if Firebase Admin SDK is initialized
    if (!admin.apps.length) {
      res.status(500).json({ error: 'Firebase not configured on backend' });
      return;
    }

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { uid, email, name } = decodedToken;

    // Save/Update user in our MongoDB
    const user = await UserModel.findOneAndUpdate(
      { uid },
      {
        uid,
        email,
        name: name || email?.split('@')[0] || 'User',
        lastActive: new Date()
      },
      { upsert: true, new: true }
    );

    res.status(200).json({
      uid: user.uid,
      email: user.email,
      name: user.name
    });
  } catch (err: any) {
    console.error('[verifyToken] Error:', err.message);
    res.status(500).json({ error: 'Token verification failed', message: err.message });
  }
};

// GET /api/auth/users — list all registered users
export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const users = await UserModel.find({}, 'uid email name').sort({ name: 1 });
    res.json({ users });
  } catch (err: any) {
    console.error('[getUsers] Error:', err.message);
    res.status(500).json({ error: 'Failed to fetch users', message: err.message });
  }
};