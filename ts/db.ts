/* ═══════════════════════════════════
   DB.TS — Connexion à IndexedDB
   Gère l'ouverture de la base et la création du store
═══════════════════════════════════ */

// Nom et version de la base de données
var NOM_BASE  = "CvMasterFlowDB";
var VERSION_BASE = 1;
var NOM_STORE = "cvs";

/**
 * Ouvre la base IndexedDB et crée le store si nécessaire.
 * Retourne une Promise avec la connexion à la base.
 */
function ouvrirBase(): Promise<IDBDatabase> {
    return new Promise(function(resolve, reject) {

        // On demande l'ouverture de la base
        var requete = indexedDB.open(NOM_BASE, VERSION_BASE);

        // Si la base n'existe pas encore, on crée le store
        requete.onupgradeneeded = function(event: any) {
            var db: IDBDatabase = event.target.result;

            // Création du store "cvs" avec un id auto-incrémenté
            if (!db.objectStoreNames.contains(NOM_STORE)) {
                var store = db.createObjectStore(NOM_STORE, {
                    keyPath: "id",
                    autoIncrement: true
                });

                // Index pour rechercher par nom
                store.createIndex("nom", "nom", { unique: false });
            }
        };

        // Succès : on renvoie la connexion
        requete.onsuccess = function(event: any) {
            var db: IDBDatabase = event.target.result;
            resolve(db);
        };

        // Erreur : on la signale
        requete.onerror = function(event: any) {
            reject("Erreur lors de l'ouverture de la base : " + requete.error);
        };
    });
}
