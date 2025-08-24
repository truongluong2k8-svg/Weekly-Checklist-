import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, CheckSquare, Square, ChevronLeft, ChevronRight, Save, Upload, Download, RotateCcw, ArrowUpDown } from "lucide-react";

// ---- Utilities ----
const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
const formatDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const getISOWeek = (date) => {
  // ISO week number
  const tmp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  return `${tmp.getUTCFullYear()}-W${pad(Math.ceil(((tmp - yearStart) / 86400000 + 1) / 7))}`;
};
const startOfWeek = (date) => {
  const d = new Date(date);
  const day = d.getDay(); // 0 Sun .. 6 Sat
  const diff = (day === 0 ? -6 : 1) - day; // start Monday
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
};
const addDays = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
};

// ---- Default Template built from your routine ----
const SUBJECTS = ["Toán", "Vật lý", "Tiếng Anh", "HSA – Định lượng", "HSA – Định tính", "HSA – English", "Ôn nhanh"];

const defaultDayTemplate = (dayIndex /* 0=Mon ... 6=Sun */) => {
  // Morning HSA rotates by weekday as requested earlier
  const hsaByDay = {
    0: "HSA – Định lượng", // Mon (T2)
    1: "HSA – Định tính",   // Tue (T3)
    2: "HSA – English",     // Wed (T4)
    3: "HSA – Định lượng", // Thu (T5)
    4: "HSA – Định tính",   // Fri (T6)
    5: "HSA – Định lượng", // Sat (T7)
    6: "HSA – Định tính",   // Sun (CN)
  };
  return [
    { time: "05:30–08:30", title: hsaByDay[dayIndex], subject: hsaByDay[dayIndex], done: false },
    { time: "08:30–10:30", title: "Toán (chuyên đề)", subject: "Toán", done: false },
    { time: "10:30–11:30", title: "Vật lý (lý thuyết + BT)", subject: "Vật lý", done: false },
    { time: "12:00–12:30", title: "Tiếng Anh – mini drill", subject: "Tiếng Anh", done: false },
    { time: "13:30–15:00", title: "Tiếng Anh (THPT/HSA)", subject: "Tiếng Anh", done: false },
    { time: "15:00–17:00", title: "Toán (giải đề)", subject: "Toán", done: false },
    { time: "19:00–20:00", title: "Tiếng Anh (kỹ năng)", subject: "Tiếng Anh", done: false },
    { time: "20:00–21:30", title: "Toán (online/tự luyện)", subject: "Toán", done: false },
    { time: "21:30–23:00", title: "Vật lý (trắc nghiệm)", subject: "Vật lý", done: false },
    { time: "23:00–23:30", title: "Ôn nhanh (CT & vocab)", subject: "Ôn nhanh", done: false },
  ];
};

const defaultWeekData = (monday) => {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    return {
      date: formatDate(date),
      tasks: defaultDayTemplate(i),
    };
  });
  return { days, notes: "" };
};

