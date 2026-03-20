let tasks = [];
let currentFilter = 'all';

const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const clearDoneBtn = document.getElementById('clearDoneBtn');
const filterBtns = document.querySelectorAll('.filter-btn');

function loadTasks() {
    const saved = localStorage.getItem('tasks');
    if (saved) {
        tasks = JSON.parse(saved);
    }
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;
    tasks.push({
        id: Date.now(),
        text: text,
        done: false
    });
    taskInput.value = '';
    saveTasks();
    render();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    render();
}

function toggleTask(id) {
    const task = tasks.find(task => task.id === id);
    if (task) {
        task.done = !task.done;
        saveTasks();
        render();
    }
}

function editTask(id) {
    const task = tasks.find(task => task.id === id);
    if (!task) return;
    const newText = prompt('Редактировать задачу:', task.text);
    if (newText && newText.trim()) {
        task.text = newText.trim();
        saveTasks();
        render();
    }
}

function clearDone() {
    tasks = tasks.filter(task => !task.done);
    saveTasks();
    render();
}

function getFilteredTasks() {
    if (currentFilter === 'active') {
        return tasks.filter(task => !task.done);
    }
    if (currentFilter === 'done') {
        return tasks.filter(task => task.done);
    }
    return tasks;
}

function render() {
    const filteredTasks = getFilteredTasks();
    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<div class="empty-state">Нет задач</div>';
    } 
    else {
        taskList.innerHTML = filteredTasks.map(task =>
            `<li class="task-item" data-id="${task.id}">
                <input type="checkbox" class="task-checkbox" ${task.done ? 'checked' : ''}>
                <span class="task-text ${task.done ? 'done' : ''}">${escapeHtml(task.text)}</span>
                <button class="edit-btn">Редактировать</button>
                <button class="delete-btn">Удалить</button>
            </li>`
        ).join('');
    }
    
    const activeCount = tasks.filter(task => !task.done).length;
    taskCount.textContent = `${activeCount} активных из ${tasks.length}`;
    
    document.querySelectorAll('.task-item').forEach(item => {
        const id = Number(item.dataset.id);
        const checkbox = item.querySelector('.task-checkbox');
        if (checkbox) {
            checkbox.onclick = () => toggleTask(id);
        }
        const editBtn = item.querySelector('.edit-btn');
        if (editBtn) {
            editBtn.onclick = () => editTask(id);
        }
        const deleteBtn = item.querySelector('.delete-btn');
        if (deleteBtn) {
            deleteBtn.onclick = () => deleteTask(id);
        }
    });
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

addBtn.onclick = addTask;
clearDoneBtn.onclick = clearDone;

taskInput.onkeypress = (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
};
filterBtns.forEach(btn => {
    btn.onclick = () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        render();
    };
});
loadTasks();
render();