const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.all("SELECT id, username, email, role FROM users", (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.log("Users in database:");
        console.table(rows);
    }
    db.close();
});
