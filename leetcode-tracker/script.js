const STORAGE_KEY = "leetcode-tracker-submissions";

const initialSubmissions = [
  { id: crypto.randomUUID(), title: "Two Sum", difficulty: "Easy", status: "Accepted", date: "2026-08-01" },
  { id: crypto.randomUUID(), title: "Longest Substring Without Repeating Characters", difficulty: "Medium", status: "Accepted", date: "2026-08-02" },
  { id: crypto.randomUUID(), title: "Median of Two Sorted Arrays", difficulty: "Hard", status: "Reviewing", date: "2026-08-03" },
];

let submissions = loadSubmissions();

const form = document.getElementById("submissionForm");
const submissionList = document.getElementById("submissionList");
const totalCount = document.getElementById("totalCount");
const easyCount = document.getElementById("easyCount");
const mediumCount = document.getElementById("mediumCount");
const hardCount = document.getElementById("hardCount");
const resultsSummary = document.getElementById("resultsSummary");
const searchInput = document.getElementById("searchInput");
const filterDifficulty = document.getElementById("filterDifficulty");
const filterStatus = document.getElementById("filterStatus");

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const newSubmission = {
    id: crypto.randomUUID(),
    title: document.getElementById("title").value.trim(),
    difficulty: document.getElementById("difficulty").value,
    status: document.getElementById("status").value,
    date: document.getElementById("date").value,
  };

  submissions = [newSubmission, ...submissions];
  saveSubmissions();
  form.reset();
  render();
});

[searchInput, filterDifficulty, filterStatus].forEach((element) => {
  element.addEventListener("input", render);
  element.addEventListener("change", render);
});

function loadSubmissions() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return initialSubmissions;
  }

  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.length ? parsed : initialSubmissions;
  } catch {
    return initialSubmissions;
  }
}

function saveSubmissions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
}

function render() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const difficultyFilter = filterDifficulty.value;
  const statusFilter = filterStatus.value;

  const filtered = submissions.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm);
    const matchesDifficulty = difficultyFilter === "All" || item.difficulty === difficultyFilter;
    const matchesStatus = statusFilter === "All" || item.status === statusFilter;
    return matchesSearch && matchesDifficulty && matchesStatus;
  });

  renderStats();
  renderList(filtered);
}

function renderStats() {
  const total = submissions.length;
  const easy = submissions.filter((item) => item.difficulty === "Easy").length;
  const medium = submissions.filter((item) => item.difficulty === "Medium").length;
  const hard = submissions.filter((item) => item.difficulty === "Hard").length;

  totalCount.textContent = total;
  easyCount.textContent = easy;
  mediumCount.textContent = medium;
  hardCount.textContent = hard;
}

function renderList(items) {
  if (!items.length) {
    submissionList.innerHTML = '<div class="empty-state">No submissions match that filter yet.</div>';
    resultsSummary.textContent = "No matching entries.";
    return;
  }

  resultsSummary.textContent = `Showing ${items.length} of ${submissions.length} entries.`;
  submissionList.innerHTML = items
    .map(
      (item) => `
        <article class="submission-card">
          <div>
            <h3>${item.title}</h3>
            <div class="meta-row">
              <span class="badge ${item.difficulty.toLowerCase()}">${item.difficulty}</span>
              <span class="badge status">${item.status}</span>
            </div>
          </div>
          <div class="meta-row">
            <span>${formatDate(item.date)}</span>
          </div>
        </article>
      `
    )
    .join("");
}

function formatDate(value) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

render();
