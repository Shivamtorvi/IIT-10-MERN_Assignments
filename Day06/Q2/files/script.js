const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("task");
const taskList = document.getElementById("taskList");
const error = document.getElementById("error");

// Update total and completed counts
function updateCounts() {
    document.getElementById("totalCount").textContent = taskList.children.length;
    document.getElementById("completedCount").textContent =
        taskList.querySelectorAll(".completed").length;
}

// Create one task row
function addTask(text) {
    const li = document.createElement("li");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.addEventListener("change", function () {
        li.classList.toggle("completed", checkbox.checked);
        updateCounts();
    });

    const span = document.createElement("span");
    span.textContent = text;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete";
    deleteBtn.textContent = "🗑";
    deleteBtn.setAttribute("aria-label", "Delete task");
    deleteBtn.addEventListener("click", function () {
        li.remove();
        updateCounts();
    });

    li.append(checkbox, span, deleteBtn);
    taskList.appendChild(li);
    updateCounts();
}

taskForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const text = taskInput.value.trim();

    if (text === "") {
        error.textContent = "Please enter a task.";
        return;
    }

    error.textContent = "";
    addTask(text);
    taskInput.value = "";
    taskInput.focus();
});
