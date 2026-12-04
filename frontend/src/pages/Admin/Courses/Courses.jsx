import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Eye,
  IndianRupee,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";

import "./Courses.css";

/* ---------------------------------------------------------
   DATA
   Replace this with your API response (fetch in useEffect).
   Every number on the page is calculated from this list.
--------------------------------------------------------- */

const initialCourses = [
  { id: "CRS001", name: "Btech", code: "BTECH", duration: "4 years", fee: 120000, batches: 2, students: 28, status: "Active", description: "Four-year engineering degree programme with lab work." },
  { id: "CRS002", name: "Bcs", code: "BCS", duration: "3 years", fee: 60000, batches: 2, students: 24, status: "Active", description: "Bachelor of Computer Science covering core CS subjects." },
  { id: "CRS003", name: "BCA", code: "BCA", duration: "3 years", fee: 55000, batches: 1, students: 32, status: "Active", description: "Bachelor of Computer Applications for application development." },
  { id: "CRS004", name: "MCA", code: "MCA", duration: "2 years", fee: 80000, batches: 1, students: 18, status: "Active", description: "Master of Computer Applications with project work." },
  { id: "CRS005", name: "Bcom", code: "BCOM", duration: "3 years", fee: 40000, batches: 1, students: 22, status: "Inactive", description: "Bachelor of Commerce with accounting and finance." },
  { id: "CRS006", name: "Python Full Stack", code: "PYFS", duration: "6 months", fee: 25000, batches: 2, students: 40, status: "Active", description: "Python, Django and React from basics to deployment." },
  { id: "CRS007", name: "Web Development", code: "WEBD", duration: "5 months", fee: 20000, batches: 2, students: 36, status: "Active", description: "HTML, CSS, JavaScript and modern front-end tooling." },
  { id: "CRS008", name: "Data Analytics", code: "DATA", duration: "4 months", fee: 22000, batches: 1, students: 20, status: "Active", description: "Excel, SQL and Power BI for business analysis." },
  { id: "CRS009", name: "AI & Machine Learning", code: "AIML", duration: "8 months", fee: 45000, batches: 1, students: 16, status: "Active", description: "Machine learning foundations and applied AI projects." },
];

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */

const PAGE_SIZE = 6;
const STATUS_FILTERS = ["All", "Active", "Inactive"];

const EMPTY_FORM = {
  name: "",
  code: "",
  duration: "",
  fee: "",
  description: "",
  status: "Active",
};

const formatFee = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

const nextCourseId = (list) => {
  const highest = list.reduce(
    (max, c) => Math.max(max, parseInt(c.id.replace(/\D/g, ""), 10) || 0),
    0
  );
  return `CRS${String(highest + 1).padStart(3, "0")}`;
};

/* ---------------------------------------------------------
   SMALL COMPONENTS
--------------------------------------------------------- */

function StatusPill({ status }) {
  return (
    <span className={`crs-pill ${status === "Active" ? "crs-pill-good" : "crs-pill-bad"}`}>
      {status}
    </span>
  );
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="crs-modal-overlay" onClick={onClose}>
      <div
        className="crs-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="crs-modal-header">
          <h3>{title}</h3>
          <button type="button" className="crs-modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function SummaryTiles({ list }) {
  const active = list.filter((c) => c.status === "Active").length;
  const students = list.reduce((sum, c) => sum + c.students, 0);
  const batches = list.reduce((sum, c) => sum + c.batches, 0);

  const tiles = [
    { Icon: BookOpen, title: "Total Courses", value: list.length, note: "All programmes" },
    { Icon: CircleCheck, title: "Active Courses", value: active, note: "Open for admission", tone: "green" },
    { Icon: Users, title: "Enrolled Students", value: students, note: "Across all courses", tone: "blue" },
    { Icon: Layers, title: "Running Batches", value: batches, note: "Across all courses", tone: "purple" },
  ];

  return (
    <section className="crs-summary" aria-label="Course summary">
      {tiles.map(({ Icon, title, value, note, tone }) => (
        <div className="crs-tile" key={title}>
          <div className={`crs-tile-icon ${tone ? `tone-${tone}` : ""}`}>
            <Icon size={24} />
          </div>
          <div className="crs-tile-text">
            <p className="crs-tile-title">{title}</p>
            <h3>{value}</h3>
            <span className="crs-tile-note">{note}</span>
          </div>
        </div>
      ))}
    </section>
  );
}

