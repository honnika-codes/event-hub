const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Simulated Database
const users = [];
const events = [
    { id: 1, name: "Ethical Hacking Summit", date: "2026-05-15", price: 500 },
    { id: 2, name: "Agri-Tech AI Conference", date: "2026-05-20", price: 300 },
    { id: 3, name: "Public Speaking Masterclass", date: "2026-05-25", price: 200 },
    { id: 4, name: "Inter-College Hackathon 2026", date: "2026-06-01", price: 100 },
    { id: 5, name: "Kali Linux Bootcamp", date: "2026-06-05", price: 400 },
    { id: 6, name: "Node.js Backend Workshop", date: "2026-06-10", price: 350 },
    { id: 7, name: "Cybersecurity Basics Seminar", date: "2026-06-12", price: 150 },
    { id: 8, name: "Event Anchoring Workshop", date: "2026-06-18", price: 250 },
    { id: 9, name: "AI in Agriculture Expo", date: "2026-06-22", price: 0 },
    { id: 10, name: "Advanced Penetration Testing", date: "2026-07-05", price: 600 },
    { id: 11, name: "Full Stack Development Summit", date: "2026-07-10", price: 450 },
    { id: 12, name: "Network Scanning Strategies", date: "2026-07-15", price: 300 },
    { id: 13, name: "Startup Pitch Competition", date: "2026-07-20", price: 100 },
    { id: 14, name: "Data Structures Crash Course", date: "2026-07-25", price: 200 },
    { id: 15, name: "Voice-First Tech Meetup", date: "2026-08-01", price: 150 },
    { id: 16, name: "Open Source Contribution Day", date: "2026-08-08", price: 0 },
    { id: 17, name: "Tech Leadership Forum", date: "2026-08-12", price: 350 },
    { id: 18, name: "Cloud Computing Basics", date: "2026-08-18", price: 250 },
    { id: 19, name: "UI/UX Glassmorphism Trends", date: "2026-08-25", price: 200 },
    { id: 20, name: "National Coders Gala", date: "2026-09-01", price: 800 }
];

// Routes
app.get('/api/events', (req, res) => res.json(events));

app.post('/api/register', (req, res) => {
    const { username, password } = req.body;
    if (users.find(u => u.username === username)) return res.status(400).json({ error: "User exists" });
    users.push({ username, password });
    res.json({ message: "Registered successfully" });
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    res.json({ message: "Login successful", username: user.username });
});

app.post('/api/book', (req, res) => {
    const { eventId, tickets, username } = req.body;
    const event = events.find(e => e.id === eventId);
    if (!event) return res.status(404).json({ error: "Event not found" });
    
    const totalAmount = event.price * tickets;
    const receipt = `==========================\nRECEIPT\n==========================\nEvent: ${event.name}\nDate: ${event.date}\nTickets: ${tickets}\nTotal Paid: ₹${totalAmount}\nBooked By: ${username}\nBooking ID: ${Math.floor(Math.random() * 1000000)}\n==========================`;
    
    res.json({ message: "Booking confirmed", receipt });
});

const PORT = 3000;
const server = app.listen(PORT, () => {
    console.log(`✓ Server running on http://localhost:${PORT}`);
    console.log(`✓ Static files served from /public`);
});

// Handle errors
server.on('error', (err) => {
    console.error('Server error:', err);
    process.exit(1);
});

process.on('unhandledRejection', (err) => {
    console.error('Unhandled rejection:', err);
});
