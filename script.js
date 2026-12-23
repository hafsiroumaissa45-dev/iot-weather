// Relative paths only (no localhost) so it works once deployed.
const fmt = (d) => new Date(d).toLocaleString();

const tempEl = document.getElementById("temp");
const humEl = document.getElementById("hum");
const timeEl = document.getElementById("time");
const statusEl = document.getElementById("status");
const fetchBtn = document.getElementById("fetch-btn");
const last24Body = document.getElementById("last24-body");
const allBody = document.getElementById("all-body");

function setStatus(text, type) {
  statusEl.textContent = text;
  statusEl.className = type || "";
}

async function loadCurrent() {
  const res = await fetch("/api/readings/current");
  if (!res.ok) {
    tempEl.textContent = "--";
    humEl.textContent = "--";
    timeEl.textContent = "No reading yet";
    return;
  }
  const r = await res.json();
  tempEl.textContent = r.temperature;
  humEl.textContent = r.humidity;
  timeEl.textContent = "Measured on " + fmt(r.timestamp);
}

async function loadLast24() {
  const res = await fetch("/api/readings/last24");
  const readings = await res.json();
  last24Body.innerHTML = readings.length
    ? readings.map((r) => `<tr><td>${fmt(r.timestamp)}</td><td>${r.temperature}</td><td>${r.humidity}</td></tr>`).join("")
    : `<tr><td colspan="3">No readings in the last 24 hours</td></tr>`;
}

async function loadAll() {
  const res = await fetch("/api/readings");
  const readings = await res.json();
  allBody.innerHTML = "";
  if (!readings.length) {
    allBody.innerHTML = `<tr><td colspan="4">No readings stored</td></tr>`;
    return;
  }
  readings.forEach((r) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${fmt(r.timestamp)}</td><td>${r.temperature}</td><td>${r.humidity}</td>
      <td><button class="danger">Delete</button></td>`;
    tr.querySelector("button").addEventListener("click", () => deleteReading(r._id));
    allBody.appendChild(tr);
  });
}

async function refreshAll() {
  await Promise.all([loadCurrent(), loadLast24(), loadAll()]);
}

fetchBtn.addEventListener("click", async () => {
  fetchBtn.disabled = true;
  setStatus("Fetching...", "");
  try {
    const res = await fetch("/api/readings/fetch-now", { method: "POST" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Error");
    setStatus("New reading stored.", "ok");
    await refreshAll();
  } catch (err) {
    setStatus(err.message, "error");
  } finally {
    fetchBtn.disabled = false;
  }
});

async function deleteReading(id) {
  if (!confirm("Delete this reading?")) return;
  const res = await fetch("/api/readings/" + id, { method: "DELETE" });
  if (res.ok) refreshAll();
}

refreshAll();
