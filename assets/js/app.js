import * as store from "./store.js";
import { LEAVE_TYPES, TASK_STATUS, ATT_STATUS } from "./store.js";
import { donut, bars } from "./charts.js";

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const PRIO = { high: { label: "High", color: "#ef4444" }, medium: { label: "Medium", color: "#f59e0b" }, low: { label: "Low", color: "#22c55e" } };
const DEPT_COLORS = ["#6366f1", "#06b6d4", "#22c55e", "#f59e0b", "#ec4899", "#8b5cf6", "#14b8a6", "#ef4444"];
const initials = (n) => (n || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const empName = (id) => store.getEmployee(id)?.name || "Unknown";
const fmtDate = (iso) => iso ? new Date(iso + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "—";

let route = "dashboard";
let teamQ = "", teamDept = "all", taskFilter = "all";

// ---------- toast ----------
function toast(msg, kind = "ok") { const t = document.createElement("div"); t.className = `toast ${kind}`; t.textContent = msg; $("#toast-host").appendChild(t); setTimeout(() => { t.classList.add("hide"); setTimeout(() => t.remove(), 300); }, 2000); }

// ---------- modal ----------
const overlay = $("#modal-overlay");
function openModal(title, body) { $("#modal-title").textContent = title; $("#modal-body").innerHTML = body; overlay.hidden = false; const f = $("#modal-body input, #modal-body select, #modal-body textarea"); if (f) setTimeout(() => f.focus(), 30); }
function closeModal() { overlay.hidden = true; }
$("#modal-close").addEventListener("click", closeModal);
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
const val = (id) => { const e = $("#" + id); return e ? e.value.trim() : ""; };
const field = (id, label, value = "", type = "text") => `<label class="field"><span>${label}</span><input id="${id}" type="${type}" value="${esc(value)}" /></label>`;
const deptOptions = (sel) => store.getDepartments().map((d) => `<option ${d === sel ? "selected" : ""}>${esc(d)}</option>`).join("");
const empOptions = (sel) => store.getEmployees().map((e) => `<option value="${e.id}" ${e.id === sel ? "selected" : ""}>${esc(e.name)}</option>`).join("");

// ---------- forms ----------
function employeeForm(e = {}) {
  openModal(e.id ? "Edit employee" : "Add employee", `
    ${field("f-name", "Full name *", e.name)}
    <div class="row2">${field("f-role", "Role", e.role)}<label class="field"><span>Department</span><select id="f-dept">${deptOptions(e.dept)}</select></label></div>
    <div class="row2">${field("f-email", "Email", e.email, "email")}${field("f-phone", "Phone", e.phone)}</div>
    ${field("f-joined", "Joined", e.joinedAt || store.todayISO(), "date")}
    <div class="modal-actions">${e.id ? `<button class="btn btn-danger" id="f-del">Delete</button>` : ""}<button class="btn btn-primary" id="f-save">Save</button></div>`);
  $("#f-save").addEventListener("click", () => {
    const name = val("f-name"); if (!name) { toast("Name is required", "err"); return; }
    const data = { name, role: val("f-role"), dept: val("f-dept"), email: val("f-email"), phone: val("f-phone"), joinedAt: val("f-joined") };
    if (e.id) { store.updateEmployee(e.id, data); toast("Employee updated"); } else { store.addEmployee(data); toast("Employee added"); }
    closeModal();
  });
  if (e.id) $("#f-del").addEventListener("click", () => { if (confirm("Remove this employee and their records?")) { store.deleteEmployee(e.id); toast("Removed"); closeModal(); } });
}

function leaveForm() {
  if (!store.getEmployees().length) { toast("Add an employee first", "err"); return; }
  openModal("Request leave", `
    <label class="field"><span>Employee</span><select id="f-emp">${empOptions()}</select></label>
    <div class="row2"><label class="field"><span>Type</span><select id="f-type">${LEAVE_TYPES.map((x) => `<option>${x}</option>`).join("")}</select></label>${field("f-from", "From", store.todayISO(), "date")}</div>
    ${field("f-to", "To", store.todayISO(), "date")}
    <label class="field"><span>Reason</span><textarea id="f-reason" rows="2"></textarea></label>
    <div class="modal-actions"><button class="btn btn-primary" id="f-save">Submit</button></div>`);
  $("#f-save").addEventListener("click", () => {
    store.addLeave({ empId: val("f-emp"), type: val("f-type"), from: val("f-from"), to: val("f-to"), reason: val("f-reason") });
    toast("Leave requested"); closeModal();
  });
}

function taskForm(t = {}) {
  if (!store.getEmployees().length) { toast("Add an employee first", "err"); return; }
  openModal(t.id ? "Edit task" : "Add task", `
    ${field("f-title", "Task *", t.title)}
    <div class="row2"><label class="field"><span>Assignee</span><select id="f-emp">${empOptions(t.empId)}</select></label>
      <label class="field"><span>Priority</span><select id="f-prio">${Object.entries(PRIO).map(([k, v]) => `<option value="${k}" ${t.priority === k ? "selected" : ""}>${v.label}</option>`).join("")}</select></label></div>
    <div class="row2">${field("f-due", "Due", t.due || store.todayISO(), "date")}
      <label class="field"><span>Status</span><select id="f-status">${TASK_STATUS.map((s) => `<option value="${s.id}" ${t.status === s.id ? "selected" : ""}>${s.label}</option>`).join("")}</select></label></div>
    <div class="modal-actions">${t.id ? `<button class="btn btn-danger" id="f-del">Delete</button>` : ""}<button class="btn btn-primary" id="f-save">Save</button></div>`);
  $("#f-save").addEventListener("click", () => {
    const title = val("f-title"); if (!title) { toast("Task title required", "err"); return; }
    const data = { title, empId: val("f-emp"), priority: val("f-prio"), due: val("f-due"), status: val("f-status") };
    if (t.id) { store.updateTask(t.id, data); toast("Task updated"); } else { store.addTask(data); toast("Task added"); }
    closeModal();
  });
  if (t.id) $("#f-del").addEventListener("click", () => { store.deleteTask(t.id); toast("Deleted"); closeModal(); });
}

function announcementForm(a = {}) {
  openModal(a.id ? "Edit announcement" : "Post announcement", `
    ${field("f-title", "Title *", a.title)}
    <label class="field"><span>Message</span><textarea id="f-body" rows="4">${esc(a.body || "")}</textarea></label>
    <label class="check"><input type="checkbox" id="f-pin" ${a.pinned ? "checked" : ""} /> 📌 Pin to top</label>
    <div class="modal-actions">${a.id ? `<button class="btn btn-danger" id="f-del">Delete</button>` : ""}<button class="btn btn-primary" id="f-save">Save</button></div>`);
  $("#f-save").addEventListener("click", () => {
    const title = val("f-title"); if (!title) { toast("Title required", "err"); return; }
    const data = { title, body: val("f-body"), pinned: $("#f-pin").checked };
    if (a.id) { store.updateAnnouncement(a.id, data); toast("Updated"); } else { store.addAnnouncement(data); toast("Posted"); }
    closeModal();
  });
  if (a.id) $("#f-del").addEventListener("click", () => { store.deleteAnnouncement(a.id); toast("Deleted"); closeModal(); });
}

// ---------- empty ----------
const empty = (icon, title, msg, btns = "") => `<div class="empty"><div class="empty-ic">${icon}</div><h3>${title}</h3><p>${msg}</p>${btns}</div>`;
const deptColor = (d) => DEPT_COLORS[store.getDepartments().indexOf(d) % DEPT_COLORS.length] || "#64748b";
const avatar = (e) => `<span class="avatar" style="background:${deptColor(e.dept)}22;color:${deptColor(e.dept)}">${initials(e.name)}</span>`;

// ---------- views ----------
function vDashboard() {
  if (!store.getEmployees().length) {
    return empty("🏢", "Welcome to OfficeHQ", "Run your whole office from one private dashboard — team, attendance, leave, tasks & announcements. Nothing is uploaded.",
      `<div class="empty-actions"><button class="btn btn-primary" data-act="sample">✨ Load sample office</button><button class="btn btn-ghost" data-act="add">+ Add employee</button></div>`);
  }
  const s = store.todaySummary();
  const segs = Object.entries(store.deptCounts()).filter(([, v]) => v > 0).map(([d, v]) => ({ label: d, value: v, color: deptColor(d) }));
  const pend = store.pendingLeaves();
  const ann = [...store.getAnnouncements()].sort((a, b) => (b.pinned - a.pinned)).slice(0, 3);
  return `
    <div class="grid stats">
      <div class="card stat"><span class="stat-k">👥 Headcount</span><b>${s.total}</b></div>
      <div class="card stat"><span class="stat-k">✅ Present today</span><b class="pos">${s.present}</b></div>
      <div class="card stat"><span class="stat-k">🌴 On leave</span><b class="amber">${s.leave}</b></div>
      <div class="card stat"><span class="stat-k">📋 Open tasks</span><b>${store.openTasks().length}</b></div>
      <div class="card stat"><span class="stat-k">⏳ Pending leave</span><b>${pend.length}</b></div>
    </div>
    <div class="grid two">
      <div class="card"><div class="card-head"><h2>By department</h2></div>
        ${segs.length ? `<div class="donut-row">${donut(segs)}<ul class="legend">${segs.map((x) => `<li><i style="background:${x.color}"></i>${esc(x.label)} · ${x.value}</li>`).join("")}</ul></div>` : `<p class="muted-text">No data.</p>`}</div>
      <div class="card"><div class="card-head"><h2>Attendance · last 7 days</h2></div>${bars(store.attLastDays(7))}</div>
    </div>
    <div class="grid two">
      <div class="card"><div class="card-head"><h2>Pending leave requests</h2><button class="link-btn" data-route="leave">View all</button></div>
        ${pend.length ? `<ul class="mini-list">${pend.slice(0, 5).map((l) => `<li><span>${avatar(store.getEmployee(l.empId) || {})}</span><span class="mini-main"><b>${esc(empName(l.empId))}</b><small>${l.type} · ${fmtDate(l.from)}–${fmtDate(l.to)}</small></span><span class="lv-acts"><button class="mini-btn ok" data-act="approve" data-id="${l.id}">✓</button><button class="mini-btn no" data-act="reject" data-id="${l.id}">✕</button></span></li>`).join("")}</ul>` : `<p class="muted-text">No pending requests 🎉</p>`}</div>
      <div class="card"><div class="card-head"><h2>📣 Announcements</h2><button class="link-btn" data-route="announcements">View all</button></div>
        ${ann.length ? `<ul class="mini-list">${ann.map((a) => `<li><span class="mini-main"><b>${a.pinned ? "📌 " : ""}${esc(a.title)}</b><small>${fmtDate(a.date)}</small></span></li>`).join("")}</ul>` : `<p class="muted-text">Nothing posted.</p>`}</div>
    </div>`;
}

function vTeam() {
  if (!store.getEmployees().length) return empty("👥", "No team members yet", "Add your colleagues to build the directory.", `<button class="btn btn-primary" data-act="add">+ Add employee</button>`);
  const today = store.attFor(store.todayISO());
  let list = store.getEmployees().filter((e) => (teamDept === "all" || e.dept === teamDept) && (!teamQ || [e.name, e.role, e.email, e.dept].some((f) => (f || "").toLowerCase().includes(teamQ.toLowerCase()))));
  return `
    <div class="toolbar">
      <input class="search" id="team-q" type="search" placeholder="🔎 Search name, role, email…" value="${esc(teamQ)}" />
      <select class="select" id="team-dept"><option value="all">All departments</option>${store.getDepartments().map((d) => `<option ${teamDept === d ? "selected" : ""}>${esc(d)}</option>`).join("")}</select>
    </div>
    <div class="grid people">${list.map((e) => {
      const st = today[e.id]?.status;
      const badge = st ? `<span class="badge" style="--c:${ATT_STATUS[st].color}">${ATT_STATUS[st].label}</span>` : "";
      return `<article class="card person" data-id="${e.id}">
        <div class="person-top">${avatar(e)}<div class="person-acts"><button class="icon-btn sm" data-act="edit-emp" title="Edit">✏️</button><button class="icon-btn sm" data-act="del-emp" title="Remove">🗑️</button></div></div>
        <h3>${esc(e.name)}</h3><p class="person-role">${esc(e.role || "—")}</p>
        <div class="person-meta"><span class="dept" style="--c:${deptColor(e.dept)}">${esc(e.dept)}</span>${badge}</div>
        ${e.email ? `<a class="person-mail" href="mailto:${esc(e.email)}">${esc(e.email)}</a>` : ""}
      </article>`;
    }).join("") || empty("🔍", "No matches", "Try another search or department.")}</div>`;
}

function vAttendance() {
  if (!store.getEmployees().length) return empty("🕗", "No team yet", "Add employees to track attendance.", `<button class="btn btn-primary" data-act="add">+ Add employee</button>`);
  const day = store.attFor(store.todayISO());
  const s = store.todaySummary();
  return `
    <div class="att-head"><div><b>${new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}</b><small class="muted-text"> · ${s.present} present · ${s.leave} on leave · ${s.absent} absent</small></div></div>
    <div class="att-list">${store.getEmployees().map((e) => {
      const rec = day[e.id] || {};
      const st = rec.status || "absent";
      return `<div class="att-row" data-id="${e.id}">
        ${avatar(e)}
        <div class="att-main"><b>${esc(e.name)}</b><small>${esc(e.role || "")} · ${esc(e.dept)}</small></div>
        <div class="att-times"><span class="badge" style="--c:${ATT_STATUS[st].color}">${ATT_STATUS[st].label}</span>${rec.in ? `<small>in ${rec.in}</small>` : ""}${rec.out ? `<small>out ${rec.out}</small>` : ""}</div>
        <div class="att-acts">
          <button class="btn sm" data-act="clockin">Clock in</button>
          <button class="btn sm ghost" data-act="clockout">Clock out</button>
          <select class="select sm" data-act="setstatus">${Object.entries(ATT_STATUS).map(([k, v]) => `<option value="${k}" ${st === k ? "selected" : ""}>${v.label}</option>`).join("")}</select>
        </div>
      </div>`;
    }).join("")}</div>`;
}

function vLeave() {
  const all = store.getLeaves();
  if (!all.length) return empty("🌴", "No leave requests", "Submit a leave request to get started.", `<button class="btn btn-primary" data-act="add">+ Request leave</button>`);
  const row = (l) => `<li class="lv ${l.status}" data-id="${l.id}">
    ${avatar(store.getEmployee(l.empId) || {})}
    <div class="lv-main"><b>${esc(empName(l.empId))}</b><small>${l.type} · ${fmtDate(l.from)} → ${fmtDate(l.to)}${l.reason ? " · " + esc(l.reason) : ""}</small></div>
    <span class="badge lv-badge ${l.status}">${l.status}</span>
    <div class="lv-acts">${l.status === "pending" ? `<button class="mini-btn ok" data-act="approve">✓</button><button class="mini-btn no" data-act="reject">✕</button>` : ""}<button class="icon-btn sm" data-act="del-leave" title="Delete">🗑️</button></div>
  </li>`;
  const pend = all.filter((l) => l.status === "pending"), done = all.filter((l) => l.status !== "pending");
  return `${pend.length ? `<h2 class="section-h">Pending <span class="count">${pend.length}</span></h2><ul class="lv-list">${pend.map(row).join("")}</ul>` : ""}
    ${done.length ? `<h2 class="section-h">History <span class="count">${done.length}</span></h2><ul class="lv-list">${done.map(row).join("")}</ul>` : (!pend.length ? empty("🌴", "No requests", "") : "")}`;
}

function vTasks() {
  if (!store.getTasks().length) return empty("✅", "No tasks yet", "Assign work to your team.", `<button class="btn btn-primary" data-act="add">+ Add task</button>`);
  let list = store.getTasks();
  if (taskFilter !== "all") list = list.filter((t) => t.status === taskFilter);
  return `
    <div class="chips">${[["all", "All"], ...TASK_STATUS.map((s) => [s.id, s.label])].map(([k, lbl]) => `<button class="chip ${taskFilter === k ? "on" : ""}" data-act="taskfilter" data-val="${k}">${lbl}</button>`).join("")}</div>
    <ul class="task-list">${list.map((t) => {
      const p = PRIO[t.priority] || PRIO.medium, st = TASK_STATUS.find((s) => s.id === t.status) || TASK_STATUS[0];
      const overdue = t.status !== "done" && t.due && t.due < store.todayISO();
      return `<li class="task" data-id="${t.id}">
        <button class="task-check" data-act="cycle" style="border-color:${st.color};background:${t.status === "done" ? st.color : "transparent"}" title="Cycle status">${t.status === "done" ? "✓" : ""}</button>
        <div class="task-main"><b class="${t.status === "done" ? "done" : ""}">${esc(t.title)}</b><small>${esc(empName(t.empId))} · <span style="color:${st.color}">${st.label}</span>${t.due ? ` · <span class="${overdue ? "neg" : ""}">due ${fmtDate(t.due)}</span>` : ""}</small></div>
        <span class="prio-dot" style="background:${p.color}" title="${p.label}"></span>
        <button class="icon-btn sm" data-act="edit-task" title="Edit">✏️</button>
      </li>`;
    }).join("")}</ul>`;
}

function vAnnouncements() {
  const all = [...store.getAnnouncements()].sort((a, b) => (b.pinned - a.pinned));
  if (!all.length) return empty("📣", "No announcements", "Post a notice for the team.", `<button class="btn btn-primary" data-act="add">+ Post announcement</button>`);
  return `<div class="ann-grid">${all.map((a) => `<article class="card ann ${a.pinned ? "pinned" : ""}" data-id="${a.id}">
    <div class="ann-top"><h3>${a.pinned ? "📌 " : ""}${esc(a.title)}</h3><div class="ann-acts"><button class="icon-btn sm" data-act="pin" title="Pin/unpin">📌</button><button class="icon-btn sm" data-act="edit-ann" title="Edit">✏️</button><button class="icon-btn sm" data-act="del-ann" title="Delete">🗑️</button></div></div>
    <p>${esc(a.body)}</p><small class="muted-text">${fmtDate(a.date)}</small></article>`).join("")}</div>`;
}

function vSettings() {
  const s = store.getSettings();
  return `
    <div class="card"><div class="card-head"><h2>Company</h2></div>
      <label class="field"><span>Company name</span><input id="set-company" value="${esc(s.company)}" /></label>
      <label class="field"><span>Departments (comma separated)</span><input id="set-depts" value="${esc(store.getDepartments().join(", "))}" /></label>
      <button class="btn btn-primary sm" data-act="save-company">Save</button>
    </div>
    <div class="card"><div class="card-head"><h2>Your data</h2></div>
      <p class="muted-text">Everything is stored only in this browser. Export to back up.</p>
      <div class="row gap wrap" style="margin-top:12px">
        <button class="btn" data-act="export">⬇ Export JSON</button>
        <button class="btn" data-act="import">⬆ Import JSON</button>
        <input type="file" id="import-file" accept="application/json" hidden />
        <button class="btn btn-danger" data-act="reset">Reset all data</button>
      </div>
    </div>`;
}

// ---------- router ----------
const ROUTES = {
  dashboard: { t: "Dashboard", v: vDashboard, add: () => employeeForm() },
  team: { t: "Team", v: vTeam, add: () => employeeForm() },
  attendance: { t: "Attendance", v: vAttendance, add: () => employeeForm() },
  leave: { t: "Leave", v: vLeave, add: () => leaveForm() },
  tasks: { t: "Tasks", v: vTasks, add: () => taskForm() },
  announcements: { t: "Announcements", v: vAnnouncements, add: () => announcementForm() },
  settings: { t: "Settings", v: vSettings, add: () => employeeForm() },
};
function render() {
  const r = ROUTES[route];
  $("#topbar-title").textContent = r.t;
  $("#btn-add").style.display = route === "settings" ? "none" : "";
  $("#view").innerHTML = r.v();
  document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.route === route));
  if (route === "team") {
    const q = $("#team-q"); if (q) q.addEventListener("input", (e) => { teamQ = e.target.value; const p = q.selectionStart; render(); const n = $("#team-q"); n.focus(); n.setSelectionRange(p, p); });
    $("#team-dept")?.addEventListener("change", (e) => { teamDept = e.target.value; render(); });
  }
  if (route === "settings") $("#import-file")?.addEventListener("change", importFile);
}
function go(r) { if (ROUTES[r]) { route = r; $("#sidebar").classList.remove("open"); render(); } }

