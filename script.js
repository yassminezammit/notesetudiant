const API1 = "http://localhost:3000/etudiants";
const API2 = "http://localhost:3000/notes";
const API3 = "http://localhost:3000/classement";

let idEtudiantEnCours = null;
let idNoteEnCours = null;

// ────────────────────────────────────────────────
// AU CHARGEMENT
// ────────────────────────────────────────────────
window.addEventListener("load", function() {
    chargerEtudiants();
    chargerNotes();
});

// ────────────────────────────────────────────────
// NAVIGATION ONGLETS
// ────────────────────────────────────────────────
function switchTab(tab) {
    const section_etudiants = document.getElementById("section_etudiants");
    const section_notes = document.getElementById("section_notes");
    const classement = document.getElementById("classement");
    const button_etudiants = document.querySelector(".button_etudiants");
    const button_notes = document.querySelector(".button_notes");
    const button_classement = document.querySelector(".button_classement");

    section_etudiants.style.display = "none";
    section_notes.style.display = "none";
    classement.style.display = "none";

    button_etudiants.classList.remove("active");
    button_notes.classList.remove("active");
    button_classement.classList.remove("active");

    if (tab === "etudiants") {
        section_etudiants.style.display = "flex";
        button_etudiants.classList.add("active");

    } else if (tab === "notes") {
        section_notes.style.display = "flex";
        button_notes.classList.add("active");

    } else {
        classement.style.display = "flex";
        button_classement.classList.add("active");
        chargerClassement();
    }
}

// ────────────────────────────────────────────────
// CHARGER ETUDIANTS
// ────────────────────────────────────────────────
function chargerEtudiants() {
    fetch(API1)
        .then(r => r.json())
        .then(etudiants => {
            const tbody = document.getElementById("tbody_etudiants");
            const select = document.getElementById("Etudiant");

            tbody.innerHTML = "";
            select.innerHTML = "";

            etudiants.forEach(e => {
                ajouterLigneEtudiant(e.id, e.nom, e.email, e.filiere);

                const option = document.createElement("option");
                option.value = e.id;
                option.textContent = e.nom;
                select.appendChild(option);
            });
        });
}

// ────────────────────────────────────────────────
// CHARGER NOTES
// ────────────────────────────────────────────────
function chargerNotes() {
    fetch(API2)
        .then(r => r.json())
        .then(notes => {
            const tbody = document.getElementById("tbody_notes");
            tbody.innerHTML = "";
            notes.forEach(n => {
                ajouterLigneNote(n.id, n.etudiant, n.matiere, n.note);
            });
        });
}

// ────────────────────────────────────────────────
// CHARGER CLASSEMENT
// ────────────────────────────────────────────────
function chargerClassement() {
    fetch(API3)
        .then(r => r.json())
        .then(classement => {
            const tbody = document.getElementById("tbody_classement");
            tbody.innerHTML = "";
            classement.forEach(e => {
                const mention = getMention(e.moyenne);
                const ligne = document.createElement("tr");
                ligne.innerHTML = `
                    <td>${e.rang}</td>
                    <td>${e.nom}</td>
                    <td>${e.filiere}</td>
                    <td>${e.moyenne}</td>
                    <td><span class="mention ${mention.classe}">${mention.texte}</span></td>
                `;
                tbody.appendChild(ligne);
            });
        });
}

// ────────────────────────────────────────────────
// MENTION SELON MOYENNE
// ────────────────────────────────────────────────
function getMention(moyenne) {
    if (moyenne >= 16) return { texte: "Très bien", classe: "tres_bien" };
    if (moyenne >= 14) return { texte: "Bien", classe: "bien" };
    if (moyenne >= 12) return { texte: "Assez bien", classe: "assez_bien" };
    return { texte: "Passable", classe: "passable" };
}

// ────────────────────────────────────────────────
// AJOUTER LIGNE ETUDIANT
// ────────────────────────────────────────────────
function ajouterLigneEtudiant(id, nom, email, filiere) {
    const tbody = document.getElementById("tbody_etudiants");
    const ligne = document.createElement("tr");
    ligne.setAttribute("data-id", id);
    ligne.innerHTML = `
        <td>${nom}</td>
        <td>${email}</td>
        <td>${filiere}</td>
        <td>
            <button class="btn_modifier" onclick="preparerModificationEtudiant(${id})">Modifier</button>
            <button class="btn_supprimer" onclick="supprimerEtudiant(this, ${id})">Supprimer</button>
        </td>
    `;
    tbody.appendChild(ligne);
}

// ────────────────────────────────────────────────
// AJOUTER LIGNE NOTE
// ────────────────────────────────────────────────
function ajouterLigneNote(id, etudiant, matiere, note) {
    const tbody = document.getElementById("tbody_notes");
    const ligne = document.createElement("tr");
    ligne.setAttribute("data-id", id);
    ligne.innerHTML = `
        <td>${etudiant}</td>
        <td>${matiere}</td>
        <td>${note}</td>
        <td>
            <button class="btn_modifier" onclick="preparerModificationNote(${id})">Modifier</button>
            <button class="btn_supprimer" onclick="supprimerNote(this, ${id})">Supprimer</button>
        </td>
    `;
    tbody.appendChild(ligne);
}

