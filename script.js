// --- 1. Словари локализации ---
const translations = {
    ru: {
        title: "Канбан-доска",
        subtitle: "Добавляйте задачи и перетаскивайте их между колонками, чтобы изменить статус",
        placeholder: "Введите новую задачу...",
        addBtn: "Добавить",
        todo: "В планах",
        inProgress: "В процессе",
        done: "Готово",
        emptyText: "Перетащите задачу сюда"
    },
    en: {
        title: "Kanban Board",
        subtitle: "Add tasks and drag them between columns to change their status",
        placeholder: "Enter a new task...",
        addBtn: "Add",
        todo: "To Do",
        inProgress: "In Progress",
        done: "Done",
        emptyText: "Drop task here"
    },
    zh: {
        title: "看板",
        subtitle: "添加任务并在列之间拖动以更改状态",
        placeholder: "输入新任务...",
        addBtn: "添加",
        todo: "待办事项",
        inProgress: "进行中",
        done: "完成",
        emptyText: "将任务拖到此处"
    },
    es: {
        title: "Tablero Kanban",
        subtitle: "Añade tareas y arrástralas entre columnas para cambiar su estado",
        placeholder: "Introducir nueva tarea...",
        addBtn: "Añadir",
        todo: "Por hacer",
        inProgress: "En progreso",
        done: "Hecho",
        emptyText: "Soltar tarea aquí"
    },
    uk: {
        title: "Канбан-дошка",
        subtitle: "Додавайте завдання та перетягуйте їх між колонками, щоб змінити статус",
        placeholder: "Введіть нове завдання...",
        addBtn: "Додати",
        todo: "В планах",
        inProgress: "В процесі",
        done: "Готово",
        emptyText: "Перетягніть завдання сюди"
    },
    kk: {
        title: "Канбан тақтасы",
        subtitle: "Тапсырмаларды қосып, олардың күйін өзгерту үшін бағандар арасында сүйреңіз",
        placeholder: "Жаңа тапсырманы енгізіңіз...",
        addBtn: "Қосу",
        todo: "Жоспарда",
        inProgress: "Орындалуда",
        done: "Дайын",
        emptyText: "Тапсырманы осында сүйреңіз"
    }
};

// --- 2. Состояние приложения ---
let tasks = JSON.parse(localStorage.getItem('kanban_tasks')) || [];
let currentLang = localStorage.getItem('kanban_lang') || 'ru';
let isLightTheme = localStorage.getItem('kanban_theme') === 'light';

// --- 3. Ссылки на DOM-элементы ---
const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskLists = document.querySelectorAll('.task-list');
const langSelect = document.getElementById('lang-select');
const themeToggleBtn = document.getElementById('theme-toggle');
const datetimeDisplay = document.getElementById('datetime-display');

const gripIconSvg = `
<svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <circle cx="2" cy="2" r="1.5"/>
    <circle cx="8" cy="2" r="1.5"/>
    <circle cx="2" cy="8" r="1.5"/>
    <circle cx="8" cy="8" r="1.5"/>
    <circle cx="2" cy="14" r="1.5"/>
    <circle cx="8" cy="14" r="1.5"/>
</svg>`;

// --- 4. Инициализация Настроек ---

// Установка начальной темы
if (isLightTheme) {
    document.body.classList.add('light-theme');
    themeToggleBtn.textContent = '🌙';
}

// Установка начального языка
langSelect.value = currentLang;
applyTranslations(currentLang);

// --- 5. Логика Времени и Даты ---
function updateDateTime() {
    const now = new Date();
    // Настраиваем форматирование даты и времени под выбранную локаль
    const optionsDate = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const optionsTime = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
    
    // Преобразуем код языка в правильную локаль (например uk -> uk-UA)
    let locale = currentLang;
    if (currentLang === 'zh') locale = 'zh-CN';
    
    // Делаем первую букву даты заглавной
    let dateStr = now.toLocaleDateString(locale, optionsDate);
    dateStr = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
    
    const timeStr = now.toLocaleTimeString(locale, optionsTime);
    
    datetimeDisplay.textContent = `${dateStr} | ${timeStr}`;
}
// Запускаем часы
setInterval(updateDateTime, 1000);
updateDateTime(); // Первый вызов без ожидания секунды

