const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

const newEventsData = [
    ['Virtual Reality Expo', 'Experience the latest in VR and AR consumer technology.', '2026-11-10', '10:00', 'Las Vegas, NV', 120.00, 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=500', 300, 'Tech'],
    ['Global Climate Summit', 'Gathering of minds to discuss sustainable future.', '2026-07-22', '09:00', 'Geneva, Switzerland', 0.00, 'https://images.unsplash.com/photo-1522204523234-8729aa6e3d5f?w=500', 1000, 'Education'],
    ['Anime & Comic Convention', 'Cosplay, panels, and exclusive merch.', '2026-08-30', '11:00', 'San Diego, CA', 85.00, 'https://images.unsplash.com/photo-1612487528505-d2338264c821?w=500', 2500, 'Entertainment'],
    ['Independent Film Festival', 'Screenings from upcoming global directors.', '2026-10-18', '14:00', 'Toronto, ON', 55.00, 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=500', 400, 'Entertainment'],
    ['Tech Job Fair 2026', 'Connect with recruiters at top tech firms.', '2026-09-10', '10:00', 'Austin, TX', 10.00, 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=500', 1200, 'Tech']
];

db.serialize(() => {
    db.get("SELECT COUNT(*) AS count FROM events", (err, row) => {
        if (err) throw err;
        if (row.count <= 20) { // Only add if we haven't already
            const stmt = db.prepare("INSERT INTO events (title, description, date, time, location, price, image, available_tickets, category) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
            newEventsData.forEach(event => {
                stmt.run(event);
            });
            stmt.finalize(() => {
                console.log("Added 5 new events successfully.");
                db.close();
            });
        } else {
            console.log("New events already added.");
            db.close();
        }
    });
});
