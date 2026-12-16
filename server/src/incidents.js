import { Router } from 'express';
import { z } from 'zod';
import { Incident, User } from './models.js';
import { requireAuth } from './auth.js';

const router = Router();
router.use(requireAuth);

const createSchema = z.object({
  title: z.string().trim().min(3),
  description: z.string().trim().min(5),
  priority: z.enum(['Low', 'Medium', 'High']),
});
const updateSchema = z.object({
  status: z.enum(['In Progress', 'Resolved']).optional(),
  assignee: z.string().regex(/^[a-f0-9]{24}$/).nullable().optional(),
});
const nextStatus = { Open: 'In Progress', 'In Progress': 'Resolved' };
const notFound = (res) => res.status(404).json({ message: 'Incident not found' });

router.get('/users', async (req, res) => res.json(await User.find().select('name')));

router.get('/stats', async (req, res) => {
  res.json(await Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]));
});

router.get('/incidents', async (req, res) => {
  const { search, status } = req.query;
  const filter = {};
  if (status) filter.status = String(status);
  if (search) filter.title = { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  res.json(await Incident.find(filter).populate('assignee', 'name').sort('-createdAt').limit(50));
});

router.post('/incidents', async (req, res) => {
  const data = createSchema.parse(req.body);
  const incident = await Incident.create({ ...data, activity: [{ text: 'Created', by: req.user.name }] });
  res.status(201).json(incident);
});

router.get('/incidents/:id', async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) return notFound(res);
  res.json(incident);
});

router.patch('/incidents/:id', async (req, res) => {
  const { status, assignee } = updateSchema.parse(req.body);
  const incident = await Incident.findById(req.params.id);
  if (!incident) return notFound(res);
  if (status) {
    if (nextStatus[incident.status] !== status) return res.status(400).json({ message: 'Invalid status change' });
    incident.status = status;
    incident.activity.push({ text: 'Status: ' + status, by: req.user.name });
  }
  if (assignee !== undefined) {
    if (assignee && !(await User.exists({ _id: assignee }))) return res.status(400).json({ message: 'Unknown user' });
    incident.assignee = assignee;
    incident.activity.push({ text: 'Assignee changed', by: req.user.name });
  }
  res.json(await incident.save());
});

router.delete('/incidents/:id', async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admins only' });
  if (!(await Incident.findByIdAndDelete(req.params.id))) return notFound(res);
  res.status(204).end();
});

export default router;