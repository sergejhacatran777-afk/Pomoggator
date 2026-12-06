(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const STORAGE_KEY = "pomogator_data_v1";
  const emptyData = { tasks: [], money: [], habits: [], notes: [] };
  let data = { ...emptyData };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === "object") data = { ...emptyData, ...saved };
  } catch (error) { console.warn("Не удалось прочитать сохранённые данные", error); }

  const pageInfo = {
    home: ["Добро пожаловать! 👋", "Всё важное — в одном месте"],
    tasks: ["Мои задачи", "Планируй и выполняй"],
    finance: ["Мои финансы", "Следи за своими доходами и расходами"],
    habits: ["Мои привычки", "Маленькие шаги каждый день"],
    notes: ["Мои заметки", "Записывай всё важное"],
    calculator: ["Калькулятор", "Быстрые расчёты"]
  };
  const tips = [
    "Начинай с самой важной задачи.", "Планируй день заранее.",
    "Небольшие шаги ведут к большим результатам.", "Не забывай делать перерывы.",
    "Записывай идеи, чтобы не потерять их.", "Сначала сделай важное, потом приятное.",
    "Порядок вокруг помогает сосредоточиться."
  ];
  const todayKey = () => new Date().toLocaleDateString("sv-SE");
  const todayText = () => new Date().toLocaleDateString("ru-RU");
  const money = n => new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(n) + " ₽";
  const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const makeId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
    catch (error) { showToast("Не удалось сохранить данные в браузере."); }
  }
  let toastTimer;
  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.style.display = "block";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.style.display = "none"; }, 2300);
  }
  function navigate(page) {
    if (!pageInfo[page]) return;
    document.querySelectorAll(".page").forEach(section => {
      section.classList.toggle("active", section.id === `page-${page}`);
    });
    document.querySelectorAll("[data-page]").forEach(button => {
      button.classList.toggle("active", button.dataset.page === page);
    });
    $("pageTitle").textContent = pageInfo[page][0];
    $("pageSubtitle").textContent = pageInfo[page][1];
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  document.querySelectorAll("[data-page]").forEach(button =>
    button.addEventListener("click", () => navigate(button.dataset.page))
  );
  document.querySelectorAll("[data-go]").forEach(button =>
    button.addEventListener("click", () => navigate(button.dataset.go))
  );

  function renderTasks() {
    const completed = data.tasks.filter(task => task.done).length;
    const percent = data.tasks.length ? Math.round(completed / data.tasks.length * 100) : 0;
    $("homeTasks").textContent = completed;
    $("taskCount").textContent = data.tasks.length;
    $("progressText").textContent = percent + "%";
    $("homeProgress").style.width = percent + "%";
    const taskHTML = task => `
      <div class="entry ${task.done ? "done" : ""}">
        <input type="checkbox" data-task-check="${task.id}" ${task.done ? "checked" : ""} aria-label="Отметить задачу">
        <span class="grow">${escapeHTML(task.name)}</span>
        <span class="tag">${escapeHTML(task.priority)}</span>
        <button class="delete-button" data-task-delete="${task.id}" aria-label="Удалить задачу">×</button>
      </div>`;
    $("taskList").innerHTML = data.tasks.length
      ? data.tasks.map(taskHTML).join("")
      : '<div class="empty">Пока нет задач. Добавь первую! ✨</div>';
    $("homeTaskList").innerHTML = data.tasks.length
      ? data.tasks.slice(0, 4).map(taskHTML).join("")
      : '<div class="empty">Пока нет задач. Всё свободно!</div>';
  }

  function renderMoney() {
    const income = data.money.filter(item => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
    const expenses = data.money.filter(item => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
    const balance = income - expenses;
    $("incomeTotal").textContent = money(income);
    $("expenseTotal").textContent = money(expenses);
    $("financeBalance").textContent = money(balance);
    $("homeBalance").textContent = money(balance);
    $("moneyList").innerHTML = data.money.length
      ? [...data.money].reverse().slice(0, 30).map(item => `
        <div class="entry">
          <span>${item.type === "income" ? "🟢" : "🟠"}</span>
          <span class="grow"><strong>${escapeHTML(item.desc)}</strong><br><span class="muted">${escapeHTML(item.date)}</span></span>
          <strong class="${item.type === "income" ? "positive" : "negative"}">${item.type === "income" ? "+" : "−"}${money(item.amount)}</strong>
          <button class="delete-button" data-money-delete="${item.id}" aria-label="Удалить операцию">×</button>
        </div>`).join("")
      : '<div class="empty">Операций пока нет</div>';
  }

  function renderHabits() {
    const completed = data.habits.filter(habit => habit.done === todayKey()).length;
    const percent = data.habits.length ? Math.round(completed / data.habits.length * 100) : 0;
    $("homeHabits").textContent = percent + "%";
    $("habitProgressText").textContent = percent + "%";
    $("habitProgress").style.width = percent + "%";
    $("habitList").innerHTML = data.habits.length
      ? data.habits.map(habit => `
        <div class="entry">
          <input type="checkbox" data-habit-check="${habit.id}" ${habit.done === todayKey() ? "checked" : ""} aria-label="Отметить привычку">
          <span class="grow">${escapeHTML(habit.name)}</span>
          <button class="delete-button" data-habit-delete="${habit.id}" aria-label="Удалить привычку">×</button>
        </div>`).join("")
      : '<div class="empty">Добавь свою первую привычку 🌱</div>';
  }

  function renderNotes() {
    $("noteList").innerHTML = data.notes.length
      ? [...data.notes].reverse().map(note => `
        <article class="note">
          <div class="card-heading"><h3>${escapeHTML(note.title)}</h3>
            <button class="delete-button" data-note-delete="${note.id}" aria-label="Удалить заметку">×</button></div>
          <p>${escapeHTML(note.text)}</p><span class="muted">${escapeHTML(note.date)}</span>
        </article>`).join("")
      : '<div class="empty">Здесь пока пусто. Создай первую заметку!</div>';
  }

  function render() { renderTasks(); renderMoney(); renderHabits(); renderNotes(); }
  $("todayDate").textContent = new Date().toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  $("year").textContent = new Date().getFullYear();
  const tip = tips[new Date().getDate() % tips.length];
  $("sidebarTip").textContent = tip;
  $("mainTip").textContent = tip;

  $("taskForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("taskInput").value.trim();
    if (!name) return;
    data.tasks.push({ id: makeId(), name, priority: $("taskPriority").value, done: false });
    $("taskInput").value = "";
    save(); render(); showToast("Задача добавлена!");
  });

  $("moneyForm").addEventListener("submit", event => {
    event.preventDefault();
    const amount = Number($("moneyAmount").value);
    const desc = $("moneyDesc").value.trim();
    if (!Number.isFinite(amount) || amount <= 0 || !desc) return showToast("Проверь сумму и описание.");
    data.money.push({ id: makeId(), type: $("moneyType").value, amount, desc, date: todayText() });
    $("moneyAmount").value = ""; $("moneyDesc").value = "";
    save(); render(); showToast("Операция добавлена!");
  });

  $("habitForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("habitInput").value.trim();
    if (!name) return;
    data.habits.push({ id: makeId(), name, done: "" });
    $("habitInput").value = "";
    save(); render(); showToast("Привычка добавлена!");
  });

  $("noteForm").addEventListener("submit", event => {
    event.preventDefault();
    const title = $("noteTitle").value.trim();
    const text = $("noteText").value.trim();
    if (!title || !text) return;
    data.notes.push({ id: makeId(), title, text, date: todayText() });
    $("noteTitle").value = ""; $("noteText").value = "";
    save(); render(); showToast("Заметка сохранена!");
  });

  document.addEventListener("change", event => {
    const target = event.target;
    if (target.matches("[data-task-check]")) {
      const task = data.tasks.find(item => item.id === target.dataset.taskCheck);
      if (task) task.done = target.checked;
      save(); render();
    }
    if (target.matches("[data-habit-check]")) {
      const habit = data.habits.find(item => item.id === target.dataset.habitCheck);
      if (habit) habit.done = target.checked ? todayKey() : "";
      save(); render();
    }
  });

  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    const actions = [
      ["taskDelete", "task-delete", "tasks", "Задача удалена."],
      ["moneyDelete", "money-delete", "money", "Операция удалена."],
      ["habitDelete", "habit-delete", "habits", "Привычка удалена."],
      ["noteDelete", "note-delete", "notes", "Заметка удалена."]
    ];
    for (const [unused, attribute, collection, message] of actions) {
      const id = button.dataset[attribute.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())];
      if (id) {
        data[collection] = data[collection].filter(item => item.id !== id);
        save(); render(); showToast(message); break;
      }
    }
  });

  let expression = "";
  function updateDisplay() { $("calcDisplay").textContent = expression || "0"; }
  $("calcKeys").addEventListener("click", event => {
    const button = event.target.closest("[data-key]");
    if (!button) return;
    const key = button.dataset.key;
    if (key === "clear") expression = "";
    else if (key === "back") expression = expression.slice(0, -1);
    else if (key === "=") {
      if (!expression) return;
      try {
        if (!/^[0-9+\-*/().\s]+$/.test(expression)) throw new Error("Invalid");
        const result = Function('"use strict"; return (' + expression + ')')();
        if (typeof result !== "number" || !Number.isFinite(result)) throw new Error("Invalid");
        expression = String(Math.round((result + Number.EPSILON) * 1e10) / 1e10);
      } catch { expression = "Ошибка"; }
    } else {
      if (expression === "Ошибка") expression = "";
      expression += key;
    }
    updateDisplay();
  });

  render();
})();
