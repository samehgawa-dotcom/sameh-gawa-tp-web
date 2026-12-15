// =====================================================
// To-Do List – Sameh Gawa
// Ajout, fin, suppression, modification, filtres
// et sauvegarde des tâches dans localStorage.
// =====================================================

const STORAGE_KEY = "todo-list-tasks";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const formError = document.getElementById("form-error");
const taskList = document.getElementById("task-list");
const remainingCount = document.getElementById("remaining-count");
const emptyMessage = document.getElementById("empty-message");
const filterButtons = document.querySelectorAll(".filter-button");

// Chaque tâche est un objet : { id, text, done }
let tasks = loadTasks();
let currentFilter = "all"; // "all", "active" ou "done"

renderTasks();

// ----- Ajout d'une tâche (bouton ou touche Entrée, grâce au formulaire) -----
taskForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const text = taskInput.value.trim();

    // On refuse une tâche vide
    if (text === "") {
        formError.textContent = "La tâche ne peut pas être vide.";
        taskInput.focus();
        return;
    }

    formError.textContent = "";
    tasks.push({ id: Date.now(), text: text, done: false });
    saveTasks();
    renderTasks();

    taskInput.value = "";
    taskInput.focus();
});

// ----- Filtres : toutes / actives / terminées -----
filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        currentFilter = button.dataset.filter;

        filterButtons.forEach(function (otherButton) {
            const isActive = otherButton === button;
            otherButton.classList.toggle("active", isActive);
            otherButton.setAttribute("aria-pressed", String(isActive));
        });

        renderTasks();
    });
});

// ----- Affichage de la liste -----
function renderTasks() {
    taskList.innerHTML = ""; // on vide la liste avant de la reconstruire

    const visibleTasks = tasks.filter(function (task) {
        if (currentFilter === "active") return !task.done;
        if (currentFilter === "done") return task.done;
        return true;
    });

    visibleTasks.forEach(function (task) {
        taskList.appendChild(createTaskElement(task));
    });

    emptyMessage.classList.toggle("hidden", visibleTasks.length > 0);
    updateRemainingCount();
}

// Crée l'élément <li> d'une tâche (avec textContent pour éviter d'injecter du HTML)
function createTaskElement(task) {
    const item = document.createElement("li");
    item.className = "task-item";
    if (task.done) {
        item.classList.add("done");
    }

    // Case à cocher pour marquer la tâche comme terminée
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", "Marquer « " + task.text + " » comme terminée");
    checkbox.addEventListener("change", function () {
        task.done = checkbox.checked;
        saveTasks();
        renderTasks();
    });

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    // Boutons Modifier et Supprimer
    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "icon-button edit-button";
    editButton.textContent = "Modifier";
    editButton.addEventListener("click", function () {
        startEditing(item, text, task);
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "icon-button delete-button";
    deleteButton.textContent = "Supprimer";
    deleteButton.addEventListener("click", function () {
        deleteTask(task.id);
    });

    actions.append(editButton, deleteButton);
    item.append(checkbox, text, actions);
    return item;
}

// ----- Modification d'une tâche -----
// Le texte est remplacé par un champ ; Entrée ou perte du focus = enregistrer, Échap = annuler
function startEditing(item, textElement, task) {
    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "task-edit-input";
    editInput.value = task.text;
    editInput.maxLength = 120;
    editInput.setAttribute("aria-label", "Modifier la tâche");

    item.replaceChild(editInput, textElement);
    editInput.focus();

    let finished = false;

    function finishEditing(save) {
        if (finished) return; // évite un double enregistrement
        finished = true;

        const newText = editInput.value.trim();
        if (save && newText !== "") {
            task.text = newText;
            saveTasks();
        }
        renderTasks();
    }

    editInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") finishEditing(true);
        if (event.key === "Escape") finishEditing(false);
    });
    editInput.addEventListener("blur", function () {
        finishEditing(true);
    });
}

// ----- Suppression -----
function deleteTask(id) {
    tasks = tasks.filter(function (task) {
        return task.id !== id;
    });
    saveTasks();
    renderTasks();
}

// ----- Compteur de tâches restantes -----
function updateRemainingCount() {
    const remaining = tasks.filter(function (task) {
        return !task.done;
    }).length;

    remainingCount.textContent = remaining + (remaining > 1 ? " tâches restantes" : " tâche restante");
}

// ----- Sauvegarde et chargement (localStorage) -----
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    if (savedTasks === null) {
        return [];
    }

    try {
        return JSON.parse(savedTasks);
    } catch (error) {
        return []; // données abîmées : on repart d'une liste vide
    }
}
