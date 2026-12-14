(() => {
  const STORAGE_KEY = "quiet-plan-tasks-v1";
  const form = document.querySelector("#task-form");
  const input = document.querySelector("#task-input");
  const list = document.querySelector("#task-list");
  const empty = document.querySelector("#empty-state");
  const total = document.querySelector("#task-total");
  const progressCount = document.querySelector("#progress-count");
  const progressFill = document.querySelector("#progress-fill");
  const progressBar = document.querySelector("#progress-bar");
  const progressMessage = document.querySelector("#progress-message");
  const clearButton = document.querySelector("#clear-completed");
  const todayLabel = document.querySelector("#today-label");
  const filters = [...document.querySelectorAll(".filter")];
  let tasks = loadTasks();
  let activeFilter = "all";

  todayLabel.textContent = new Intl.DateTimeFormat("ru-RU", { weekday: "short", day: "numeric", month: "long" }).format(new Date());
  todayLabel.textContent = todayLabel.textContent.charAt(0).toUpperCase() + todayLabel.textContent.slice(1);

  function loadTasks() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(saved) ? saved.filter(task => task && typeof task.id === "string" && typeof task.text === "string" && typeof task.completed === "boolean") : [];
    } catch { return []; }
  }

  function saveTasks() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
    catch { /* The current session remains usable if storage is unavailable. */ }
  }

  function makeTask(text) {
    return { id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`, text, completed: false, createdAt: Date.now() };
  }

  function render() {
    const visible = tasks.filter(task => activeFilter === "all" || (activeFilter === "active" ? !task.completed : task.completed));
    list.replaceChildren(...visible.map(task => {
      const row = document.createElement("li");
      row.className = `task-item${task.completed ? " completed" : ""}`;
      const check = document.createElement("button");
      check.type = "button"; check.className = "check-button";
      check.setAttribute("aria-label", task.completed ? `Вернуть задачу «${task.text}» в план` : `Отметить задачу «${task.text}» выполненной`);
      check.setAttribute("aria-pressed", String(task.completed));
      check.innerHTML = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3.5 8.2 3 3 6-6.4" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      check.addEventListener("click", () => { task.completed = !task.completed; saveTasks(); render(); });
      const text = document.createElement("span"); text.className = "task-text"; text.textContent = task.text;
      const remove = document.createElement("button"); remove.type = "button"; remove.className = "delete-button";
      remove.setAttribute("aria-label", `Удалить задачу «${task.text}»`);
      remove.innerHTML = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 5h9m-8 0 .5 8h5l.5-8M6 5V3.5h4V5m-3 2v3.5m2-3.5v3.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      remove.addEventListener("click", () => { tasks = tasks.filter(item => item.id !== task.id); saveTasks(); render(); });
      row.append(check, text, remove);
      return row;
    }));

    const completed = tasks.filter(task => task.completed).length;
    const count = tasks.length;
    const percent = count ? Math.round(completed / count * 100) : 0;
    total.textContent = String(count);
    progressCount.textContent = `${completed} из ${count}`;
    progressFill.style.width = `${percent}%`;
    progressBar.setAttribute("aria-valuenow", String(percent));
    progressMessage.textContent = count && completed === count ? "Все задачи выполнены" : completed ? "Хороший темп — продолжайте" : "Каждый шаг имеет значение";
    empty.hidden = visible.length > 0;
    if (!visible.length && (count > 0 || activeFilter !== "all")) {
      empty.querySelector(".empty-title").textContent = activeFilter === "completed" ? "Выполненных задач пока нет" : activeFilter === "active" ? "Все задачи выполнены" : "План пока пуст";
      empty.querySelector(".empty-copy").innerHTML = activeFilter === "completed" ? "Отмеченные задачи появятся здесь." : activeFilter === "active" ? "Можно переходить к новым целям." : "Добавьте задачу, чтобы начать<br>планировать свой день.";
    }
    clearButton.hidden = completed === 0;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    tasks.unshift(makeTask(text));
    activeFilter = "all";
    filters.forEach(button => { const isActive = button.dataset.filter === activeFilter; button.classList.toggle("active", isActive); button.setAttribute("aria-pressed", String(isActive)); });
    saveTasks(); render(); form.reset(); input.focus();
  });

  filters.forEach(button => button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filters.forEach(item => { const isActive = item === button; item.classList.toggle("active", isActive); item.setAttribute("aria-pressed", String(isActive)); });
    render();
  }));

  clearButton.addEventListener("click", () => { tasks = tasks.filter(task => !task.completed); saveTasks(); render(); });
  render();
})();
