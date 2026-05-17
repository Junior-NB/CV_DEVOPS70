"use strict";
/* ═══════════════════════════════════
   CRUD.TS — Opérations CRUD sur les CVs
   Ajouter, Lire, Modifier, Supprimer
═══════════════════════════════════ */
/* ─── UTILITAIRE : Lire un fichier en base64 ─── */
/**
 * Convertit un fichier sélectionné dans un input en base64.
 * Si aucun fichier n'est sélectionné, retourne une chaîne vide.
 */
function lireFichierBase64(input) {
    return new Promise(function (resolve, reject) {
        if (!input.files || input.files.length === 0) {
            resolve('');
            return;
        }
        var lecteur = new FileReader();
        lecteur.onload = function () {
            resolve(lecteur.result);
        };
        lecteur.onerror = function () {
            reject("Erreur de lecture du fichier");
        };
        lecteur.readAsDataURL(input.files[0]);
    });
}
/* ─── CRÉER (Create) ─── */
/**
 * Ajoute un nouveau CV dans la base IndexedDB.
 */
function ajouterCv(cv) {
    return new Promise(function (resolve, reject) {
        ouvrirBase().then(function (db) {
            var transaction = db.transaction(NOM_STORE, "readwrite");
            var store = transaction.objectStore(NOM_STORE);
            var requete = store.add(cv);
            requete.onsuccess = function () { resolve(requete.result); };
            requete.onerror = function () { reject("Erreur lors de l'ajout du CV"); };
        });
    });
}
/* ─── LIRE TOUT (Read All) ─── */
/**
 * Récupère tous les CVs stockés dans la base.
 */
function lireTousLesCvs() {
    return new Promise(function (resolve, reject) {
        ouvrirBase().then(function (db) {
            var transaction = db.transaction(NOM_STORE, "readonly");
            var store = transaction.objectStore(NOM_STORE);
            var requete = store.getAll();
            requete.onsuccess = function () { resolve(requete.result); };
            requete.onerror = function () { reject("Erreur lors de la lecture des CVs"); };
        });
    });
}
/* ─── LIRE UN SEUL (Read One) ─── */
/**
 * Récupère un CV par son identifiant.
 */
function lireCvParId(id) {
    return new Promise(function (resolve, reject) {
        ouvrirBase().then(function (db) {
            var transaction = db.transaction(NOM_STORE, "readonly");
            var store = transaction.objectStore(NOM_STORE);
            var requete = store.get(id);
            requete.onsuccess = function () {
                if (requete.result) {
                    resolve(requete.result);
                }
                else {
                    reject("CV non trouvé avec l'id : " + id);
                }
            };
            requete.onerror = function () { reject("Erreur lors de la lecture du CV"); };
        });
    });
}
/* ─── MODIFIER (Update) ─── */
/**
 * Met à jour un CV existant dans la base.
 */
function modifierCv(cv) {
    return new Promise(function (resolve, reject) {
        ouvrirBase().then(function (db) {
            var transaction = db.transaction(NOM_STORE, "readwrite");
            var store = transaction.objectStore(NOM_STORE);
            var requete = store.put(cv);
            requete.onsuccess = function () { resolve(); };
            requete.onerror = function () { reject("Erreur lors de la modification du CV"); };
        });
    });
}
/* ─── SUPPRIMER (Delete) ─── */
/**
 * Supprime un CV de la base par son identifiant.
 */
function supprimerCv(id) {
    return new Promise(function (resolve, reject) {
        ouvrirBase().then(function (db) {
            var transaction = db.transaction(NOM_STORE, "readwrite");
            var store = transaction.objectStore(NOM_STORE);
            var requete = store.delete(id);
            requete.onsuccess = function () { resolve(); };
            requete.onerror = function () { reject("Erreur lors de la suppression du CV"); };
        });
    });
}
