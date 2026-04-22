const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const db = new sqlite3.Database('./database.sqlite');

const email = 'admin@eventhub.com';
const password = 'admin123';

bcrypt.hash(password, 10, (err, hash) => {
    if (err) throw err;
    db.run("UPDATE users SET password = ?, role = 'admin' WHERE email = ?", [hash, email], function(err) {
        if (err) {
            console.error(err);
        } else if (this.changes === 0) {
            console.log("No user found with email " + email + ". Creating one...");
            db.run("INSERT INTO users (username, email, password, role) VALUES ('admin', 'admin@event.com', ?, 'admin')", [hash], (err) => {
                if (err) console.error(err);
                else console.log("Admin user created with admin@event.com / admin123");
            });
        } else {
            console.log("Admin password reset for " + email + " to admin123");
        }
        db.close();
    });
});
