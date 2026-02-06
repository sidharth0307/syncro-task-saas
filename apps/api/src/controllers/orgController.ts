import { Request, Response } from 'express';
import Organization from '../models/Organization';
import User from '../models/User';
import Task from '../models/Task';

export const createOrganization = async (req: Request, res: Response) => {
  try {
    const { name, slug, userId } = req.body; // userId comes from the session

    // 1. Create the Organization
    const newOrg = await Organization.create({
      name,
      slug,
      owner: userId // Use the actual user ID
    });

    // 2. IMPORTANT: Push this Org ID into the User's organizations array
    // This is "Link-Back" engineering.
    await User.findByIdAndUpdate(userId, {
      $push: { organizations: newOrg._id }
    });

    res.status(201).json({ status: 'success', data: newOrg });
  } catch (error: any) {
    console.error("Create Org Error:", error);
    res.status(400).json({ status: 'fail', message: error.message });
  }
};

export const getOrganizationBySlug = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const org = await Organization.findOne({ slug })
    .populate('owner', 'name email')
    .populate('members', 'email name');

    if (!org) {
      return res.status(404).json({ status: 'fail', message: 'Org not found' });
    }

    res.status(200).json({ status: 'success', data: org });
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};


export const updateOrganization = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const { name } = req.body;

    const org = await Organization.findOneAndUpdate(
      { slug },
      { name },
      { new: true }
    );

    if (!org) return res.status(404).json({ message: 'Organization not found' });

    res.status(200).json({ status: 'success', data: org });
  } catch (error: any) {
    res.status(400).json({ status: 'fail', message: error.message });
  }
};


export const deleteOrganization = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    const { userId } = req.body;

    // 1. Find the org first to get its ID
    const org = await Organization.findOne({ slug });
    if (!org) return res.status(404).json({ message: 'Organization not found' });

    if (org.owner.toString() !== userId) {
      return res.status(403).json({ message: 'Only the owner can delete this organization' });
    }
    // 2. Delete all tasks associated with this Org ID
    await Task.deleteMany({ organization: org._id });

    // 3. Delete the organization itself
    await Organization.deleteOne({ _id: org._id });

    res.status(204).json({ status: 'success', data: null });
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};


export const addMember = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const { email, userId } = req.body; // We invite by email

    // 1. Find the User being invited
    const userToInvite = await User.findOne({ email });
    if (!userToInvite) {
      return res.status(404).json({ message: 'User not found. They must register first.' });
    }

    // 2. Find the Organization
    const org = await Organization.findOne({ slug });
    if (!org) return res.status(404).json({ message: 'Organization not found' });

    if (!org.members) {
      org.members = [];
    }

    // SECURITY CHECK: Is the requester the Owner?
    if (org.owner.toString() !== userId) {
      return res.status(403).json({ message: 'Access Denied: Only the Owner can invite members.' });
    }

    // 3. Prevent duplicates (Don't add them if they are already a member or owner)
    if (org.owner.toString() === userToInvite._id.toString() || org.members.includes(userToInvite._id)) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    // 4. Update Organization (Push User ID)
    org.members.push(userToInvite._id);
    await org.save();

    // 5. Update User (Push Org ID) - This ensures it shows up on their Dashboard!
    userToInvite.organizations.push(org._id);
    await userToInvite.save();

    res.status(200).json({ status: 'success', data: org });
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};


export const getUserOrgs = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    
    // Find the user and populate the 'organizations' array
    const user = await User.findById(userId).populate('organizations');
    
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.status(200).json({ status: 'success', data: user.organizations });
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};


export const removeMember = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const { memberId, action, newAssigneeId } = req.body;
    const requesterId = req.headers['x-user-id']; // Or however you get the current user

    // 1. Find Organization
    const org = await Organization.findOne({ slug });
    if (!org) {
      return res.status(404).json({ message: 'Organization not found' });
    }

    // 2. Authorization Check (Only Owner can remove)
    if (org.owner.toString() !== requesterId) {
      return res.status(403).json({ message: 'Forbidden: Only the owner can remove members.' });
    }

    // 3. Prevention: Owner cannot remove themselves
    if (memberId === org.owner.toString()) {
      return res.status(400).json({ message: 'Cannot remove the owner. Delete the workspace instead.' });
    }

    // 4. Handle Active Tasks (if action is provided)
    // We only touch tasks that are NOT 'done'
    const activeTaskQuery = { 
      organization: org._id, 
      assignedTo: memberId, 
      status: { $ne: 'done' } 
    };

    if (action === 'migrate' && newAssigneeId) {
      // Option A: Transfer tasks to another member
      await Task.updateMany(activeTaskQuery, { 
        assignedTo: newAssigneeId 
      });
      console.log(`Migrated tasks from ${memberId} to ${newAssigneeId}`);

    } else if (action === 'unassign') {
      // Option B: Remove assignment (make them unassigned)
      await Task.updateMany(activeTaskQuery, { 
        $unset: { assignedTo: "" } 
      });
      console.log(`Unassigned tasks for ${memberId}`);
    }

    if (!org.members) {
      org.members = [];
    }

    // 5. Remove Member from Organization List
    org.members = org.members.filter(
      (m: any) => m.toString() !== memberId
    );
    
    await org.save();

    return res.status(200).json({ message: 'Member removed successfully' });

  } catch (error) {
    console.error("Remove Member Error:", error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};