// ---------- delegation ----------
$("#view").addEventListener("click", (e) => {
  const t = e.target.closest("[data-act],[data-route]"); if (!t) return;
  if (t.dataset.route) return go(t.dataset.route);
  const id = t.closest("[data-id]")?.dataset.id;
  const A = {
    sample: () => { store.loadSample(); toast("Sample office loaded"); },
    add: () => ROUTES[route].add(),
    "edit-emp": () => employeeForm(store.getEmployee(id)),
    "del-emp": () => { if (confirm("Remove this employee?")) { store.deleteEmployee(id); toast("Removed"); } },
    clockin: () => { store.clockIn(id); toast("Clocked in"); },
    clockout: () => { store.clockOut(id); toast("Clocked out"); },
    approve: () => { store.setLeaveStatus(id, "approved"); toast("Approved"); },
    reject: () => { store.setLeaveStatus(id, "rejected"); toast("Rejected"); },
    "del-leave": () => { store.deleteLeave(id); toast("Deleted"); },
    cycle: () => { const t2 = store.getTasks().find((x) => x.id === id); const nx = { todo: "doing", doing: "done", done: "todo" }[t2.status]; store.updateTask(id, { status: nx }); },
    "edit-task": () => taskForm(store.getTasks().find((x) => x.id === id)),
    taskfilter: () => { taskFilter = t.dataset.val; render(); },
    pin: () => { const a = store.getAnnouncements().find((x) => x.id === id); store.updateAnnouncement(id, { pinned: !a.pinned }); },
    "edit-ann": () => announcementForm(store.getAnnouncements().find((x) => x.id === id)),
    "del-ann": () => { store.deleteAnnouncement(id); toast("Deleted"); },
    "save-company": () => { store.updateSettings({ company: val("set-company") }); store.setDepartments(val("set-depts").split(",").map((x) => x.trim()).filter(Boolean)); toast("Saved"); },
    export: () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([store.exportJSON()], { type: "application/json" })); a.download = `officehq-backup-${store.todayISO()}.json`; a.click(); URL.revokeObjectURL(a.href); toast("Exported"); },
    import: () => $("#import-file").click(),
    reset: () => { if (confirm("Erase ALL OfficeHQ data on this device?")) { store.resetAll(); toast("Reset"); } },
  };
  if (A[t.dataset.act]) A[t.dataset.act]();
});
$("#view").addEventListener("change", (e) => {
  const sel = e.target.closest("[data-act='setstatus']");
  if (sel) { store.setAtt(e.target.closest("[data-id]").dataset.id, sel.value); toast("Updated"); }
});

