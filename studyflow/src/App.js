import { useState, useEffect, useRef, useCallback } from "react";

// ─── ICONS (inline SVG components) ───────────────────────────────────────────
const Icon = ({ d, size = 18, color = "currentColor", strokeWidth = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Icons = {
  sun: () => <Icon d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 5a7 7 0 1 0 0 14A7 7 0 0 0 12 5z" />,
  moon: () => <Icon d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />,
  plus: () => <Icon d="M12 5v14M5 12h14" />,
  trash: () => <Icon d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />,
  check: () => <Icon d="M20 6L9 17l-5-5" />,
  timer: () => <Icon d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zM12 6v6l4 2" />,
  calc: () => <Icon d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 7h2M14 7h2M8 12h2M14 12h2M8 17h8" />,
  note: () => <Icon d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8" />,
  schedule: () => <Icon d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />,
  bell: () => <Icon d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />,
  star: () => <Icon d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />,
  book: () => <Icon d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z" />,
  zap: () => <Icon d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />,
  x: () => <Icon d="M18 6L6 18M6 6l12 12" />,
  edit: () => <Icon d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />,
  play: () => <Icon d="M5 3l14 9-14 9V3z" />,
  pause: () => <Icon d="M6 4h4v16H6zM14 4h4v16h-4z" />,
  refresh: () => <Icon d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />,
  grid: () => <Icon d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />,
  todo: () => <Icon d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />,
};

// ─── STORAGE HOOK ─────────────────────────────────────────────────────────────
function useLocalStorage(key, initial) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : initial; }
    catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }, [key, val]);
  return [val, setVal];
}

