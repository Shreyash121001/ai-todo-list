document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const todoList = document.getElementById('todoList');
    const categoryFilters = document.getElementById('categoryFilters');
    const categoryColors = document.getElementById('categoryColors');
    const colorPalette = document.getElementById('colorPalette');
    const cssOutput = document.getElementById('cssOutput');
    const generatePaletteBtn = document.getElementById('generatePaletteBtn');
    const copyCssBtn = document.getElementById('copyCssBtn');
    const totalTasksEl = document.getElementById('totalTasks');
    const completedTasksEl = document.getElementById('completedTasks');
    const pendingTasksEl = document.getElementById('pendingTasks');

    // Data
    let tasks = JSON.parse(localStorage.getItem('smartTodoTasks')) || [];
    let currentFilter = 'all';
    let currentTheme = 'default';

    // AI Category Detection
    const categoryKeywords = {
        'work': ['meeting', 'report', 'project', 'deadline', 'presentation', 'email', 'client', 'office'],
        'personal': ['grocery', 'shopping', 'family', 'home', 'clean', 'laundry', 'cook', 'meal'],
        'health': ['exercise', 'gym', 'yoga', 'doctor', 'appointment', 'medication', 'fitness', 'diet'],
        'education': ['study', 'learn', 'course', 'read', 'homework', 'research', 'book', 'class'],
        'finance': ['bill', 'budget', 'tax', 'payment', 'invoice', 'bank', 'money', 'investment'],
        'social': ['party', 'event', 'friend', 'dinner', 'birthday', 'celebration', 'meetup'],
        'travel': ['flight', 'hotel', 'vacation', 'trip', 'booking', 'packing', 'itinerary'],
        'urgent': ['urgent', 'asap', 'important', 'critical', 'emergency', 'immediately']
    };

    const categoryColorsMap = {
        'work': '#4361ee',
        'personal': '#4cc9f0',
        'health': '#06d6a0',
        'education': '#ffd166',
        'finance': '#ef476f',
        'social': '#7209b7',
        'travel': '#f77f00',
        'urgent': '#e63946',
        'default': '#6c757d'
    };

    // Theme Palettes
    const themePalettes = {
        'default': ['#4361ee', '#3a0ca3', '#f72585', '#4cc9f0', '#06d6a0'],
        'ocean': ['#1a5f7a', '#1597bb', '#57c4d8', '#a2d2df', '#d4f0f0'],
        'forest': ['#2d5016', '#4a7c59', '#6ba368', '#8dc97e', '#b6e2a1'],
        'sunset': ['#ff6b6b', '#ff9e75', '#ffd166', '#9ee6cf', '#6aebc8'],
        'berry': ['#7209b7', '#b5179e', '#f72585', '#480ca8', '#3a0ca3']
    };

    // Initialize
    init();

    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTask();
    });
    generatePaletteBtn.addEventListener('click', generateNewPalette);
    copyCssBtn.addEventListener('click', copyCSSToClipboard);

    // Functions
    function init() {
        renderTasks();
        updateStats();
        renderCategoryFilters();
        renderCategoryColors();
        applyTheme(currentTheme);
    }

    function addTask() {
        const taskText = taskInput.value.trim();
        if (!taskText) return;

        const category = detectCategory(taskText);
        const task = {
            id: Date.now(),
            text: taskText,
            category: category,
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.push(task);
        saveTasks();
        renderTasks();
        updateStats();
        renderCategoryColors();
        taskInput.value = '';
        taskInput.focus();
    }

    function detectCategory(taskText) {
        const text = taskText.toLowerCase();
        
        for (const [category, keywords] of Object.entries(categoryKeywords)) {
            if (keywords.some(keyword => text.includes(keyword))) {
                return category;
            }
        }

        // Check for urgency
        if (text.includes('urgent') || text.includes('asap') || text.includes('important')) {
            return 'urgent';
        }

        return 'personal'; // Default category
    }

    function toggleTaskCompletion(taskId) {
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
            updateStats();
        }
    }

    function deleteTask(taskId) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        renderTasks();
        updateStats();
        renderCategoryColors();
    }

    function setFilter(category) {
        currentFilter = category;
        document.querySelectorAll('.category-filter').forEach(filter => {
            filter.classList.toggle('active', filter.dataset.category === category);
        });
        renderTasks();
    }

    function renderTasks() {
        const filteredTasks = currentFilter === 'all' 
            ? tasks 
            : tasks.filter(task => task.category === currentFilter);

        if (filteredTasks.length === 0) {
            todoList.innerHTML = `
                <div class="empty-state">
                    <i>📝</i>
                    <p>No ${currentFilter === 'all' ? '' : currentFilter} tasks found.</p>
                </div>
            `;
            return;
        }

        todoList.innerHTML = filteredTasks.map(task => `
            <div class="todo-item ${task.completed ? 'completed' : ''}" data-category="${task.category}">
                <div class="todo-checkbox ${task.completed ? 'checked' : ''}" 
                     onclick="app.toggleTaskCompletion(${task.id})"></div>
                <div class="todo-content">
                    ${task.text}
                </div>
                <div class="todo-category" style="background: ${categoryColorsMap[task.category]}22; color: ${categoryColorsMap[task.category]}">
                    ${task.category}
                </div>
                <div class="todo-actions">
                    <button class="action-btn" onclick="app.deleteTask(${task.id})" title="Delete">🗑️</button>
                </div>
            </div>
        `).join('');
    }

    function renderCategoryFilters() {
        const categories = ['all', ...new Set(tasks.map(task => task.category))];
        categoryFilters.innerHTML = categories.map(category => `
            <div class="category-filter ${category === 'all' ? 'active' : ''}" 
                 data-category="${category}"
                 onclick="app.setFilter('${category}')">
                ${category.charAt(0).toUpperCase() + category.slice(1)}
            </div>
        `).join('');
    }

    function renderCategoryColors() {
        const categoryCounts = {};
        tasks.forEach(task => {
            categoryCounts[task.category] = (categoryCounts[task.category] || 0) + 1;
        });

        categoryColors.innerHTML = Object.entries(categoryCounts).map(([category, count]) => `
            <div class="category-color" style="background: ${categoryColorsMap[category]}22; color: ${categoryColorsMap[category]}">
                <div class="category-dot" style="background: ${categoryColorsMap[category]}"></div>
                ${category.charAt(0).toUpperCase() + category.slice(1)} (${count})
            </div>
        `).join('');
    }

    function updateStats() {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;
        const pending = total - completed;

        totalTasksEl.textContent = total;
        completedTasksEl.textContent = completed;
        pendingTasksEl.textContent = pending;
    }

    function generateNewPalette() {
        const themes = Object.keys(themePalettes);
        const randomTheme = themes[Math.floor(Math.random() * themes.length)];
        currentTheme = randomTheme;
        applyTheme(randomTheme);
    }

    function applyTheme(theme) {
        const colors = themePalettes[theme];
        
        // Update color palette display
        colorPalette.innerHTML = colors.map(color => `
            <div class="color-box" style="background: ${color}" onclick="app.copyToClipboard('${color}')">
                ${color}
            </div>
        `).join('');

        // Update CSS output
        const css = `:root {
  /* ${theme.charAt(0).toUpperCase() + theme.slice(1)} Theme */
  --primary: ${colors[0]};
  --secondary: ${colors[1]};
  --accent: ${colors[2]};
  --light: ${colors[3]};
  --dark: ${colors[4]};
}

/* Usage in your project */
.container {
  background: var(--light);
  color: var(--dark);
}

.button {
  background: var(--accent);
  color: white;
}

.header {
  background: var(--primary);
  color: white;
}`;

        cssOutput.textContent = css;

        // Apply theme to the page
        document.documentElement.style.setProperty('--primary', colors[0]);
        document.documentElement.style.setProperty('--secondary', colors[1]);
        document.documentElement.style.setProperty('--accent', colors[2]);
    }

    function copyCSSToClipboard() {
        const cssText = cssOutput.textContent;
        navigator.clipboard.writeText(cssText).then(() => {
            const originalText = copyCssBtn.textContent;
            copyCssBtn.textContent = 'Copied!';
            setTimeout(() => {
                copyCssBtn.textContent = originalText;
            }, 2000);
        });
    }

    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            // Visual feedback could be added here
        });
    }

    function saveTasks() {
        localStorage.setItem('smartTodoTasks', JSON.stringify(tasks));
    }

    // Make app functions available globally
    window.app = {
        toggleTaskCompletion,
        deleteTask,
        setFilter,
        copyToClipboard
    };
});