// --- 6. Смена Темы и Языка ---

themeToggleBtn.addEventListener('click', () => {
    isLightTheme = !isLightTheme;
    document.body.classList.toggle('light-theme', isLightTheme);
    themeToggleBtn.textContent = isLightTheme ? '🌙' : '☀️';
    localStorage.setItem('kanban_theme', isLightTheme ? 'light' : 'dark');
});

langSelect.addEventListener('change', (e) => {
    currentLang = e.target.value;
    localStorage.setItem('kanban_lang', currentLang);
    applyTranslations(currentLang);
    updateDateTime(); // Мгновенно обновляем формат даты
});

function applyTranslations(lang) {
    const t = translations[lang];
    
    // Перевод текстовых элементов с data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (t[key]) el.textContent = t[key];
    });

    // Перевод placeholder'а
    const inputEl = document.querySelector('[data-i18n-placeholder]');
    if (inputEl) {
        inputEl.setAttribute('placeholder', t[inputEl.getAttribute('data-i18n-placeholder')]);
    }

    // Перевод текста пустых колонок (псевдоэлементы CSS читают этот атрибут)
    document.querySelectorAll('.task-list').forEach(list => {
        list.setAttribute('data-empty-text', t.emptyText);
    });
}

// --- 7. Основная логика Канбан-доски ---

function saveTasks() {
    localStorage.setItem('kanban_tasks', JSON.stringify(tasks));
}

function renderTasks() {
    taskLists.forEach(list => list.innerHTML = '');

    tasks.forEach(task => {
        const taskEl = document.createElement('div');
        taskEl.classList.add('task');
        taskEl.setAttribute('draggable', 'true');
        taskEl.dataset.id = task.id;

        const dragHandle = document.createElement('div');
        dragHandle.classList.add('drag-handle');
        dragHandle.innerHTML = gripIconSvg;

        const textSpan = document.createElement('span');
        textSpan.classList.add('task-text');
        textSpan.textContent = task.text;

        const deleteBtn = document.createElement('button');
        deleteBtn.innerHTML = '&times;';
        deleteBtn.classList.add('delete-btn');
        deleteBtn.title = 'Удалить';
        
        deleteBtn.addEventListener('click', () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            renderTasks();
        });

        taskEl.appendChild(dragHandle);
        taskEl.appendChild(textSpan);
        taskEl.appendChild(deleteBtn);

        taskEl.addEventListener('dragstart', handleDragStart);
        taskEl.addEventListener('dragend', handleDragEnd);

        const targetList = document.querySelector(`.task-list[data-status="${task.status}"]`);
        if (targetList) {
            targetList.appendChild(taskEl);
        }
    });
}

function addTask() {
    const text = taskInput.value.trim();
    if (text !== '') {
        const newTask = {
            id: Date.now().toString(),
            text: text,
            status: 'todo'
        };
        tasks.push(newTask);
        taskInput.value = '';
        saveTasks();
        renderTasks();
    }
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

// --- 8. Логика Drag-and-Drop ---

function handleDragStart(e) {
    e.dataTransfer.setData('text/plain', e.target.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => e.target.classList.add('dragging'), 0);
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
}

taskLists.forEach(list => {
    list.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (!list.classList.contains('drag-over')) {
            list.classList.add('drag-over');
        }
    });

    list.addEventListener('dragleave', (e) => {
        if (e.relatedTarget !== null && !list.contains(e.relatedTarget)) {
            list.classList.remove('drag-over');
        }
    });

    list.addEventListener('drop', (e) => {
        e.preventDefault();
        list.classList.remove('drag-over');
        const draggedTaskId = e.dataTransfer.getData('text/plain');
        const newStatus = list.dataset.status;

        const taskIndex = tasks.findIndex(t => t.id === draggedTaskId);
        if (taskIndex > -1) {
            tasks[taskIndex].status = newStatus;
            saveTasks();
            renderTasks();
        }
    });
});

// Запуск приложения
renderTasks();