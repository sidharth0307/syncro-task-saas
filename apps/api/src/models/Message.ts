import mongoose, { Schema, Document } from 'mongoose';

export interface IMessage extends Document {
  content: string;
  sender: mongoose.Types.ObjectId;
  organization: mongoose.Types.ObjectId;
  parentId?: mongoose.Types.ObjectId; // If null, it's a top-level comment
  isEdited: boolean;
  isDeleted: boolean;
  createdAt: Date;
}

const MessageSchema = new Schema({
  content: { type: String, required: true },
  sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  parentId: { type: Schema.Types.ObjectId, ref: 'Message', default: null },
  isEdited: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model<IMessage>('Message', MessageSchema);