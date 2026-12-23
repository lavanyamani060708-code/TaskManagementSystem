
const API_URL = "http://localhost:5000/api/tasks";

const taskList = document.getElementById("taskList");
const taskForm = document.getElementById("taskForm");
const taskModal = document.getElementById("taskModal");

let tasks = [];
let editingTaskId = null;
let activeFilter = "all";
let toastTimer;

const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const priorityInput = document.getElementById("priority");
const statusInput = document.getElementById("status");
const dueDateInput = document.getElementById("dueDate");

// DISPLAY TODAY'S DATE
function displayCurrentDate() {
    const dateElement = document.getElementById("currentDate");

    const today = new Date();

    dateElement.textContent = today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

displayCurrentDate();

// API REQUEST WITHOUT LOGIN
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed");
    }

    return data;
}

// LOAD TASKS
async function loadTasks() {
    try {
        const data = await apiRequest(API_URL);

        tasks = data.tasks || [];

        renderTasks();
        updateDashboard();

    } catch (error) {
        taskList.innerHTML = `
            <div class="empty-state">
                <strong>Unable to load tasks</strong>
                ${escapeHTML(error.message)}
                <p>Check your backend connection.</p>
            </div>
        `;

        console.error(error);
    }
}

// DASHBOARD STATISTICS
function updateDashboard() {
    const total = tasks.length;

    const pending = tasks.filter(
        task => task.status === "Pending"
    ).length;

    const progress = tasks.filter(
        task => task.status === "In Progress"
    ).length;

    const completed = tasks.filter(
        task => task.status === "Completed"
    ).length;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("progressTasks").textContent = progress;
    document.getElementById("completedTasks").textContent = completed;

    const percent = total
        ? Math.round((completed / total) * 100)
        : 0;

    document.getElementById("progressPercent").textContent =
        percent + "%";

    document.getElementById("progressFill").style.width =
        percent + "%";
}

// FORMAT DUE DATE
function formatDueDate(dateValue) {
    if (!dateValue) return "";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });
}

// RENDER TASKS
function renderTasks() {
    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    const statusFilter =
        document.getElementById("statusFilter").value;

    const priorityFilter =
        document.getElementById("priorityFilter").value;

    const filtered = tasks.filter(task => {
        const matchesSearch =
            (task.title || "").toLowerCase().includes(search) ||
            (task.description || "").toLowerCase().includes(search);

        const matchesSidebar =
            activeFilter === "all" ||
            task.status === activeFilter;

        const matchesStatus =
            statusFilter === "all" ||
            task.status === statusFilter;

        const matchesPriority =
            priorityFilter === "all" ||
            task.priority === priorityFilter;

        return matchesSearch &&
            matchesSidebar &&
            matchesStatus &&
            matchesPriority;
    });

    if (!filtered.length) {
        taskList.innerHTML = `
            <div class="empty-state">
                <strong>No tasks found</strong>
                Create a new task or change your filters.
            </div>
        `;
        return;
    }

    taskList.innerHTML = filtered.map(task => `
        <div class="task-card">
            <div class="task-info">
                <h3>${escapeHTML(task.title)}</h3>

                <p>${escapeHTML(
                    task.description || "No description added"
                )}</p>

                ${task.dueDate ? `
                    <div class="task-date">
                        📅 Due: ${escapeHTML(formatDueDate(task.dueDate))}
                    </div>
                ` : ""}

                <div class="task-meta">
                    <span class="tag ${statusClass(task.status)}">
                        ${escapeHTML(task.status || "Pending")}
                    </span>

                    <span class="tag ${priorityClass(task.priority)}">
                        ${escapeHTML(task.priority || "Medium")} Priority
                    </span>
                </div>
            </div>

            <div class="task-actions">
                <button class="action-btn"
                    data-action="edit"
                    data-id="${escapeHTML(task._id)}">✎ Edit</button>

                <button class="action-btn delete-btn"
                    data-action="delete"
                    data-id="${escapeHTML(task._id)}">✕ Delete</button>
            </div>
        </div>
    `).join("");
}

