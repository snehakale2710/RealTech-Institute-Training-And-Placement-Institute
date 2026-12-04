import { useState } from "react";
import { Bell, Building2, Save, Settings as SettingsIcon, SlidersHorizontal } from "lucide-react";

import { Notice, PageHeader } from "../../../components/Common/PageKit";

/* ---------------------------------------------------------
   DATA
   Replace this with your API response (fetch in useEffect).
--------------------------------------------------------- */

const initialSettings = {
  name: "Real Tech Training and Placement Institute",
  email: "info@realtechinstitute.com",
  phone: "9876543210",
  address: "Pimpri, Maharashtra, India",
  academicYear: "2026-27",
  minAttendance: 75,
  lateFee: 200,
  reminderDays: 5,
  classReminder: true,
  emailAlerts: true,
  feeAlerts: true,
  assignmentAlerts: true,
  weeklyReport: false,
};

const SECTIONS = ["Institute", "Rules", "Notifications"];

const TOGGLES = [
  { key: "emailAlerts", title: "Email notifications", text: "Email students when a new announcement is published." },
  { key: "feeAlerts", title: "Fee reminders", text: "Remind students before an installment is due." },
  { key: "assignmentAlerts", title: "Assignment reminders", text: "Remind students two days before a deadline." },
  { key: "classReminder", title: "Class reminders", text: "Send the meeting link 30 minutes before every online class." },
  { key: "weeklyReport", title: "Weekly summary", text: "Email yourself a summary of students, fees and attendance every Monday." },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ---------------------------------------------------------
   PAGE
--------------------------------------------------------- */

function Settings() {
  const [saved, setSaved] = useState(initialSettings);
  const [form, setForm] = useState(initialSettings);
  const [section, setSection] = useState(SECTIONS[0]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  const changed = JSON.stringify(form) !== JSON.stringify(saved);

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const toggle = (key) => setForm((prev) => ({ ...prev, [key]: !prev[key] }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Enter the institute name.");
    if (!EMAIL_PATTERN.test(form.email.trim())) return setError("Enter a valid email address.");
    if (form.phone.replace(/\D/g, "").length !== 10) return setError("Enter a 10-digit phone number.");
    const attendance = Number(form.minAttendance);
    if (!(attendance >= 0 && attendance <= 100)) return setError("Minimum attendance must be between 0 and 100.");
    if (!(Number(form.lateFee) >= 0)) return setError("Late fee cannot be negative.");
    if (!(Number(form.reminderDays) >= 1)) return setError("Remind students at least 1 day before the due date.");

    const next = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.replace(/\D/g, ""),
      address: form.address.trim(),
      minAttendance: attendance,
      lateFee: Number(form.lateFee),
      reminderDays: Number(form.reminderDays),
    };
    // TODO: replace with your API call
    setSaved(next);
    setForm(next);
    setNotice({ type: "success", text: "Your settings were saved." });
  };

  const discard = () => {
    setForm(saved);
    setError("");
  };

  return (
    <div className="pk-page">
      <div className="pk-container">
        <PageHeader
          icon={SettingsIcon}
          title="Settings"
          text="Institute details, attendance and fee rules, and notification preferences."
        />

        <Notice notice={notice} onClose={() => setNotice(null)} />

        <section className="pk-card" aria-label="Settings">
          <div className="pk-toolbar">
            <div className="pk-tabs" role="group" aria-label="Settings sections">
              {SECTIONS.map((s) => (
                <button key={s} type="button" aria-pressed={section === s} onClick={() => setSection(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <form className="pk-form pk-pad" onSubmit={submit} noValidate style={{ paddingTop: 4 }}>
            {section === "Institute" && (
              <>
                <h3 className="pk-section-title"><Building2 size={16} style={{ verticalAlign: "-3px" }} /> Institute details</h3>
                <p className="pk-section-text">Shown on receipts, emails and the student portal.</p>
                <label>
                  Institute name
                  <input name="name" value={form.name} onChange={change} />
                </label>
                <div className="pk-form-row">
                  <label>
                    Contact email
                    <input name="email" type="email" value={form.email} onChange={change} />
                  </label>
                  <label>
                    Contact phone
                    <input name="phone" type="tel" value={form.phone} onChange={change} />
                  </label>
                </div>
                <div className="pk-form-row">
                  <label>
                    Academic year
                    <select name="academicYear" value={form.academicYear} onChange={change}>
                      <option>2025-26</option>
                      <option>2026-27</option>
                      <option>2027-28</option>
                    </select>
                  </label>
                  <label>
                    Address
                    <input name="address" value={form.address} onChange={change} />
                  </label>
                </div>
              </>
            )}

            {section === "Rules" && (
              <>
                <h3 className="pk-section-title"><SlidersHorizontal size={16} style={{ verticalAlign: "-3px" }} /> Attendance and fee rules</h3>
                <p className="pk-section-text">These rules decide who is marked as short on attendance and when fee reminders go out.</p>
                <div className="pk-form-row">
                  <label>
                    Minimum attendance (%)
                    <input name="minAttendance" type="number" min="0" max="100" value={form.minAttendance} onChange={change} />
                    <small>Students below this are flagged on the Attendance page.</small>
                  </label>
                  <label>
                    Late fee per overdue installment (₹)
                    <input name="lateFee" type="number" min="0" value={form.lateFee} onChange={change} />
                  </label>
                </div>
                <label>
                  Send fee reminder before due date (days)
                  <input name="reminderDays" type="number" min="1" value={form.reminderDays} onChange={change} />
                </label>
              </>
            )}

            {section === "Notifications" && (
              <>
                <h3 className="pk-section-title"><Bell size={16} style={{ verticalAlign: "-3px" }} /> Notification preferences</h3>
                <p className="pk-section-text">Choose what the system sends automatically.</p>
                <ul className="pk-toggles">
                  {TOGGLES.map((t) => (
                    <li key={t.key}>
                      <span>
                        <strong>{t.title}</strong>
                        <small>{t.text}</small>
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={form[t.key]}
                        aria-label={t.title}
                        className={`pk-switch ${form[t.key] ? "on" : ""}`}
                        onClick={() => toggle(t.key)}
                      />
                    </li>
                  ))}
                </ul>
              </>
            )}

            {error && <p className="pk-form-error" role="alert">{error}</p>}

            <div className="pk-form-actions">
              <button type="button" className="pk-btn pk-btn-outline" disabled={!changed} onClick={discard}>
                Discard changes
              </button>
              <button type="submit" className="pk-btn" disabled={!changed}>
                <Save size={16} />
                Save changes
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Settings;