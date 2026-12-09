
// 1. IMAGES DES CARTES
let toutesLesImages = [
    "🍓", "🐱", "🌸", "🚀",
    "🦋", "🍕", "🐼", "⭐"
];

// 2. VARIABLES DU JEU
let images = [];
let cartes = [];

let premiereCarte = null;
let deuxiemeCarte = null;

let coups = 0;
let pairesTrouvees = 0;
let verrouille = false;
// SYSTEME DES SONS
let contexteAudio;
let sonsActifs = true;

function jouerSon(type) {
    if (!sonsActifs) return;
    if (!contexteAudio) {
        contexteAudio = new (window.AudioContext || window.webkitAudioContext)();
    }

    contexteAudio.resume();

    let oscillator = contexteAudio.createOscillator();
    let volume = contexteAudio.createGain();

    let frequences = {
        flip: 500,
        match: 800,
        error: 180,
        win: 1000,
        click: 400
    };

    oscillator.frequency.value = frequences[type] || 500;
    oscillator.connect(volume);
    volume.connect(contexteAudio.destination);

    volume.gain.setValueAtTime(0.15, contexteAudio.currentTime);
    volume.gain.exponentialRampToValueAtTime(
        0.001,
        contexteAudio.currentTime + 0.2
    );

    oscillator.start();
    oscillator.stop(contexteAudio.currentTime + 0.2);
}

// MUSIQUE DE FOND
let intervalleMusique = null;

function demarrerMusiqueFond() {
    if (!sonsActifs) return;
    if (intervalleMusique !== null) return;

    let notes = [262, 330, 392, 330, 294, 349, 440, 349];
    let i = 0;

    intervalleMusique = setInterval(function() {
        let oscillator = contexteAudio.createOscillator();
        let volume = contexteAudio.createGain();

        oscillator.frequency.value = notes[i];
        oscillator.type = "sine";

        volume.gain.setValueAtTime(0.04, contexteAudio.currentTime);
        volume.gain.exponentialRampToValueAtTime(
            0.001,
            contexteAudio.currentTime + 0.4
        );

        oscillator.connect(volume);
        volume.connect(contexteAudio.destination);

        oscillator.start();
        oscillator.stop(contexteAudio.currentTime + 0.4);

        i = (i + 1) % notes.length;
    }, 450);
}

function arreterMusiqueFond() {
    clearInterval(intervalleMusique);
    intervalleMusique = null;
}

// 3. VARIABLES DU CHRONOMETRE
let secondes = 0;
let intervalle = null;
let chronoDemarre = false;

// 4. ELEMENTS HTML
const jeu = document.getElementById("jeu");
const affichageCoups = document.getElementById("coups");
const affichagePaires = document.getElementById("paires");
const affichageTemps = document.getElementById("temps");

const boutonNouvellePartie =
    document.getElementById("nouvellePartie");

// 5. NIVEAU ACTUEL
let niveauActuel = 4;

// 6. SELECTIONNER LES BOUTONS
const boutonsNiveaux = document.querySelectorAll(".niveau button");

boutonsNiveaux.forEach(function(bouton, index) {

    bouton.addEventListener("click", function() {

        if (index === 0) {
            niveauActuel = 4;
        }

        else if (index === 1) {
            niveauActuel = 6;
        }

        else {
            niveauActuel = 8;
        }

        creerJeu();
    });

});

// 7. MELANGER LES CARTES
function melanger(tableau) {
    return tableau.sort(() => Math.random() - 0.5);
}

// 8. CHRONOMETRE
function demarrerChronometre() {

    if (!chronoDemarre) {

        chronoDemarre = true;

        intervalle = setInterval(function() {

            secondes++;

            let minutes = Math.floor(secondes / 60);
            let resteSecondes = secondes % 60;

            affichageTemps.textContent =
                String(minutes).padStart(2, "0") + ":" +
                String(resteSecondes).padStart(2, "0");

        }, 1000);
    }
}

// 9. CREER LE JEU
function creerJeu() {

    clearInterval(intervalle);

    secondes = 0;
    chronoDemarre = false;

    affichageTemps.textContent = "00:00";

    jeu.innerHTML = "";

    coups = 0;
    pairesTrouvees = 0;

    premiereCarte = null;
    deuxiemeCarte = null;
    verrouille = false;

    affichageCoups.textContent = 0;
    affichagePaires.textContent = "0/" + niveauActuel;

    // Choisir le nombre d'images selon le niveau
    images = toutesLesImages.slice(0, niveauActuel);

    // Mélanger les images
    cartes = melanger([...images, ...images]);

    // Créer les cartes
    cartes.forEach(function(image) {

        const carte = document.createElement("div");

        carte.classList.add("carte");

        carte.dataset.valeur = image;

        carte.textContent = "❓";

        carte.addEventListener("click", function() {
            retournerCarte(carte);
        });

        jeu.appendChild(carte);

    });

}

