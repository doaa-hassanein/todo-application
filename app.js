const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoListUL = document.getElementById('todo-list');
const currentDateEl = document.getElementById('current-date');
const taskCounter = document.getElementById('task-counter');
const completedCounter = document.getElementById('completed-counter');
const filterBtns = document.querySelectorAll('.filter-btn');
const priorityBtns = document.querySelectorAll('.priority-btn');
const clearCompletedBtn = document.getElementById('clear-completed');
const selectAllBtn = document.getElementById('select-all');
const clearAllBtn = document.getElementById('clear-all');
const emptyState = document.getElementById('empty-state');

let allTodos = getTodos();
let currentFilter = 'all';
let currentPriority = 'medium';

// Update current date
function updateCurrentDate() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric'
    };
    currentDateEl.textContent = now.toLocaleDateString('en-US', options);
}

// Initialize app
function initApp() {
    updateCurrentDate();
    updateTodoList();
    updateCounters();
    setupEventListeners();
}

// Get todos from localStorage
function getTodos() {
    const todos = localStorage.getItem("todos") || "[]";
    return JSON.parse(todos);
}

// Save todos to localStorage
function saveTodos() {
    const todosJson = JSON.stringify(allTodos);
    localStorage.setItem("todos", todosJson);
    updateCounters();
    updateEmptyState();
}

// Update counters
function updateCounters() {
    const totalTasks = allTodos.length;
    const completedTasks = allTodos.filter(todo => todo.completed).length;
    
    taskCounter.textContent = `${totalTasks} ${totalTasks === 1 ? 'task' : 'tasks'}`;
    completedCounter.textContent = `${completedTasks} done`;
}

// Update empty state visibility
function updateEmptyState() {
    const hasTodos = allTodos.length > 0;
    const hasFilteredTodos = getFilteredTodos().length > 0;
    
    if (!hasTodos) {
        emptyState.style.display = 'block';
        todoListUL.style.display = 'none';
    } else if (!hasFilteredTodos) {
        emptyState.innerHTML = `
            <i class="fas fa-filter"></i>
            <h3>No tasks match the filter</h3>
            <p>Try changing your filter settings</p>
        `;
        emptyState.style.display = 'block';
        todoListUL.style.display = 'none';
    } else {
        emptyState.style.display = 'none';
        todoListUL.style.display = 'block';
    }
}

// Get filtered todos based on current filter
function getFilteredTodos() {
    switch(currentFilter) {
        case 'active':
            return allTodos.filter(todo => !todo.completed);
        case 'completed':
            return allTodos.filter(todo => todo.completed);
        case 'high':
            return allTodos.filter(todo => todo.priority === 'high');
        default:
            return allTodos;
    }
}

// Update todo list
function updateTodoList() {
    todoListUL.innerHTML = "";
    const filteredTodos = getFilteredTodos();
    
    filteredTodos.forEach((todo, todoIndex) => {
        const todoItem = createTodoItem(todo);
        todoListUL.append(todoItem);
    });
    
    updateEmptyState();
}

