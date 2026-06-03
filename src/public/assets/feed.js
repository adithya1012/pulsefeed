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

async function renderFeed() {
  const status = document.getElementById("feed-status");
  const grid = document.getElementById("feed-grid");

  const response = await fetch("/api/videos");
  const videos = await response.json();

  if (!Array.isArray(videos) || videos.length === 0) {
    status.textContent = "No videos yet. Upload from the Pulse app to populate this feed.";
    return;
  }

  status.textContent = "";

  for (const video of videos) {
    const card = document.createElement("article");
    card.className = "card";

    card.innerHTML = `
      <video controls preload="metadata" src="${video.src}"></video>
      <h2>${video.title}</h2>
      <p>${formatDate(video.createdAt)}</p>
      <p>${formatBytes(video.size)}</p>
    `;

    grid.appendChild(card);
  }
}

renderFeed().catch(() => {
  const status = document.getElementById("feed-status");
  status.textContent = "Unable to load the feed right now.";
});
