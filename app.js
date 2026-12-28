const STORAGE_KEY = "small-projects.todos";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const counter = document.getElementById("counter");
const emptyState = document.getElementById("empty-state");
const filterButtons = document.querySelectorAll(".filter");
const clearDoneButton = document.getElementById("clear-done");

let todos = loadTodos();
let filter = "all";

function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function render() {
  const visible = todos.filter((todo) => {
    if (filter === "active") return !todo.done;
    if (filter === "done") return todo.done;
    return true;
  });

  list.innerHTML = "";
  visible.forEach((todo) => {
    const item = document.createElement("li");
    item.className = todo.done ? "todo done" : "todo";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.setAttribute(
      "aria-label",
      `Mark "${todo.text}" as ${todo.done ? "not done" : "done"}`
    );
    checkbox.addEventListener("change", () => toggleTodo(todo.id));

    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = todo.text;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "delete";
    remove.setAttribute("aria-label", `Delete "${todo.text}"`);
    remove.textContent = "×";
    remove.addEventListener("click", () => deleteTodo(todo.id));

    item.append(checkbox, text, remove);
    list.appendChild(item);
  });

  const remaining = todos.filter((todo) => !todo.done).length;
  counter.textContent = `${remaining} of ${todos.length} left`;
  document.title = remaining > 0 ? `(${remaining}) To-Do List` : "To-Do List";
  clearDoneButton.hidden = !todos.some((todo) => todo.done);

  emptyState.hidden = visible.length > 0;
  emptyState.textContent =
    todos.length === 0
      ? "Nothing here yet. Add your first task above."
      : "No tasks match this filter.";

  filterButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === filter);
  });
}

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

function addTodo(text) {
  todos.unshift({ id: createId(), text, done: false });
  saveTodos();
  render();
}

function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, done: !todo.done } : todo
  );
  saveTodos();
  render();
}

function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  render();
}

function clearDone() {
  todos = todos.filter((todo) => !todo.done);
  saveTodos();
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  addTodo(text);
  input.value = "";
  input.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filter = button.dataset.filter;
    render();
  });
});

clearDoneButton.addEventListener("click", clearDone);

render();
