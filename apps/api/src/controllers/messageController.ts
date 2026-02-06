import { Request, Response } from 'express';
import Message from '../models/Message';

export const getMessages = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    // We need to find the Org ID first, assuming you pass it or look it up.
    // For simplicity, let's assume the frontend passes the Org ID in query or params, 
    // OR we look up the Org by slug first.
    
    // Ideally: Look up Organization by slug to get _id
    const Organization = require('../models/Organization').default; 
    const org = await Organization.findOne({ slug });

    if (!org) return res.status(404).json({ message: 'Org not found' });

    const messages = await Message.find({ organization: org._id })
      .populate('sender', 'name email')
      .sort({ createdAt: 1 }); // Oldest first

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching messages' });
  }
};