// CSS CLASS HELPERS
function statusClass(status) {
    return {
        "Pending": "status-pending",
        "In Progress": "status-in-progress",
        "Completed": "status-completed"
    }[status] || "status-pending";
}

function priorityClass(priority) {
    return {
        "High": "priority-high",
        "Medium": "priority-medium",
        "Low": "priority-low"
    }[priority] || "priority-medium";
}

// HTML ESCAPE
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// MODAL
function openModal() {
    taskModal.classList.add("show");
}

function resetForm() {
    taskForm.reset();
    editingTaskId = null;

    document.getElementById("modalTitle").textContent =
        "Create New Task";

    document.getElementById("addTaskBtn").textContent =
        "Create Task";
}

function closeModal() {
    taskModal.classList.remove("show");
    resetForm();
}

// CREATE / UPDATE TASK
taskForm.addEventListener("submit", async event => {
    event.preventDefault();

    const taskData = {
        title: titleInput.value.trim(),
        description: descriptionInput.value.trim(),
        priority: priorityInput.value,
        status: statusInput.value,
        dueDate: dueDateInput.value || null
    };

    if (!taskData.title) {
        showToast("Please enter a task title");
        return;
    }

    const button = document.getElementById("addTaskBtn");
    button.disabled = true;

    try {
        if (editingTaskId) {
            await apiRequest(`${API_URL}/${editingTaskId}`, {
                method: "PUT",
                body: JSON.stringify(taskData)
            });

            showToast("Task updated successfully!");
        } else {
            await apiRequest(API_URL, {
                method: "POST",
                body: JSON.stringify(taskData)
            });

            showToast("Task created successfully!");
        }

        closeModal();
        await loadTasks();

    } catch (error) {
        showToast(error.message);
    } finally {
        button.disabled = false;
    }
});

// EDIT TASK
function editTask(id) {
    const task = tasks.find(
        item => String(item._id) === String(id)
    );

    if (!task) return;

    editingTaskId = id;

    titleInput.value = task.title || "";
    descriptionInput.value = task.description || "";
    priorityInput.value = task.priority || "Medium";
    statusInput.value = task.status || "Pending";

    if (task.dueDate) {
        dueDateInput.value = task.dueDate.substring(0, 10);
    } else {
        dueDateInput.value = "";
    }

    document.getElementById("modalTitle").textContent =
        "Edit Task";

    document.getElementById("addTaskBtn").textContent =
        "Save Changes";

    openModal();
}

// DELETE TASK
async function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    try {
        await apiRequest(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        showToast("Task deleted successfully!");
        await loadTasks();

    } catch (error) {
        showToast(error.message);
    }
}

// TASK BUTTON EVENTS
taskList.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;

    if (button.dataset.action === "edit") {
        editTask(id);
    }

    if (button.dataset.action === "delete") {
        deleteTask(id);
    }
});

// SEARCH AND FILTER
document.getElementById("searchInput")
    .addEventListener("input", renderTasks);

document.getElementById("statusFilter")
    .addEventListener("change", renderTasks);

document.getElementById("priorityFilter")
    .addEventListener("change", renderTasks);

// SIDEBAR FILTER
document.querySelectorAll(".nav-item").forEach(item => {
    item.addEventListener("click", event => {
        event.preventDefault();

        document.querySelectorAll(".nav-item").forEach(nav => {
            nav.classList.remove("active");
        });

        item.classList.add("active");

        activeFilter = item.dataset.filter;

        document.getElementById("statusFilter").value = "all";

        renderTasks();
    });
});

// MODAL BUTTONS
document.getElementById("openTaskBtn")
    .addEventListener("click", () => {
        resetForm();
        openModal();
    });

document.getElementById("closeModal")
    .addEventListener("click", closeModal);

document.getElementById("cancelEditBtn")
    .addEventListener("click", closeModal);

taskModal.addEventListener("click", event => {
    if (event.target === taskModal) {
        closeModal();
    }
});

// TOAST
function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// INITIALIZE
loadTasks();
