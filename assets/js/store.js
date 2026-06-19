/* OfficeHQ data layer — local-first (localStorage). Single source of truth. No backend. */

const KEY = "officehq:v1";

export const LEAVE_TYPES = ["Casual", "Sick", "Earned", "Unpaid"];
export const TASK_STATUS = [
  { id: "todo", label: "To do", color: "#64748b" },
  { id: "doing", label: "In progress", color: "#f59e0b" },
  { id: "done", label: "Done", color: "#22c55e" },
];
export const ATT_STATUS = {
  present: { label: "Present", color: "#22c55e" },
  leave: { label: "On leave", color: "#f59e0b" },
  absent: { label: "Absent", color: "#ef4444" },
};

function blank() {
  return {
    settings: { company: "Acme Corp", theme: "dark" },
    departments: ["Engineering", "Design", "Sales", "HR", "Operations"],
    employees: [],
    attendance: {},   // { "YYYY-MM-DD": { empId: { status, in, out } } }
    leaves: [],
    tasks: [],
    announcements: [],
  };
}

let state = load();
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.employees) return { ...blank(), ...s, settings: { ...blank().settings, ...s.settings } }; }
  catch { /* ignore */ }
  return blank();
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.error(e); } emit(); }

const subs = new Set();
export function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }
function emit() { subs.forEach((fn) => fn(state)); }

let n = 0;
export function uid() { n += 1; return `${Date.now().toString(36)}${n.toString(36)}`; }
const pad = (x) => String(x).padStart(2, "0");
export function todayISO() { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
export function nowHM() { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; }

// accessors
export const getState = () => state;
export const getSettings = () => state.settings;
export const getDepartments = () => state.departments;
export const getEmployees = () => state.employees;
export const getEmployee = (id) => state.employees.find((e) => e.id === id);
export const getLeaves = () => state.leaves;
export const getTasks = () => state.tasks;
export const getAnnouncements = () => state.announcements;

export function updateSettings(p) { state.settings = { ...state.settings, ...p }; persist(); }
export function setDepartments(list) { state.departments = list; persist(); }

// employees
export function addEmployee(e) { state.employees.push({ id: uid(), name: "", role: "", dept: state.departments[0] || "", email: "", phone: "", joinedAt: todayISO(), ...e }); persist(); }
export function updateEmployee(id, p) { const e = getEmployee(id); if (e) { Object.assign(e, p); persist(); } }
export function deleteEmployee(id) {
  state.employees = state.employees.filter((e) => e.id !== id);
  Object.values(state.attendance).forEach((day) => delete day[id]);
  state.leaves = state.leaves.filter((l) => l.empId !== id);
  state.tasks = state.tasks.filter((t) => t.empId !== id);
  persist();
}

// attendance
export function attFor(date) { return state.attendance[date] || {}; }
export function clockIn(empId, date = todayISO()) {
  state.attendance[date] = state.attendance[date] || {};
  const rec = state.attendance[date][empId] || {};
  rec.status = "present"; rec.in = rec.in || nowHM();
  state.attendance[date][empId] = rec; persist();
}
export function clockOut(empId, date = todayISO()) {
  state.attendance[date] = state.attendance[date] || {};
  const rec = state.attendance[date][empId] || { status: "present" };
  rec.out = nowHM(); if (!rec.in) rec.in = nowHM();
  state.attendance[date][empId] = rec; persist();
}
export function setAtt(empId, status, date = todayISO()) {
  state.attendance[date] = state.attendance[date] || {};
  state.attendance[date][empId] = { ...(state.attendance[date][empId] || {}), status };
  persist();
}

// leaves
export function addLeave(l) { state.leaves.unshift({ id: uid(), status: "pending", createdAt: Date.now(), type: "Casual", ...l }); persist(); }
export function setLeaveStatus(id, status) { const l = state.leaves.find((x) => x.id === id); if (l) { l.status = status; persist(); } }
export function deleteLeave(id) { state.leaves = state.leaves.filter((l) => l.id !== id); persist(); }

// tasks
export function addTask(t) { state.tasks.unshift({ id: uid(), status: "todo", priority: "medium", createdAt: Date.now(), ...t }); persist(); }
export function updateTask(id, p) { const t = state.tasks.find((x) => x.id === id); if (t) { Object.assign(t, p); persist(); } }
export function deleteTask(id) { state.tasks = state.tasks.filter((t) => t.id !== id); persist(); }

// announcements
export function addAnnouncement(a) { state.announcements.unshift({ id: uid(), date: todayISO(), pinned: false, ...a }); persist(); }
export function updateAnnouncement(id, p) { const a = state.announcements.find((x) => x.id === id); if (a) { Object.assign(a, p); persist(); } }
export function deleteAnnouncement(id) { state.announcements = state.announcements.filter((a) => a.id !== id); persist(); }

// import / export / reset
export function exportJSON() { return JSON.stringify(state, null, 2); }
export function importJSON(text) { const p = JSON.parse(text); if (!p || !p.employees) throw new Error("Invalid backup"); state = { ...blank(), ...p, settings: { ...blank().settings, ...p.settings } }; persist(); }
export function resetAll() { state = blank(); persist(); }

// ---- derived ----
export function todaySummary() {
  const day = attFor(todayISO());
  let present = 0, leave = 0;
  state.employees.forEach((e) => { const s = day[e.id]?.status; if (s === "present") present++; else if (s === "leave") leave++; });
  const absent = state.employees.length - present - leave;
  return { total: state.employees.length, present, leave, absent: Math.max(0, absent) };
}
export function pendingLeaves() { return state.leaves.filter((l) => l.status === "pending"); }
export function openTasks() { return state.tasks.filter((t) => t.status !== "done"); }
export function deptCounts() {
  const m = {}; state.departments.forEach((d) => (m[d] = 0));
  state.employees.forEach((e) => { m[e.dept] = (m[e.dept] || 0) + 1; });
  return m;
}
export function attLastDays(days = 7) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const iso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const day = state.attendance[iso] || {};
    const present = Object.values(day).filter((r) => r.status === "present").length;
    out.push({ label: `${d.getDate()}/${d.getMonth() + 1}`, count: present });
  }
  return out;
}

