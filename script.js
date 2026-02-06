let tasks = [];
let idCounter = 0;

function openTab(tab) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".tabs button").forEach(b => b.classList.remove("active"));
  document.getElementById(tab).classList.add("active");
  event.target.classList.add("active");
}

function addTask() {
  const name = taskInput.value.trim();
  const due = dueInput.value;

  if (!name || !due) return;

  tasks.push({
    id: idCounter++,
    name,
    due,
    created: Date.now(),
    status: "manager",
    timer: null
  });

  taskInput.value = "";
  dueInput.value = "";
  render();
}

function startTask(id) {
  const task = tasks.find(t => t.id === id);
  task.status = "progress";

  task.timer = setInterval(() => {
    if (remainingPercent(task) <= 0) {
      clearInterval(task.timer);
      task.status = "pending";
      render();
    }
  }, 1000);

  render();
}

function markDone(id) {
  const task = tasks.find(t => t.id === id);
  clearInterval(task.timer);
  task.status = "done";
  render();
}

function editTask(id) {
  const task = tasks.find(t => t.id === id);
  const newName = prompt("Edit task name", task.name);
  if (newName) task.name = newName;
  render();
}

function deleteTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task.timer) clearInterval(task.timer);
  tasks = tasks.filter(t => t.id !== id);
  render();
}

function remainingPercent(task) {
  const total = new Date(task.due) - task.created;
  const left = new Date(task.due) - Date.now();
  return Math.max(0, Math.min(100, (left / total) * 100));
}

function progressColor(p) {
  if (p > 50) return "#22c55e";
  if (p > 25) return "#facc15";
  return "#ef4444";
}

function statusText(status) {
  if (status === "manager") return "Not Started";
  if (status === "progress") return "In Progress";
  if (status === "pending") return "Pending";
  return "Completed";
}

function renderTask(task, buttons, showStatus = false) {
  const p = remainingPercent(task);

  return `
    <div class="task">
      <div class="task-header">
        <div>
          <b>${task.name}</b><br>
          <small>Due: ${new Date(task.due).toLocaleString()}</small>
          ${showStatus ? `<div class="status ${task.status}">${statusText(task.status)}</div>` : ""}
        </div>
        <div class="dropdown">
          <button>⋮</button>
          <div class="menu">${buttons}</div>
        </div>
      </div>

      <div class="progress-bar">
        <div class="progress" style="width:${p}%;background:${progressColor(p)}"></div>
      </div>
    </div>
  `;
}

function render() {
  manager.innerHTML = "";
  progress.innerHTML = "";
  pending.innerHTML = "";
  done.innerHTML = "";

  tasks.forEach(task => {
    
    manager.innerHTML += renderTask(task, `
      ${task.status === "manager" ? `<button onclick="startTask(${task.id})">Start</button>` : ""}
      ${task.status === "progress" ? `<button onclick="markDone(${task.id})">Done</button>` : ""}
      <button onclick="editTask(${task.id})">Edit</button>
      <button onclick="deleteTask(${task.id})">Delete</button>
    `, true);

   
    if (task.status === "progress") {
      progress.innerHTML += renderTask(task, `
        <button onclick="markDone(${task.id})">Done</button>
        <button onclick="editTask(${task.id})">Edit</button>
        <button onclick="deleteTask(${task.id})">Delete</button>
      `);
    }

    
    if (task.status === "pending") {
      pending.innerHTML += renderTask(task, `
        <button onclick="deleteTask(${task.id})">Delete</button>
      `);
    }

    
    if (task.status === "done") {
      done.innerHTML += renderTask(task, `
        <button onclick="editTask(${task.id})">Edit</button>
        <button onclick="deleteTask(${task.id})">Delete</button>
      `);
    }
  });
}

function fetchChennaiWeather() {
  fetch("https://api.open-meteo.com/v1/forecast?latitude=13.0827&longitude=80.2707&current_weather=true")
    .then(res => res.json())
    .then(data => {
      const w = data.current_weather;
      document.getElementById("chennaiWeather").innerHTML = `
        📍 Chennai<br>
        🌡️ ${w.temperature}°C | 💨 ${w.windspeed} km/h
      `;
    })
    .catch(err => console.error("Weather fetch error:", err));
}


fetchChennaiWeather();
setInterval(fetchChennaiWeather, 60000);


const threeCities = [
  { name: "Bangalore", lat: 12.9716, lon: 77.5946 },
  { name: "Hyderabad", lat: 17.3850, lon: 78.4867 },
  { name: "Vizag", lat: 17.6868, lon: 83.2185 }
];

function showThreeCitiesWeather() {
  const modal = document.getElementById("threeCitiesWeather");
  modal.innerHTML = "Loading...";

  Promise.all(threeCities.map(city =>
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true`)
      .then(res => res.json())
  )).then(results => {
    modal.innerHTML = results.map((data, i) => {
      const w = data.current_weather;
      return `
        <div class="city">
          <b>${threeCities[i].name}</b>
          🌡️ ${w.temperature}°C<br>
          💨 ${w.windspeed} km/h
        </div>
      `;
    }).join("");
  });
}


showThreeCitiesWeather();
async function fetchGitHubProfile() {
  const username = prompt("Enter GitHub username:");

  if (!username) {
    console.log("No username provided");
    return;
  }

  try {
    const response = await fetch(`https://api.github.com/users/${username}`);
    if (!response.ok) throw new Error("Failed to fetch GitHub profile");

    const data = await response.json();

    console.log("%c🐙 GitHub Profile", "color: #2563eb; font-size: 20px; font-weight: bold;");
    console.log("%cName: %c" + (data.name || "N/A"), "color: #94a3b8;", "color: #facc15; font-weight:bold;");
    console.log("%cUsername: %c" + data.login, "color: #94a3b8;", "color: #22c55e; font-weight:bold;");
    console.log("%cPublic Repos: %c" + data.public_repos, "color: #94a3b8;", "color: #38bdf8; font-weight:bold;");
    console.log("%cFollowers: %c" + data.followers, "color: #94a3b8;", "color: #f87171; font-weight:bold;");
    console.log("%cFollowing: %c" + data.following, "color: #94a3b8;", "color: #f472b6; font-weight:bold;");
    console.log("%cProfile URL: %c" + data.html_url, "color: #94a3b8;", "color: #22d3ee; font-weight:bold;");
    
    
    console.log("%c ", `font-size: 100px; background: url(${data.avatar_url}) no-repeat center/contain;`);

  } catch (error) {
    console.error("Error fetching GitHub profile:", error);
  }
}


fetchGitHubProfile();

