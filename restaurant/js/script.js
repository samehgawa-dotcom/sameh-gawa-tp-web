// =====================================================
// Restaurant Dar El Bahr – Sameh Gawa
// Fonctionnalités : menu hamburger, validation de la réservation.
// =====================================================

// ----- 1. Menu hamburger (mobile) -----
const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");
const navLinks = navMenu.querySelectorAll("a");

menuToggle.addEventListener("click", function () {
    const isOpen = navMenu.classList.toggle("open");
    menuToggle.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
});

// On referme le menu quand on clique sur un lien
navLinks.forEach(function (link) {
    link.addEventListener("click", closeMenu);
});

function closeMenu() {
    navMenu.classList.remove("open");
    menuToggle.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Ouvrir le menu");
}

// ----- 2. Validation du formulaire de réservation -----
const reservationForm = document.getElementById("reservation-form");
const nameInput = document.getElementById("reservation-name");
const dateInput = document.getElementById("reservation-date");
const peopleInput = document.getElementById("reservation-people");
const successMessage = document.getElementById("reservation-success");

const MAX_PEOPLE = 12;

// La date minimale du calendrier est aujourd'hui
dateInput.min = getTodayString();

reservationForm.addEventListener("submit", function (event) {
    event.preventDefault();
    successMessage.textContent = "";

    // Nom : au moins 2 caractères
    const nameIsValid = checkField(
        nameInput,
        nameInput.value.trim().length >= 2,
        "Veuillez saisir votre nom."
    );

    // Date : obligatoire et pas dans le passé
    // (le format AAAA-MM-JJ permet de comparer deux dates comme du texte)
    const dateIsValid = checkField(
        dateInput,
        dateInput.value !== "" && dateInput.value >= getTodayString(),
        "Veuillez choisir une date à partir d'aujourd'hui."
    );

    // Nombre de personnes : entier entre 1 et 12
    const people = Number(peopleInput.value);
    const peopleIsValid = checkField(
        peopleInput,
        peopleInput.value !== "" && Number.isInteger(people) && people >= 1 && people <= MAX_PEOPLE,
        "Le nombre de personnes doit être compris entre 1 et " + MAX_PEOPLE + "."
    );

    if (nameIsValid && dateIsValid && peopleIsValid) {
        successMessage.textContent = "Merci " + nameInput.value.trim() + " ! Table réservée pour "
            + people + " personne(s) le " + formatDate(dateInput.value) + ".";
        reservationForm.reset();
    }
});

// Affiche ou efface l'erreur d'un champ et renvoie true si le champ est valide
function checkField(field, isValid, errorText) {
    const errorElement = document.getElementById(field.id + "-error");

    if (isValid) {
        field.classList.remove("invalid");
        errorElement.textContent = "";
    } else {
        field.classList.add("invalid");
        errorElement.textContent = errorText;
    }
    return isValid;
}

// Renvoie la date du jour au format AAAA-MM-JJ (format du champ date)
function getTodayString() {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return today.getFullYear() + "-" + month + "-" + day;
}

// Transforme "2026-12-31" en "31/12/2026"
function formatDate(dateText) {
    const parts = dateText.split("-");
    return parts[2] + "/" + parts[1] + "/" + parts[0];
}
