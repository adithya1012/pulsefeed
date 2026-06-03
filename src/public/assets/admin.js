function formatBytes(bytes) {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = Number(bytes || 0);
  let index = 0;

  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index += 1;
  }

  return `${value.toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleString();
}

function showAuthenticated(summary) {
  document.getElementById("login-panel").classList.add("hidden");
  document.getElementById("summary-panel").classList.remove("hidden");

  document.getElementById("total-videos").textContent = String(summary.totalVideos);
  document.getElementById("total-storage").textContent = formatBytes(summary.totalStorageBytes);

  const list = document.getElementById("recent-uploads");
  list.innerHTML = "";

  if (!summary.recentUploads.length) {
    const item = document.createElement("li");
    item.textContent = "No uploads yet.";
    list.appendChild(item);
    return;
  }

  for (const upload of summary.recentUploads) {
    const item = document.createElement("li");
    item.textContent = `${upload.title} — ${formatDate(upload.createdAt)} — ${formatBytes(upload.size)}`;
    list.appendChild(item);
  }
}

async function loadSummary() {
  const response = await fetch("/api/admin/summary");
  if (response.status === 401) {
    return;
  }

  const summary = await response.json();
  showAuthenticated(summary);
}

async function login(username, password) {
  const response = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  if (response.status !== 200) {
    throw new Error("invalid");
  }

  return loadSummary();
}

async function logout() {
  await fetch("/api/admin/logout", { method: "POST" });
  location.reload();
}

document.getElementById("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const error = document.getElementById("login-error");

  try {
    await login(form.get("username"), form.get("password"));
    error.textContent = "";
  } catch {
    error.textContent = "Invalid username or password.";
  }
});

document.getElementById("logout-button").addEventListener("click", () => {
  logout();
});

// TODO: replace env credential auth and add reports backend for production admin features.
loadSummary();
