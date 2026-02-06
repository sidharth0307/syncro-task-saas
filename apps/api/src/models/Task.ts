import mongoose, { Schema, Document } from 'mongoose';

export interface ITask extends Document {
  title: string;
  description?: string; 
  status: 'todo' | 'in-progress' | 'done';
  assignedTo?: mongoose.Types.ObjectId;
  assignedAt: Date;
  dueDate?: Date;
  organization: mongoose.Types.ObjectId;
  createdAt: Date;
}

const TaskSchema: Schema = new Schema({
  title: { type: String, required: true },
  description: { type: String },
  status: { 
    type: String, 
    enum: ['todo', 'in-progress', 'done'], 
    default: 'todo' 
  },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedAt: { type: Date, default: Date.now },
  dueDate: { type: Date },
  organization: { 
    type: Schema.Types.ObjectId, 
    ref: 'Organization', 
    required: true 
  },
}, { timestamps: true });

export default mongoose.model<ITask>('Task', TaskSchema);