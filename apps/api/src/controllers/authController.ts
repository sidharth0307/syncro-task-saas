import { Request, Response } from 'express';
import User from '../models/User';

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const user = await User.create({ name, email, password });

    res.status(201).json({
      status: 'success',
      data: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error: any) {
    res.status(400).json({ status: 'fail', message: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // We explicitly select '+password' because we set it to select: false in the model
    const user = await User.findOne({ email }).select('+password');
    
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.status(200).json({
      status: 'success',
      data: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};