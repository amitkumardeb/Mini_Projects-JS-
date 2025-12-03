// Enhanced Todo List Application with Full Edit Capability
// Main application state and DOM elements

class TodoApp {
    constructor() {
        // DOM Elements
        this.todoInput = document.getElementById('todo-input');
        this.addButton = document.getElementById('add-btn');
        this.todoList = document.getElementById('todo-list');
        this.filterButtons = document.querySelectorAll('.filter-btn');
        this.searchInput = document.getElementById('search-input');
        this.clearCompletedBtn = document.getElementById('clear-completed');
        this.themeToggle = document.getElementById('theme-toggle');
        this.prioritySelect = document.getElementById('priority-select');
        this.dateInput = document.getElementById('date-input');
        this.categorySelect = document.getElementById('category-select');
        
        // Modal elements
        this.deleteModal = document.getElementById('delete-modal');
        this.confirmDeleteBtn = document.getElementById('confirm-delete');
        this.cancelDeleteBtn = document.getElementById('cancel-delete');
        
        // Edit modal elements
        this.editModal = document.getElementById('edit-modal');
        this.editForm = document.getElementById('edit-form');
        this.editTextInput = document.getElementById('edit-text');
        this.editPrioritySelect = document.getElementById('edit-priority');
        this.editDateInput = document.getElementById('edit-date');
        this.editCategorySelect = document.getElementById('edit-category');
        this.editCompletedCheckbox = document.getElementById('edit-completed');
        this.cancelEditBtn = document.getElementById('cancel-edit');
        
        // Statistics elements
        this.totalCount = document.getElementById('total-count');
        this.activeCount = document.getElementById('active-count');
        this.completedCount = document.getElementById('completed-count');
        this.filterIndicator = document.getElementById('filter-indicator');
        
        // Application state
        this.todos = this.loadFromStorage();
        this.currentFilter = 'all';
        this.searchQuery = '';
        this.draggedItem = null;
        this.todoToDelete = null;
        this.todoToEdit = null;
        
        // Initialize the application
        this.init();
    }
    
    // Initialize the application
    init() {
        // Set current year in footer
        document.getElementById('current-year').textContent = new Date().getFullYear();
        
        // Set minimum date to today for date picker
        const today = new Date().toISOString().split('T')[0];
        this.dateInput.min = today;
        this.editDateInput.min = today;
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Render initial todos
        this.renderTodos();
        
        // Update statistics
        this.updateStats();
    }
    
