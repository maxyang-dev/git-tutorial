(function () {
  "use strict";

  const STORAGE_KEY = "todo-app-items";
  const FILTER_ALL = "all";
  const FILTER_ACTIVE = "active";
  const FILTER_COMPLETED = "completed";

  let todos = [];
  let currentFilter = FILTER_ALL;

  const elements = {
    addForm: document.getElementById("addForm"),
    todoInput: document.getElementById("todoInput"),
    todoList: document.getElementById("todoList"),
    footer: document.getElementById("footer"),
    count: document.getElementById("count"),
    clearCompleted: document.getElementById("clearCompleted"),
  };

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      todos = raw ? JSON.parse(raw) : [];
    } catch (e) {
      todos = [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function generateId() {
    return "id_" + Date.now() + "_" + Math.random().toString(36).slice(2, 9);
  }

  function getFilteredTodos() {
    if (currentFilter === FILTER_ACTIVE) {
      return todos.filter(function (t) {
        return !t.completed;
      });
    }
    if (currentFilter === FILTER_COMPLETED) {
      return todos.filter(function (t) {
        return t.completed;
      });
    }
    return todos.slice();
  }

  function renderTodoItem(todo) {
    const li = document.createElement("li");
    li.className = "todo-item" + (todo.completed ? " completed" : "");
    li.dataset.id = todo.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = todo.completed;
    checkbox.setAttribute("aria-label", "标记完成");

    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = todo.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "todo-delete";
    deleteBtn.textContent = "删除";
    deleteBtn.setAttribute("aria-label", "删除此项");

    checkbox.addEventListener("change", function () {
      toggleTodo(todo.id);
    });

    deleteBtn.addEventListener("click", function () {
      removeTodo(todo.id);
    });

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);
    return li;
  }

  function render() {
    const filtered = getFilteredTodos();
    elements.todoList.innerHTML = "";

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent =
        currentFilter === FILTER_ALL
          ? "暂无待办，添加一项吧"
          : currentFilter === FILTER_ACTIVE
            ? "没有未完成项"
            : "没有已完成项";
      elements.todoList.appendChild(empty);
    } else {
      filtered.forEach(function (todo) {
        elements.todoList.appendChild(renderTodoItem(todo));
      });
    }

    const activeCount = todos.filter(function (t) {
      return !t.completed;
    }).length;
    elements.count.textContent = activeCount + " 项待办";
    elements.footer.classList.toggle("hidden", todos.length === 0);

    const hasCompleted = todos.some(function (t) {
      return t.completed;
    });
    elements.clearCompleted.classList.toggle("hidden", !hasCompleted);
  }

  function setFilter(filter) {
    currentFilter = filter;
    document.querySelectorAll(".filter").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.filter === filter);
    });
    render();
  }

  function addTodo(text) {
    const trimmed = (text || "").trim();
    if (!trimmed) return;
    todos.push({
      id: generateId(),
      text: trimmed,
      completed: false,
    });
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    const todo = todos.find(function (t) {
      return t.id === id;
    });
    if (todo) {
      todo.completed = !todo.completed;
      saveTodos();
      render();
    }
  }

  function removeTodo(id) {
    todos = todos.filter(function (t) {
      return t.id !== id;
    });
    saveTodos();
    render();
  }

  function clearCompleted() {
    todos = todos.filter(function (t) {
      return !t.completed;
    });
    saveTodos();
    render();
  }

  elements.addForm.addEventListener("submit", function (e) {
    e.preventDefault();
    addTodo(elements.todoInput.value);
    elements.todoInput.value = "";
    elements.todoInput.focus();
  });

  elements.clearCompleted.addEventListener("click", clearCompleted);

  document.querySelectorAll(".filter").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setFilter(btn.dataset.filter);
    });
  });

  loadTodos();
  render();
})();
