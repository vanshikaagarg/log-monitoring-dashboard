
const express = require("express");
const cors = require("cors");
const db = require("./database");
const { addJob } = require("./jobQueue");

const http = require("http");
const { Server } = require("socket.io");

const app = express();


const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

app.use(cors());
app.use(express.json());

// Get all logs
app.get("/api/logs", (req, res) => {
    const logs = db.prepare(
        "SELECT * FROM logs ORDER BY id DESC"
    ).all();

    res.json(logs);
});

// Add a new log
app.post("/api/logs", (req, res) => {
    const { message, severity } = req.body;

    const validSeverities = ["INFO", "WARNING", "ERROR"];

    if (!message || !message.trim()) {
        return res.status(400).json({
            message: "Log message is required"
        });
    }

    if (!validSeverities.includes(severity)) {
        return res.status(400).json({
            message: "Invalid severity"
        });
    }

    const result = db.prepare(
        "INSERT INTO logs (message, severity) VALUES (?, ?)"
    ).run(message.trim(), severity);

    const newLog = db.prepare(
        "SELECT * FROM logs WHERE id = ?"
    ).get(result.lastInsertRowid);
  

    io.emit("newLog", newLog);
    addJob(newLog);
    res.status(201).json(newLog);
});

io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("Client disconnected:", socket.id);
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});