// ─── NOTIFICATION HELPER ──────────────────────────────────────────────────────
function requestNotifPermission() {
  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }
}
function sendNotif(title, body) {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(title, { body, icon: "https://emojicdn.elk.sh/📚" });
  }
}

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const CATEGORIES = ["Tugas Sekolah", "Ekstrakurikuler", "Pribadi"];
const CAT_COLORS = { "Tugas Sekolah": "#6ee7f7", "Ekstrakurikuler": "#a78bfa", "Pribadi": "#f9a8d4" };
const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const PERIODS = ["07:00", "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00"];
const VIEWS = ["todo", "notes", "calc", "pomodoro", "schedule"];
const VIEW_LABELS = { todo: "To-Do", notes: "Catatan", calc: "Kalkulator", pomodoro: "Pomodoro", schedule: "Jadwal" };

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [dark, setDark] = useLocalStorage("dark", true);
  const [view, setView] = useState("todo");
  const [sideOpen, setSideOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => { requestNotifPermission(); }, []);

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const css = dark ? darkVars : lightVars;

  return (
    <div style={{ ...css, minHeight: "100vh", fontFamily: "'DM Sans', 'Syne', sans-serif", transition: "all 0.3s ease", background: "var(--bg)", color: "var(--text)", position: "relative", overflow: "hidden" }}>
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:var(--accent);border-radius:2px}
        input,textarea,select{outline:none;font-family:inherit}
        button{cursor:pointer;font-family:inherit;border:none;background:none}
        .glass{background:var(--glass);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--border);border-radius:20px}
        .card-hover{transition:transform 0.2s ease,box-shadow 0.2s ease}
        .card-hover:hover{transform:translateY(-2px);box-shadow:0 12px 40px rgba(0,0,0,0.2)}
        .nav-btn{padding:10px 18px;border-radius:12px;font-size:13px;font-weight:600;letter-spacing:0.3px;transition:all 0.2s ease;color:var(--text-muted)}
        .nav-btn.active{background:var(--accent);color:#fff;box-shadow:0 4px 16px color-mix(in srgb,var(--accent) 40%,transparent)}
        .nav-btn:hover:not(.active){background:var(--surface);color:var(--text)}
        .pill{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600;letter-spacing:0.3px}
        .btn-primary{background:var(--accent);color:#fff;padding:10px 20px;border-radius:12px;font-weight:600;font-size:14px;transition:all 0.2s;box-shadow:0 4px 16px color-mix(in srgb,var(--accent) 30%,transparent)}
        .btn-primary:hover{filter:brightness(1.1);transform:translateY(-1px)}
        .input-field{background:var(--surface);border:1.5px solid var(--border);border-radius:12px;padding:10px 14px;color:var(--text);font-size:14px;width:100%;transition:border 0.2s}
        .input-field:focus{border-color:var(--accent)}
        .fade-in{animation:fadeIn 0.4s ease forwards}
        .slide-up{animation:slideUp 0.35s ease forwards}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes slideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        .mobile-nav{display:none}
        @media(max-width:768px){.desktop-sidebar{display:none!important}.mobile-nav{display:flex!important}.main-content{padding:16px!important}.app-layout{flex-direction:column!important}}
        .todo-item:hover .todo-actions{opacity:1}
        .todo-actions{opacity:0;transition:opacity 0.2s}
        .calc-btn{width:56px;height:56px;border-radius:14px;font-size:17px;font-weight:600;transition:all 0.15s;display:flex;align-items:center;justify-content:center}
        .calc-btn:hover{filter:brightness(1.15);transform:scale(1.05)}
        .calc-btn:active{transform:scale(0.95)}
        .pomodoro-ring{transition:stroke-dashoffset 0.5s ease}
        .schedule-cell{min-height:48px;border-radius:8px;padding:4px 8px;font-size:12px;font-weight:500;transition:all 0.15s;cursor:pointer}
        .schedule-cell:hover{background:var(--surface);border-color:var(--accent)!important}
      `}</style>

      {/* BG Orbs */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        <div style={{ position: "absolute", top: "-10%", left: "-5%", width: 500, height: 500, borderRadius: "50%", background: dark ? "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)" : "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)", filter: "blur(40px)" }} />
        <div style={{ position: "absolute", bottom: "-10%", right: "-5%", width: 400, height: 400, borderRadius: "50%", background: dark ? "radial-gradient(circle, rgba(20,184,166,0.12) 0%, transparent 70%)" : "radial-gradient(circle, rgba(20,184,166,0.07) 0%, transparent 70%)", filter: "blur(40px)" }} />
        <div style={{ position: "absolute", top: "40%", right: "20%", width: 300, height: 300, borderRadius: "50%", background: dark ? "radial-gradient(circle, rgba(236,72,153,0.08) 0%, transparent 70%)" : "radial-gradient(circle, rgba(236,72,153,0.05) 0%, transparent 70%)", filter: "blur(30px)" }} />
      </div>

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", top: 24, right: 24, zIndex: 9999, padding: "12px 20px", borderRadius: 14, background: toast.type === "success" ? "var(--accent)" : "#ef4444", color: "#fff", fontWeight: 600, fontSize: 14, boxShadow: "0 8px 30px rgba(0,0,0,0.3)", animation: "slideUp 0.3s ease" }}>
          {toast.msg}
        </div>
      )}

      {/* Mobile Nav */}
      <div className="mobile-nav" style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 100, background: "var(--glass)", backdropFilter: "blur(20px)", borderTop: "1px solid var(--border)", padding: "8px 12px 12px", gap: 4, justifyContent: "space-around", alignItems: "center" }}>
        {VIEWS.map(v => (
          <button key={v} onClick={() => setView(v)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "6px 10px", borderRadius: 10, background: view === v ? "var(--accent)" : "transparent", color: view === v ? "#fff" : "var(--text-muted)", fontSize: 10, fontWeight: 600, transition: "all 0.2s" }}>
            {v === "todo" && <Icons.todo />}{v === "notes" && <Icons.note />}{v === "calc" && <Icons.calc />}{v === "pomodoro" && <Icons.timer />}{v === "schedule" && <Icons.schedule />}
            {VIEW_LABELS[v]}
          </button>
        ))}
      </div>

      {/* App Layout */}
      <div className="app-layout" style={{ display: "flex", position: "relative", zIndex: 1, maxWidth: 1280, margin: "0 auto" }}>
        {/* Desktop Sidebar */}
        <aside className="desktop-sidebar glass card-hover" style={{ width: 220, minHeight: "100vh", padding: "28px 16px", display: "flex", flexDirection: "column", gap: 8, position: "sticky", top: 0, height: "100vh", borderRadius: 0, borderLeft: "none", borderTop: "none", borderBottom: "none" }}>
          {/* Logo */}
          <div style={{ padding: "0 8px 24px", borderBottom: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icons.zap />
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, fontFamily: "Syne", color: "var(--text)" }}>StudyFlow</div>
                <div style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 500 }}>Productivity Suite</div>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1, paddingTop: 16 }}>
            {VIEWS.map(v => (
              <button key={v} className={`nav-btn ${view === v ? "active" : ""}`} onClick={() => setView(v)} style={{ display: "flex", alignItems: "center", gap: 10, textAlign: "left" }}>
                {v === "todo" && <Icons.todo />}{v === "notes" && <Icons.note />}{v === "calc" && <Icons.calc />}{v === "pomodoro" && <Icons.timer />}{v === "schedule" && <Icons.schedule />}
                {VIEW_LABELS[v]}
              </button>
            ))}
          </nav>

          {/* Dark Toggle */}
          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16 }}>
            <button onClick={() => setDark(!dark)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 18px", borderRadius: 12, color: "var(--text-muted)", fontSize: 13, fontWeight: 600, transition: "all 0.2s" }}>
              {dark ? <Icons.sun /> : <Icons.moon />}
              {dark ? "Light Mode" : "Dark Mode"}
            </button>
            {/* Copyright */}
            <div style={{ marginTop: 16, padding: "0 8px", fontSize: 10, color: "var(--text-muted)", lineHeight: 1.6, textAlign: "center" }}>
              © 2025 Haekal Ardien Suwardi<br />
              <span style={{ opacity: 0.6 }}>• All rights reserved</span>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="main-content fade-in" style={{ flex: 1, padding: "28px 24px 80px", minHeight: "100vh" }}>
          {/* Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 800, fontFamily: "Syne", color: "var(--text)", lineHeight: 1.2 }}>{VIEW_LABELS[view]}</h1>
              <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}>{new Date().toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setDark(!dark)} className="glass" style={{ width: 40, height: 40, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", border: "1px solid var(--border)" }}>
                {dark ? <Icons.sun /> : <Icons.moon />}
              </button>
            </div>
          </div>

          {/* Views */}
          <div className="slide-up" key={view}>
            {view === "todo" && <TodoView showToast={showToast} />}
            {view === "notes" && <NotesView showToast={showToast} />}
            {view === "calc" && <CalcView />}
            {view === "pomodoro" && <PomodoroView showToast={showToast} />}
            {view === "schedule" && <ScheduleView showToast={showToast} />}
          </div>

          {/* Mobile Copyright */}
          <div style={{ textAlign: "center", marginTop: 40, padding: "16px 0", borderTop: "1px solid var(--border)", fontSize: 11, color: "var(--text-muted)" }}>
            © 2025 Haekal Ardien Suwardi — X-7 • All rights reserved
          </div>
        </main>
      </div>
    </div>
  );
}

// ─── TODO VIEW ────────────────────────────────────────────────────────────────
function TodoView({ showToast }) {
  const [todos, setTodos] = useLocalStorage("todos_v2", []);
  const [input, setInput] = useState("");
  const [cat, setCat] = useState("Tugas Sekolah");
  const [due, setDue] = useState("");
  const [filter, setFilter] = useState("all");
  const [filterCat, setFilterCat] = useState("all");

  const add = () => {
    if (!input.trim()) return;
    const t = { id: Date.now(), text: input, cat, due, done: false, createdAt: new Date().toISOString() };
    setTodos(p => [t, ...p]);
    if (due) {
      const diff = new Date(due) - new Date();
      if (diff > 0 && diff < 86400000 * 2) {
        setTimeout(() => sendNotif("⏰ Deadline Mendekat!", `"${input}" jatuh tempo: ${due}`), 3000);
      }
    }
    setInput(""); setDue("");
    showToast("✅ Tugas berhasil ditambahkan!");
  };

  const toggle = id => setTodos(p => p.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const remove = id => { setTodos(p => p.filter(t => t.id !== id)); showToast("🗑️ Tugas dihapus", "error"); };

  const filtered = todos.filter(t => {
    const statusOk = filter === "all" || (filter === "done" ? t.done : !t.done);
    const catOk = filterCat === "all" || t.cat === filterCat;
    return statusOk && catOk;
  });

  const stats = { total: todos.length, done: todos.filter(t => t.done).length };
  const pct = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
        {[
          { label: "Total Tugas", val: stats.total, color: "var(--accent)", icon: <Icons.todo /> },
          { label: "Selesai", val: stats.done, color: "#10b981", icon: <Icons.check /> },
          { label: "Progress", val: pct + "%", color: "#f59e0b", icon: <Icons.star /> },
        ].map(s => (
          <div key={s.label} className="glass card-hover" style={{ padding: "16px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 500 }}>{s.label}</span>
              <span style={{ color: s.color }}>{s.icon}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, fontFamily: "Syne", color: s.color }}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      {stats.total > 0 && (
        <div className="glass" style={{ padding: "16px 20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13, fontWeight: 600 }}>
            <span>Progress Keseluruhan</span><span style={{ color: "var(--accent)" }}>{pct}%</span>
          </div>
          <div style={{ height: 8, borderRadius: 4, background: "var(--surface)", overflow: "hidden" }}>
            <div style={{ height: "100%", width: pct + "%", background: "linear-gradient(90deg, var(--accent), #10b981)", borderRadius: 4, transition: "width 0.5s ease" }} />
          </div>
        </div>
      )}

      {/* Add Form */}
      <div className="glass" style={{ padding: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: "var(--text)", fontFamily: "Syne" }}>+ Tambah Tugas Baru</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input className="input-field" placeholder="Nama tugas..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <select className="input-field" value={cat} onChange={e => setCat(e.target.value)}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <input type="date" className="input-field" value={due} onChange={e => setDue(e.target.value)} />
          </div>
          <button className="btn-primary" onClick={add} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <Icons.plus /> Tambahkan
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {["all", "pending", "done"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: "6px 16px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: filter === f ? "var(--accent)" : "var(--surface)", color: filter === f ? "#fff" : "var(--text-muted)", border: "1px solid var(--border)", transition: "all 0.2s" }}>
            {f === "all" ? "Semua" : f === "pending" ? "Belum" : "Selesai"}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        {["all", ...CATEGORIES].map(c => (
          <button key={c} onClick={() => setFilterCat(c)} style={{ padding: "6px 14px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: filterCat === c ? CAT_COLORS[c] || "var(--accent)" : "var(--surface)", color: filterCat === c ? "#111" : "var(--text-muted)", border: "1px solid var(--border)", transition: "all 0.2s" }}>
            {c === "all" ? "Semua Kat." : c}
          </button>
        ))}
      </div>

      {/* Todo List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.length === 0 && (
          <div className="glass" style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🎉</div>
            <div style={{ fontWeight: 600 }}>Tidak ada tugas di sini!</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>Tambahkan tugas baru di atas.</div>
          </div>
        )}
        {filtered.map(t => (
          <div key={t.id} className="glass todo-item card-hover" style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, opacity: t.done ? 0.6 : 1 }}>
            <button onClick={() => toggle(t.id)} style={{ width: 24, height: 24, borderRadius: 8, border: `2px solid ${t.done ? "#10b981" : "var(--border)"}`, background: t.done ? "#10b981" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flexShrink: 0, transition: "all 0.2s" }}>
              {t.done && <Icons.check />}
            </button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 500, textDecoration: t.done ? "line-through" : "none", color: "var(--text)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.text}</div>
              <div style={{ display: "flex", gap: 6, marginTop: 4, flexWrap: "wrap" }}>
                <span className="pill" style={{ background: CAT_COLORS[t.cat] + "22", color: CAT_COLORS[t.cat], border: `1px solid ${CAT_COLORS[t.cat]}44` }}>{t.cat}</span>
                {t.due && <span className="pill" style={{ background: "var(--surface)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>📅 {t.due}</span>}
              </div>
            </div>
            <button className="todo-actions" onClick={() => remove(t.id)} style={{ color: "#ef4444", padding: 6 }}><Icons.trash /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── NOTES VIEW ───────────────────────────────────────────────────────────────
function NotesView({ showToast }) {
  const [notes, setNotes] = useLocalStorage("notes_v2", []);
  const [active, setActive] = useState(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [creating, setCreating] = useState(false);

  const save = () => {
    if (!title.trim()) return;
    if (active) {
      setNotes(p => p.map(n => n.id === active ? { ...n, title, body, updatedAt: new Date().toISOString() } : n));
    } else {
      setNotes(p => [{ id: Date.now(), title, body, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...p]);
    }
    setCreating(false); setActive(null); setTitle(""); setBody("");
    showToast("💾 Catatan disimpan!");
  };

  const del = (id, e) => { e.stopPropagation(); setNotes(p => p.filter(n => n.id !== id)); if (active === id) { setActive(null); setTitle(""); setBody(""); } showToast("🗑️ Catatan dihapus", "error"); };
  const open = n => { setActive(n.id); setTitle(n.title); setBody(n.body); setCreating(true); };

  return (
    <div style={{ display: "grid", gridTemplateColumns: creating ? "1fr 1.6fr" : "1fr", gap: 20 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <button className="btn-primary" onClick={() => { setCreating(true); setActive(null); setTitle(""); setBody(""); }} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <Icons.plus /> Catatan Baru
        </button>
        {notes.length === 0 && !creating && (
          <div className="glass" style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>
            <div style={{ fontSize: 36 }}>📝</div>
            <div style={{ fontWeight: 600, marginTop: 8 }}>Belum ada catatan</div>
          </div>
        )}
        {notes.map(n => (
          <div key={n.id} className="glass card-hover" onClick={() => open(n)} style={{ padding: "14px 16px", cursor: "pointer", borderLeft: `3px solid var(--accent)`, borderRadius: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: "var(--text)", marginBottom: 4, fontFamily: "Syne" }}>{n.title}</div>
              <button onClick={e => del(n.id, e)} style={{ color: "#ef4444", opacity: 0.7, padding: 2 }}><Icons.x /></button>
            </div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{n.body || "Tidak ada isi..."}</div>
            <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 8 }}>{new Date(n.updatedAt).toLocaleString("id-ID")}</div>
          </div>
        ))}
      </div>

      {creating && (
        <div className="glass" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12, position: "sticky", top: 28, height: "fit-content", maxHeight: "80vh" }}>
          <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 15 }}>{active ? "Edit Catatan" : "Catatan Baru"}</div>
          <input className="input-field" placeholder="Judul catatan..." value={title} onChange={e => setTitle(e.target.value)} style={{ fontWeight: 700, fontSize: 16 }} />
          <textarea className="input-field" placeholder="Tulis catatanmu di sini... (Markdown support: **bold**, *italic*, # heading)" value={body} onChange={e => setBody(e.target.value)} rows={14} style={{ resize: "vertical", lineHeight: 1.7, flex: 1 }} />
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-primary" onClick={save} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Icons.check /> Simpan</button>
            <button onClick={() => { setCreating(false); setActive(null); }} style={{ padding: "10px 16px", borderRadius: 12, border: "1px solid var(--border)", color: "var(--text-muted)", fontWeight: 600, fontSize: 14 }}>Batal</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CALCULATOR VIEW ──────────────────────────────────────────────────────────
function CalcView() {
  const [disp, setDisp] = useState("0");
  const [prev, setPrev] = useState(null);
  const [op, setOp] = useState(null);
  const [reset, setReset] = useState(false);
  const [history, setHistory] = useState([]);

  const pressNum = n => {
    if (reset) { setDisp(String(n)); setReset(false); return; }
    setDisp(p => p === "0" ? String(n) : p + n);
  };
  const pressDot = () => { if (!disp.includes(".")) setDisp(p => p + "."); };
  const pressOp = o => {
    setPrev(parseFloat(disp)); setOp(o); setReset(true);
    setDisp(p => p + " " + o);
  };
  const calc = () => {
    if (!op || prev === null) return;
    const cur = parseFloat(disp);
    let r;
    if (op === "+") r = prev + cur;
    else if (op === "-") r = prev - cur;
    else if (op === "×") r = prev * cur;
    else if (op === "÷") r = cur === 0 ? "Error" : prev / cur;
    else if (op === "%") r = prev % cur;
    const res = String(typeof r === "number" ? parseFloat(r.toFixed(10)) : r);
    setHistory(h => [`${prev} ${op} ${cur} = ${res}`, ...h.slice(0, 4)]);
    setDisp(res); setPrev(null); setOp(null); setReset(true);
  };
  const clear = () => { setDisp("0"); setPrev(null); setOp(null); setReset(false); };
  const toggleSign = () => setDisp(p => String(-parseFloat(p)));
  const backspace = () => setDisp(p => p.length > 1 ? p.slice(0, -1) : "0");

  const btns = [
    { l: "AC", fn: clear, style: "op" }, { l: "+/-", fn: toggleSign, style: "op" }, { l: "%", fn: () => pressOp("%"), style: "op" }, { l: "÷", fn: () => pressOp("÷"), style: "accent" },
    { l: "7", fn: () => pressNum("7") }, { l: "8", fn: () => pressNum("8") }, { l: "9", fn: () => pressNum("9") }, { l: "×", fn: () => pressOp("×"), style: "accent" },
    { l: "4", fn: () => pressNum("4") }, { l: "5", fn: () => pressNum("5") }, { l: "6", fn: () => pressNum("6") }, { l: "-", fn: () => pressOp("-"), style: "accent" },
    { l: "1", fn: () => pressNum("1") }, { l: "2", fn: () => pressNum("2") }, { l: "3", fn: () => pressNum("3") }, { l: "+", fn: () => pressOp("+"), style: "accent" },
    { l: "⌫", fn: backspace }, { l: "0", fn: () => pressNum("0") }, { l: ".", fn: pressDot }, { l: "=", fn: calc, style: "accent" },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 20, alignItems: "start" }}>
      <div className="glass" style={{ padding: 20 }}>
        {/* Display */}
        <div style={{ background: "var(--surface)", borderRadius: 16, padding: "20px 20px 16px", marginBottom: 16, minHeight: 90, display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "flex-end", overflow: "hidden" }}>
          <div style={{ fontSize: 11, color: "var(--text-muted)", height: 18, marginBottom: 4, fontWeight: 500 }}>{prev !== null ? `${prev} ${op}` : ""}</div>
          <div style={{ fontSize: disp.length > 10 ? 22 : 36, fontWeight: 700, fontFamily: "Syne", color: "var(--text)", wordBreak: "break-all", lineHeight: 1.2 }}>{disp}</div>
        </div>
        {/* Buttons */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
          {btns.map((b, i) => (
            <button key={i} className="calc-btn" onClick={b.fn} style={{
              background: b.style === "accent" ? "var(--accent)" : b.style === "op" ? "var(--surface)" : "var(--glass)",
              color: b.style === "accent" ? "#fff" : b.style === "op" ? "var(--accent)" : "var(--text)",
              border: "1px solid var(--border)", boxShadow: b.style === "accent" ? "0 4px 16px color-mix(in srgb,var(--accent) 30%,transparent)" : "none"
            }}>
              {b.l}
            </button>
          ))}
        </div>
      </div>
      <div className="glass" style={{ padding: 20 }}>
        <div style={{ fontFamily: "Syne", fontWeight: 700, marginBottom: 14, fontSize: 14 }}>📜 Riwayat Kalkulasi</div>
        {history.length === 0 ? (
          <div style={{ color: "var(--text-muted)", fontSize: 13, textAlign: "center", padding: 30 }}>Belum ada riwayat</div>
        ) : history.map((h, i) => (
          <div key={i} style={{ padding: "10px 14px", borderRadius: 10, background: "var(--surface)", marginBottom: 8, fontSize: 13, fontFamily: "monospace", color: "var(--text)", borderLeft: "3px solid var(--accent)" }}>{h}</div>
        ))}
      </div>
    </div>
  );
}

// ─── POMODORO VIEW ────────────────────────────────────────────────────────────
function PomodoroView({ showToast }) {
  const [mode, setMode] = useState("focus"); // focus | short | long
  const DURATIONS = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
  const [timeLeft, setTimeLeft] = useState(DURATIONS.focus);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useLocalStorage("pomodoro_sessions", 0);
  const [log, setLog] = useLocalStorage("pomodoro_log", []);
  const intRef = useRef(null);

  const total = DURATIONS[mode];
  const pct = ((total - timeLeft) / total) * 100;
  const r = 90; const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const secs = String(timeLeft % 60).padStart(2, "0");

  useEffect(() => {
    if (running) {
      intRef.current = setInterval(() => {
        setTimeLeft(p => {
          if (p <= 1) {
            clearInterval(intRef.current);
            setRunning(false);
            if (mode === "focus") {
              setSessions(s => s + 1);
              setLog(l => [{ time: new Date().toLocaleTimeString("id-ID"), type: "Sesi Fokus 25 menit" }, ...l.slice(0, 9)]);
              sendNotif("🍅 Pomodoro Selesai!", "Istirahat sebentar ya! Kamu keren!");
              showToast("🍅 Sesi fokus selesai! Waktunya istirahat!");
            }
            return 0;
          }
          return p - 1;
        });
      }, 1000);
    } else clearInterval(intRef.current);
    return () => clearInterval(intRef.current);
  }, [running, mode]);

  const changeMode = m => { setMode(m); setTimeLeft(DURATIONS[m]); setRunning(false); };
  const reset = () => { setTimeLeft(DURATIONS[mode]); setRunning(false); };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
      <div className="glass" style={{ padding: 32, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        {/* Mode Tabs */}
        <div style={{ display: "flex", gap: 8, background: "var(--surface)", padding: 4, borderRadius: 14, width: "100%" }}>
          {[["focus", "🎯 Fokus"], ["short", "☕ Istirahat"], ["long", "🌿 Panjang"]].map(([m, l]) => (
            <button key={m} onClick={() => changeMode(m)} style={{ flex: 1, padding: "8px 4px", borderRadius: 10, fontSize: 12, fontWeight: 600, background: mode === m ? "var(--accent)" : "transparent", color: mode === m ? "#fff" : "var(--text-muted)", transition: "all 0.2s" }}>{l}</button>
          ))}
        </div>

        {/* SVG Ring */}
        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={210} height={210} style={{ transform: "rotate(-90deg)" }}>
            <circle cx={105} cy={105} r={r} fill="none" stroke="var(--surface)" strokeWidth={10} />
            <circle cx={105} cy={105} r={r} fill="none" stroke="var(--accent)" strokeWidth={10} strokeLinecap="round"
              strokeDasharray={circ} strokeDashoffset={offset} className="pomodoro-ring"
              style={{ filter: "drop-shadow(0 0 12px color-mix(in srgb,var(--accent) 60%,transparent))" }} />
          </svg>
          <div style={{ position: "absolute", textAlign: "center" }}>
            <div style={{ fontSize: 46, fontWeight: 800, fontFamily: "Syne", lineHeight: 1 }}>{mins}:{secs}</div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4, fontWeight: 500 }}>{mode === "focus" ? "FOKUS" : mode === "short" ? "ISTIRAHAT" : "ISTIRAHAT PANJANG"}</div>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={reset} style={{ width: 48, height: 48, borderRadius: 14, background: "var(--surface)", color: "var(--text-muted)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icons.refresh /></button>
          <button onClick={() => setRunning(r => !r)} className="btn-primary" style={{ width: 120, height: 48, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15 }}>
            {running ? <><Icons.pause /> Pause</> : <><Icons.play /> Mulai</>}
          </button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="glass" style={{ padding: 20 }}>
          <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 8 }}>🍅 Total Sesi Selesai</div>
          <div style={{ fontSize: 48, fontWeight: 800, fontFamily: "Syne", color: "var(--accent)" }}>{sessions}</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>≈ {Math.round(sessions * 25)} menit fokus total</div>
        </div>

        <div className="glass" style={{ padding: 20, flex: 1 }}>
          <div style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 14, marginBottom: 12 }}>📋 Log Aktivitas</div>
          {log.length === 0 ? <div style={{ color: "var(--text-muted)", fontSize: 13 }}>Belum ada sesi selesai</div> :
            log.map((l, i) => (
              <div key={i} style={{ padding: "8px 12px", borderRadius: 10, background: "var(--surface)", marginBottom: 8, fontSize: 12, color: "var(--text-muted)", display: "flex", justifyContent: "space-between" }}>
                <span>{l.type}</span><span>{l.time}</span>
              </div>
            ))
          }
        </div>

        <div className="glass" style={{ padding: 16, background: "linear-gradient(135deg, color-mix(in srgb,var(--accent) 10%,transparent), transparent)" }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--accent)", marginBottom: 4 }}>💡 Tips Produktivitas</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.6 }}>Teknik Pomodoro: 25 menit fokus, 5 menit istirahat. Setelah 4 sesi, istirahat 15-30 menit untuk performa maksimal!</div>
        </div>
      </div>
    </div>
  );
}

// ─── SCHEDULE VIEW ────────────────────────────────────────────────────────────
function ScheduleView({ showToast }) {
  const [schedule, setSchedule] = useLocalStorage("schedule_v2", {});
  const [editing, setEditing] = useState(null);
  const [val, setVal] = useState("");

  const getKey = (d, p) => `${d}|${p}`;
  const getCell = (d, p) => schedule[getKey(d, p)] || "";
  const saveCell = (d, p) => {
    setSchedule(s => ({ ...s, [getKey(d, p)]: val }));
    setEditing(null); setVal(""); showToast("✅ Jadwal diperbarui!");
  };
  const clearCell = (d, p) => { setSchedule(s => { const n = { ...s }; delete n[getKey(d, p)]; return n; }); };

  const SUBJ_COLORS = ["#6ee7f7", "#a78bfa", "#f9a8d4", "#fcd34d", "#6ee7b7", "#fb923c", "#67e8f9"];
  const subjectColor = (text) => { if (!text) return null; const i = text.charCodeAt(0) % SUBJ_COLORS.length; return SUBJ_COLORS[i]; };

  return (
    <div>
      <div style={{ marginBottom: 16, fontSize: 13, color: "var(--text-muted)" }}>Klik sel untuk mengisi mata pelajaran. Data tersimpan otomatis.</div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 6 }}>
          <thead>
            <tr>
              <th style={{ padding: "10px 14px", textAlign: "left", fontSize: 12, color: "var(--text-muted)", fontWeight: 600, width: 70 }}>Jam</th>
              {DAYS.map(d => (
                <th key={d} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "var(--text)", fontFamily: "Syne", textAlign: "center", background: "var(--surface)", borderRadius: 10 }}>{d}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERIODS.map(p => (
              <tr key={p}>
                <td style={{ padding: "0 8px 0 0", fontSize: 11, color: "var(--text-muted)", fontWeight: 600, verticalAlign: "middle", whiteSpace: "nowrap" }}>{p}</td>
                {DAYS.map(d => {
                  const key = getKey(d, p);
                  const cell = getCell(d, p);
                  const isEdit = editing === key;
                  const color = subjectColor(cell);
                  return (
                    <td key={d} style={{ padding: 0, verticalAlign: "top" }}>
                      {isEdit ? (
                        <div style={{ display: "flex", gap: 4 }}>
                          <input autoFocus className="input-field" value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => { if (e.key === "Enter") saveCell(d, p); if (e.key === "Escape") setEditing(null); }} style={{ fontSize: 12, padding: "6px 10px", minHeight: 48, borderColor: "var(--accent)" }} placeholder="Mata pelajaran..." />
                          <button onClick={() => saveCell(d, p)} style={{ background: "var(--accent)", color: "#fff", borderRadius: 8, padding: "6px 8px", fontSize: 12 }}>✓</button>
                        </div>
                      ) : (
                        <div className="schedule-cell" onClick={() => { setEditing(key); setVal(cell); }}
                          style={{ border: `1.5px solid ${cell ? color + "44" : "var(--border)"}`, background: cell ? color + "15" : "transparent", color: cell ? color : "var(--text-muted)", position: "relative", minHeight: 48, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          {cell || <span style={{ opacity: 0.3, fontSize: 11 }}>+</span>}
                          {cell && (
                            <button onClick={e => { e.stopPropagation(); clearCell(d, p); }} style={{ position: "absolute", top: 2, right: 2, opacity: 0, width: 16, height: 16, borderRadius: 4, background: "#ef4444", color: "#fff", fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center" }}
                              onMouseOver={e => e.currentTarget.style.opacity = 1} onMouseOut={e => e.currentTarget.style.opacity = 0}>×</button>
                          )}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── THEME VARS ───────────────────────────────────────────────────────────────
const darkVars = {
  "--bg": "#0d0f14",
  "--glass": "rgba(255,255,255,0.04)",
  "--surface": "rgba(255,255,255,0.07)",
  "--border": "rgba(255,255,255,0.09)",
  "--text": "#f1f5f9",
  "--text-muted": "#64748b",
  "--accent": "#7c3aed",
};
const lightVars = {
  "--bg": "#f8fafc",
  "--glass": "rgba(255,255,255,0.7)",
  "--surface": "rgba(255,255,255,0.5)",
  "--border": "rgba(0,0,0,0.08)",
  "--text": "#0f172a",
  "--text-muted": "#94a3b8",
  "--accent": "#7c3aed",
};  