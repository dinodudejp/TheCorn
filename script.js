function getSelectedSite() {
  return document.querySelector('input[name="site"]:checked').value;
}

function buildSearchUrl(query) {
  const q = encodeURIComponent(query.trim());
  const site = getSelectedSite();

  switch (site) {
    case 'pornhub':
      return `https://www.pornhub.com/video/search?search=${q}`;
    case 'xvideos':
      return `https://www.xvideos.com/?k=${q}`;
    case 'xnxx':
      return `https://www.xnxx.com/search/${q}`;
    case 'google':
      return `https://www.google.com/search?q=${q}+porn+video&tbm=vid`;
    default:
      return `https://www.pornhub.com/video/search?search=${q}`;
  }
}

function doSearch(e) {
  e.preventDefault();
  const query = document.getElementById('query').value.trim();
  if (!query) return;

  const url = buildSearchUrl(query);
  document.getElementById('results-frame').src = url;
}

function openInNewTab() {
  const query = document.getElementById('query').value.trim();
  if (!query) {
    alert('Type something to search first');
    return;
  }
  window.open(buildSearchUrl(query), '_blank');
}

function loadEmbed() {
  const input = document.getElementById('embedInput').value.trim();
  const container = document.getElementById('player-container');

  if (!input) {
    alert('Paste a URL or embed code first');
    return;
  }

  // Clear previous content
  container.innerHTML = '';

  // Case 1: full iframe embed code
  if (input.toLowerCase().includes('<iframe')) {
    container.innerHTML = input;
    const iframe = container.querySelector('iframe');
    if (iframe) {
      iframe.style.width = '100%';
      iframe.style.height = '100%';
      iframe.removeAttribute('width');
      iframe.removeAttribute('height');
    }
    return;
  }

  // Case 2: try to convert common tube URLs into embeds
  let embedUrl = null;

  // Pornhub
  if (input.includes('pornhub.com') && input.includes('viewkey=')) {
    const key = input.match(/viewkey=([a-zA-Z0-9]+)/)?.[1];
    if (key) embedUrl = `https://www.pornhub.com/embed/${key}`;
  }
  // Generic fallback
  else {
    embedUrl = input;
  }

  if (embedUrl) {
    const iframe = document.createElement('iframe');
    iframe.src = embedUrl;
    iframe.allowFullscreen = true;
    iframe.allow = 'autoplay; fullscreen';
    container.appendChild(iframe);
  } else {
    container.innerHTML = `
      <div class="player-placeholder">
        Could not create embed from that URL
      </div>
    `;
  }
}

// Event listeners
document.getElementById('searchForm').addEventListener('submit', doSearch);
document.getElementById('openNewTab').addEventListener('click', openInNewTab);
document.getElementById('loadEmbedBtn').addEventListener('click', loadEmbed);

document.getElementById('embedInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') loadEmbed();
});
