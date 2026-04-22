const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: 'event-booking-secret-key',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set true if https
}));

const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initDb();
    }
});

function initDb() {
    db.serialize(() => {
        // Users Table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            email TEXT UNIQUE,
            password TEXT,
            role TEXT DEFAULT 'user'
        )`);

        // Events Table
        db.run(`CREATE TABLE IF NOT EXISTS events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            description TEXT,
            date TEXT,
            time TEXT,
            location TEXT,
            price REAL,
            image TEXT,
            available_tickets INTEGER,
            category TEXT
        )`);

        // Tickets Table
        db.run(`CREATE TABLE IF NOT EXISTS tickets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            event_id INTEGER,
            quantity INTEGER,
            total_price REAL,
            booking_date TEXT,
            seat_type TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(event_id) REFERENCES events(id)
        )`);

        // Check if columns exist (for existing databases)
        db.run(`ALTER TABLE events ADD COLUMN category TEXT`, (err) => {});
        db.run(`ALTER TABLE tickets ADD COLUMN seat_type TEXT`, (err) => {});

        // Update existing events with a default category if null
        db.run(`UPDATE events SET category = 'General' WHERE category IS NULL`);

        // Insert Admin
        bcrypt.hash('admin123', 10, (err, hash) => {
            db.run(`INSERT OR IGNORE INTO users (username, email, password, role) VALUES ('admin', 'admin@event.com', ?, 'admin')`, [hash]);
        });

        // Insert 20 Events if not exists
        db.get("SELECT COUNT(*) AS count FROM events", (err, row) => {
            if (row.count === 0) {
                const eventsData = [
                    ['Tech Conference 2026', 'A grand tech conference discussing AI and Web3.', '2026-06-15', '09:00', 'San Francisco, CA', 150.00, 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=500', 500, 'Tech'],
                    ['Music Fest Summer', 'Outdoor music festival featuring top artists.', '2026-07-20', '16:00', 'Austin, TX', 80.00, 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=500', 2000, 'Music'],
                    ['Business Marketing Workshop', 'Intensive 2-day workshop on digital marketing.', '2026-05-10', '10:00', 'New York, NY', 200.00, 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500', 50, 'Business'],
                    ['Comedy Night Live', 'A night full of laughter with famous comedians.', '2026-05-25', '20:00', 'Chicago, IL', 45.00, 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=500', 300, 'Entertainment'],
                    ['Art Exhibition: Modern Minds', 'Showcasing contemporary art from rising talents.', '2026-06-05', '11:00', 'Los Angeles, CA', 25.00, 'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=500', 200, 'Art'],
                    ['Startup Pitch Day', 'Watch innovative startups pitch to top investors.', '2026-08-12', '09:30', 'Seattle, WA', 0.00, 'https://images.unsplash.com/photo-1556761175-5973dc0f32b7?w=500', 150, 'Business'],
                    ['Food & Wine Festival', 'A culinary journey with top chefs and sommelier.', '2026-09-05', '12:00', 'Napa Valley, CA', 120.00, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500', 800, 'Food & Drink'],
                    ['Yoga Retreat Weekend', 'Relax and rejuvenate with expert yoga sessions.', '2026-05-18', '08:00', 'Sedona, AZ', 350.00, 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=500', 40, 'Wellness'],
                    ['Game Dev Meetup', 'Networking event for game developers and designers.', '2026-07-08', '18:00', 'Boston, MA', 15.00, 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=500', 100, 'Tech'],
                    ['Marathon 2026', 'Annual city marathon. Join the run!', '2026-10-10', '06:00', 'Miami, FL', 50.00, 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=500', 5000, 'Sports'],
                    ['Photography Masterclass', 'Learn landscape photography from the pros.', '2026-08-22', '07:00', 'Denver, CO', 90.00, 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500', 30, 'Education'],
                    ['Jazz Evening', 'Smooth jazz performances in an intimate setting.', '2026-06-25', '19:30', 'New Orleans, LA', 60.00, 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=500', 150, 'Music'],
                    ['Cybersecurity Summit', 'Protecting assets in the digital age.', '2026-09-15', '09:00', 'Washington, DC', 250.00, 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=500', 400, 'Tech'],
                    ['E-Sports Tournament', 'Live competitive gaming event.', '2026-11-20', '10:00', 'Las Vegas, NV', 75.00, 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500', 1000, 'Entertainment'],
                    ['Book Read & Signing', "Meet the author of the year's bestseller.", '2026-05-30', '14:00', 'Portland, OR', 10.00, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500', 100, 'Education'],
                    ['Real Estate Expo', 'Explore properties and investment opportunities.', '2026-07-12', '10:00', 'Dallas, TX', 30.00, 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=500', 600, 'Business'],
                    ['Fitness Bootcamp', 'High-intensity workout session for all levels.', '2026-06-08', '07:00', 'Atlanta, GA', 20.00, 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=500', 80, 'Wellness'],
                    ['Space Exploration Talk', 'An evening with astronauts discussing Mars.', '2026-10-05', '18:00', 'Houston, TX', 40.00, 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=500', 300, 'Education'],
                    ['Salsa Dancing Night', 'Learn and dance salsa with live bands.', '2026-08-15', '20:00', 'Miami, FL', 25.00, 'https://images.unsplash.com/photo-1508807526345-15e9b5f4ea7c?w=500', 250, 'Entertainment'],
                    ['Eco-Friendly Living Fair', 'Discover sustainable products and practices.', '2026-09-25', '09:00', 'Portland, OR', 5.00, 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=500', 1000, 'Education']
                ];
                
                const stmt = db.prepare("INSERT INTO events (title, description, date, time, location, price, image, available_tickets, category) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
                eventsData.forEach(event => {
                    stmt.run(event);
                });
                stmt.finalize();
            }
        });
    });
}

// Authentication Middleware
function isAuthenticated(req, res, next) {
    if (req.session.userId) {
        return next();
    }
    res.status(401).json({ error: 'Unauthorized' });
}

function isAdmin(req, res, next) {
    if (req.session.role === 'admin') {
        return next();
    }
    res.status(403).json({ error: 'Forbidden' });
}

// Routes
app.post('/api/register', (req, res) => {
    const { username, email, password, role } = req.body;
    const userRole = role === 'admin' ? 'admin' : 'user';
    if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    if (!/\S+@\S+\.\S+/.test(email)) return res.status(400).json({ error: 'Invalid email address.' });

    bcrypt.hash(password, 10, (err, hash) => {
        if (err) return res.status(500).json({ error: 'Server error' });
        db.run(`INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)`, [username, email, hash, userRole], function(err) {
            if (err) {
                return res.status(400).json({ error: 'Username or email already exists.' });
            }
            res.json({ message: 'Registration successful.' });
        });
    });
});

app.post('/api/login', (req, res) => {
    const { email, password, isAdminLogin } = req.body;
    db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, user) => {
        if (err || !user) return res.status(401).json({ error: 'Invalid credentials.' });

        bcrypt.compare(password, user.password, (err, match) => {
            if (match) {
                if (isAdminLogin && user.role !== 'admin') {
                    return res.status(403).json({ error: 'Not an admin account.' });
                }
                req.session.userId = user.id;
                req.session.role = user.role;
                res.json({ message: 'Login successful', role: user.role });
            } else {
                res.status(401).json({ error: 'Invalid credentials.' });
            }
        });
    });
});

app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logged out.' });
});

app.get('/api/session', (req, res) => {
    if (req.session.userId) {
        res.json({ loggedIn: true, role: req.session.role });
    } else {
        res.json({ loggedIn: false });
    }
});

app.get('/api/events', (req, res) => {
    db.all(`SELECT * FROM events`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/book', isAuthenticated, (req, res) => {
    const { event_id, quantity } = req.body;
    const user_id = req.session.userId;

    db.get(`SELECT * FROM events WHERE id = ?`, [event_id], (err, event) => {
        if (err || !event) return res.status(404).json({ error: 'Event not found.' });
        if (event.available_tickets < quantity) return res.status(400).json({ error: 'Not enough tickets available.' });

        const { seat_type } = req.body; // VIP or General
        const pricePerTicket = seat_type === 'VIP' ? event.price * 2 : event.price;
        const total_price = pricePerTicket * quantity;
        const date = new Date().toISOString();

        db.run(`INSERT INTO tickets (user_id, event_id, quantity, total_price, booking_date, seat_type) VALUES (?, ?, ?, ?, ?, ?)`,
            [user_id, event_id, quantity, total_price, date, seat_type || 'General'], function(err) {
                if (err) return res.status(500).json({ error: 'Booking failed.' });
                
                const ticketId = this.lastID;
                db.run(`UPDATE events SET available_tickets = available_tickets - ? WHERE id = ?`, [quantity, event_id], (err) => {
                    res.json({ message: 'Booking successful', ticketId });
                });
            });
    });
});

app.get('/api/my-tickets', isAuthenticated, (req, res) => {
    const user_id = req.session.userId;
    db.all(`
        SELECT t.id as ticketId, t.quantity, t.total_price, t.booking_date, t.seat_type, e.title, e.date, e.time, e.location 
        FROM tickets t
        JOIN events e ON t.event_id = e.id
        WHERE t.user_id = ?
        ORDER BY t.booking_date DESC
    `, [user_id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/api/admin/tickets', isAuthenticated, isAdmin, (req, res) => {
    db.all(`
        SELECT t.id as ticketId, t.quantity, t.total_price, t.booking_date, t.seat_type, e.title, u.username, u.email 
        FROM tickets t
        JOIN events e ON t.event_id = e.id
        JOIN users u ON t.user_id = u.id
        ORDER BY t.booking_date DESC
    `, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/api/ticket/:id', isAuthenticated, (req, res) => {
    const ticketId = req.params.id;
    const userId = req.session.userId;
    const role = req.session.role;

    // Users can only view their own tickets, admins can view all.
    let query = `
        SELECT t.id as ticketId, t.quantity, t.total_price, t.booking_date, t.seat_type,
               e.title, e.date, e.time, e.location, e.price,
               u.username, u.email
        FROM tickets t
        JOIN events e ON t.event_id = e.id
        JOIN users u ON t.user_id = u.id
        WHERE t.id = ?
    `;
    const params = [ticketId];
    
    if (role !== 'admin') {
        query += ` AND t.user_id = ?`;
        params.push(userId);
    }

    db.get(query, params, (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: 'Ticket not found or unauthorized.' });
        res.json(row);
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});