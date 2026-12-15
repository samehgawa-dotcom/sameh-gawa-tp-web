// =====================================================
// CV / Portfolio – Sameh Gawa
// Fonctionnalités : mode sombre, retour en haut,
// compétences animées, validation du formulaire.
// =====================================================

// ----- 1. Mode sombre / clair (mémorisé dans localStorage) -----
const themeButton = document.getElementById("theme-toggle");

// Au chargement, on applique le thème enregistré
if (localStorage.getItem("cv-theme") === "dark") {
    document.body.classList.add("dark");
}
updateThemeButton();

themeButton.addEventListener("click", function () {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");
    localStorage.setItem("cv-theme", isDark ? "dark" : "light");
    updateThemeButton();
});

// Met à jour le texte du bouton selon le thème actuel
function updateThemeButton() {
    const isDark = document.body.classList.contains("dark");
    themeButton.textContent = isDark ? "Mode clair" : "Mode sombre";
    themeButton.setAttribute("aria-pressed", String(isDark));
}

// ----- 2. Bouton « retour en haut » -----
const backToTopButton = document.getElementById("back-to-top");

// Le bouton apparaît après 300 px de défilement
window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
        backToTopButton.classList.add("visible");
    } else {
        backToTopButton.classList.remove("visible");
    }
});

backToTopButton.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// ----- 3. Affichage animé des compétences -----
// Les barres se remplissent quand la section devient visible à l'écran
const skillBars = document.querySelectorAll(".skill-fill");

const skillsObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (entry.isIntersecting) {
            const bar = entry.target;
            bar.style.width = bar.dataset.level + "%";
            skillsObserver.unobserve(bar); // l'animation ne se joue qu'une fois
        }
    });
}, { threshold: 0.5 });

skillBars.forEach(function (bar) {
    skillsObserver.observe(bar);
});

// ----- 4. Validation du formulaire de contact -----
const contactForm = document.getElementById("contact-form");
const nameInput = document.getElementById("contact-name");
const emailInput = document.getElementById("contact-email");
const messageInput = document.getElementById("contact-message");
const successMessage = document.getElementById("contact-success");

// Expression régulière simple pour vérifier le format d'un e-mail
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

contactForm.addEventListener("submit", function (event) {
    event.preventDefault(); // on empêche l'envoi réel du formulaire
    successMessage.textContent = "";

    const nameIsValid = checkField(
        nameInput,
        nameInput.value.trim().length >= 2,
        "Veuillez saisir votre nom (au moins 2 caractères)."
    );
    const emailIsValid = checkField(
        emailInput,
        EMAIL_PATTERN.test(emailInput.value.trim()),
        "Veuillez saisir une adresse e-mail valide."
    );
    const messageIsValid = checkField(
        messageInput,
        messageInput.value.trim().length >= 10,
        "Votre message doit contenir au moins 10 caractères."
    );

    if (nameIsValid && emailIsValid && messageIsValid) {
        successMessage.textContent = "Merci " + nameInput.value.trim() + ", votre message a bien été envoyé !";
        contactForm.reset();
    }
});

// Affiche ou efface l'erreur d'un champ, puis renvoie true si le champ est valide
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
