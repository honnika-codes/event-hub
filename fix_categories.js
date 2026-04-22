const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite');

const categoryMap = {
    'Tech': ['Tech', 'Virtual Reality', 'Cybersecurity', 'Game Dev', 'AI', 'Web3'],
    'Music': ['Music', 'Jazz', 'Fest'],
    'Business': ['Business', 'Marketing', 'Startup', 'Real Estate'],
    'Entertainment': ['Comedy', 'E-Sports', 'Salsa', 'Anime', 'Comic', 'Film'],
    'Art': ['Art'],
    'Wellness': ['Yoga', 'Fitness', 'Bootcamp'],
    'Sports': ['Marathon'],
    'Food & Drink': ['Food', 'Wine'],
    'Education': ['Photography', 'Book', 'Talk', 'Climate', 'Fair']
};

db.serialize(() => {
    db.all("SELECT id, title FROM events", (err, rows) => {
        if (err) throw err;
        rows.forEach(row => {
            let foundCategory = 'General';
            for (const [cat, keywords] of Object.entries(categoryMap)) {
                if (keywords.some(kw => row.title.includes(kw))) {
                    foundCategory = cat;
                    break;
                }
            }
            db.run("UPDATE events SET category = ? WHERE id = ?", [foundCategory, row.id]);
        });
        console.log("Updated categories for all events.");
        db.close();
    });
});