// ---- Badge component ----
const SubjectBadge = ({ subject }) => (
  <span
    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium shadow-sm border 
    ${subject.includes("Toán") ? "bg-white/60 border-slate-300" : ""}
    ${subject.includes("Vật lý") ? "bg-white/60 border-indigo-300" : ""}
    ${subject.includes("Tiếng Anh") ? "bg-white/60 border-emerald-300" : ""}
    ${subject.includes("HSA") ? "bg-white/60 border-amber-300" : ""}
    ${subject.includes("Ôn nhanh") ? "bg-white/60 border-pink-300" : ""}
  `}
  >
    {subject}
  </span>
);

// ---- Task Row ----
const TaskRow = ({ task, onToggle, onChange, onRemove, onMoveUp, onMoveDown }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task);

  useEffect(() => setDraft(task), [task]);

  const save = () => {
    onChange(draft);
    setEditing(false);
  };

  return (
    <motion.div layout className={`group grid grid-cols-[28px_110px_1fr_auto] items-center gap-2 rounded-xl px-2 py-1.5 border border-transparent hover:border-slate-200` }>
      <button className="p-1" onClick={onToggle} aria-label={task.done ? "Uncheck" : "Check"}>
        {task.done ? <CheckSquare className="w-5 h-5"/> : <Square className="w-5 h-5"/>}
      </button>

      {editing ? (
        <input
          className="w-full rounded-lg border border-slate-300 px-2 py-1 text-sm"
          value={draft.time}
          onChange={(e) => setDraft({ ...draft, time: e.target.value })}
          onBlur={save}
          autoFocus
        />
      ) : (
        <button className="text-xs text-slate-600 text-left" onClick={() => setEditing(true)} title="Sửa thời gian">
          {task.time}
        </button>
      )}

      {editing ? (
        <input
          className="w-full rounded-lg border border-slate-300 px-2 py-1 text-sm"
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && save()}
        />
      ) : (
        <div className={`truncate ${task.done ? "line-through text-slate-400" : ""}`}>{task.title}</div>
      )}

      <div className="flex items-center gap-1">
        <select
          className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
          value={task.subject}
          onChange={(e) => onChange({ ...task, subject: e.target.value })}
          title="Đổi môn"
        >
          {SUBJECTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button className="opacity-0 group-hover:opacity-100 transition p-1" title="Lên" onClick={onMoveUp}><ArrowUpDown className="w-4 h-4 rotate-180"/></button>
        <button className="opacity-0 group-hover:opacity-100 transition p-1" title="Xuống" onClick={onMoveDown}><ArrowUpDown className="w-4 h-4"/></button>
        <button className="opacity-0 group-hover:opacity-100 transition p-1" title="Xóa" onClick={onRemove}><Trash2 className="w-4 h-4"/></button>
      </div>
    </motion.div>
  );
};

// ---- Progress ring (simple) ----
const ProgressRing = ({ value }) => {
  const radius = 40;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 0.5;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (value / 100) * circumference;
  return (
    <svg height={radius * 2} width={radius * 2} className="drop-shadow-sm">
      <circle
        stroke="#e5e7eb"
        fill="transparent"
        strokeWidth={stroke}
        r={normalizedRadius}
        cx={radius}
        cy={radius}
      />
      <motion.circle
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
        stroke="#111827"
        fill="transparent"
        strokeLinecap="round"
        strokeWidth={stroke}
        r={normalizedRadius}
        cx={radius}
        cy={radius}
        style={{ strokeDasharray: `${circumference} ${circumference}` }}
      />
      <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" className="fill-slate-800 font-semibold text-sm">
        {Math.round(value)}%
      </text>
    </svg>
  );
};

// ---- Main Component ----
export default function WeeklyChecklist() {
  const [anchorDate, setAnchorDate] = useState(() => startOfWeek(new Date()));
  const weekKey = useMemo(() => getISOWeek(anchorDate), [anchorDate]);

  const loadWeek = () => {
    const raw = localStorage.getItem(`week-${weekKey}`);
    if (raw) return JSON.parse(raw);
    return defaultWeekData(startOfWeek(anchorDate));
  };

  const [week, setWeek] = useState(loadWeek);
  useEffect(() => setWeek(loadWeek()), [weekKey]);
  useEffect(() => {
    localStorage.setItem(`week-${weekKey}`, JSON.stringify(week));
  }, [week, weekKey]);

  const totals = useMemo(() => {
    const all = week.days.flatMap((d) => d.tasks);
    const subjects = Object.fromEntries(SUBJECTS.map((s) => [s, 0]));
    let done = 0;
    all.forEach((t) => {
      const hours = estimateHours(t.time);
      subjects[t.subject] = (subjects[t.subject] || 0) + hours;
      if (t.done) done += hours;
    });
    const total = Object.values(subjects).reduce((a, b) => a + b, 0);
    const completion = total ? (100 * done) / total : 0;
    return { subjects, total, completion };
  }, [week]);

  function estimateHours(timeStr) {
    // Parse strings like "05:30–08:30" or "13:30 - 15:00"
    const m = timeStr.match(/(\d{1,2}):(\d{2}).*(\d{1,2}):(\d{2})/);
    if (!m) return 0;
    const s = parseInt(m[1]) + parseInt(m[2]) / 60;
    const e = parseInt(m[3]) + parseInt(m[4]) / 60;
    const diff = e - s;
    return diff > 0 ? diff : 0;
  }

  const addTask = (dayIdx, preset) => {
    setWeek((w) => {
      const days = [...w.days];
      const tasks = [...days[dayIdx].tasks];
      tasks.push({ time: "", title: preset?.title || "Nhiệm vụ mới", subject: preset?.subject || "Toán", done: false });
      days[dayIdx] = { ...days[dayIdx], tasks };
      return { ...w, days };
    });
  };

  const updateTask = (dayIdx, taskIdx, next) => {
    setWeek((w) => {
      const days = [...w.days];
      const tasks = [...days[dayIdx].tasks];
      tasks[taskIdx] = { ...tasks[taskIdx], ...next };
      days[dayIdx] = { ...days[dayIdx], tasks };
      return { ...w, days };
    });
  };

  const toggleTask = (dayIdx, taskIdx) => updateTask(dayIdx, taskIdx, { done: !week.days[dayIdx].tasks[taskIdx].done });

  const removeTask = (dayIdx, taskIdx) => {
    setWeek((w) => {
      const days = [...w.days];
      const tasks = days[dayIdx].tasks.filter((_, i) => i !== taskIdx);
      days[dayIdx] = { ...days[dayIdx], tasks };
      return { ...w, days };
    });
  };

  const moveTask = (dayIdx, taskIdx, dir) => {
    setWeek((w) => {
      const days = [...w.days];
      const tasks = [...days[dayIdx].tasks];
      const newIdx = taskIdx + dir;
      if (newIdx < 0 || newIdx >= tasks.length) return w;
      const [item] = tasks.splice(taskIdx, 1);
      tasks.splice(newIdx, 0, item);
      days[dayIdx] = { ...days[dayIdx], tasks };
      return { ...w, days };
    });
  };

  const resetWeek = () => setWeek(defaultWeekData(startOfWeek(anchorDate)));

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(week, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${weekKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJSON = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data?.days) setWeek(data);
      } catch {}
    };
    reader.readAsText(file);
  };

  const dayNames = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              className="rounded-2xl border border-slate-300 bg-white px-3 py-2 shadow-sm hover:shadow"
              onClick={() => setAnchorDate(addDays(anchorDate, -7))}
              title="Tuần trước"
            >
              <ChevronLeft className="w-5 h-5"/>
            </button>
            <div>
              <h1 className="text-2xl font-bold">Checklist tuần • {weekKey}</h1>
              <p className="text-sm text-slate-500">{formatDate(startOfWeek(anchorDate))} → {formatDate(addDays(startOfWeek(anchorDate), 6))}</p>
            </div>
            <button
              className="rounded-2xl border border-slate-300 bg-white px-3 py-2 shadow-sm hover:shadow"
              onClick={() => setAnchorDate(addDays(anchorDate, 7))}
              title="Tuần sau"
            >
              <ChevronRight className="w-5 h-5"/>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button className="rounded-2xl border border-slate-300 bg-white px-3 py-2 shadow-sm hover:shadow flex items-center gap-2" onClick={resetWeek} title="Reset về mẫu mặc định">
              <RotateCcw className="w-4 h-4"/> Reset tuần
            </button>
            <button className="rounded-2xl border border-slate-300 bg-white px-3 py-2 shadow-sm hover:shadow flex items-center gap-2" onClick={exportJSON} title="Xuất JSON">
              <Download className="w-4 h-4"/> Export
            </button>
            <label className="rounded-2xl border border-slate-300 bg-white px-3 py-2 shadow-sm hover:shadow flex items-center gap-2 cursor-pointer" title="Nhập JSON">
              <Upload className="w-4 h-4"/> Import
              <input type="file" accept="application/json" className="hidden" onChange={(e) => e.target.files?.[0] && importJSON(e.target.files[0])}/>
            </label>
            <button className="rounded-2xl border border-slate-300 bg-white px-3 py-2 shadow-sm hover:shadow flex items-center gap-2" onClick={() => window.print()} title="In hoặc lưu PDF">
              <Save className="w-4 h-4"/> In / PDF
            </button>
          </div>
        </div>

        {/* Overview cards */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200 flex items-center gap-4">
            <ProgressRing value={totals.completion} />
            <div>
              <div className="text-sm text-slate-500">Tỉ lệ hoàn thành (ước tính theo giờ)</div>
              <div className="text-xl font-semibold">{Math.round(totals.completion)}%</div>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
            <div className="text-sm text-slate-500 mb-1">Tổng giờ trong tuần</div>
            <div className="text-2xl font-bold">{totals.total.toFixed(1)} h</div>
            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              {Object.entries(totals.subjects).map(([k, v]) => (
                v > 0 && (
                  <div key={k} className="flex items-center justify-between">
                    <span className="truncate pr-2">{k}</span>
                    <span className="font-medium">{v.toFixed(1)}h</span>
                  </div>
                )
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
            <div className="text-sm text-slate-500 mb-1">Ghi chú tuần</div>
            <textarea
              className="w-full h-24 rounded-xl border border-slate-300 p-3 text-sm"
              placeholder="Mục tiêu, lưu ý, lỗi cần tránh..."
              value={week.notes}
              onChange={(e) => setWeek({ ...week, notes: e.target.value })}
            />
          </div>
        </div>

        {/* Grid */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-7 gap-4 print:grid-cols-7">
          {week.days.map((day, dayIdx) => {
            const d = new Date(day.date);
            const header = `${dayNames[dayIdx]}\n${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
            return (
              <div key={day.date} className="rounded-2xl bg-white p-3 shadow-sm border border-slate-200 flex flex-col">
                <div className="mb-3">
                  <div className="text-sm font-semibold whitespace-pre-line leading-tight">{header}</div>
                </div>
                <div className="space-y-2">
                  <AnimatePresence initial={false}>
                    {day.tasks.map((task, taskIdx) => (
                      <motion.div key={taskIdx} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                        <TaskRow
                          task={task}
                          onToggle={() => toggleTask(dayIdx, taskIdx)}
                          onChange={(next) => updateTask(dayIdx, taskIdx, next)}
                          onRemove={() => removeTask(dayIdx, taskIdx)}
                          onMoveUp={() => moveTask(dayIdx, taskIdx, -1)}
                          onMoveDown={() => moveTask(dayIdx, taskIdx, +1)}
                        />
                        <div className="mt-1"><SubjectBadge subject={task.subject} /></div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    className="flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm hover:bg-white"
                    onClick={() => addTask(dayIdx)}
                  >
                    <Plus className="w-4 h-4"/> Thêm
                  </button>
                  {/* Quick presets */}
                  {["Toán", "Vật lý", "Tiếng Anh"].map((s) => (
                    <button key={s}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs hover:shadow"
                      onClick={() => addTask(dayIdx, { subject: s, title: `${s} (nhiệm vụ)` })}
                    >{s}</button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 text-center text-xs text-slate-500">
          Made for you • gọn, đẹp, dễ dùng. Dữ liệu tự lưu theo từng tuần ({weekKey}).
        </div>
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          button, input, select, textarea { box-shadow: none !important; }
          .shadow-sm, .shadow { box-shadow: none !important; }
        }
      `}</style>
    </div>
  );
}
