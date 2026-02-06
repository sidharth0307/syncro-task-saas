import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  email: string;
  name: string;
  password?: string;
  organizations: mongoose.Types.ObjectId[];
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema: Schema = new Schema({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  password: { 
    type: String, 
    required: true, 
    select: false 
  },
  organizations: [{ type: Schema.Types.ObjectId, ref: 'Organization' }]
}, { timestamps: true });

// Hash password before saving to DB
UserSchema.pre('save', async function (this: IUser, next) {
  // Only run this function if password was actually modified
  if (!this.isModified('password')) return;

  // Guard clause: ensure password exists before hashing
  if (this.password) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

// Helper method to check passwords during login
UserSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  return await bcrypt.compare(candidatePassword, this.password || '');
};

export default mongoose.model<IUser>('User', UserSchema);