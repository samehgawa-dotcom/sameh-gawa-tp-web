// =====================================================
// Pierre – Feuille – Ciseaux – Sameh Gawa
// Jeu contre l'ordinateur, premier à 5 points.
// =====================================================

const WINNING_SCORE = 5;

// Pour chaque choix : son icône et le choix qu'il bat
const CHOICES = {
    pierre: { icon: "✊", beats: "ciseaux" },
    feuille: { icon: "✋", beats: "pierre" },
    ciseaux: { icon: "✌️", beats: "feuille" }
};

const choiceButtons = document.querySelectorAll(".choice-button");
const playerScoreElement = document.getElementById("player-score");
const computerScoreElement = document.getElementById("computer-score");
const playerHand = document.getElementById("player-hand");
const computerHand = document.getElementById("computer-hand");
const roundResult = document.getElementById("round-result");
const resetButton = document.getElementById("reset-button");
const historyList = document.getElementById("history-list");
const historyEmpty = document.getElementById("history-empty");

let playerScore = 0;
let computerScore = 0;
let roundNumber = 0;

// ----- Événements -----
choiceButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        playRound(button.dataset.choice);
    });
});

resetButton.addEventListener("click", resetGame);

// ----- Une manche -----
function playRound(playerChoice) {
    const computerChoice = getComputerChoice();
    const outcome = getOutcome(playerChoice, computerChoice);

    // Mise à jour des scores
    if (outcome === "win") {
        playerScore++;
    } else if (outcome === "lose") {
        computerScore++;
    }
    roundNumber++;

    showHands(playerChoice, computerChoice);
    showResult(outcome, playerChoice, computerChoice);
    updateScores();
    addToHistory(outcome, playerChoice, computerChoice);
    checkEndOfGame();
}

// L'ordinateur choisit au hasard parmi les trois choix
function getComputerChoice() {
    const options = Object.keys(CHOICES);
    const randomIndex = Math.floor(Math.random() * options.length);
    return options[randomIndex];
}

// Renvoie "win", "lose" ou "draw" du point de vue du joueur
function getOutcome(playerChoice, computerChoice) {
    if (playerChoice === computerChoice) {
        return "draw";
    }
    return CHOICES[playerChoice].beats === computerChoice ? "win" : "lose";
}

// ----- Affichage -----
function showHands(playerChoice, computerChoice) {
    playerHand.textContent = CHOICES[playerChoice].icon;
    computerHand.textContent = CHOICES[computerChoice].icon;
    restartAnimation(playerHand, "shake");
    restartAnimation(computerHand, "shake");
}

function showResult(outcome, playerChoice, computerChoice) {
    const messages = {
        win: "Gagné ! " + capitalize(playerChoice) + " bat " + computerChoice + ".",
        lose: "Perdu ! " + capitalize(computerChoice) + " bat " + playerChoice + ".",
        draw: "Égalité ! Vous avez tous les deux choisi " + playerChoice + "."
    };

    roundResult.textContent = messages[outcome];
    roundResult.className = "round-result " + outcome;
}

function updateScores() {
    playerScoreElement.textContent = playerScore;
    computerScoreElement.textContent = computerScore;
}

function addToHistory(outcome, playerChoice, computerChoice) {
    const labels = { win: "Gagné", lose: "Perdu", draw: "Égalité" };

    const item = document.createElement("li");
    item.textContent = "Manche " + roundNumber + " : " + playerChoice + " contre "
        + computerChoice + " → " + labels[outcome];

    historyList.prepend(item); // la manche la plus récente en haut
    historyEmpty.classList.add("hidden");
}

// ----- Fin de partie : premier à 5 points -----
function checkEndOfGame() {
    if (playerScore < WINNING_SCORE && computerScore < WINNING_SCORE) {
        return;
    }

    const playerWon = playerScore === WINNING_SCORE;
    roundResult.textContent = playerWon
        ? "Bravo, vous avez gagné la partie " + playerScore + " à " + computerScore + " !"
        : "L'ordinateur a gagné la partie " + computerScore + " à " + playerScore + ". Retentez votre chance !";
    roundResult.className = "round-result " + (playerWon ? "win" : "lose");
    restartAnimation(roundResult, "game-over");

    // On bloque les choix jusqu'à la réinitialisation
    setChoicesDisabled(true);
}

// ----- Réinitialisation -----
function resetGame() {
    playerScore = 0;
    computerScore = 0;
    roundNumber = 0;

    updateScores();
    playerHand.textContent = "?";
    computerHand.textContent = "?";
    roundResult.textContent = "Cliquez sur un choix pour commencer.";
    roundResult.className = "round-result";
    historyList.innerHTML = "";
    historyEmpty.classList.remove("hidden");
    setChoicesDisabled(false);
}

// ----- Outils -----
function setChoicesDisabled(disabled) {
    choiceButtons.forEach(function (button) {
        button.disabled = disabled;
    });
}

// Relance une animation CSS : on retire la classe, on force le navigateur
// à recalculer l'affichage (offsetWidth), puis on remet la classe.
function restartAnimation(element, className) {
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
}

function capitalize(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
}