    // Set up all event listeners
    setupEventListeners() {
        // Add todo button click
        this.addButton.addEventListener('click', () => this.addTodo());
        
        // Add todo on Enter key press
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });
        
        // Filter button clicks
        this.filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
        
        // Search input
        this.searchInput.addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.renderTodos();
        });
        
        // Clear completed button
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompletedTodos());
        
        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Delete modal actions
        this.confirmDeleteBtn.addEventListener('click', () => this.confirmDelete());
        this.cancelDeleteBtn.addEventListener('click', () => this.hideDeleteModal());
        
        // Edit modal actions
        this.editForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.confirmEdit();
        });
        
        this.cancelEditBtn.addEventListener('click', () => this.hideEditModal());
        
        // Close modals when clicking outside
        this.deleteModal.addEventListener('click', (e) => {
            if (e.target === this.deleteModal) this.hideDeleteModal();
        });
        
        this.editModal.addEventListener('click', (e) => {
            if (e.target === this.editModal) this.hideEditModal();
        });
        
        // Close modals on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (this.deleteModal.classList.contains('active')) {
                    this.hideDeleteModal();
                }
                if (this.editModal.classList.contains('active')) {
                    this.hideEditModal();
                }
            }
        });
    }
    
    // Add a new todo
    addTodo() {
        const text = this.todoInput.value.trim();
        
        // Validate input
        if (!text) {
            this.showError('Please enter a todo text');
            return;
        }
        
        // Create todo object
        const todo = {
            id: Date.now().toString(),
            text: text,
            completed: false,
            priority: this.prioritySelect.value,
            dueDate: this.dateInput.value || null,
            category: this.categorySelect.value,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        // Add to todos array
        this.todos.unshift(todo);
        
        // Clear input
        this.todoInput.value = '';
        
        // Reset inputs to default values
        this.dateInput.value = '';
        this.prioritySelect.value = 'medium';
        this.categorySelect.value = 'general';
        
        // Focus back to input
        this.todoInput.focus();
        
        // Save, render and update stats
        this.saveToStorage();
        this.renderTodos();
        this.updateStats();
        
        // Show success feedback
        this.showSuccess('Todo added successfully!');
    }
    
    // Toggle todo completion status
    toggleTodo(id) {
        const todoIndex = this.todos.findIndex(todo => todo.id === id);
        if (todoIndex !== -1) {
            this.todos[todoIndex].completed = !this.todos[todoIndex].completed;
            this.todos[todoIndex].updatedAt = new Date().toISOString();
            
            this.saveToStorage();
            this.renderTodos();
            this.updateStats();
        }
    }
    
    // Delete a todo (with confirmation)
    deleteTodo(id) {
        this.todoToDelete = id;
        this.showDeleteModal();
    }
    
    // Confirm delete action
    confirmDelete() {
        if (this.todoToDelete) {
            const todoIndex = this.todos.findIndex(todo => todo.id === this.todoToDelete);
            if (todoIndex !== -1) {
                // Add removing animation
                const todoElement = document.querySelector(`[data-id="${this.todoToDelete}"]`);
                if (todoElement) {
                    todoElement.classList.add('removing');
                    setTimeout(() => {
                        this.todos.splice(todoIndex, 1);
                        this.saveToStorage();
                        this.renderTodos();
                        this.updateStats();
                    }, 300);
                } else {
                    this.todos.splice(todoIndex, 1);
                    this.saveToStorage();
                    this.renderTodos();
                    this.updateStats();
                }
                
                this.showSuccess('Todo deleted successfully!');
            }
            this.hideDeleteModal();
            this.todoToDelete = null;
        }
    }
    
    // Edit a todo - opens modal with all properties
    editTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (!todo) return;
        
        this.todoToEdit = id;
        
        // Populate edit modal with todo data
        this.editTextInput.value = todo.text;
        this.editPrioritySelect.value = todo.priority;
        this.editDateInput.value = todo.dueDate || '';
        this.editCategorySelect.value = todo.category;
        this.editCompletedCheckbox.checked = todo.completed;
        
        // Show modal
        this.showEditModal();
    }
    
    // Confirm edit action
    confirmEdit() {
        if (!this.todoToEdit) return;
        
        const todoIndex = this.todos.findIndex(todo => todo.id === this.todoToEdit);
        if (todoIndex === -1) return;
        
        const newText = this.editTextInput.value.trim();
        
        // Validate input
        if (!newText) {
            this.showError('Todo text cannot be empty');
            return;
        }
        
        // Update todo
        this.todos[todoIndex].text = newText;
        this.todos[todoIndex].priority = this.editPrioritySelect.value;
        this.todos[todoIndex].dueDate = this.editDateInput.value || null;
        this.todos[todoIndex].category = this.editCategorySelect.value;
        this.todos[todoIndex].completed = this.editCompletedCheckbox.checked;
        this.todos[todoIndex].updatedAt = new Date().toISOString();
        
        // Save, render and update
        this.saveToStorage();
        this.renderTodos();
        this.updateStats();
        
        // Close modal and show success
        this.hideEditModal();
        this.showSuccess('Todo updated successfully!');
    }
    
    // Set the current filter
    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active button
        this.filterButtons.forEach(button => {
            if (button.dataset.filter === filter) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });
        
        // Update filter indicator
        this.filterIndicator.textContent = `(${filter.charAt(0).toUpperCase() + filter.slice(1)})`;
        
        // Re-render todos
        this.renderTodos();
    }
    
    // Clear all completed todos
    clearCompletedTodos() {
        const completedCount = this.todos.filter(todo => todo.completed).length;
        
        if (completedCount === 0) {
            this.showError('No completed todos to clear');
            return;
        }
        
        if (confirm(`Are you sure you want to clear ${completedCount} completed ${completedCount === 1 ? 'todo' : 'todos'}?`)) {
            this.todos = this.todos.filter(todo => !todo.completed);
            this.saveToStorage();
            this.renderTodos();
            this.updateStats();
            this.showSuccess('Completed todos cleared!');
        }
    }
    
    // Toggle dark/light theme
    toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const icon = this.themeToggle.querySelector('i');
        
        if (document.body.classList.contains('dark-mode')) {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
            localStorage.setItem('theme', 'dark');
        } else {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
            localStorage.setItem('theme', 'light');
        }
    }
    
    // Update statistics display
    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(todo => todo.completed).length;
        const active = total - completed;
        
        this.totalCount.textContent = total;
        this.activeCount.textContent = active;
        this.completedCount.textContent = completed;
    }
    
    // Render todos based on current filter and search
    renderTodos() {
        // Filter todos based on current filter and search
        let filteredTodos = this.todos.filter(todo => {
            // Apply search filter
            if (this.searchQuery && !todo.text.toLowerCase().includes(this.searchQuery)) {
                return false;
            }
            
            // Apply status filter
            if (this.currentFilter === 'active' && todo.completed) return false;
            if (this.currentFilter === 'completed' && !todo.completed) return false;
            
            return true;
        });
        
        // Clear the todo list
        this.todoList.innerHTML = '';
        
        // Show empty state if no todos
        if (filteredTodos.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            
            let message = '';
            if (this.searchQuery) {
                message = 'No todos match your search';
            } else if (this.currentFilter === 'active') {
                message = 'No active todos';
            } else if (this.currentFilter === 'completed') {
                message = 'No completed todos';
            } else {
                message = 'Add a todo above to get started!';
            }
            
            emptyState.innerHTML = `
                <i class="fas fa-clipboard-list"></i>
                <h3>${this.todos.length === 0 ? 'No todos yet' : 'No todos found'}</h3>
                <p>${message}</p>
            `;
            
            this.todoList.appendChild(emptyState);
            return;
        }
        
        // Render each todo
        filteredTodos.forEach(todo => {
            const todoElement = this.createTodoElement(todo);
            this.todoList.appendChild(todoElement);
        });
        
        // Set up drag and drop after rendering
        this.setupDragAndDrop();
    }
    
    // Create a todo element
    createTodoElement(todo) {
        const todoElement = document.createElement('div');
        todoElement.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        todoElement.setAttribute('data-id', todo.id);
        todoElement.setAttribute('draggable', 'true');
        
        // Format date for display
        let dateDisplay = '';
        let dateClass = '';
        if (todo.dueDate) {
            const dueDate = new Date(todo.dueDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            // Check if overdue
            if (dueDate < today && !todo.completed) {
                dateClass = 'date-overdue';
                dateDisplay = `Overdue: ${dueDate.toLocaleDateString()}`;
            } else {
                // Check if upcoming (within 3 days)
                const threeDaysFromNow = new Date();
                threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
                
                if (dueDate <= threeDaysFromNow && dueDate >= today && !todo.completed) {
                    dateClass = 'date-upcoming';
                    dateDisplay = `Due: ${dueDate.toLocaleDateString()}`;
                } else {
                    dateDisplay = `Due: ${dueDate.toLocaleDateString()}`;
                }
            }
        }
        
        // Create priority badge
        const priorityLabels = {
            high: 'High',
            medium: 'Medium',
            low: 'Low'
        };
        
        const priorityClasses = {
            high: 'priority-high',
            medium: 'priority-medium',
            low: 'priority-low'
        };
        
        // Create category display
        const categoryLabels = {
            general: 'General',
            work: 'Work',
            personal: 'Personal',
            shopping: 'Shopping',
            health: 'Health'
        };
        
        todoElement.innerHTML = `
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
            <div class="todo-content">
                <div class="todo-text ${todo.completed ? 'completed' : ''}">${this.escapeHtml(todo.text)}</div>
                <div class="todo-meta">
                    <span class="todo-priority">
                        <span class="priority-badge ${priorityClasses[todo.priority]}">
                            <i class="fas fa-flag"></i> ${priorityLabels[todo.priority]}
                        </span>
                    </span>
                    <span class="todo-category">
                        <i class="fas fa-tag"></i> ${categoryLabels[todo.category]}
                    </span>
                    ${todo.dueDate ? `<span class="todo-date ${dateClass}"><i class="fas fa-calendar-alt"></i> ${dateDisplay}</span>` : ''}
                </div>
            </div>
            <div class="todo-actions">
                <button class="edit-btn" aria-label="Edit todo">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="delete-btn" aria-label="Delete todo">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        // Add event listeners to buttons
        const checkbox = todoElement.querySelector('.todo-checkbox');
        const editBtn = todoElement.querySelector('.edit-btn');
        const deleteBtn = todoElement.querySelector('.delete-btn');
        
        checkbox.addEventListener('change', () => this.toggleTodo(todo.id));
        editBtn.addEventListener('click', () => this.editTodo(todo.id));
        deleteBtn.addEventListener('click', () => this.deleteTodo(todo.id));
        
        return todoElement;
    }
    
    // Set up drag and drop functionality
    setupDragAndDrop() {
        const todoItems = document.querySelectorAll('.todo-item');
        
        todoItems.forEach(item => {
            // Drag start
            item.addEventListener('dragstart', (e) => {
                this.draggedItem = item;
                item.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', item.dataset.id);
            });
            
            // Drag end
            item.addEventListener('dragend', () => {
                item.classList.remove('dragging');
                this.draggedItem = null;
            });
            
            // Allow drop
            item.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
            });
            
            // Handle drop
            item.addEventListener('drop', (e) => {
                e.preventDefault();
                if (this.draggedItem && this.draggedItem !== item) {
                    this.reorderTodos(this.draggedItem.dataset.id, item.dataset.id);
                }
            });
        });
    }
    
    // Reorder todos after drag and drop
    reorderTodos(draggedId, targetId) {
        const draggedIndex = this.todos.findIndex(todo => todo.id === draggedId);
        const targetIndex = this.todos.findIndex(todo => todo.id === targetId);
        
        if (draggedIndex !== -1 && targetIndex !== -1) {
            // Remove dragged item and insert at target position
            const [draggedTodo] = this.todos.splice(draggedIndex, 1);
            this.todos.splice(targetIndex, 0, draggedTodo);
            
            this.saveToStorage();
            this.renderTodos();
            
            this.showSuccess('Todos reordered!');
        }
    }
    
    // Show delete confirmation modal
    showDeleteModal() {
        this.deleteModal.classList.add('active');
    }
    
    // Hide delete confirmation modal
    hideDeleteModal() {
        this.deleteModal.classList.remove('active');
        this.todoToDelete = null;
    }
    
    // Show edit modal
    showEditModal() {
        this.editModal.classList.add('active');
        this.editTextInput.focus();
        this.editTextInput.select();
    }
    
    // Hide edit modal
    hideEditModal() {
        this.editModal.classList.remove('active');
        this.todoToEdit = null;
        
        // Reset form
        this.editForm.reset();
    }
    
    // Show success message
    showSuccess(message) {
        this.showNotification(message, 'success');
    }
    
    // Show error message
    showError(message) {
        this.showNotification(message, 'error');
    }
    
    // Show notification
    showNotification(message, type) {
        // Remove any existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) existingNotification.remove();
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Add styles for notification
        const style = document.createElement('style');
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: var(--border-radius);
                display: flex;
                align-items: center;
                gap: 10px;
                z-index: 1001;
                animation: slideIn 0.3s ease-out;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                max-width: 300px;
            }
            
            .notification-success {
                background-color: var(--primary-light);
                color: var(--primary-dark);
                border-left: 4px solid var(--primary-color);
            }
            
            .notification-error {
                background-color: var(--danger-light);
                color: #721c24;
                border-left: 4px solid var(--danger-color);
            }
            
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out forwards';
            
            // Add slideOut animation
            const slideOutStyle = document.createElement('style');
            slideOutStyle.textContent = `
                @keyframes slideOut {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(slideOutStyle);
            
            setTimeout(() => {
                notification.remove();
                style.remove();
                slideOutStyle.remove();
            }, 300);
        }, 3000);
    }
    
    // Save todos to localStorage
    saveToStorage() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }
    
    // Load todos from localStorage
    loadFromStorage() {
        const savedTodos = localStorage.getItem('todos');
        
        if (savedTodos) {
            try {
                return JSON.parse(savedTodos);
            } catch (error) {
                console.error('Error loading todos from storage:', error);
                return [];
            }
        }
        
        return [];
    }
    
    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme');
    const themeToggle = document.getElementById('theme-toggle');
    const icon = themeToggle.querySelector('i');
    
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    }
    
    // Create and initialize the app
    window.todoApp = new TodoApp();
});