
// GET HTML ELEMENTS

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const dueDateInput = document.getElementById("dueDateInput");
const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");
const filters = document.getElementById("filters");

const submitBtn = document.getElementById("submitBtn");
const cancelEdit = document.getElementById("cancelEdit");

// TASKS ARRAY

let tasks = [];
let currentFilter = "All";
let editingId = null;
let draggedId = null;


// LOAD TASKS FROM LOCAL STORAGE

function loadFromLocalStorage() {
  const savedTasks = localStorage.getItem("tasks");

  if (savedTasks) {
    try {
      const parsedTasks = JSON.parse(savedTasks);
      tasks = Array.isArray(parsedTasks) ? parsedTasks : [];
    } catch (error) {
      tasks = [];
      console.error("Could not load tasks:", error);
    }
  }
}


// SAVE TASKS TO LOCAL STORAGE

function saveToLocalStorage() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}


// UPDATE STATISTICS

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const active = total - completed;

  document.getElementById("totalCount").textContent = total;
  document.getElementById("activeCount").textContent = active;
  document.getElementById("completedCount").textContent = completed;
}


// DISPLAY TASKS

function displayTasks() {
  taskList.innerHTML = "";

  const searchText = searchInput.value.toLowerCase();

  let filteredTasks = tasks.filter(task => {
    const matchesFilter =
      currentFilter === "All" ||
      (currentFilter === "Active" && !task.completed) ||
      (currentFilter === "Completed" && task.completed);

    const matchesSearch = task.title.toLowerCase().includes(searchText);

    return matchesFilter && matchesSearch;
  });

  document.getElementById("visibleCount").textContent =
    `${filteredTasks.length} ${filteredTasks.length === 1 ? "task" : "tasks"}`;

  if (filteredTasks.length === 0) {
    taskList.innerHTML = `
      <div class="empty-state">
        <i class="fa-regular fa-clipboard"></i>
        <h3>No tasks found</h3>
        <p>Add a new task or try another filter.</p>
      </div>
    `;

    updateStats();
    return;
  }

  filteredTasks.forEach(task => {
    const taskElement = document.createElement("div");

    taskElement.className = "task-item";
    taskElement.dataset.id = task.id;
    taskElement.draggable = true;

    if (task.completed) {
      taskElement.classList.add("completed");
    }

    let dueDateHTML = "";

    if (task.dueDate) {
      const date = new Date(task.dueDate + "T00:00:00");

      const formattedDate = date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const dueDate = new Date(task.dueDate + "T00:00:00");

      const isOverdue = dueDate < today && !task.completed;

      dueDateHTML = `
        <span class="due-date ${isOverdue ? "overdue" : ""}">
          <i class="fa-regular fa-calendar"></i>
          ${isOverdue ? "Overdue: " : "Due: "}${formattedDate}
        </span>
      `;
    }

    taskElement.innerHTML = `
      <input
        type="checkbox"
        class="task-check"
        ${task.completed ? "checked" : ""}
        aria-label="Mark task complete"
      >

      <div class="task-info">
        <p class="task-title"></p>

        <div class="task-meta">
          <span class="category ${task.category}">
            ${task.category}
          </span>
          ${dueDateHTML}
        </div>
      </div>

      <div class="task-actions">
        <button class="task-action edit" title="Edit task" aria-label="Edit task">
          <i class="fa-solid fa-pen"></i>
        </button>

        <button class="task-action delete" title="Delete task" aria-label="Delete task">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    `;

    // Safely display user-entered task title
    taskElement.querySelector(".task-title").textContent = task.title;

    taskList.appendChild(taskElement);
  });

  updateStats();
}


// ADD AND UPDATE TASK

taskForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const title = taskInput.value.trim();
  const category = categoryInput.value;
  const dueDate = dueDateInput.value;

  if (title === "") {
    alert("Please enter a task name.");
    return;
  }

  if (editingId !== null) {
    const task = tasks.find(task => task.id === editingId);

    if (task) {
      task.title = title;
      task.category = category;
      task.dueDate = dueDate;
    }

    editingId = null;
    submitBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Add Task';
    cancelEdit.hidden = true;

  } else {
    const newTask = {
      id: Date.now().toString() + Math.random().toString(16).slice(2),
      title: title,
      category: category,
      dueDate: dueDate,
      completed: false
    };

    tasks.unshift(newTask);
  }

  saveToLocalStorage();
  displayTasks();

  taskForm.reset();
  categoryInput.value = "Study";
  taskInput.focus();
});


