import { z } from 'zod';

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string()
      .min(3, "Task title must be at least 3 characters")
      .max(100, "Task title is too long"),
      
    description: z.string().max(500, "Description is too long").optional(),
      
    // 1. Required for Security (Owner Check)
    userId: z.string().min(1, "User ID is required"),
    
    // 2. Optional: The ID of the member being assigned
    assignedTo: z.string().optional(),
    
    // 3. Optional: The Date string from the frontend input
    dueDate: z.string().datetime({ offset: true }).optional().or(z.string().length(0)), 
    // Note: .length(0) allows sending an empty string if user clears the date
  }),
  // If your middleware validates params, add this:
  params: z.object({
    slug: z.string().min(1, "Organization Slug is required")
  })
});