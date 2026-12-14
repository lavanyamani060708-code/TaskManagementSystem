
const API_URL = "http://localhost:5000/api/tasks";

const taskList = document.getElementById("taskList");
const addTaskBtn = document.getElementById("addTaskBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

let editingTaskId = null;
let tasks = [];

function getToken() {
    let token = localStorage.getItem("token");

    if (!token) {
        token = prompt("Enter your Bearer Token:");

        if (token) {
            token = token.replace(/^Bearer\s+/i, "").trim();
            localStorage.setItem("token", token);
        }
    }

    return token;
}

async function apiRequest(url, options = {}) {
    const token = getToken();

    if (!token) {
        throw new Error("Authentication token required");
    }

    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed");
    }

    return data;
}

async function loadTasks() {
    try {
        const data = await apiRequest(API_URL);

        tasks = data.tasks || [];

        displayTasks();
        updateSummary();

    } catch (error) {
        taskList.textContent = error.message;
        console.error(error);
    }
}

function displayTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.innerHTML = "<p>No tasks available</p>";
        return;
    }

    tasks.forEach(task => {
        const card = document.createElement("div");
        card.className = "task-card";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const description = document.createElement("p");
        description.textContent =
            "Description: " + (task.description || "No description");

        const priority = document.createElement("p");
        priority.className = "priority";
        priority.textContent = "Priority: " + task.priority;

        const status = document.createElement("p");
        status.textContent = "Status: " + (task.status || "Pending");

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.addEventListener("click", () => editTask(task));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteTask(task._id));

        actions.append(editButton, deleteButton);

        card.append(title, description, priority, status, actions);

        taskList.appendChild(card);
    });
}

function updateSummary() {
    document.getElementById("totalTasks").textContent = tasks.length;

    document.getElementById("pendingTasks").textContent =
        tasks.filter(task => task.status === "Pending").length;

    document.getElementById("completedTasks").textContent =
        tasks.filter(task => task.status === "Completed").length;
}

async function saveTask() {
    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const priority = document.getElementById("priority").value;
    const status = document.getElementById("status").value;

    if (!title) {
        alert("Please enter task title");
        return;
    }

    const taskData = {
        title,
        description,
        priority,
        status
    };

    try {
        if (editingTaskId) {
            await apiRequest(`${API_URL}/${editingTaskId}`, {
                method: "PUT",
                body: JSON.stringify(taskData)
            });

            alert("Task updated successfully!");

        } else {
            await apiRequest(API_URL, {
                method: "POST",
                body: JSON.stringify(taskData)
            });

            alert("Task added successfully!");
        }

        resetForm();
        await loadTasks();

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}

function editTask(task) {
    editingTaskId = task._id;

    document.getElementById("title").value = task.title || "";
    document.getElementById("description").value = task.description || "";
    document.getElementById("priority").value = task.priority || "Low";
    document.getElementById("status").value = task.status || "Pending";

    document.getElementById("formHeading").textContent = "Update Task";
    addTaskBtn.textContent = "Update Task";
    cancelEditBtn.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

async function deleteTask(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) {
        return;
    }

    try {
        await apiRequest(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        alert("Task deleted successfully!");

        await loadTasks();

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}

function resetForm() {
    editingTaskId = null;

    document.getElementById("title").value = "";
    document.getElementById("description").value = "";
    document.getElementById("priority").value = "Low";
    document.getElementById("status").value = "Pending";

    document.getElementById("formHeading").textContent = "Add New Task";
    addTaskBtn.textContent = "Add Task";
    cancelEditBtn.hidden = true;
}

addTaskBtn.addEventListener("click", saveTask);

cancelEditBtn.addEventListener("click", resetForm);

loadTasks();