function CourseDetails({ item, onClose, onBatches, onStudents }) {
  return (
    <Modal title={item.name} onClose={onClose}>
      <dl className="crs-details">
        <div><dt>Course ID</dt><dd>{item.id}</dd></div>
        <div><dt>Course code</dt><dd>{item.code}</dd></div>
        <div><dt>Duration</dt><dd>{item.duration}</dd></div>
        <div><dt>Total fee</dt><dd>{formatFee(item.fee)}</dd></div>
        <div><dt>Batches</dt><dd>{item.batches}</dd></div>
        <div><dt>Students</dt><dd>{item.students}</dd></div>
        <div><dt>Status</dt><dd><StatusPill status={item.status} /></dd></div>
      </dl>
      <p className="crs-desc">{item.description}</p>
      <div className="crs-form-actions">
        <button type="button" className="crs-btn crs-btn-outline" onClick={onStudents}>
          <Users size={16} /> View students
        </button>
        <button type="button" className="crs-btn" onClick={onBatches}>
          <Layers size={16} /> View batches
        </button>
      </div>
    </Modal>
  );
}

function CourseForm({ initial, list, onSave, onClose }) {
  const isEdit = Boolean(initial);
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [error, setError] = useState("");

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Enter the course name.");
    if (!form.code.trim()) return setError("Enter a course code.");
    if (!form.duration.trim()) return setError("Enter the course duration, for example 6 months.");
    if (!(Number(form.fee) > 0)) return setError("Enter a course fee greater than zero.");
    const clash = list.some(
      (c) =>
        c.id !== initial?.id &&
        c.code.toLowerCase() === form.code.trim().toLowerCase()
    );
    if (clash) return setError("Another course already uses this code.");
    onSave({
      ...form,
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      duration: form.duration.trim(),
      fee: Number(form.fee),
      description: form.description.trim(),
    });
  };

  return (
    <Modal title={isEdit ? "Edit course" : "Add course"} onClose={onClose}>
      <form className="crs-form" onSubmit={submit} noValidate>
        <label>
          Course name
          <input name="name" value={form.name} onChange={change} placeholder="e.g. Cyber Security" autoFocus />
        </label>
        <div className="crs-form-row">
          <label>
            Course code
            <input name="code" value={form.code} onChange={change} placeholder="e.g. CYBER" />
          </label>
          <label>
            Duration
            <input name="duration" value={form.duration} onChange={change} placeholder="e.g. 6 months" />
          </label>
        </div>
        <div className="crs-form-row">
          <label>
            Total fee (₹)
            <input name="fee" type="number" min="0" value={form.fee} onChange={change} />
          </label>
          <label>
            Status
            <select name="status" value={form.status} onChange={change}>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </label>
        </div>
        <label>
          Description
          <textarea name="description" value={form.description} onChange={change} placeholder="What does this course cover?" />
        </label>

        {error && <p className="crs-form-error" role="alert">{error}</p>}

        <div className="crs-form-actions">
          <button type="button" className="crs-btn crs-btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="crs-btn">
            {isEdit ? "Save changes" : "Add course"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function Courses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState(initialCourses);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [duration, setDuration] = useState("All");
  const [page, setPage] = useState(1);

  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null); // course object, or "new"
  const [notice, setNotice] = useState(null);

  const durations = useMemo(() => [...new Set(courses.map((c) => c.duration))], [courses]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter(
      (c) =>
        (status === "All" || c.status === status) &&
        (duration === "All" || c.duration === duration) &&
        (!q ||
          c.name.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q))
    );
  }, [courses, search, status, duration]);

  const countFor = (f) =>
    f === "All" ? courses.length : courses.filter((c) => c.status === f).length;

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const rows = visible.slice(start, start + PAGE_SIZE);
  const showingFrom = visible.length === 0 ? 0 : start + 1;
  const showingTo = Math.min(start + PAGE_SIZE, visible.length);

  const resetFilters = () => {
    setSearch("");
    setStatus("All");
    setDuration("All");
    setPage(1);
  };

  const saveCourse = (data) => {
    if (editing && editing !== "new") {
      setCourses((prev) => prev.map((c) => (c.id === editing.id ? { ...c, ...data } : c)));
      setNotice({ type: "success", text: `${data.name} was updated.` });
    } else {
      setCourses((prev) => [{ ...data, id: nextCourseId(prev), batches: 0, students: 0 }, ...prev]);
      resetFilters();
      setNotice({ type: "success", text: `${data.name} was added.` });
    }
    setEditing(null);
  };

  const deleteCourse = (item) => {
    if (item.students > 0) {
      setNotice({
        type: "error",
        text: `${item.name} has ${item.students} enrolled students. Mark it inactive instead of deleting it.`,
      });
      return;
    }
    if (window.confirm(`Delete ${item.name}? This cannot be undone.`)) {
      setCourses((prev) => prev.filter((c) => c.id !== item.id));
      setNotice({ type: "success", text: `${item.name} was deleted.` });
    }
  };

  return (
    <div className="crs-page">
      <div className="crs-container">
        <header className="crs-head">
          <div className="crs-title-row">
            <span className="crs-title-icon" aria-hidden="true">
              <BookOpen size={30} strokeWidth={1.8} />
            </span>
            <div className="crs-title-text">
              <h1>Courses</h1>
              <p>Create and manage courses, fees, duration and the batches that run under them.</p>
            </div>
          </div>

          <div className="crs-actions">
            <button
              type="button"
              className="crs-btn crs-btn-outline crs-btn-dark"
              onClick={() => navigate("/admin/batches")}
            >
              <Layers size={17} />
              Manage Batches
            </button>
            <button type="button" className="crs-btn" onClick={() => setEditing("new")}>
              <Plus size={18} />
              Add Course
            </button>
          </div>
        </header>

        {notice && (
          <div className={`crs-notice crs-notice-${notice.type}`} role="status">
            <span>{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message">
              <X size={16} />
            </button>
          </div>
        )}

        <SummaryTiles list={courses} />

        <section className="crs-card crs-card-table" aria-label="All courses">
          <div className="crs-toolbar">
            <div className="crs-tabs" role="group" aria-label="Filter by status">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={status === f}
                  onClick={() => {
                    setStatus(f);
                    setPage(1);
                  }}
                >
                  {f}
                  <span>{countFor(f)}</span>
                </button>
              ))}
            </div>

            <label className="crs-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search by course name, code or ID"
                aria-label="Search courses"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </label>

            <select
              className="crs-select"
              aria-label="Filter by duration"
              value={duration}
              onChange={(e) => {
                setDuration(e.target.value);
                setPage(1);
              }}
            >
              <option value="All">All durations</option>
              {durations.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <button type="button" className="crs-reset" onClick={resetFilters}>
              <RotateCcw size={15} />
              Reset
            </button>
          </div>

          <div className="crs-table-wrapper">
            <table className="crs-table">
              <thead>
                <tr>
                  <th scope="col">Course</th>
                  <th scope="col">Duration</th>
                  <th scope="col">Fee</th>
                  <th scope="col">Batches</th>
                  <th scope="col">Students</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr className="crs-empty-row">
                    <td colSpan={7}>No courses match your filters.</td>
                  </tr>
                )}

                {rows.map((c) => (
                  <tr key={c.id}>
                    <td data-label="Course">
                      <div className="crs-course-cell">
                        <span className="crs-course-icon" aria-hidden="true">
                          <BookOpen size={18} />
                        </span>
                        <div>
                          <span className="crs-main">{c.name}</span>
                          <span className="crs-sub">{c.id} &middot; {c.code}</span>
                        </div>
                      </div>
                    </td>
                    <td data-label="Duration">{c.duration}</td>
                    <td data-label="Fee">
                      <span className="crs-main">{formatFee(c.fee)}</span>
                    </td>
                    <td data-label="Batches">{c.batches}</td>
                    <td data-label="Students">{c.students}</td>
                    <td data-label="Status"><StatusPill status={c.status} /></td>
                    <td data-label="Actions">
                      <div className="crs-row-actions">
                        <button
                          type="button"
                          className="crs-icon-btn"
                          aria-label={`View ${c.name}`}
                          title="View"
                          onClick={() => setViewing(c)}
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          type="button"
                          className="crs-icon-btn"
                          aria-label={`Edit ${c.name}`}
                          title="Edit"
                          onClick={() => setEditing(c)}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="crs-icon-btn is-danger"
                          aria-label={`Delete ${c.name}`}
                          title="Delete"
                          onClick={() => deleteCourse(c)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="crs-footer">
            <p aria-live="polite">
              Showing {showingFrom} to {showingTo} of {visible.length} courses
            </p>
            <div className="crs-pagination">
              <button
                type="button"
                aria-label="Previous page"
                disabled={safePage === 1}
                onClick={() => setPage(safePage - 1)}
              >
                <ChevronLeft size={18} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  className={safePage === i + 1 ? "active" : ""}
                  aria-current={safePage === i + 1 ? "page" : undefined}
                  onClick={() => setPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                type="button"
                aria-label="Next page"
                disabled={safePage === totalPages}
                onClick={() => setPage(safePage + 1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>
      </div>

      {viewing && (
        <CourseDetails
          item={viewing}
          onClose={() => setViewing(null)}
          onBatches={() => navigate("/admin/batches")}
          onStudents={() => navigate("/admin/students")}
        />
      )}

      {editing && (
        <CourseForm
          initial={editing === "new" ? null : editing}
          list={courses}
          onSave={saveCourse}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

export default Courses;