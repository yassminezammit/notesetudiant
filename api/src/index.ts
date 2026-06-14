import Fastify from "fastify";
import cors from "@fastify/cors";
import db from "./database";

const fastify = Fastify();

fastify.register(cors, {
    origin: "*",
    methods: ["GET", "POST", "DELETE", "PUT"]
});

// ── GET /etudiants ──
fastify.get("/etudiants", (request, reply) => {
    const etudiants = db.prepare("SELECT * FROM etudiants").all();
    reply.send(etudiants);
});

// ── GET /etudiants/:id ──
fastify.get("/etudiants/:id", (request, reply) => {
    const { id } = request.params as { id: string };
    const etudiant = db.prepare("SELECT * FROM etudiants WHERE id = ?").get(id);
    if (!etudiant) {
        reply.code(404).send({ erreur: "Etudiant introuvable" });
        return;
    }
    reply.send(etudiant);
});

// ── POST /etudiants ──
fastify.post("/etudiants", (request, reply) => {
    const { nom, email, filiere } = request.body as {
        nom: string,
        email: string,
        filiere: string
    };
    if (!nom || !email || !filiere) {
        reply.code(400).send({ erreur: "Champs manquants" });
        return;
    }
    const result = db.prepare(
        "INSERT INTO etudiants (nom, email, filiere) VALUES (?, ?, ?)"
    ).run(nom, email, filiere);
    reply.code(201).send({ id: result.lastInsertRowid, nom, email, filiere });
});

// ── PUT /etudiants/:id ──
fastify.put("/etudiants/:id", (request, reply) => {
    const { id } = request.params as { id: string };
    const { nom, email, filiere } = request.body as {
        nom: string,
        email: string,
        filiere: string
    };
    db.prepare(
        "UPDATE etudiants SET nom = ?, email = ?, filiere = ? WHERE id = ?"
    ).run(nom, email, filiere, id);
    reply.send({ id, nom, email, filiere });
});

// ── DELETE /etudiants/:id ──
fastify.delete("/etudiants/:id", (request, reply) => {
    const { id } = request.params as { id: string };
    db.prepare("DELETE FROM etudiants WHERE id = ?").run(id);
    reply.send({ message: "Etudiant supprimé" });
});

// ── GET /notes avec le nom de etudiants
fastify.get("/notes", (request, reply) => {
    const notes = db.prepare(`
        SELECT
            notes.id,
            etudiants.nom AS etudiant,
            notes.matiere,
            notes.note
        FROM notes
        JOIN etudiants ON notes.etudiant_id = etudiants.id
    `).all();
    reply.send(notes);
});

// ── POST /notes ──
fastify.post("/notes", (request, reply) => {
    const { etudiant_id, matiere, note } = request.body as {
        etudiant_id: number,
        matiere: string,
        note: number
    };
    if (!etudiant_id || !matiere || note === undefined) {
        reply.code(400).send({ erreur: "Champs manquants" });
        return;
    }
    const result = db.prepare(
        "INSERT INTO notes (etudiant_id, matiere, note) VALUES (?, ?, ?)"
    ).run(etudiant_id, matiere, note);

    const nouvelleNote = db.prepare(`
        SELECT
            notes.id,
            etudiants.nom AS etudiant,
            notes.matiere,
            notes.note
        FROM notes
        JOIN etudiants ON notes.etudiant_id = etudiants.id
        WHERE notes.id = ?
    `).get(result.lastInsertRowid);

    reply.code(201).send(nouvelleNote);
});

// ── PUT /notes/:id ──
fastify.put("/notes/:id", (request, reply) => {
    const { id } = request.params as { id: string };
    const { etudiant_id, matiere, note } = request.body as {
        etudiant_id: number,
        matiere: string,
        note: number
    };
    db.prepare(
        "UPDATE notes SET etudiant_id = ?, matiere = ?, note = ? WHERE id = ?"
    ).run(etudiant_id, matiere, note, id);
    reply.send({ id, etudiant_id, matiere, note });
});

// ── DELETE /notes/:id ──
fastify.delete("/notes/:id", (request, reply) => {
    const { id } = request.params as { id: string };
    db.prepare("DELETE FROM notes WHERE id = ?").run(id);
    reply.send({ message: "Note supprimée" });
});

// ── GET /classement ──
fastify.get("/classement", (request, reply) => {
    const classement = db.prepare(`
        SELECT
            etudiants.id,
            etudiants.nom,
            etudiants.filiere,
            ROUND(AVG(notes.note), 2) AS moyenne,
            RANK() OVER (ORDER BY AVG(notes.note) DESC) AS rang
        FROM etudiants
        JOIN notes ON notes.etudiant_id = etudiants.id
        GROUP BY etudiants.id
        ORDER BY moyenne DESC
    `).all();
    reply.send(classement);
});

// ── DÉMARRAGE ──
fastify.listen({ port: 3000 }, (err) => {
    if (err) { console.error(err); process.exit(1); }
    console.log("Serveur démarré sur http://localhost:3000");
});