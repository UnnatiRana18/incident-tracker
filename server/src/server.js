import mongoose from 'mongoose';
import app from './app.js';

await mongoose.connect(process.env.MONGODB_URI);
app.listen(process.env.PORT || 5000, () => console.log('API running'));