import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  IndianRupee,
  Plus,
  Star,
  Sun,
  Trash2,
  Video,
} from "lucide-react";

import { Empty, Modal, Notice, PageHeader, Tiles } from "../../../components/Common/PageKit";

/* ---------------------------------------------------------
   DATA
   Replace this with your API response (fetch in useEffect).
   Dates are worked out from today so the calendar always
   has something to show.
--------------------------------------------------------- */

const pad = (n) => String(n).padStart(2, "0");
const toIso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

const dayOffset = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toIso(d.getFullYear(), d.getMonth(), d.getDate());
};

const initialEvents = [
  { id: 1, title: "Python Programming, Batch 01", date: dayOffset(0), time: "10:00", type: "Class" },
  { id: 2, title: "Web Development, Batch 02", date: dayOffset(0), time: "14:00", type: "Class" },
  { id: 3, title: "HTML Basics due", date: dayOffset(3), time: "23:59", type: "Assignment" },
  { id: 4, title: "Installment 2 due date", date: dayOffset(6), time: "", type: "Fee" },
  { id: 5, title: "Festival holiday", date: dayOffset(8), time: "", type: "Holiday" },
  { id: 6, title: "Cloud Technologies workshop", date: dayOffset(10), time: "10:00", type: "Event" },
  { id: 7, title: "Database Design due", date: dayOffset(1), time: "23:59", type: "Assignment" },
  { id: 8, title: "Data Analysis, Batch 01", date: dayOffset(2), time: "11:00", type: "Class" },
  { id: 9, title: "Parents meeting", date: dayOffset(14), time: "16:00", type: "Event" },
  { id: 10, title: "Mid term exams begin", date: dayOffset(18), time: "09:30", type: "Event" },
  { id: 11, title: "Python Programming, Batch 01", date: dayOffset(-2), time: "10:00", type: "Class" },
  { id: 12, title: "Fee reminder sent", date: dayOffset(-4), time: "", type: "Fee" },
];

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const TYPES = ["Class", "Assignment", "Fee", "Holiday", "Event"];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const EMPTY_FORM = { title: "", date: "", time: "", type: "Event" };

const slug = (t) => t.toLowerCase();

const formatLong = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const formatShort = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });

const formatTime = (t) => {
  if (!t) return "All day";
  const [h, m] = t.split(":").map(Number);
  return `${pad(((h + 11) % 12) + 1)}:${pad(m)} ${h >= 12 ? "PM" : "AM"}`;
};

const byTime = (a, b) => (a.time || "").localeCompare(b.time || "");

/* ---------------------------------------------------------
   SMALL COMPONENTS
--------------------------------------------------------- */

