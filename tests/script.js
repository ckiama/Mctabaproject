// script.js

// --- Select DOM elements ---
const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');
const clearCompletedBtn = document.getElementById('clear-completed-btn');
const filterBtns = document.querySelectorAll('.filter-btn');

// --- App state ---
let tasks = [];
let currentFilter = 'all';

// --- Render tasks to the screen ---
function renderTasks() {
    // Clear the current list
    taskList.innerHTML = '';

    // Decide which tasks to show based on the current filter
    let filteredTasks = tasks;

    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(function(task) {
            return !task.completed;
        });
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(function(task) {
            return task.completed;
        });
    }

    // Create an <li> element for each task
    filteredTasks.forEach(function(task) {
        const li = document.createElement('li');
        li.className = 'task-item';
        if (task.completed) {
            li.classList.add('completed');
        }

        // Checkbox
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', function() {
            toggleTask(task.id);
        });

        // Task text
        const span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = task.text;

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '\u00D7';
        deleteBtn.setAttribute('aria-label', 'Delete task');
        deleteBtn.addEventListener('click', function() {
            deleteTask(task.id);
        });

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });

    // Update the item count
    updateCount();
}

// --- Add a new task ---
function addTask() {
    const text = taskInput.value.trim();

    // Don't add empty tasks
    if (text === '') {
        taskInput.focus();
        return;
    }

    const task = {
        id: Date.now(),
        text: text,
        completed: false
    };

    tasks.push(task);
    taskInput.value = '';
    taskInput.focus();
    renderTasks();
    saveTasks();
}

// --- Toggle a task's completed state ---
function toggleTask(id) {
    tasks = tasks.map(function(task) {
        if (task.id === id) {
            return {
                id: task.id,
                text: task.text,
                completed: !task.completed
            };
        }
        return task;
    });

    renderTasks();
    saveTasks();
}

// --- Delete a single task ---
function deleteTask(id) {
    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    renderTasks();
    saveTasks();
}

// --- Clear all completed tasks ---
function clearCompleted() {
    tasks = tasks.filter(function(task) {
        return !task.completed;
    });

    renderTasks();
    saveTasks();
}

// --- Set the active filter ---
function setFilter(filter) {
    currentFilter = filter;

    // Update which filter button looks active
    filterBtns.forEach(function(btn) {
        btn.classList.remove('active');
        if (btn.getAttribute('data-filter') === filter) {
            btn.classList.add('active');
        }
    });

    renderTasks();
}

// --- Update the "X items left" counter ---
function updateCount() {
    const activeCount = tasks.filter(function(task) {
        return !task.completed;
    }).length;

    if (activeCount === 1) {
        taskCount.textContent = '1 item left';
    } else {
        taskCount.textContent = activeCount + ' items left';
    }
}

// --- Save tasks to localStorage ---
function saveTasks() {
    localStorage.setItem('todo-tasks', JSON.stringify(tasks));
}

// --- Load tasks from localStorage ---
function loadTasks() {
    const stored = localStorage.getItem('todo-tasks');

    if (stored !== null) {
        tasks = JSON.parse(stored);
    }

    renderTasks();
}

// --- Event listeners ---

// Add task: click button or press Enter
addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keydown', function(event) {
    if (event.key === 'Enter') {
        addTask();
    }
});

// Filter buttons
filterBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
        const filter = btn.getAttribute('data-filter');
        setFilter(filter);
    });
});

// Clear completed button
clearCompletedBtn.addEventListener('click', clearCompleted);

// --- Load saved tasks when the page opens ---
loadTasks();