// Create todo item
function createTodoItem(todo) {
    const todoId = "todo-" + todo.id;
    const todoLI = document.createElement("li");
    todoLI.className = "todo";
    todoLI.dataset.id = todo.id;
    todoLI.dataset.priority = todo.priority || 'medium';
    
    const priorityClass = todo.priority ? `priority-indicator ${todo.priority}` : 'priority-indicator medium';
    
    todoLI.innerHTML = `
        <input type="checkbox" id="${todoId}" ${todo.completed ? 'checked' : ''}>
        <label class="custom-checkbox" for="${todoId}">
            <svg fill="transparent" xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24">
                <path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z"/>
            </svg>
        </label>
        <div class="${priorityClass}"></div>
        <label for="${todoId}" class="todo-text ${todo.completed ? 'completed' : ''}">
            ${todo.text}
        </label>
        <button class="delete-button" title="Delete task">
            <svg fill="var(--secondary-color)" xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 -960 960 960" width="24">
                <path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z"/>
            </svg>
        </button>
    `;
    
    // Add event listeners
    const deleteButton = todoLI.querySelector(".delete-button");
    const checkbox = todoLI.querySelector("input");
    const todoText = todoLI.querySelector(".todo-text");
    
    // Delete button event
    deleteButton.addEventListener("click", () => {
        if (confirm("Are you sure you want to delete this task?")) {
            allTodos = allTodos.filter(t => t.id !== todo.id);
            saveTodos();
            updateTodoList();
        }
    });
    
    // Checkbox event
    checkbox.addEventListener("change", () => {
        const todoIndex = allTodos.findIndex(t => t.id === todo.id);
        if (todoIndex > -1) {
            allTodos[todoIndex].completed = checkbox.checked;
            todoText.classList.toggle('completed', checkbox.checked);
            saveTodos();
        }
    });
    
    // Edit on click
    todoText.addEventListener('click', () => {
        const currentText = todoText.textContent;
        todoText.contentEditable = true;
        todoText.focus();
        todoText.classList.add('editing');
        
        // Select all text
        const range = document.createRange();
        range.selectNodeContents(todoText);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        
        // Save on blur or enter
        const saveEdit = () => {
            todoText.contentEditable = false;
            todoText.classList.remove('editing');
            const newText = todoText.textContent.trim();
            
            if (newText && newText !== currentText) {
                const todoIndex = allTodos.findIndex(t => t.id === todo.id);
                if (todoIndex > -1) {
                    allTodos[todoIndex].text = newText;
                    saveTodos();
                }
            } else if (!newText) {
                todoText.textContent = currentText;
            }
        };
        
        todoText.addEventListener('blur', saveEdit, { once: true });
        
        todoText.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                saveEdit();
            } else if (e.key === 'Escape') {
                todoText.textContent = currentText;
                todoText.contentEditable = false;
                todoText.classList.remove('editing');
            }
        }, { once: true });
    });
    
    return todoLI;
}

// Add new todo
function addTodo() {
    const todoText = todoInput.value.trim();
    
    if (todoText.length > 0) {
        const todoObject = {
            id: Date.now(),
            text: todoText,
            completed: false,
            priority: currentPriority,
            createdAt: new Date().toISOString()
        };
        
        allTodos.unshift(todoObject);
        updateTodoList();
        saveTodos();
        todoInput.value = "";
        todoInput.focus();
    }
}

// Setup event listeners
function setupEventListeners() {
    // Form submission
    todoForm.addEventListener('submit', function(e) {
        e.preventDefault();
        addTodo();
    });
    
    // Filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            updateTodoList();
        });
    });
    
    // Priority buttons
    priorityBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            priorityBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentPriority = btn.dataset.priority;
        });
    });
    
    // Clear completed
    clearCompletedBtn.addEventListener('click', () => {
        const completedCount = allTodos.filter(todo => todo.completed).length;
        if (completedCount > 0 && confirm(`Clear ${completedCount} completed task${completedCount === 1 ? '' : 's'}?`)) {
            allTodos = allTodos.filter(todo => !todo.completed);
            saveTodos();
            updateTodoList();
        }
    });
    
    // Select all
    selectAllBtn.addEventListener('click', () => {
        const allCompleted = allTodos.every(todo => todo.completed);
        allTodos.forEach(todo => {
            todo.completed = !allCompleted;
        });
        saveTodos();
        updateTodoList();
    });
    
    // Clear all
    clearAllBtn.addEventListener('click', () => {
        if (allTodos.length > 0 && confirm("Are you sure you want to delete ALL tasks?")) {
            allTodos = [];
            saveTodos();
            updateTodoList();
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + Enter to add task
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && document.activeElement === todoInput) {
            addTodo();
        }
        
        // Escape to clear input
        if (e.key === 'Escape' && document.activeElement === todoInput) {
            todoInput.value = '';
        }
    });
}

// Initialize the app
document.addEventListener('DOMContentLoaded', initApp);