// ---------- top controls ----------
document.querySelectorAll(".nav-item").forEach((b) => b.addEventListener("click", () => go(b.dataset.route)));
$("#btn-add").addEventListener("click", () => ROUTES[route].add());
$("#btn-menu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));

// ---------- theme ----------
function initTheme() { const s = store.getSettings().theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"); setTheme(s); $("#btn-theme").addEventListener("click", () => setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark")); }
function setTheme(t) { document.documentElement.setAttribute("data-theme", t); $("#btn-theme").textContent = t === "dark" ? "🌙" : "☀️"; store.updateSettings({ theme: t }); }

// ---------- footer ----------
function renderFooter() {
  const socials = { LinkedIn: "https://in.linkedin.com/in/aashana1012", GitHub: "https://github.com/aashishbharti04", YouTube: "https://www.youtube.com/@CodeWithAsur", Instagram: "https://www.instagram.com/asurwave1012", Email: "mailto:aashish@marketdoctorsonline.com" };
  const ICON = {
    LinkedIn: '<path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.8 0 0 .77 0 1.73v20.54C0 23.23.8 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/>',
    GitHub: '<path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.27 3.4.97.1-.75.4-1.27.73-1.56-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.2-3.1-.12-.3-.52-1.46.11-3.05 0 0 .98-.31 3.2 1.18a11.1 11.1 0 0 1 5.83 0c2.22-1.5 3.2-1.18 3.2-1.18.63 1.59.23 2.75.11 3.05.75.81 1.2 1.84 1.2 3.1 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/>',
    YouTube: '<path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"/>',
    Instagram: '<path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.12 1.38C1.35 2.67.94 3.34.63 4.14.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.8.72 1.47 1.38 2.13.66.66 1.33 1.07 2.12 1.38.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.9 5.9 0 0 0 2.13-1.38 5.9 5.9 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.9 5.9 0 0 0-1.38-2.12A5.9 5.9 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.41-10.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z"/>',
    Email: '<path d="M22 4H2C.9 4 0 4.9 0 6v12c0 1.1.9 2 2 2h20c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 4-10 6.25L2 8V6l10 6.25L22 6v2Z"/>',
  };
  const icons = Object.entries(socials).map(([k, u]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${k}" title="${k}"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">${ICON[k]}</svg></a>`).join("");
  $("#footer").innerHTML = `
    <div class="footer-inner"><span>🏢 <b>OfficeHQ</b> · run your office privately · 100% on-device — nothing leaves your browser</span><span class="foot-socials">${icons}</span></div>
    <div class="footer-bottom">© ${new Date().getFullYear()} OfficeHQ. All rights reserved. · Open source — free for educational, learning &amp; community contributions.</div>`;
}

// ---------- boot ----------
store.subscribe(() => render());
initTheme(); renderFooter(); render();
