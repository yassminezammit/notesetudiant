"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const db = (0, better_sqlite3_1.default)("./database/db.sqlite");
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
exports.default = db;
