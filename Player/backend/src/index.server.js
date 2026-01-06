const express = require('express');
const env = require('dotenv');
const app = express();
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const cors = require('cors');

// Environment variable configuration
env.config();

// Middleware
app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Routes
const authRoutes = require('./routes/auth');
const playerRoutes = require('./routes/player/auth');
const questionRoutes = require('./routes/question');
const topicRoutes = require('./routes/topic');
const difficultyRoutes = require('./routes/difficulty');
const categoryRoutes = require('./routes/category');
const userRoutes = require('./routes/user');
const resultRoute = require('./routes/result');
const userAnaRoute = require('./routes/userAnalytics');
const bktRoute = require('./routes/bkt');
require('./socketServer');

// MongoDB connection
const mongoUri = process.env.MONGO_URI || `mongodb+srv://shafaq:shasha@cluster0.2gd3a4o.mongodb.net/`;
mongoose
  .connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('Database connected');
  })
  .catch((error) => {
    console.error('Database connection error:', error);
    process.exit(1);
  });

// API routes
app.use('/api', authRoutes);
app.use('/api', playerRoutes);
app.use('/api', questionRoutes);
app.use('/api', topicRoutes);
app.use('/api', difficultyRoutes);
app.use('/api', categoryRoutes);
app.use('/api', userRoutes);
app.use('/api', resultRoute);
app.use('/api', userAnaRoute);
app.use('/api/bkt', bktRoute);

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