function EventForm({ initialDate, onSave, onClose }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, date: initialDate });
  const [error, setError] = useState("");

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Enter a title for the event.");
    if (!form.date) return setError("Choose a date.");
    onSave({ ...form, title: form.title.trim() });
  };

  return (
    <Modal title="Add event" onClose={onClose}>
      <form className="pk-form" onSubmit={submit} noValidate>
        <label>
          Title
          <input name="title" value={form.title} onChange={change} placeholder="e.g. Placement drive" autoFocus />
        </label>
        <div className="pk-form-row">
          <label>
            Date
            <input name="date" type="date" value={form.date} onChange={change} />
          </label>
          <label>
            Time <small>(leave empty for all day)</small>
            <input name="time" type="time" value={form.time} onChange={change} />
          </label>
        </div>
        <label>
          Type
          <select name="type" value={form.type} onChange={change}>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>

        {error && <p className="pk-form-error" role="alert">{error}</p>}

        <div className="pk-form-actions">
          <button type="button" className="pk-btn pk-btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="pk-btn">Add event</button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function Calendar() {
  const today = dayOffset(0);
  const now = new Date();

  const [events, setEvents] = useState(initialEvents);
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [selected, setSelected] = useState(today);
  const [filter, setFilter] = useState("All");
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState(null);

  const monthLabel = new Date(cursor.y, cursor.m, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const monthPrefix = `${cursor.y}-${pad(cursor.m + 1)}`;

  /* events grouped by date, after the type filter */
  const byDate = useMemo(() => {
    const map = new Map();
    events
      .filter((e) => filter === "All" || e.type === filter)
      .forEach((e) => map.set(e.date, [...(map.get(e.date) || []), e]));
    map.forEach((list) => list.sort(byTime));
    return map;
  }, [events, filter]);

  const lead = (new Date(cursor.y, cursor.m, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();
  const cellCount = Math.ceil((lead + daysInMonth) / 7) * 7;

  const inMonth = events.filter((e) => e.date.startsWith(monthPrefix));
  const countType = (t) => inMonth.filter((e) => e.type === t).length;

  const tiles = [
    { Icon: CalendarDays, title: "Events This Month", value: inMonth.length, note: monthLabel },
    { Icon: Video, title: "Classes", value: countType("Class"), note: "Scheduled sessions", tone: "blue" },
    { Icon: ClipboardList, title: "Deadlines", value: countType("Assignment") + countType("Fee"), note: "Assignments and fees", tone: "amber" },
    { Icon: Sun, title: "Holidays", value: countType("Holiday"), note: "Institute closed", tone: "green" },
  ];

  const dayEvents = [...(byDate.get(selected) || [])];
  const upcoming = events
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || byTime(a, b))
    .slice(0, 5);

  const moveMonth = (step) =>
    setCursor((c) => {
      const d = new Date(c.y, c.m + step, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const goToday = () => {
    setCursor({ y: now.getFullYear(), m: now.getMonth() });
    setSelected(today);
  };

  const addEvent = (data) => {
    setEvents((prev) => [...prev, { ...data, id: Date.now() }]);
    const [y, m] = data.date.split("-").map(Number);
    setCursor({ y, m: m - 1 });
    setSelected(data.date);
    setFilter("All");
    setAdding(false);
    setNotice({ type: "success", text: `${data.title} was added on ${formatShort(data.date)}.` });
  };

  const removeEvent = (item) => {
    if (window.confirm(`Delete “${item.title}”?`)) {
      setEvents((prev) => prev.filter((e) => e.id !== item.id));
      setNotice({ type: "success", text: "Event deleted." });
    }
  };

  return (
    <div className="pk-page">
      <div className="pk-container">
        <PageHeader
          icon={CalendarDays}
          title="Calendar"
          text="See classes, deadlines, holidays and events for every batch in one place."
        >
          <button type="button" className="pk-btn pk-btn-outline pk-btn-dark" onClick={goToday}>
            Today
          </button>
          <button type="button" className="pk-btn" onClick={() => setAdding(true)}>
            <Plus size={18} />
            Add Event
          </button>
        </PageHeader>

        <Notice notice={notice} onClose={() => setNotice(null)} />
        <Tiles items={tiles} label="Calendar summary" />

        <div className="pk-cal-layout">
          <section className="pk-card" aria-label="Month calendar">
            <div className="pk-cal-bar">
              <div className="pk-cal-nav">
                <button type="button" className="pk-icon-btn" aria-label="Previous month" onClick={() => moveMonth(-1)}>
                  <ChevronLeft size={18} />
                </button>
                <h2 className="pk-cal-title" aria-live="polite">{monthLabel}</h2>
                <button type="button" className="pk-icon-btn" aria-label="Next month" onClick={() => moveMonth(1)}>
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="pk-tabs" role="group" aria-label="Filter by event type">
                {["All", ...TYPES].map((t) => (
                  <button key={t} type="button" aria-pressed={filter === t} onClick={() => setFilter(t)}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="pk-cal-weekdays" aria-hidden="true">
              {WEEKDAYS.map((d) => <span key={d}>{d}</span>)}
            </div>

            <div className="pk-cal-grid">
              {Array.from({ length: cellCount }, (_, i) => {
                const day = i - lead + 1;
                if (day < 1 || day > daysInMonth) {
                  return <div key={i} className="pk-cal-day is-blank" aria-hidden="true" />;
                }
                const iso = toIso(cursor.y, cursor.m, day);
                const list = byDate.get(iso) || [];
                return (
                  <button
                    key={i}
                    type="button"
                    className={`pk-cal-day ${iso === today ? "is-today" : ""} ${iso === selected ? "is-selected" : ""}`}
                    aria-pressed={iso === selected}
                    aria-label={`${formatLong(iso)}, ${list.length} ${list.length === 1 ? "event" : "events"}`}
                    onClick={() => setSelected(iso)}
                  >
                    <span className="pk-cal-num">{day}</span>
                    <span className="pk-cal-chips">
                      {list.slice(0, 2).map((e) => (
                        <span key={e.id} className={`pk-cal-chip pk-t-${slug(e.type)}`}>{e.title}</span>
                      ))}
                    </span>
                    {list.length > 2 && <span className="pk-cal-more">+{list.length - 2} more</span>}
                  </button>
                );
              })}
            </div>

            <div className="pk-legend">
              {TYPES.map((t) => (
                <span key={t}><i className={`pk-t-${slug(t)}`} /> {t}</span>
              ))}
            </div>
          </section>

          <div>
            <section className="pk-card pk-pad" aria-labelledby="cal-day" style={{ marginBottom: 20 }}>
              <div className="pk-card-head">
                <div className="pk-card-title">
                  <span className="pk-card-icon" aria-hidden="true"><Star size={19} /></span>
                  <h2 id="cal-day">{selected === today ? "Today" : formatShort(selected)}</h2>
                </div>
                <button type="button" className="pk-link" onClick={() => setAdding(true)}>
                  Add event
                </button>
              </div>
              <p className="pk-muted" style={{ marginBottom: 14 }}>{formatLong(selected)}</p>

              {dayEvents.length === 0 ? (
                <Empty>Nothing planned for this day.</Empty>
              ) : (
                <ul className="pk-rows">
                  {dayEvents.map((e) => (
                    <li key={e.id}>
                      <span className={`pk-row-icon pk-t-${slug(e.type)}`} aria-hidden="true">
                        {e.type === "Class" ? <Video size={18} /> : e.type === "Assignment" ? <ClipboardList size={18} /> : e.type === "Fee" ? <IndianRupee size={18} /> : e.type === "Holiday" ? <Sun size={18} /> : <Star size={18} />}
                      </span>
                      <span className="pk-row-text">
                        <strong>{e.title}</strong>
                        <small>{e.type} &middot; {formatTime(e.time)}</small>
                      </span>
                      <button type="button" className="pk-icon-btn is-danger" aria-label={`Delete ${e.title}`} title="Delete" onClick={() => removeEvent(e)}>
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="pk-card pk-pad" aria-labelledby="cal-next">
              <div className="pk-card-head">
                <div className="pk-card-title">
                  <span className="pk-card-icon" aria-hidden="true"><CalendarDays size={19} /></span>
                  <h2 id="cal-next">Coming up</h2>
                </div>
              </div>
              {upcoming.length === 0 ? (
                <p className="pk-muted">No upcoming events.</p>
              ) : (
                <ul className="pk-rows">
                  {upcoming.map((e) => (
                    <li key={e.id}>
                      <span className={`pk-row-icon pk-t-${slug(e.type)}`} aria-hidden="true">
                        <CalendarDays size={18} />
                      </span>
                      <span className="pk-row-text">
                        <strong>{e.title}</strong>
                        <small>{e.type}</small>
                      </span>
                      <span className="pk-row-meta">{formatShort(e.date)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>

      {adding && <EventForm initialDate={selected} onSave={addEvent} onClose={() => setAdding(false)} />}
    </div>
  );
}

export default Calendar;