const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const db = new sqlite3.Database('./database.sqlite');

const email = 'admin@event.com';
const password = 'admin123';

bcrypt.hash(password, 10, (err, hash) => {
    if (err) throw err;
    db.run("UPDATE users SET username = 'admin_main', password = ?, role = 'admin' WHERE email = ?", [hash, email], function(err) {
        if (err) {
            console.error(err);
        } else {
            console.log("Updated admin@event.com to admin role.");
        }
        db.close();
    });
});
