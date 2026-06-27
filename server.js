const express = require('express');
const { analyzeUrl } = require('./agent');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

app.post('/analyze', async (req, res) => {
  const { url, profile } = req.body;
  if (!url) return res.status(400).json({ error: 'URL manquante' });
  try {
    const result = await analyzeUrl(url, profile || {});
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/', (req, res) => {
  res.json({ status: 'Dossier Agent en ligne' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Serveur sur port ${PORT}`));
