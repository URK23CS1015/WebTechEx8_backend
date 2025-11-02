// backend/server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

const donationSchema = new mongoose.Schema({
  name: String,
  amount: Number,
  date: { type: Date, default: Date.now }
});

const Donation = mongoose.model('Donation', donationSchema);

// Routes

// Get all donations
app.get('/donations', async (req, res) => {
  const donations = await Donation.find().sort({ date: -1 });
  res.json(donations);
});

// Post a donation
app.post('/donate', async (req, res) => {
  const { name, amount } = req.body;
  if (!name || !amount) return res.status(400).json({ error: 'Name and amount required' });

  const donation = new Donation({ name, amount });
  await donation.save();
  res.json(donation);
});

// Delete a donation
app.delete('/donation/:id', async (req, res) => {
  const { id } = req.params;
  await Donation.findByIdAndDelete(id);
  res.json({ message: 'Donation deleted' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