// EDIT TASK

function editTask(id) {
  const task = tasks.find(task => task.id === id);

  if (!task) return;

  taskInput.value = task.title;
  categoryInput.value = task.category;
  dueDateInput.value = task.dueDate;

  editingId = id;

  submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Update Task';
  cancelEdit.hidden = false;

  taskInput.focus();

  taskForm.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}


// CANCEL EDIT

cancelEdit.addEventListener("click", function() {
  editingId = null;

  taskForm.reset();
  categoryInput.value = "Study";

  submitBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Add Task';
  cancelEdit.hidden = true;
});


// DELETE AND COMPLETE TASKS

taskList.addEventListener("click", function(event) {
  const taskElement = event.target.closest(".task-item");

  if (!taskElement) return;

  const id = taskElement.dataset.id;

  if (event.target.closest(".edit")) {
    editTask(id);
  }

  if (event.target.closest(".delete")) {
    const confirmDelete = confirm("Are you sure you want to delete this task?");

    if (confirmDelete) {
      tasks = tasks.filter(task => task.id !== id);

      if (editingId === id) {
        editingId = null;
        taskForm.reset();
        categoryInput.value = "Study";
        submitBtn.innerHTML = '<i class="fa-solid fa-plus"></i> Add Task';
        cancelEdit.hidden = true;
      }

      saveToLocalStorage();
      displayTasks();
    }
  }
});


// MARK TASK AS COMPLETED

taskList.addEventListener("change", function(event) {
  if (!event.target.classList.contains("task-check")) return;

  const taskElement = event.target.closest(".task-item");
  const id = taskElement.dataset.id;

  const task = tasks.find(task => task.id === id);

  if (task) {
    task.completed = event.target.checked;

    saveToLocalStorage();
    displayTasks();
  }
});


// FILTER TASKS

filters.addEventListener("click", function(event) {
  const button = event.target.closest(".filter-btn");

  if (!button) return;

  currentFilter = button.dataset.filter;

  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.classList.remove("active");
  });

  button.classList.add("active");

  displayTasks();
});


// SEARCH TASKS

searchInput.addEventListener("input", displayTasks);


// DRAG AND DROP REORDERING

taskList.addEventListener("dragstart", function(event) {
  const item = event.target.closest(".task-item");

  if (!item) return;

  draggedId = item.dataset.id;

  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", draggedId);

  item.classList.add("dragging");
});

taskList.addEventListener("dragover", function(event) {
  event.preventDefault();

  const target = event.target.closest(".task-item");

  document.querySelectorAll(".task-item").forEach(item => {
    item.classList.remove("drag-over");
  });

  if (target && target.dataset.id !== draggedId) {
    target.classList.add("drag-over");
  }
});

taskList.addEventListener("drop", function(event) {
  event.preventDefault();

  const target = event.target.closest(".task-item");

  if (!target || !draggedId || target.dataset.id === draggedId) {
    return;
  }

  const draggedIndex = tasks.findIndex(task => task.id === draggedId);
  const targetIndex = tasks.findIndex(task => task.id === target.dataset.id);

  if (draggedIndex === -1 || targetIndex === -1) return;

  const [movedTask] = tasks.splice(draggedIndex, 1);

  const newTargetIndex = tasks.findIndex(task => task.id === target.dataset.id);

  tasks.splice(newTargetIndex, 0, movedTask);

  saveToLocalStorage();
  displayTasks();
});

taskList.addEventListener("dragend", function() {
  draggedId = null;

  document.querySelectorAll(".task-item").forEach(item => {
    item.classList.remove("dragging", "drag-over");
  });
});


// SHOW CURRENT DATE

document.getElementById("todayDate").textContent =
  new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });


// SHOW CURRENT YEAR

document.getElementById("year").textContent = new Date().getFullYear();


// INITIALIZE APPLICATION

loadFromLocalStorage();
displayTasks();
