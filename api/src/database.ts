import Sqlite3 from "better-sqlite3";

const db = Sqlite3("./database/db.sqlite");

db.exec(`
    CREATE TABLE IF NOT EXISTS etudiants (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        nom         TEXT NOT NULL,
        email       TEXT NOT NULL,
        filiere     TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notes (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        etudiant_id INTEGER NOT NULL,
        matiere     TEXT NOT NULL,
        note        REAL NOT NULL,
        FOREIGN KEY (etudiant_id) REFERENCES etudiants(id)
    );
`);

console.log("Base de données prête !");

export default db;