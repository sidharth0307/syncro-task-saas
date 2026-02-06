import { Request, Response } from 'express';
import Task from '../models/Task';
import Organization from '../models/Organization';

export const createTask = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const { title, description, userId, assignedTo, dueDate } = req.body; // Expect userId from frontend

    // 1. Find the Organization
    const org = await Organization.findOne({ slug });
    if (!org) return res.status(404).json({ message: 'Organization not found' });

    // 2. SECURITY CHECK: Is the creator the Owner?
    // We compare the organization's owner ID with the requester's ID
    if (org.owner.toString() !== userId) {
      return res.status(403).json({ message: 'Access Denied: Only the Owner can create tasks.' });
    }

    // 3. Create the Task
    const newTask = await Task.create({
      title,
      description,
      assignedTo,
      dueDate,
      organization: org._id,
      status: 'todo',
      assignedAt: new Date()
    });

    res.status(201).json({ status: 'success', data: newTask });
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getTasksByOrg = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const org = await Organization.findOne({ slug });
    if (!org) return res.status(404).json({ message: 'Org not found' });

    const tasks = await Task.find({ organization: org._id })
    .populate('assignedTo', 'name')
    .sort('-createdAt');
    
    res.status(200).json({ status: 'success', results: tasks.length, data: tasks });
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const deleteTask = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    const task = await Task.findById(id).populate('organization');
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // We need to fetch the Full Org to check the owner
    // (Assuming task.organization is populated with just _id or partial data, let's be safe)
    const org = await Organization.findById(task.organization);
    
    if (!org) return res.status(404).json({ message: 'Organization not found' });

    // SECURITY CHECK: Only Org Owner (or maybe Task Creator) can delete
    // Strict Mode: Only Org Owner
    if (org.owner.toString() !== userId) {
      return res.status(403).json({ message: 'Access Denied: Only the Workspace Owner can delete tasks.' });
    }

    await Task.findByIdAndDelete(id);
    res.status(200).json({ status: 'success', message: 'Task deleted' });
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const updateTaskStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['todo', 'in-progress', 'done'];
    if (!validStatuses.includes(status)) {
       return res.status(400).json({ message: 'Invalid status value' });
    }

    const task = await Task.findByIdAndUpdate(
      id,
      { status },
      { new: true } 
    );

    if (!task) return res.status(404).json({ message: 'Task not found' });

    res.status(200).json({ status: 'success', data: task });
  } catch (error: any) {
    res.status(400).json({ status: 'fail', message: error.message });
  }
};