// 10. RETOURNER UNE CARTE
function retournerCarte(carte) {

    if (verrouille ||
        carte === premiereCarte ||
        carte.classList.contains("trouvee") ||
        carte.classList.contains("retournee")) {

        return;
    }

    demarrerChronometre();
    demarrerMusiqueFond();
    jouerSon("flip");

    carte.textContent = carte.dataset.valeur;

    carte.classList.add("retournee");

    if (premiereCarte === null) {

        premiereCarte = carte;

    } else {

        deuxiemeCarte = carte;

        coups++;

        affichageCoups.textContent = coups;

        verifierPaires();
    }
}

// 11. VERIFIER LES PAIRES
function verifierPaires() {

    if (premiereCarte.dataset.valeur === deuxiemeCarte.dataset.valeur) {
        jouerSon("match");

        premiereCarte.classList.add("trouvee");
        deuxiemeCarte.classList.add("trouvee");

        pairesTrouvees++;

        affichagePaires.textContent =
            pairesTrouvees + "/" + niveauActuel;

        premiereCarte = null;
        deuxiemeCarte = null;

        if (pairesTrouvees === niveauActuel) {
            

            clearInterval(intervalle);
            arreterMusiqueFond();
            jouerSon("win");
             enregistrerScore();


            setTimeout(function() {
                alert("Bravo ! Vous avez gagné !");
            }, 300);
        }

    } else {
        jouerSon("error");

        verrouille = true;

        setTimeout(function() {

            premiereCarte.textContent = "❓";
            deuxiemeCarte.textContent = "❓";

            premiereCarte.classList.remove("retournee");
            deuxiemeCarte.classList.remove("retournee");

            premiereCarte = null;
            deuxiemeCarte = null;

            verrouille = false;

        }, 1000);
    }
}

// 12. NOUVELLE PARTIE
boutonNouvellePartie.addEventListener("click", function() {
    jouerSon("click");
    arreterMusiqueFond();
    creerJeu();
    demarrerMusiqueFond();
});

// ENREGISTRER UN MEILLEUR SCORE
function enregistrerScore() {

    let scores = JSON.parse(
        localStorage.getItem("memoryScores")
    ) || {};

    let ancienScore = scores[niveauActuel];

    if (ancienScore === undefined || coups < ancienScore) {

        scores[niveauActuel] = coups;

        localStorage.setItem(
            "memoryScores",
            JSON.stringify(scores)
        );
    }

    afficherMeilleursScores();
}

// AFFICHER LES MEILLEURS SCORES
function afficherMeilleursScores() {

    let scores = JSON.parse(
        localStorage.getItem("memoryScores")
    ) || {};

    let zoneScores = document.getElementById("scores");

    zoneScores.innerHTML = "";

    for (let niveau of [4, 6, 8]) {

        if (scores[niveau] !== undefined) {

            let ligne = document.createElement("p");

            let nomNiveau = "";

            if (niveau === 4) {
                nomNiveau = "Facile";
            }
            else if (niveau === 6) {
                nomNiveau = "Moyen";
            }
            else {
                nomNiveau = "Difficile";
            }

            ligne.textContent =
                nomNiveau + " : " + scores[niveau] + " coups";

            zoneScores.appendChild(ligne);
        }
    }

    if (zoneScores.innerHTML === "") {
        zoneScores.textContent =
            "Aucun score enregistré pour le moment.";
    }
}

// 13. LANCER LE JEU
creerJeu();
boutonNouvellePartie.addEventListener("click", function() {
    jouerSon("click");
    creerJeu();
});
afficherMeilleursScores();
const boutonSon = document.getElementById("sonToggle");

boutonSon.addEventListener("click", function() {
    sonsActifs = !sonsActifs;

    if (sonsActifs) {
        boutonSon.textContent = "🔊 Son ON";

        if (chronoDemarre) {
            demarrerMusiqueFond();
        }
    } else {
        boutonSon.textContent = "🔇 Son OFF";
        arreterMusiqueFond();
    }
});