export function loadSample() {
  state = blank();
  const t = todayISO();
  const E = (name, role, dept, email) => { const id = uid(); state.employees.push({ id, name, role, dept, email, phone: "", joinedAt: t }); return id; };
  const a = E("Aarav Sharma", "Engineering Lead", "Engineering", "aarav@acme.co");
  const b = E("Diya Patel", "Frontend Engineer", "Engineering", "diya@acme.co");
  const c = E("Kabir Singh", "Product Designer", "Design", "kabir@acme.co");
  const d = E("Isha Verma", "Sales Manager", "Sales", "isha@acme.co");
  const e = E("Rohan Mehta", "HR Generalist", "HR", "rohan@acme.co");
  const f = E("Sara Khan", "Ops Associate", "Operations", "sara@acme.co");
  state.attendance[t] = {
    [a]: { status: "present", in: "09:12" }, [b]: { status: "present", in: "09:40" },
    [c]: { status: "leave" }, [d]: { status: "present", in: "08:55" }, [f]: { status: "present", in: "09:30" },
  };
  state.leaves = [
    { id: uid(), empId: c, type: "Sick", from: t, to: t, reason: "Fever", status: "approved", createdAt: Date.now() },
    { id: uid(), empId: b, type: "Casual", from: t, to: t, reason: "Personal work", status: "pending", createdAt: Date.now() },
  ];
  const due = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  state.tasks = [
    { id: uid(), title: "Ship the Q3 dashboard", empId: a, priority: "high", due: due(3), status: "doing", createdAt: Date.now() },
    { id: uid(), title: "Design onboarding emails", empId: c, priority: "medium", due: due(5), status: "todo", createdAt: Date.now() },
    { id: uid(), title: "Close enterprise deal", empId: d, priority: "high", due: due(1), status: "doing", createdAt: Date.now() },
    { id: uid(), title: "Payroll run", empId: e, priority: "high", due: due(-1), status: "todo", createdAt: Date.now() },
  ];
  state.announcements = [
    { id: uid(), title: "Town hall on Friday 4 PM", body: "All-hands in the main room. Q3 results + roadmap.", date: t, pinned: true },
    { id: uid(), title: "New coffee machine ☕", body: "Now in the pantry — enjoy!", date: t, pinned: false },
  ];
  persist();
}
