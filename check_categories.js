const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

db.all("SELECT id, title, category FROM events", (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.log("Events in database:");
        console.table(rows);
    }
    db.close();
});
