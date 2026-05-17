/* ═══════════════════════════════════
   APP.TS — Logique principale de l'application
   Gère : Langue, Filtre, Thème, Interface CRUD
═══════════════════════════════════ */

(function () {

    /* ─────────────────────────────────
       BASCULE DE LANGUE (ACCUEIL)
    ───────────────────────────────── */
    var btnFR = document.getElementById('btn-fr') as HTMLButtonElement;
    var btnEN = document.getElementById('btn-en') as HTMLButtonElement;

    if (btnFR && btnEN) {
        btnFR.addEventListener('click', function () { setLang('fr'); });
        btnEN.addEventListener('click', function () { setLang('en'); });
    }

    function setLang(lang: string): void {
        if (btnFR && btnEN) {
            btnFR.classList.toggle('active', lang === 'fr');
            btnEN.classList.toggle('active', lang === 'en');
        }
        document.querySelectorAll('[data-' + lang + ']').forEach(function (el) {
            el.textContent = el.getAttribute('data-' + lang);
        });
    }


    /* ─────────────────────────────────
       FILTRE DES CARTES (ACCUEIL)
    ───────────────────────────────── */
    var navContainer = document.getElementById('team-nav');

    if (navContainer) {
        navContainer.addEventListener('click', function (e: Event) {
            var btn = (e.target as HTMLElement).closest('.filter-btn') as HTMLElement;
            if (!btn) return;

            navContainer!.querySelectorAll('.filter-btn').forEach(function (b) {
                b.classList.remove('active');
            });
            btn.classList.add('active');

            var filter = btn.getAttribute('data-filter');
            document.querySelectorAll('.member-card').forEach(function (card) {
                if (filter === 'all' || card.getAttribute('data-member') === filter) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    }


    /* ─────────────────────────────────
       NAVIGATION VIDÉO (PAGE CV)
    ───────────────────────────────── */
    var mainVideo = document.getElementById('mainVideo') as HTMLVideoElement;

    document.querySelectorAll('.nav-chip[data-time]').forEach(function (chip) {
        chip.addEventListener('click', function () {
            if (mainVideo && mainVideo.src) {
                mainVideo.currentTime = parseInt(chip.getAttribute('data-time') || '0', 10);
                mainVideo.play();
                window.scrollTo({ top: mainVideo.offsetTop - 120, behavior: 'smooth' });
            }
        });
    });


    /* ─────────────────────────────────
       BASCULE DE LANGUE (PAGE CV)
    ───────────────────────────────── */
    var cvLangBtns = document.querySelectorAll('.cv-lang-btn');

    if (cvLangBtns.length > 0) {
        cvLangBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var lang = btn.getAttribute('data-lang')!;
                cvLangBtns.forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');
                document.querySelectorAll('[data-' + lang + ']').forEach(function (el) {
                    el.textContent = el.getAttribute('data-' + lang);
                });
            });
        });
    }


    /* ─────────────────────────────────
       BASCULE DE THÈME
    ───────────────────────────────── */
    var themeBtns = document.querySelectorAll('.btn-theme');
    var currentTheme = localStorage.getItem('theme') || 'dark';

    if (currentTheme === 'light') {
        document.body.classList.add('light-mode');
    }

    themeBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            document.body.classList.toggle('light-mode');
            var newTheme = document.body.classList.contains('light-mode') ? 'light' : 'dark';
            localStorage.setItem('theme', newTheme);
        });
    });


    /* ═══════════════════════════════════════════════════
       SECTION CRUD — GESTION DES CVs (IndexedDB)
       Disponible uniquement sur la page d'accueil
    ═══════════════════════════════════════════════════ */

    var grille         = document.getElementById('teamGrid');
    var formulaire     = document.getElementById('form-cv') as HTMLFormElement;
    var btnOuvrirForm  = document.getElementById('btn-ouvrir-form');
    var panneauForm    = document.getElementById('panneau-form');
    var btnFermerForm  = document.getElementById('btn-fermer-form');
    var titreForm      = document.getElementById('titre-form');

    // Si on n'est pas sur la page d'accueil, on arrête ici
    if (!grille || !formulaire) return;

    // Variables pour conserver les données existantes lors de la modification
    var photoExistante  = '';
    var videoExistante  = '';
    var audioExistante  = '';
    var lienCvExistant  = '';
    var filtreExistant  = '';


    /* ─────────────────────────────────
       DONNÉES DES 8 MEMBRES ORIGINAUX
       Pré-chargées dans IndexedDB au premier lancement
    ───────────────────────────────── */

    var MEMBRES_ORIGINAUX: CvData[] = [
        {
            nom: "Herco Flore Tchekounang Pandjo",
            role: "Développement Web & Design",
            email: "hercoflore@gmail.com",
            telephone: "",
            competences: "JavaScript, Python, UI/UX Design, Figma",
            profil: "Se distingue par sa capacité d'adaptation et sa maîtrise du design graphique (Figma, Canva). Polyvalente en Python et JavaScript.",
            formation: "",
            experience: "",
            photo: "assets/images/herco.jpg",
            video: "assets/videos/flore.mp4",
            audio: "assets/audios/flore.mp3",
            filtre: "herco"
        },
        {
            nom: "Noé Fogaing Darchevy",
            role: "Analyse & Informatique",
            email: "otakousliver@gmail.com",
            telephone: "",
            competences: "Analyse Logique, Outil Informatique, Rigueur, Sciences",
            profil: "Se distingue par sa capacité à résoudre des problèmes complexes et sa rigueur. Il contribue au projet par son esprit d'analyse scientifique.",
            formation: "",
            experience: "",
            photo: "assets/images/noe.jpg",
            video: "assets/videos/noe.mp4",
            audio: "assets/audios/noe.mp3",
            filtre: "noe"
        },
        {
            nom: "Yepmo Tchando Delvira D.",
            role: "Full-Stack Dev & Design",
            email: "dedeshake5@gmail.com",
            telephone: "",
            competences: "Full-Stack Dev, Node.js / Python, Marketing Digital, Cloud (AWS)",
            profil: "Développeuse Full-Stack et Designer UI/UX. Engagée dans la Core Team AWS Cloud Club, elle combine expertise numérique, Cloud et entrepreneuriat (CEO DD's Jewelry).",
            formation: "",
            experience: "",
            photo: "assets/images/delvira.jpg",
            video: "assets/videos/delvira.mp4",
            audio: "assets/audios/delvira.mp3",
            filtre: "delvira"
        },
        {
            nom: "Junior Tchouala Nambou",
            role: "Réseaux & Télécoms",
            email: "juniorinfernal301@gmail.com",
            telephone: "655 40 38 37",
            competences: "Python (Django), Réseaux Cisco, Cloud Architecture, Flutter",
            profil: "Étudiant en L2 ICT4D, passionné par le développement logiciel et les infrastructures Cloud. Fondateur de NB EasyPay, il combine expertise Django et Flutter.",
            formation: "Licence 2 Réseaux et Télécommunications — Université de Yaoundé I",
            experience: "Fondateur NB EasyPay, Développeur Backend ICT_Manager_v2",
            photo: "assets/images/Junior.jpg",
            video: "assets/videos/junior.mp4",
            audio: "assets/audios/junior.mp3",
            filtre: "junior"
        },
        {
            nom: "Chenange Nyanga Beatrice Kayla",
            role: "Réseaux & Télécoms",
            email: "chenangebeatrice@gmail.com",
            telephone: "",
            competences: "Cisco, Adressage IP, Analyse de données, Leadership",
            profil: "Étudiante en L2 Réseaux et Télécommunications, passionnée et rigoureuse. Elle apporte une vision créative et analytique, et se distingue par son leadership.",
            formation: "",
            experience: "",
            photo: "assets/images/kayla.jpg",
            video: "assets/videos/kayla.mp4",
            audio: "assets/audios/kayla.mp3",
            filtre: "kayla"
        },
        {
            nom: "Pharel",
            role: "Art & Communication",
            email: "pharel@email.com",
            telephone: "",
            competences: "Gestion d'événements, Slam & écriture, Chorégraphie, Voix off",
            profil: "Se démarque par sa créativité artistique et sa polyvalence. Elle assure la coordination artistique et l'organisation d'événements culturels.",
            formation: "",
            experience: "",
            photo: "assets/images/pharel.jpg",
            video: "assets/videos/pharel.mp4",
            audio: "assets/audios/pharel.mp3",
            filtre: "pharel"
        },
        {
            nom: "Benito Bryan Tenkam",
            role: "Développement Logiciel",
            email: "tenkambenito97@gmail.com",
            telephone: "",
            competences: "HTML/CSS, JavaScript, Python, SQL",
            profil: "Développe des applications web modernes. Il maîtrise HTML, CSS, JavaScript et Python pour concevoir des interfaces innovantes.",
            formation: "",
            experience: "",
            photo: "assets/images/benito.jpg",
            video: "assets/videos/benito.mp4",
            audio: "assets/audios/benito.mp3",
            filtre: "benito"
        },
        {
            nom: "Naomi Solange Nzaha",
            role: "Développement Logiciel",
            email: "naomi.nzaha@email.com",
            telephone: "",
            competences: "Python (Django), Java, PostgreSQL, UML",
            profil: "Maîtrise le développement Web (Django, PHP) et l'analyse UML. Elle conçoit des architectures logicielles rigoureuses et innovantes.",
            formation: "",
            experience: "",
            photo: "assets/images/naomi.jpg",
            video: "assets/videos/naomi.mp4",
            audio: "assets/audios/naomi.mp3",
            filtre: "naomi"
        },
    ];


    /* ─────────────────────────────────
       INITIALISATION — Pré-charger les membres si la base est vide
    ───────────────────────────────── */

    function initialiserMembres(): Promise<void> {
        return lireTousLesCvs().then(function (cvs) {
            // Si des CVs existent déjà, ne rien faire
            if (cvs.length > 0) return;

            // Sinon, insérer les 8 membres d'origine un par un
            var chaine = Promise.resolve();
            MEMBRES_ORIGINAUX.forEach(function (membre) {
                chaine = chaine.then(function () {
                    return ajouterCv(membre).then(function () {});
                });
            });
            return chaine;
        });
    }


    /* ─────────────────────────────────
       AFFICHER TOUS LES CVs DEPUIS IndexedDB
    ───────────────────────────────── */

    function chargerCvsDepuisBase(): void {
        lireTousLesCvs().then(function (cvs) {
            // Vider la grille
            grille!.innerHTML = '';

            // Créer une carte pour chaque CV
            cvs.forEach(function (cv, index) {
                var carte = creerCarteMembre(cv, index);
                grille!.appendChild(carte);
            });

            // Mettre à jour le compteur
            var compteur = document.querySelector('.members-count');
            if (compteur) {
                var total = cvs.length;
                compteur.textContent = total < 10 ? '0' + total : String(total);
            }

        }).catch(function (err) {
            console.error('Erreur chargement CVs :', err);
        });
    }


    /* ─────────────────────────────────
       CRÉER UNE CARTE MEMBRE
    ───────────────────────────────── */

    function creerCarteMembre(cv: CvData, index: number): HTMLElement {
        // Toujours utiliser <a> pour rendre la carte cliquable
        var carte = document.createElement('a') as HTMLAnchorElement;
        // Tous les CVs utilisent la page dynamique
        carte.href = 'cv-detail.html?id=' + cv.id;

        carte.className = 'member-card';
        carte.setAttribute('data-cv-id', String(cv.id));
        carte.style.animationDelay = (0.1 + index * 0.05) + 's';

        // Attribut pour le filtre
        if (cv.filtre) {
            carte.setAttribute('data-member', cv.filtre);
        }

        // Numérotation
        var numero = (index + 1) < 10 ? '0' + (index + 1) : String(index + 1);
        var prenomMaj = cv.nom.split(' ')[0].toUpperCase();

        // Photo ou avatar avec initiales
        var photoHTML = '';
        if (cv.photo) {
            photoHTML = '<img src="' + cv.photo + '" alt="' + cv.nom + '">';
        } else {
            var initiales = cv.nom.split(' ').map(function (m) { return m[0]; }).join('').substring(0, 2).toUpperCase();
            photoHTML = '<div class="avatar-initiales">' + initiales + '</div>';
        }

        carte.innerHTML =
            '<div class="card-photo">' +
                photoHTML +
                '<div class="card-number">' + numero + ' / ' + prenomMaj + '</div>' +
                '<button class="btn-edit-carte" title="Modifier">✏️</button>' +
                '<button class="btn-suppr-carte" title="Supprimer">🗑️</button>' +
            '</div>' +
            '<div class="card-info">' +
                '<div class="card-role">' + cv.role + '</div>' +
                '<h2 class="card-name">' + cv.nom + '</h2>' +
                '<div class="card-divider"></div>' +
                '<p class="card-description">' + (cv.profil || '') + '</p>' +
                '<div class="card-skills">' + genererTags(cv.competences) + '</div>' +
                '<div class="card-contact">' +
                    '<span class="contact-link">✉ ' + cv.email + '</span>' +
                '</div>' +
            '</div>';

        // ─── Bouton Modifier ───
        var btnEdit = carte.querySelector('.btn-edit-carte') as HTMLElement;
        btnEdit.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            remplirFormulaire(cv);
            if (titreForm) titreForm.textContent = 'Modifier le CV';
            if (panneauForm) panneauForm.classList.add('ouvert');
        });

        // ─── Bouton Supprimer ───
        var btnSuppr = carte.querySelector('.btn-suppr-carte') as HTMLElement;
        btnSuppr.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (confirm('Voulez-vous vraiment supprimer ce CV ?')) {
                supprimerCv(cv.id!).then(function () {
                    chargerCvsDepuisBase();
                });
            }
        });

        return carte;
    }


    /* ─────────────────────────────────
       GÉNÉRER LES TAGS DE COMPÉTENCES
    ───────────────────────────────── */

    function genererTags(competences: string): string {
        if (!competences) return '';
        return competences.split(',').map(function (c) {
            return '<span class="skill-tag">' + c.trim() + '</span>';
        }).join('');
    }


    /* ─────────────────────────────────
       REMPLIR LE FORMULAIRE AVEC LES DONNÉES D'UN CV
    ───────────────────────────────── */

    function remplirFormulaire(cv: CvData): void {
        (document.getElementById('cv-id') as HTMLInputElement).value          = cv.id ? String(cv.id) : '';
        (document.getElementById('cv-nom') as HTMLInputElement).value         = cv.nom;
        (document.getElementById('cv-role') as HTMLInputElement).value        = cv.role;
        (document.getElementById('cv-email') as HTMLInputElement).value       = cv.email;
        (document.getElementById('cv-telephone') as HTMLInputElement).value   = cv.telephone;
        (document.getElementById('cv-competences') as HTMLTextAreaElement).value = cv.competences;
        (document.getElementById('cv-profil') as HTMLTextAreaElement).value   = cv.profil;
        (document.getElementById('cv-formation') as HTMLTextAreaElement).value = cv.formation;
        (document.getElementById('cv-experience') as HTMLTextAreaElement).value = cv.experience;

        // Conserver les données existantes
        photoExistante  = cv.photo || '';
        videoExistante  = cv.video || '';
        audioExistante  = cv.audio || '';
        lienCvExistant  = cv.lienCv || '';
        filtreExistant  = cv.filtre || '';
    }


    /* ─────────────────────────────────
       OUVRIR / FERMER LE FORMULAIRE
    ───────────────────────────────── */

    if (btnOuvrirForm && panneauForm) {
        btnOuvrirForm.addEventListener('click', function () {
            formulaire.reset();
            (document.getElementById('cv-id') as HTMLInputElement).value = '';
            photoExistante  = '';
            videoExistante  = '';
            audioExistante  = '';
            lienCvExistant  = '';
            filtreExistant  = '';
            if (titreForm) titreForm.textContent = 'Ajouter un CV';
            panneauForm!.classList.add('ouvert');
        });
    }

    if (btnFermerForm && panneauForm) {
        btnFermerForm.addEventListener('click', function () {
            panneauForm!.classList.remove('ouvert');
        });
    }


    /* ─────────────────────────────────
       SOUMISSION DU FORMULAIRE (AJOUT OU MODIFICATION)
    ───────────────────────────────── */

    formulaire.addEventListener('submit', function (e: Event) {
        e.preventDefault();

        var photoInput = document.getElementById('cv-photo') as HTMLInputElement;
        var videoInput = document.getElementById('cv-video') as HTMLInputElement;
        var audioInput = document.getElementById('cv-audio') as HTMLInputElement;

        // Lire les fichiers médias en parallèle
        Promise.all([
            lireFichierBase64(photoInput),
            lireFichierBase64(videoInput),
            lireFichierBase64(audioInput)
        ]).then(function (medias) {

            var idChamp = (document.getElementById('cv-id') as HTMLInputElement).value;

            // Construire l'objet CV
            var cv: CvData = {
                nom:         (document.getElementById('cv-nom') as HTMLInputElement).value,
                role:        (document.getElementById('cv-role') as HTMLInputElement).value,
                email:       (document.getElementById('cv-email') as HTMLInputElement).value,
                telephone:   (document.getElementById('cv-telephone') as HTMLInputElement).value,
                competences: (document.getElementById('cv-competences') as HTMLTextAreaElement).value,
                profil:      (document.getElementById('cv-profil') as HTMLTextAreaElement).value,
                formation:   (document.getElementById('cv-formation') as HTMLTextAreaElement).value,
                experience:  (document.getElementById('cv-experience') as HTMLTextAreaElement).value,
                // Nouveau fichier ou conserver l'ancien
                photo:       medias[0] || photoExistante || undefined,
                video:       medias[1] || videoExistante || undefined,
                audio:       medias[2] || audioExistante || undefined,
                // Conserver le lien CV et le filtre si modification
                lienCv:      lienCvExistant || undefined,
                filtre:      filtreExistant || undefined
            };

            if (idChamp) {
                // Mode modification
                cv.id = parseInt(idChamp, 10);
                modifierCv(cv).then(function () {
                    panneauForm!.classList.remove('ouvert');
                    chargerCvsDepuisBase();
                });
            } else {
                // Mode ajout
                ajouterCv(cv).then(function () {
                    panneauForm!.classList.remove('ouvert');
                    chargerCvsDepuisBase();
                });
            }
        });
    });


    /* ─────────────────────────────────
       CHARGEMENT INITIAL
       1. Pré-charger les membres si la base est vide
       2. Afficher tous les CVs
    ───────────────────────────────── */
    initialiserMembres().then(function () {
        chargerCvsDepuisBase();
    });

})();
