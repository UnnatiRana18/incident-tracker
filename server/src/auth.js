import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from './models.js';

const router = Router();
const loginSchema = z.object({ email: z.email(), password: z.string().min(8) });
const registerSchema = loginSchema.extend({ name: z.string().trim().min(2) });

const session = (user) => ({
  token: jwt.sign({ id: user.id, name: user.name, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  user: { name: user.name, role: user.role },
});

router.post('/register', async (req, res) => {
  const data = registerSchema.parse(req.body);
  data.password = await bcrypt.hash(data.password, 10);
  const user = await User.create(data);
  res.status(201).json(session(user));
});

router.post('/login', async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  res.json(session(user));
});

export function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Please log in' });
  }
  next();
}

export default router;