const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

// Serve static files from current directory
app.use(express.static(__dirname));

// Route to index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🎵 ASCII Audio Visualizer running at:`);
    console.log(`   http://localhost:${PORT}`);
    console.log(`\n👉 Open this URL in your browser!`);
});
