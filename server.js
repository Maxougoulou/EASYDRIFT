const express = require('express');
const path = require('path');
const app = express();

// servir tout le dossier
app.use(express.static(__dirname));

// page d’accueil minimale (optionnel)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'advisor.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`EASYDRIFT Advisor: http://localhost:${PORT}`));
