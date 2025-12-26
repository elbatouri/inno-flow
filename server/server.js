const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

const DATA_FILE = path.join(__dirname, 'database.json');

// Initialise la BDD si elle n'existe pas
const readDB = () => {
    if (!fs.existsSync(DATA_FILE)) {
        const initialData = { projects: [] };
        fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
        return initialData;
    }
    return JSON.parse(fs.readFileSync(DATA_FILE));
};

const writeDB = (data) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

// API Endpoints
app.get('/api/projects', (req, res) => {
    res.json(readDB().projects);
});

app.post('/api/projects', (req, res) => {
    const data = readDB();
    const newProject = req.body;
    data.projects.push(newProject);
    writeDB(data);
    res.status(201).json(newProject);
});

app.put('/api/projects/:id', (req, res) => {
    const data = readDB();
    const id = parseInt(req.params.id);
    const index = data.projects.findIndex(p => p.id === id);
    if (index !== -1) {
        data.projects[index] = { ...data.projects[index], ...req.body };
        writeDB(data);
        res.json(data.projects[index]);
    } else {
        res.status(404).json({ message: "Projet non trouvé" });
    }
});

app.delete('/api/projects/:id', (req, res) => {
    const data = readDB();
    const id = parseInt(req.params.id);
    data.projects = data.projects.filter(p => p.id !== id);
    writeDB(data);
    res.json({ message: "Supprimé" });
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`=================================`);
    console.log(`✅ BDD JSON ACTIVE : server/database.json`);
    console.log(`🚀 SERVEUR : http://localhost:${PORT}`);
    console.log(`=================================`);
});