// ────────────────────────────────────────────────
// FORMULAIRE ETUDIANT
// ────────────────────────────────────────────────
document.getElementById("form_etudiant").addEventListener("submit", function(event) {
    event.preventDefault();

    const nom = document.getElementById("nom").value.trim();
    const email = document.getElementById("email").value.trim();
    const filiere = document.getElementById("filiere").value;

    if (!nom || !email) {
        alert("Remplis tous les champs !");
        return;
    }

    const donnees = { nom, email, filiere };

    if (idEtudiantEnCours !== null) {
        fetch(API1 + "/" + idEtudiantEnCours, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(donnees)
        }).then(() => {
            chargerEtudiants();
            resetFormulaireEtudiant();
        });
    } else {
        fetch(API1, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(donnees)
            }).then(r => r.json())
            .then(e => {
                ajouterLigneEtudiant(e.id, e.nom, e.email, e.filiere);
                resetFormulaireEtudiant();
            });
    }
});

// ────────────────────────────────────────────────
// FORMULAIRE NOTE
// ────────────────────────────────────────────────
document.getElementById("form_note").addEventListener("submit", function(event) {
    event.preventDefault();

    const etudiant_id = document.getElementById("Etudiant").value;
    const matiere = document.getElementById("matiere").value.trim();
    const note = document.getElementById("note").value;

    if (!etudiant_id || !matiere || !note) {
        alert("Remplis tous les champs !");
        return;
    }

    const donnees = {
        etudiant_id: parseInt(etudiant_id),
        matiere,
        note: parseFloat(note)
    };

    if (idNoteEnCours !== null) {
        fetch(API2 + "/" + idNoteEnCours, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(donnees)
        }).then(() => {
            chargerNotes();
            resetFormulaireNote();
        });
    } else {
        fetch(API2, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(donnees)
            }).then(r => r.json())
            .then(n => {
                ajouterLigneNote(n.id, n.etudiant, n.matiere, n.note);
                resetFormulaireNote();
            });
    }
});

// ────────────────────────────────────────────────
// PRÉPARER MODIFICATION ETUDIANT
// ────────────────────────────────────────────────
function preparerModificationEtudiant(id) {
    const ligne = document.querySelector(`#tbody_etudiants tr[data-id="${id}"]`);
    document.getElementById("nom").value = ligne.cells[0].textContent;
    document.getElementById("email").value = ligne.cells[1].textContent;
    document.getElementById("filiere").value = ligne.cells[2].textContent;
    idEtudiantEnCours = id;
    document.getElementById("btn_ajoutetudiant").textContent = "Enregistrer";
    document.getElementById("titre_etudiant").textContent = "Modifier un étudiant";
}

// ────────────────────────────────────────────────
// PRÉPARER MODIFICATION NOTE
// ────────────────────────────────────────────────
function preparerModificationNote(id) {
    const ligne = document.querySelector(`#tbody_notes tr[data-id="${id}"]`);
    document.getElementById("matiere").value = ligne.cells[1].textContent;
    document.getElementById("note").value = ligne.cells[2].textContent;
    idNoteEnCours = id;
    document.getElementById("btn_ajoutnote").textContent = "Enregistrer";
    document.getElementById("titre_note").textContent = "Modifier une note";
}

// ────────────────────────────────────────────────
// SUPPRIMER ETUDIANT
// ────────────────────────────────────────────────
function supprimerEtudiant(bouton, id) {
    if (!confirm("Supprimer cet étudiant ?")) return;
    fetch(API1 + "/" + id, { method: "DELETE" })
        .then(() => {
            bouton.parentElement.parentElement.remove();
            chargerEtudiants();
        });
}

// ────────────────────────────────────────────────
// SUPPRIMER NOTE
// ────────────────────────────────────────────────
function supprimerNote(bouton, id) {
    if (!confirm("Supprimer cette note ?")) return;
    fetch(API2 + "/" + id, { method: "DELETE" })
        .then(() => {
            bouton.parentElement.parentElement.remove();
        });
}

// ────────────────────────────────────────────────
// RESET FORMULAIRES
// ────────────────────────────────────────────────
function resetFormulaireEtudiant() {
    idEtudiantEnCours = null;
    document.getElementById("btn_ajoutetudiant").textContent = "Ajouter";
    document.getElementById("titre_etudiant").textContent = "Ajouter un étudiant";
    document.getElementById("form_etudiant").reset();
}

function resetFormulaireNote() {
    idNoteEnCours = null;
    document.getElementById("btn_ajoutnote").textContent = "Ajouter";
    document.getElementById("titre_note").textContent = "Ajouter une note";
    document.getElementById("form_note").reset();
}