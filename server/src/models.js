import mongoose from 'mongoose';
const { Schema, model } = mongoose;

export const User = model('User', new Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ['admin', 'engineer'], default: 'engineer' },
}));

export const Incident = model('Incident', new Schema({
  title: String,
  description: String,
  priority: { type: String, enum: ['Low', 'Medium', 'High'] },
  status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
  assignee: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  activity: [{ text: String, by: String, at: { type: Date, default: Date.now } }],
}, { timestamps: true }));