const form = document.querySelector("#search-form");
const input = document.querySelector("#url-input");
const searchButton = document.querySelector("#search-button");
const results = document.querySelector("#results");
const welcome = document.querySelector("#welcome-state");
const loading = document.querySelector("#loading-state");
const errorState = document.querySelector("#error-state");
const errorMessage = document.querySelector("#error-message");
const yearList = document.querySelector("#year-list");
const snapshotList = document.querySelector("#snapshot-list");
const resultTitle = document.querySelector("#result-title");
const resultSubtitle = document.querySelector("#result-subtitle");
const snapshotCount = document.querySelector("#snapshot-count");
const selectedYearTitle = document.querySelector("#selected-year-title");
const snapshotMonthCount = document.querySelector("#snapshot-month-count");
const retryButton = document.querySelector("#retry-button");

let currentSnapshots = [];
let currentUrl = "";
let selectedYear = "";

function showState(state) {
  results.classList.toggle("hidden", state !== "results");
  welcome.classList.toggle("hidden", state !== "welcome");
  loading.classList.toggle("hidden", state !== "loading");
  errorState.classList.toggle("hidden", state !== "error");
}

function prettyDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    day: "numeric", month: "short", year: "numeric"
  });
}

function getYears(snapshots) {
  return [...new Set(snapshots.map((item) => item.year))].sort();
}

function renderYears() {
  yearList.innerHTML = "";
  const years = getYears(currentSnapshots);
  years.forEach((year) => {
    const button = document.createElement("button");
    button.className = `year-button${year === selectedYear ? " active" : ""}`;
    button.type = "button";
    button.textContent = year;
    button.addEventListener("click", () => {
      selectedYear = year;
      renderYears();
      renderSnapshots();
    });
    yearList.appendChild(button);
  });
}

function renderSnapshots() {
  const items = currentSnapshots.filter((item) => item.year === selectedYear);
  selectedYearTitle.textContent = `Moments from ${selectedYear}`;
  snapshotMonthCount.textContent = `${items.length} CAPTURE${items.length === 1 ? "" : "S"}`;
  snapshotList.innerHTML = "";

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "snapshot-card";

    const date = document.createElement("div");
    date.className = "snapshot-date";
    date.textContent = prettyDate(item.date);

    const meta = document.createElement("div");
    meta.className = "snapshot-meta";
    meta.textContent = `${item.mime || "ARCHIVED PAGE"} · HTTP ${item.status || "200"}`;

    const actions = document.createElement("div");
    actions.className = "snapshot-actions";

    const open = document.createElement("a");
    open.className = "open-snapshot";
    open.href = item.archive_url;
    open.target = "_blank";
    open.rel = "noopener noreferrer";
    open.textContent = "Open snapshot ↗";

    const copy = document.createElement("button");
    copy.className = "copy-snapshot";
    copy.type = "button";
    copy.textContent = "Copy link";
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(item.archive_url);
        copy.textContent = "Copied ✓";
      } catch {
        copy.textContent = "Copy unavailable";
      }
    });

    actions.append(open, copy);
    card.append(date, meta, actions);
    snapshotList.appendChild(card);
  });
}

async function searchArchive(url) {
  currentUrl = url.trim();
  if (!currentUrl) {
    input.focus();
    return;
  }

  showState("loading");
  searchButton.disabled = true;
  searchButton.querySelector("span:first-child").textContent = "Searching...";

  try {
    const response = await fetch(`/api/snapshots?url=${encodeURIComponent(currentUrl)}`);
    const data = await response.json();

    if (!response.ok) throw new Error(data.error || "The archive search failed.");
    currentSnapshots = data.snapshots || [];

    if (currentSnapshots.length === 0) {
      throw new Error(data.message || "No archived snapshots were found for this address.");
    }

    const years = getYears(currentSnapshots);
    selectedYear = years[years.length - 1];
    resultTitle.textContent = "A journey through time";
    resultSubtitle.textContent = data.url;
    snapshotCount.textContent = `${currentSnapshots.length} SNAPSHOTS · ${years.length} YEARS`;
    renderYears();
    renderSnapshots();
    showState("results");
  } catch (error) {
    errorMessage.textContent = error.message || "Something went wrong. Please try again.";
    showState("error");
  } finally {
    searchButton.disabled = false;
    searchButton.querySelector("span:first-child").textContent = "Explore history";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchArchive(input.value);
});

document.querySelectorAll(".example").forEach((button) => {
  button.addEventListener("click", () => {
    input.value = button.dataset.url;
    searchArchive(button.dataset.url);
  });
});

retryButton.addEventListener("click", () => searchArchive(currentUrl));
