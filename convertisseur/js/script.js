// =====================================================
// Convertisseur d'unités et de devises – Sameh Gawa
// =====================================================

// ----- Données : chaque unité est exprimée par rapport à une unité de base -----
// Longueur : base = mètre ; Masse : base = kilogramme ; Devises : base = dinar (TND)
const CATEGORIES = {
    length: {
        units: {
            mm: { name: "Millimètre (mm)", factor: 0.001 },
            cm: { name: "Centimètre (cm)", factor: 0.01 },
            m: { name: "Mètre (m)", factor: 1 },
            km: { name: "Kilomètre (km)", factor: 1000 },
            in: { name: "Pouce (in)", factor: 0.0254 },
            ft: { name: "Pied (ft)", factor: 0.3048 },
            mi: { name: "Mile (mi)", factor: 1609.344 }
        },
        defaultFrom: "km",
        defaultTo: "m"
    },
    mass: {
        units: {
            mg: { name: "Milligramme (mg)", factor: 0.000001 },
            g: { name: "Gramme (g)", factor: 0.001 },
            kg: { name: "Kilogramme (kg)", factor: 1 },
            t: { name: "Tonne (t)", factor: 1000 },
            lb: { name: "Livre (lb)", factor: 0.45359237 },
            oz: { name: "Once (oz)", factor: 0.028349523125 }
        },
        defaultFrom: "kg",
        defaultTo: "g"
    },
    // La température ne se convertit pas avec un simple facteur :
    // on passe par le degré Celsius avec des fonctions.
    temperature: {
        units: {
            C: { name: "Degré Celsius (°C)", symbol: "°C", toCelsius: function (v) { return v; }, fromCelsius: function (v) { return v; } },
            F: { name: "Degré Fahrenheit (°F)", symbol: "°F", toCelsius: function (v) { return (v - 32) * 5 / 9; }, fromCelsius: function (v) { return v * 9 / 5 + 32; } },
            K: { name: "Kelvin (K)", toCelsius: function (v) { return v - 273.15; }, fromCelsius: function (v) { return v + 273.15; } }
        },
        defaultFrom: "C",
        defaultTo: "F"
    },
    // Taux fixes et indicatifs : valeur d'une unité de la devise en dinars
    currency: {
        units: {
            TND: { name: "Dinar tunisien (TND)", factor: 1 },
            EUR: { name: "Euro (EUR)", factor: 3.40 },
            USD: { name: "Dollar américain (USD)", factor: 2.95 },
            GBP: { name: "Livre sterling (GBP)", factor: 3.95 }
        },
        defaultFrom: "EUR",
        defaultTo: "TND"
    }
};

// ----- Éléments de la page -----
const categoryButtons = document.querySelectorAll(".category-button");
const converterForm = document.getElementById("converter-form");
const valueInput = document.getElementById("value-input");
const fromSelect = document.getElementById("from-unit");
const toSelect = document.getElementById("to-unit");
const swapButton = document.getElementById("swap-button");
const resultElement = document.getElementById("result");
const errorElement = document.getElementById("error-message");
const currencyNote = document.getElementById("currency-note");

let currentCategory = "length";

// ----- Événements -----
categoryButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        changeCategory(button.dataset.category);
    });
});

// Le résultat se met à jour à chaque changement (affichage dynamique)
valueInput.addEventListener("input", convert);
fromSelect.addEventListener("change", convert);
toSelect.addEventListener("change", convert);

// Inverser les deux unités
swapButton.addEventListener("click", function () {
    const fromValue = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = fromValue;
    convert();
});

// La touche Entrée ne recharge pas la page
converterForm.addEventListener("submit", function (event) {
    event.preventDefault();
    convert();
});

// Démarrage
changeCategory(currentCategory);

// ----- Changement de catégorie : on remplit les deux listes d'unités -----
function changeCategory(category) {
    currentCategory = category;
    const categoryData = CATEGORIES[category];

    categoryButtons.forEach(function (button) {
        const isActive = button.dataset.category === category;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });

    fillSelect(fromSelect, categoryData.units, categoryData.defaultFrom);
    fillSelect(toSelect, categoryData.units, categoryData.defaultTo);

    currencyNote.classList.toggle("hidden", category !== "currency");
    convert();
}

function fillSelect(select, units, selectedCode) {
    select.innerHTML = "";

    Object.keys(units).forEach(function (code) {
        const option = document.createElement("option");
        option.value = code;
        option.textContent = units[code].name;
        select.appendChild(option);
    });

    select.value = selectedCode;
}

// ----- Conversion -----
function convert() {
    const rawValue = valueInput.value.trim();

    // Gestion des erreurs : valeur vide
    if (rawValue === "") {
        showError("");
        resultElement.textContent = "Saisissez une valeur.";
        return;
    }

    // On accepte la virgule comme séparateur décimal (ex. : 12,5)
    const normalizedValue = rawValue.replace(",", ".");
    const value = Number(normalizedValue);

    // Gestion des erreurs : valeur non numérique
    if (Number.isNaN(value) || !Number.isFinite(value)) {
        showError("Veuillez saisir un nombre valide (ex. : 12,5).");
        resultElement.textContent = "—";
        return;
    }

    const units = CATEGORIES[currentCategory].units;
    const fromUnit = units[fromSelect.value];
    const toUnit = units[toSelect.value];

    // Les valeurs négatives n'ont pas de sens, sauf pour la température
    if (currentCategory !== "temperature" && value < 0) {
        showError("La valeur doit être positive.");
        resultElement.textContent = "—";
        return;
    }

    let result;
    if (currentCategory === "temperature") {
        const celsius = fromUnit.toCelsius(value);
        result = toUnit.fromCelsius(celsius);
    } else {
        // valeur → unité de base → unité d'arrivée
        result = value * fromUnit.factor / toUnit.factor;
    }

    showError("");
    resultElement.textContent = formatNumber(value) + " " + getSymbol(fromUnit, fromSelect.value) + " = "
        + formatNumber(result) + " " + getSymbol(toUnit, toSelect.value);
}

// Symbole affiché après le nombre (ex. : °C), sinon le code de l'unité (ex. : km)
function getSymbol(unit, code) {
    return unit.symbol ? unit.symbol : code;
}

function showError(message) {
    errorElement.textContent = message;
    valueInput.classList.toggle("invalid", message !== "");
}

// Résultat arrondi (4 décimales au maximum) et lisible (espaces entre les milliers)
function formatNumber(number) {
    return number.toLocaleString("fr-FR", { maximumFractionDigits: 4 });
}
