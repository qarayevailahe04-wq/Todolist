// Elementlərin seçilməsi
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const taskCounter = document.getElementById('taskCounter');
const clearAllBtn = document.getElementById('clearAllBtn');
const filterBtns = document.querySelectorAll('.filter-btn');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// İlkin göstərmə
renderTasks();

// --- 1. ADD TASK (Yeni tapşırıq) ---
addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') addTask();
});

function addTask() {
  const text = taskInput.value.trim();
  if (text === '') return;

  const newTask = {
    id: Date.now(),
    text: text,
    completed: false
  };

  tasks.push(newTask);
  saveAndRender();
  taskInput.value = '';
}

// --- 2. RENDER (Ekranda göstərmək) ---
function renderTasks() {
  taskList.innerHTML = '';

  const filteredTasks = tasks.filter(task => {
    if (currentFilter === 'completed') return task.completed;
    if (currentFilter === 'pending') return !task.completed;
    return true;
  });

  filteredTasks.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.setAttribute('data-id', task.id);

    li.innerHTML = `
      <span class="task-text">${escapeHtml(task.text)}</span>
      <div class="task-actions">
        <button class="check-btn" onclick="toggleTask(${task.id})">
          <i class="fa-solid fa-check"></i>
        </button>
        <button class="delete-btn" onclick="deleteTask(${task.id}, this)">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    `;

    taskList.appendChild(li);
  });

  updateCounter();
}

// --- 3. STATUS DƏYİŞMƏ (Completed / Pending) ---
window.toggleTask = function(id) {
  tasks = tasks.map(task => 
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveAndRender();
};

// --- 4. TEK SİLİNMƏ (Animasiya ilə) ---
window.deleteTask = function(id, btnElement) {
  const taskItem = btnElement.closest('.task-item');
  taskItem.classList.add('fall'); // Silinmə animasiyasını işə salır

  taskItem.addEventListener('animationend', () => {
    tasks = tasks.filter(task => task.id !== id);
    saveAndRender();
  });
};

// --- 5. CLEAR ALL (Bütün tapşırıqları animasiya ilə silmək) ---
clearAllBtn.addEventListener('click', () => {
  if (tasks.length === 0) return;

  const items = document.querySelectorAll('.task-item');
  items.forEach(item => item.classList.add('fall'));

  setTimeout(() => {
    tasks = [];
    saveAndRender();
  }, 300);
});

// --- 6. FILTERS (All, Completed, Pending) ---
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// Qalan tapşırıqların sayğacı
function updateCounter() {
  const pendingCount = tasks.filter(task => !task.completed).length;
  taskCounter.textContent = `${pendingCount} tasks remaining`;
}

// Yaddaşa yazmaq
function saveAndRender() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
  renderTasks();
}

// HTML XSS müdafiəsi
function escapeHtml(string) {
  return String(string).replace(/[&<>"']/g, function (s) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[s];
  });
}

// --- 7. DÜYMƏLƏR ÜÇÜN RIPPLE (DALĞA) EFFEKTİ ---
document.addEventListener('click', function (e) {
  const btn = e.target.closest('button');
  if (!btn) return;

  const circle = document.createElement('span');
  const diameter = Math.max(btn.clientWidth, btn.clientHeight);
  const radius = diameter / 2;

  const rect = btn.getBoundingClientRect();
  circle.style.width = circle.style.height = `${diameter}px`;
  circle.style.left = `${e.clientX - rect.left - radius}px`;
  circle.style.top = `${e.clientY - rect.top - radius}px`;
  circle.style.classList = 'ripple';
  circle.className = 'ripple';

  const ripple = btn.getElementsByClassName('ripple')[0];
  if (ripple) {
    ripple.remove();
  }

  btn.appendChild(circle);
});