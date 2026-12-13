const STORAGE_KEY = "pinkTubeSavedVideos";

function getSelectedSite() {
  return document.querySelector('input[name="site"]:checked').value;
}

function buildSearchUrl(query) {
  const q = encodeURIComponent(query.trim());
  const site = getSelectedSite();

  switch (site) {
    case "pornhub":
      return `https://www.pornhub.com/video/search?search=${q}`;
    case "xvideos":
      return `https://www.xvideos.com/?k=${q}`;
    case "xnxx":
      return `https://www.xnxx.com/search/${q}`;
    case "google":
      return `https://www.google.com/search?q=${q}+porn+video&tbm=vid`;
    default:
      return `https://www.pornhub.com/video/search?search=${q}`;
  }
}

function doSearch(e) {
  e.preventDefault();
  const query = document.getElementById("query").value.trim();
  if (!query) return;

  const url = buildSearchUrl(query);
  const frame = document.getElementById("results-frame");
  const blocked = document.getElementById("embed-blocked");

  blocked.classList.add("hidden");
  frame.src = url;

  setTimeout(() => {
    blocked.classList.remove("hidden");
  }, 1800);
}

function openInNewTab() {
  const query = document.getElementById("query").value.trim();
  if (!query) {
    alert("Type something to search first");
    return;
  }
  window.open(buildSearchUrl(query), "_blank");
}

function forceOpen() {
  const query = document.getElementById("query").value.trim();
  if (query) {
    window.open(buildSearchUrl(query), "_blank");
  }
}

function loadEmbed(code = null) {
  let input = (code || document.getElementById("embedInput").value).trim();
  const container = document.getElementById("player-container");

  if (!input) {
    alert("Please paste a full iframe embed code first");
    return;
  }

  // Clean up common problems
  input = input.replace(/\\"/g, '"').replace(/\\'/g, "'");

  container.innerHTML = "";

  // Case 1: Full iframe code
  if (input.toLowerCase().includes("<iframe")) {
    // Extract just the iframe tag if extra text was copied
    const match = input.match(/<iframe[\s\S]*?<\/iframe>/i);
    if (match) {
      input = match[0];
    }

    container.innerHTML = input;

    const iframe = container.querySelector("iframe");
    if (iframe) {
      iframe.style.width = "100%";
      iframe.style.height = "100%";
      iframe.removeAttribute("width");
      iframe.removeAttribute("height");
      iframe.setAttribute("allowfullscreen", "true");
      iframe.setAttribute("allow", "autoplay; fullscreen; encrypted-media");
    }

    // Keep the cleaned code in the input
    if (!code) {
      document.getElementById("embedInput").value = input;
    }
    return;
  }

  // Case 2: Try to turn a normal Pornhub link into an embed
  if (input.includes("pornhub.com") && input.includes("viewkey=")) {
    const match = input.match(/viewkey=([a-zA-Z0-9]+)/);
    if (match) {
      const embedUrl = `https://www.pornhub.com/embed/${match[1]}`;
      const iframe = document.createElement("iframe");
      iframe.src = embedUrl;
      iframe.style.width = "100%";
      iframe.style.height = "100%";
      iframe.allowFullscreen = true;
      iframe.setAttribute("allow", "autoplay; fullscreen; encrypted-media");
      container.appendChild(iframe);
      return;
    }
  }

  // Failed
  container.innerHTML = `
    <div class="player-placeholder">
      <strong>Could not load video</strong><br><br>
      Most sites block embeds.<br>
      Please copy the full <code>&lt;iframe&gt;</code> embed code<br>
      from the video’s Share → Embed button.
    </div>
  `;
}

// ========== SAVE / LOAD ==========

function getSavedVideos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveVideos(videos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(videos));
  renderSavedList();
}

function saveCurrentVideo() {
  const code = document.getElementById("embedInput").value.trim();
  if (!code || !code.toLowerCase().includes("<iframe")) {
    alert("Load a video with a full iframe embed code first, then click Save.");
    return;
  }

  const title = prompt("Give this video a name:", "Saved Video " + (getSavedVideos().length + 1));
  if (title === null) return;

  const videos = getSavedVideos();
  videos.unshift({
    id: Date.now(),
    title: title.trim() || "Untitled",
    code: code
  });

  saveVideos(videos);
  alert("Video saved!");
}

function deleteVideo(id) {
  if (!confirm("Delete this saved video?")) return;
  const videos = getSavedVideos().filter(v => v.id !== id);
  saveVideos(videos);
}

function clearAll() {
  if (!confirm("Delete ALL saved videos?")) return;
  localStorage.removeItem(STORAGE_KEY);
  renderSavedList();
}

function renderSavedList() {
  const list = document.getElementById("savedList");
  const noMsg = document.getElementById("noSavedMsg");
  const videos = getSavedVideos();

  list.innerHTML = "";

  if (videos.length === 0) {
    noMsg.style.display = "block";
    return;
  }

  noMsg.style.display = "none";

  videos.forEach(video => {
    const item = document.createElement("div");
    item.className = "saved-item";
    item.innerHTML = `
      <div class="title">${escapeHtml(video.title)}</div>
      <div class="actions">
        <button class="btn-play" onclick="playSaved(${video.id})">Play</button>
        <button class="btn-delete" onclick="deleteVideo(${video.id})">Delete</button>
      </div>
    `;
    list.appendChild(item);
  });
}

function playSaved(id) {
  const video = getSavedVideos().find(v => v.id === id);
  if (video) {
    document.getElementById("embedInput").value = video.code;
    loadEmbed(video.code);
    document.getElementById("player-container").scrollIntoView({ behavior: "smooth" });
  }
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Event listeners
document.getElementById("searchForm").addEventListener("submit", doSearch);
document.getElementById("openNewTab").addEventListener("click", openInNewTab);
document.getElementById("forceOpen").addEventListener("click", forceOpen);
document.getElementById("loadEmbedBtn").addEventListener("click", () => loadEmbed());
document.getElementById("saveBtn").addEventListener("click", saveCurrentVideo);
document.getElementById("clearAllBtn").addEventListener("click", clearAll);

document.getElementById("embedInput").addEventListener("keydown", function (e) {
  if (e.key === "Enter") loadEmbed();
});

// Load saved videos when page opens
renderSavedList();
