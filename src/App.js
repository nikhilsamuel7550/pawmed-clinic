import { useState, useEffect, useCallback } from "react";

// ─── Storage Helpers ───────────────────────────────────────────────────────────
const STORAGE_KEYS = {
  patients: "vetclinic_patients",
  invoices: "vetclinic_invoices",
  medicines: "vetclinic_medicines",
  expenses: "vetclinic_expenses",
};

const load = (key, fallback) => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch { return fallback; }
};
const save = (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
};

// ─── Default Data ──────────────────────────────────────────────────────────────
const DEFAULT_MEDICINES = [
  { id: "m1", name: "Amoxicillin 250mg", category: "Antibiotic", stock: 120, unit: "tablets", price: 8 },
  { id: "m2", name: "Ivermectin 1%", category: "Antiparasitic", stock: 50, unit: "ml", price: 15 },
  { id: "m3", name: "Dexamethasone", category: "Steroid", stock: 80, unit: "tablets", price: 5 },
  { id: "m4", name: "Metronidazole 400mg", category: "Antibiotic", stock: 60, unit: "tablets", price: 6 },
  { id: "m5", name: "Vitamin B Complex", category: "Supplement", stock: 200, unit: "ml", price: 12 },
  { id: "m6", name: "Rabies Vaccine", category: "Vaccine", stock: 30, unit: "dose", price: 180 },
];

const ANIMAL_TYPES = ["Dog", "Cat", "Cow", "Goat", "Hen", "Other"];
const SPECIES_EMOJI = { Dog: "🐕", Cat: "🐈", Cow: "🐄", Goat: "🐐", Hen: "🐓", Other: "🐾" };

// ─── Utility ───────────────────────────────────────────────────────────────────
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fmt = (n) => `₹${Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
const today = () => new Date().toISOString().split("T")[0];

// ─── Icons (inline SVG) ────────────────────────────────────────────────────────
const Icon = ({ name, size = 18 }) => {
  const paths = {
    patients: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8 0v4m2-2h-4",
    billing: "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 0 2-2h2a2 2 0 0 0 2 2m-6 9l2 2 4-4",
    accounting: "M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
    medicine: "M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 0 2-2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 0-2-2V9m0 0h18",
    plus: "M12 5v14M5 12h14",
    close: "M18 6L6 18M6 6l12 12",
    edit: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z",
    trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
    search: "M21 21l-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z",
    check: "M20 6L9 17l-5-5",
    eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
    print: "M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6v-8z",
    alert: "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name] || ""} />
    </svg>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
//  MAIN APP
// ══════════════════════════════════════════════════════════════════════════════
export default function VetClinicApp() {
  const [tab, setTab] = useState("patients");
  const [patients, setPatients] = useState(() => load(STORAGE_KEYS.patients, []));
  const [invoices, setInvoices] = useState(() => load(STORAGE_KEYS.invoices, []));
  const [medicines, setMedicines] = useState(() => load(STORAGE_KEYS.medicines, DEFAULT_MEDICINES));
  const [expenses, setExpenses] = useState(() => load(STORAGE_KEYS.expenses, []));

  useEffect(() => save(STORAGE_KEYS.patients, patients), [patients]);
  useEffect(() => save(STORAGE_KEYS.invoices, invoices), [invoices]);
  useEffect(() => save(STORAGE_KEYS.medicines, medicines), [medicines]);
  useEffect(() => save(STORAGE_KEYS.expenses, expenses), [expenses]);

  const stats = {
    totalPatients: patients.length,
    totalRevenue: invoices.filter(i => i.status === "paid").reduce((s, i) => s + i.total, 0),
    pendingAmount: invoices.filter(i => i.status === "pending").reduce((s, i) => s + i.total, 0),
    totalExpenses: expenses.reduce((s, e) => s + e.amount, 0),
    lowStock: medicines.filter(m => m.stock < 20).length,
    todayInvoices: invoices.filter(i => i.date === today()).length,
  };

  const tabs = [
    { id: "patients", label: "Patients", icon: "patients" },
    { id: "billing", label: "Billing", icon: "billing" },
    { id: "accounting", label: "Accounts", icon: "accounting" },
    { id: "medicines", label: "Medicines", icon: "medicine" },
  ];

  return (
    <div style={{ fontFamily: "'Georgia', 'Times New Roman', serif", background: "#f5f0e8", minHeight: "100vh", color: "#2c1810" }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input, select, textarea { font-family: inherit; }
        button { cursor: pointer; font-family: inherit; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #ede7d9; } ::-webkit-scrollbar-thumb { background: #b5956a; border-radius: 3px; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideIn { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: translateX(0); } }
        .fade-in { animation: fadeIn 0.3s ease; }
        .tab-btn { transition: all 0.2s; }
        .tab-btn:hover { background: rgba(181,149,106,0.15) !important; }
        .btn-primary { transition: all 0.2s; } .btn-primary:hover { filter: brightness(1.1); transform: translateY(-1px); }
        .card { transition: box-shadow 0.2s; } .card:hover { box-shadow: 0 4px 20px rgba(44,24,16,0.12) !important; }
        .row-hover:hover { background: #fdf8f2 !important; }
        input:focus, select:focus, textarea:focus { outline: 2px solid #b5956a; outline-offset: 1px; }
      `}</style>

      {/* ── Header ── */}
      <div style={{ background: "#2c1810", color: "#f5f0e8", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64, boxShadow: "0 2px 12px rgba(0,0,0,0.3)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 28 }}>🐾</span>
          <div>
            <div style={{ fontFamily: "'Georgia', serif", fontSize: 20, fontWeight: "bold", letterSpacing: 1, color: "#e8d5b0" }}>PawMed Clinic</div>
            <div style={{ fontSize: 11, color: "#b5956a", letterSpacing: 2, textTransform: "uppercase" }}>Veterinary Management System</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 24, fontSize: 13, color: "#c8b08a" }}>
          <span>📅 {new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
          {stats.lowStock > 0 && <span style={{ color: "#e8956a", display: "flex", alignItems: "center", gap: 4 }}><Icon name="alert" size={14} /> {stats.lowStock} low stock</span>}
        </div>
      </div>

      {/* ── Stats Bar ── */}
      <div style={{ background: "#3d2416", padding: "10px 24px", display: "flex", gap: 32, overflowX: "auto" }}>
        {[
          { label: "Total Patients", value: stats.totalPatients, color: "#7ec8a4" },
          { label: "Revenue Collected", value: fmt(stats.totalRevenue), color: "#7ec8a4" },
          { label: "Pending Amount", value: fmt(stats.pendingAmount), color: "#e8956a" },
          { label: "Today's Invoices", value: stats.todayInvoices, color: "#a4c8e8" },
          { label: "Net Profit", value: fmt(stats.totalRevenue - stats.totalExpenses), color: "#c8a4e8" },
        ].map(s => (
          <div key={s.label} style={{ whiteSpace: "nowrap", textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: "bold", color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 10, color: "#8a6a50", textTransform: "uppercase", letterSpacing: 1 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── Navigation ── */}
      <div style={{ background: "#ede7d9", borderBottom: "2px solid #d4c4a8", padding: "0 24px", display: "flex", gap: 4 }}>
        {tabs.map(t => (
          <button key={t.id} className="tab-btn" onClick={() => setTab(t.id)} style={{
            padding: "14px 22px", border: "none", borderBottom: tab === t.id ? "3px solid #2c1810" : "3px solid transparent",
            background: tab === t.id ? "#f5f0e8" : "transparent", color: tab === t.id ? "#2c1810" : "#6b4c35",
            fontWeight: tab === t.id ? "bold" : "normal", fontSize: 14, display: "flex", alignItems: "center", gap: 8,
            borderRadius: "6px 6px 0 0", letterSpacing: 0.5,
          }}>
            <Icon name={t.icon} size={16} /> {t.label}
          </button>
        ))}
      </div>

      {/* ── Content ── */}
      <div style={{ padding: 24, maxWidth: 1300, margin: "0 auto" }} className="fade-in">
        {tab === "patients" && <PatientsTab patients={patients} setPatients={setPatients} invoices={invoices} setInvoices={setInvoices} medicines={medicines} setMedicines={setMedicines} />}
        {tab === "billing" && <BillingTab invoices={invoices} setInvoices={setInvoices} patients={patients} medicines={medicines} setMedicines={setMedicines} />}
        {tab === "accounting" && <AccountingTab invoices={invoices} expenses={expenses} setExpenses={setExpenses} />}
        {tab === "medicines" && <MedicinesTab medicines={medicines} setMedicines={setMedicines} />}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
//  PATIENTS TAB
// ══════════════════════════════════════════════════════════════════════════════
function PatientsTab({ patients, setPatients, invoices, setInvoices, medicines, setMedicines }) {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [viewPatient, setViewPatient] = useState(null);
  const [editPatient, setEditPatient] = useState(null);
  const blank = { name: "", species: "Dog", breed: "", age: "", weight: "", ownerName: "", ownerPhone: "", address: "", notes: "" };
  const [form, setForm] = useState(blank);

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.ownerName.toLowerCase().includes(search.toLowerCase()) ||
    p.ownerPhone.includes(search)
  );

  const submit = () => {
    if (!form.name || !form.ownerName) return alert("Patient name and owner name are required.");
    if (editPatient) {
      setPatients(ps => ps.map(p => p.id === editPatient.id ? { ...editPatient, ...form } : p));
    } else {
      setPatients(ps => [...ps, { ...form, id: uid(), registeredOn: today(), visits: [] }]);
    }
    setForm(blank); setShowForm(false); setEditPatient(null);
  };

  const del = (id) => {
    if (window.confirm("Delete this patient and all their records?")) setPatients(ps => ps.filter(p => p.id !== id));
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontFamily: "Georgia, serif", color: "#2c1810" }}>Patient Records</h2>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#8a6a50" }}><Icon name="search" size={15} /></span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patients…" style={{ padding: "8px 12px 8px 34px", borderRadius: 8, border: "1.5px solid #d4c4a8", background: "#fdf8f2", width: 240, fontSize: 14 }} />
          </div>
          <button className="btn-primary" onClick={() => { setShowForm(true); setForm(blank); setEditPatient(null); }} style={{ background: "#2c1810", color: "#e8d5b0", padding: "9px 18px", borderRadius: 8, border: "none", display: "flex", alignItems: "center", gap: 7, fontSize: 14, fontWeight: "bold" }}>
            <Icon name="plus" size={15} /> New Patient
          </button>
        </div>
      </div>

      {/* Patient Table */}
      <div className="card" style={{ background: "#fff", borderRadius: 12, border: "1.5px solid #d4c4a8", overflow: "hidden", boxShadow: "0 2px 12px rgba(44,24,16,0.07)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ background: "#3d2416", color: "#e8d5b0" }}>
              {["Animal", "Species", "Breed", "Owner", "Phone", "Registered", "Actions"].map(h => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontWeight: "600", fontSize: 12, letterSpacing: 0.8, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 40, textAlign: "center", color: "#8a6a50" }}>No patients found. Add your first patient!</td></tr>
            ) : filtered.map((p, i) => (
              <tr key={p.id} className="row-hover" style={{ borderBottom: "1px solid #ede7d9", background: i % 2 === 0 ? "#fff" : "#fdf8f2" }}>
                <td style={{ padding: "11px 16px", fontWeight: "600" }}>{SPECIES_EMOJI[p.species] || "🐾"} {p.name}</td>
                <td style={{ padding: "11px 16px" }}>{p.species}</td>
                <td style={{ padding: "11px 16px", color: "#6b4c35" }}>{p.breed || "—"}</td>
                <td style={{ padding: "11px 16px" }}>{p.ownerName}</td>
                <td style={{ padding: "11px 16px", color: "#6b4c35" }}>{p.ownerPhone}</td>
                <td style={{ padding: "11px 16px", color: "#8a6a50", fontSize: 12 }}>{p.registeredOn}</td>
                <td style={{ padding: "11px 16px" }}>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setViewPatient(p)} style={{ background: "#e8f4ee", color: "#2d7a50", border: "none", borderRadius: 6, padding: "5px 10px", fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}><Icon name="eye" size={12} /> View</button>
                    <button onClick={() => { setEditPatient(p); setForm({ name: p.name, species: p.species, breed: p.breed, age: p.age, weight: p.weight, ownerName: p.ownerName, ownerPhone: p.ownerPhone, address: p.address, notes: p.notes }); setShowForm(true); }} style={{ background: "#e8f0f8", color: "#2d5a8a", border: "none", borderRadius: 6, padding: "5px 10px", fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}><Icon name="edit" size={12} /> Edit</button>
                    <button onClick={() => del(p.id)} style={{ background: "#fde8e8", color: "#8a2d2d", border: "none", borderRadius: 6, padding: "5px 10px", fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}><Icon name="trash" size={12} /> Del</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Patient Form Modal */}
      {showForm && <Modal onClose={() => { setShowForm(false); setEditPatient(null); }} title={editPatient ? "Edit Patient" : "Register New Patient"}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <FormField label="Animal Name *" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} />
          <div>
            <label style={labelStyle}>Species *</label>
            <select value={form.species} onChange={e => setForm(f => ({ ...f, species: e.target.value }))} style={inputStyle}>
              {ANIMAL_TYPES.map(a => <option key={a}>{a}</option>)}
            </select>
          </div>
          <FormField label="Breed" value={form.breed} onChange={v => setForm(f => ({ ...f, breed: v }))} />
          <FormField label="Age (yrs/months)" value={form.age} onChange={v => setForm(f => ({ ...f, age: v }))} />
          <FormField label="Weight (kg)" type="number" value={form.weight} onChange={v => setForm(f => ({ ...f, weight: v }))} />
          <FormField label="Owner Name *" value={form.ownerName} onChange={v => setForm(f => ({ ...f, ownerName: v }))} />
          <FormField label="Owner Phone" type="tel" value={form.ownerPhone} onChange={v => setForm(f => ({ ...f, ownerPhone: v }))} />
          <FormField label="Address" value={form.address} onChange={v => setForm(f => ({ ...f, address: v }))} />
        </div>
        <div style={{ marginTop: 12 }}>
          <label style={labelStyle}>Medical Notes</label>
          <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={3} style={{ ...inputStyle, resize: "vertical", width: "100%" }} placeholder="Allergies, chronic conditions, vaccination history…" />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
          <button onClick={() => { setShowForm(false); setEditPatient(null); }} style={{ padding: "9px 20px", borderRadius: 8, border: "1.5px solid #d4c4a8", background: "transparent", fontSize: 14 }}>Cancel</button>
          <button className="btn-primary" onClick={submit} style={{ padding: "9px 24px", borderRadius: 8, border: "none", background: "#2c1810", color: "#e8d5b0", fontSize: 14, fontWeight: "bold" }}>{editPatient ? "Save Changes" : "Register Patient"}</button>
        </div>
      </Modal>}

      {/* View Patient Modal */}
      {viewPatient && <PatientDetailModal patient={viewPatient} invoices={invoices} onClose={() => setViewPatient(null)} />}
    </div>
  );
}

function PatientDetailModal({ patient, invoices, onClose }) {
  const patientInvoices = invoices.filter(i => i.patientId === patient.id);
  const totalSpent = patientInvoices.filter(i => i.status === "paid").reduce((s, i) => s + i.total, 0);
  return (
    <Modal onClose={onClose} title={`${SPECIES_EMOJI[patient.species] || "🐾"} ${patient.name} — Patient Profile`} wide>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <InfoBlock label="Species / Breed" value={`${patient.species}${patient.breed ? ` · ${patient.breed}` : ""}`} />
        <InfoBlock label="Age / Weight" value={`${patient.age || "—"} / ${patient.weight ? patient.weight + " kg" : "—"}`} />
        <InfoBlock label="Owner" value={patient.ownerName} />
        <InfoBlock label="Phone" value={patient.ownerPhone || "—"} />
        <InfoBlock label="Address" value={patient.address || "—"} />
        <InfoBlock label="Registered On" value={patient.registeredOn} />
        <InfoBlock label="Total Visits" value={patientInvoices.length} />
        <InfoBlock label="Total Spent" value={fmt(totalSpent)} highlight />
      </div>
      {patient.notes && <div style={{ marginTop: 16, background: "#fdf8f2", border: "1px solid #d4c4a8", borderRadius: 8, padding: 14 }}>
        <div style={{ fontSize: 11, color: "#8a6a50", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>Medical Notes</div>
        <div style={{ fontSize: 14, color: "#2c1810" }}>{patient.notes}</div>
      </div>}
      {patientInvoices.length > 0 && <div style={{ marginTop: 20 }}>
        <div style={{ fontSize: 13, fontWeight: "bold", color: "#2c1810", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>Visit History</div>
        {patientInvoices.slice(-5).reverse().map(inv => (
          <div key={inv.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", background: "#fdf8f2", borderRadius: 6, marginBottom: 6, border: "1px solid #ede7d9" }}>
            <span style={{ fontSize: 13 }}>{inv.date} · {inv.diagnosis || "Checkup"}</span>
            <span style={{ fontWeight: "bold", color: inv.status === "paid" ? "#2d7a50" : "#c8600a" }}>{fmt(inv.total)} · {inv.status}</span>
          </div>
        ))}
      </div>}
    </Modal>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
//  BILLING TAB
// ══════════════════════════════════════════════════════════════════════════════
function BillingTab({ invoices, setInvoices, patients, medicines, setMedicines }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [viewInvoice, setViewInvoice] = useState(null);

  const filtered = invoices.filter(i => {
    const p = patients.find(p => p.id === i.patientId);
    const matchSearch = (p?.name || "").toLowerCase().includes(search.toLowerCase()) || i.id.includes(search);
    const matchStatus = statusFilter === "all" || i.status === statusFilter;
    return matchSearch && matchStatus;
  }).sort((a, b) => b.date.localeCompare(a.date));

  const markPaid = (id) => setInvoices(is => is.map(i => i.id === id ? { ...i, status: "paid" } : i));
  const del = (id) => { if (window.confirm("Delete this invoice?")) setInvoices(is => is.filter(i => i.id !== id)); };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontFamily: "Georgia, serif" }}>Billing & Invoices</h2>
        <div style={{ display: "flex", gap: 12 }}>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: "1.5px solid #d4c4a8", background: "#fdf8f2", fontSize: 14 }}>
            <option value="all">All Status</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
          </select>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#8a6a50" }}><Icon name="search" size={15} /></span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search invoices…" style={{ padding: "8px 12px 8px 34px", borderRadius: 8, border: "1.5px solid #d4c4a8", background: "#fdf8f2", width: 220, fontSize: 14 }} />
          </div>
          <button className="btn-primary" onClick={() => setShowForm(true)} style={{ background: "#2c1810", color: "#e8d5b0", padding: "9px 18px", borderRadius: 8, border: "none", display: "flex", alignItems: "center", gap: 7, fontSize: 14, fontWeight: "bold" }}>
            <Icon name="plus" size={15} /> New Invoice
          </button>
        </div>
      </div>

      <div className="card" style={{ background: "#fff", borderRadius: 12, border: "1.5px solid #d4c4a8", overflow: "hidden", boxShadow: "0 2px 12px rgba(44,24,16,0.07)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ background: "#3d2416", color: "#e8d5b0" }}>
              {["Invoice #", "Date", "Patient", "Diagnosis", "Amount", "Status", "Actions"].map(h => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontWeight: "600", fontSize: 12, letterSpacing: 0.8, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 40, textAlign: "center", color: "#8a6a50" }}>No invoices found.</td></tr>
            ) : filtered.map((inv, i) => {
              const p = patients.find(pt => pt.id === inv.patientId);
              return (
                <tr key={inv.id} className="row-hover" style={{ borderBottom: "1px solid #ede7d9", background: i % 2 === 0 ? "#fff" : "#fdf8f2" }}>
                  <td style={{ padding: "11px 16px", fontFamily: "monospace", fontSize: 12, color: "#6b4c35" }}>#{inv.id.slice(-6).toUpperCase()}</td>
                  <td style={{ padding: "11px 16px" }}>{inv.date}</td>
                  <td style={{ padding: "11px 16px", fontWeight: "600" }}>{p ? `${SPECIES_EMOJI[p.species] || "🐾"} ${p.name}` : "Unknown"}<div style={{ fontSize: 11, color: "#8a6a50" }}>{p?.ownerName}</div></td>
                  <td style={{ padding: "11px 16px", color: "#6b4c35" }}>{inv.diagnosis || "—"}</td>
                  <td style={{ padding: "11px 16px", fontWeight: "bold" }}>{fmt(inv.total)}</td>
                  <td style={{ padding: "11px 16px" }}>
                    <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: "600", background: inv.status === "paid" ? "#d4f0e0" : "#fde8d4", color: inv.status === "paid" ? "#1a6640" : "#a0440a" }}>{inv.status}</span>
                  </td>
                  <td style={{ padding: "11px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={() => setViewInvoice(inv)} style={{ background: "#e8f4ee", color: "#2d7a50", border: "none", borderRadius: 6, padding: "5px 8px", fontSize: 12, display: "flex", alignItems: "center", gap: 3 }}><Icon name="eye" size={12} /> View</button>
                      {inv.status === "pending" && <button onClick={() => markPaid(inv.id)} style={{ background: "#d4f0e0", color: "#1a6640", border: "none", borderRadius: 6, padding: "5px 8px", fontSize: 12, display: "flex", alignItems: "center", gap: 3 }}><Icon name="check" size={12} /> Paid</button>}
                      <button onClick={() => del(inv.id)} style={{ background: "#fde8e8", color: "#8a2d2d", border: "none", borderRadius: 6, padding: "5px 8px", fontSize: 12 }}><Icon name="trash" size={12} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showForm && <InvoiceForm patients={patients} medicines={medicines} setMedicines={setMedicines} onSave={(inv) => { setInvoices(is => [...is, inv]); setShowForm(false); }} onClose={() => setShowForm(false)} />}
      {viewInvoice && <InvoiceViewModal invoice={viewInvoice} patient={patients.find(p => p.id === viewInvoice.patientId)} onClose={() => setViewInvoice(null)} />}
    </div>
  );
}

function InvoiceForm({ patients, medicines, setMedicines, onSave, onClose }) {
  const [patientId, setPatientId] = useState("");
  const [date, setDate] = useState(today());
  const [diagnosis, setDiagnosis] = useState("");
  const [consultFee, setConsultFee] = useState(200);
  const [status, setStatus] = useState("pending");
  const [items, setItems] = useState([]);
  const [medSel, setMedSel] = useState("");
  const [medQty, setMedQty] = useState(1);
  const [customItems, setCustomItems] = useState([{ desc: "", amount: "" }]);

  const addMed = () => {
    const med = medicines.find(m => m.id === medSel);
    if (!med) return;
    if (med.stock < medQty) return alert(`Only ${med.stock} ${med.unit} in stock.`);
    setItems(is => [...is, { type: "medicine", medId: med.id, name: med.name, qty: medQty, unit: med.unit, unitPrice: med.price, total: med.price * medQty }]);
    setMedSel(""); setMedQty(1);
  };

  const removeMed = (idx) => setItems(is => is.filter((_, i) => i !== idx));

  const subtotal = consultFee + items.reduce((s, i) => s + i.total, 0) + customItems.filter(c => c.desc && c.amount).reduce((s, c) => s + Number(c.amount), 0);
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  const save = () => {
    if (!patientId) return alert("Please select a patient.");
    // Deduct medicine stock
    const updatedMeds = [...medicines];
    items.forEach(item => {
      const idx = updatedMeds.findIndex(m => m.id === item.medId);
      if (idx !== -1) updatedMeds[idx] = { ...updatedMeds[idx], stock: updatedMeds[idx].stock - item.qty };
    });
    setMedicines(updatedMeds);
    onSave({ id: uid(), patientId, date, diagnosis, consultFee: Number(consultFee), items, customItems: customItems.filter(c => c.desc && c.amount), subtotal, tax, total, status });
  };

  return (
    <Modal onClose={onClose} title="Create New Invoice" wide>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 20 }}>
        <div>
          <label style={labelStyle}>Patient *</label>
          <select value={patientId} onChange={e => setPatientId(e.target.value)} style={inputStyle}>
            <option value="">Select patient…</option>
            {patients.map(p => <option key={p.id} value={p.id}>{SPECIES_EMOJI[p.species] || "🐾"} {p.name} ({p.ownerName})</option>)}
          </select>
        </div>
        <FormField label="Date" type="date" value={date} onChange={v => setDate(v)} />
        <div>
          <label style={labelStyle}>Status</label>
          <select value={status} onChange={e => setStatus(e.target.value)} style={inputStyle}>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
          </select>
        </div>
        <div style={{ gridColumn: "1 / -1" }}>
          <FormField label="Diagnosis / Treatment" value={diagnosis} onChange={v => setDiagnosis(v)} />
        </div>
        <FormField label="Consultation Fee (₹)" type="number" value={consultFee} onChange={v => setConsultFee(v)} />
      </div>

      {/* Medicines */}
      <div style={{ background: "#fdf8f2", borderRadius: 10, border: "1px solid #d4c4a8", padding: 16, marginBottom: 16 }}>
        <div style={{ fontWeight: "bold", fontSize: 13, textTransform: "uppercase", letterSpacing: 1, color: "#2c1810", marginBottom: 12 }}>Medicines Dispensed</div>
        <div style={{ display: "flex", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
          <select value={medSel} onChange={e => setMedSel(e.target.value)} style={{ ...inputStyle, flex: 2, minWidth: 180 }}>
            <option value="">Select medicine…</option>
            {medicines.filter(m => m.stock > 0).map(m => <option key={m.id} value={m.id}>{m.name} (stock: {m.stock} {m.unit}) — {fmt(m.price)}/{m.unit}</option>)}
          </select>
          <input type="number" min={1} value={medQty} onChange={e => setMedQty(Number(e.target.value))} style={{ ...inputStyle, width: 80 }} />
          <button onClick={addMed} className="btn-primary" style={{ background: "#2c1810", color: "#e8d5b0", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}><Icon name="plus" size={14} /> Add</button>
        </div>
        {items.map((item, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 10px", background: "#fff", borderRadius: 6, marginBottom: 6, border: "1px solid #ede7d9" }}>
            <span style={{ fontSize: 13 }}>{item.name} × {item.qty} {item.unit}</span>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ fontWeight: "bold", fontSize: 13 }}>{fmt(item.total)}</span>
              <button onClick={() => removeMed(i)} style={{ background: "#fde8e8", color: "#8a2d2d", border: "none", borderRadius: 4, padding: "3px 7px", fontSize: 11 }}>✕</button>
            </div>
          </div>
        ))}
      </div>

      {/* Custom Items */}
      <div style={{ background: "#fdf8f2", borderRadius: 10, border: "1px solid #d4c4a8", padding: 16, marginBottom: 16 }}>
        <div style={{ fontWeight: "bold", fontSize: 13, textTransform: "uppercase", letterSpacing: 1, color: "#2c1810", marginBottom: 10 }}>Other Charges</div>
        {customItems.map((ci, i) => (
          <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8 }}>
            <input placeholder="Description (e.g. X-Ray, Lab test)" value={ci.desc} onChange={e => setCustomItems(cs => cs.map((c, j) => j === i ? { ...c, desc: e.target.value } : c))} style={{ ...inputStyle, flex: 2 }} />
            <input type="number" placeholder="Amount ₹" value={ci.amount} onChange={e => setCustomItems(cs => cs.map((c, j) => j === i ? { ...c, amount: e.target.value } : c))} style={{ ...inputStyle, width: 130 }} />
            {i > 0 && <button onClick={() => setCustomItems(cs => cs.filter((_, j) => j !== i))} style={{ background: "#fde8e8", color: "#8a2d2d", border: "none", borderRadius: 6, padding: "6px 10px" }}>✕</button>}
          </div>
        ))}
        <button onClick={() => setCustomItems(cs => [...cs, { desc: "", amount: "" }])} style={{ fontSize: 12, color: "#6b4c35", background: "transparent", border: "1px dashed #b5956a", borderRadius: 6, padding: "5px 14px" }}>+ Add Row</button>
      </div>

      {/* Totals */}
      <div style={{ background: "#2c1810", color: "#e8d5b0", borderRadius: 10, padding: 16, marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14 }}><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 14 }}><span>GST (5%)</span><span>{fmt(tax)}</span></div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: "bold", borderTop: "1px solid #5a3a28", paddingTop: 8 }}><span>Total</span><span style={{ color: "#7ec8a4" }}>{fmt(total)}</span></div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button onClick={onClose} style={{ padding: "9px 20px", borderRadius: 8, border: "1.5px solid #d4c4a8", background: "transparent", fontSize: 14 }}>Cancel</button>
        <button className="btn-primary" onClick={save} style={{ padding: "9px 28px", borderRadius: 8, border: "none", background: "#2c1810", color: "#e8d5b0", fontSize: 14, fontWeight: "bold" }}>Save Invoice</button>
      </div>
    </Modal>
  );
}

function InvoiceViewModal({ invoice, patient, onClose }) {
  return (
    <Modal onClose={onClose} title={`Invoice #${invoice.id.slice(-6).toUpperCase()}`} wide>
      <div style={{ fontFamily: "Georgia, serif" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: "bold", color: "#2c1810" }}>🐾 PawMed Clinic</div>
            <div style={{ fontSize: 12, color: "#8a6a50" }}>Veterinary Services</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 14, color: "#6b4c35" }}>Date: {invoice.date}</div>
            <div style={{ fontSize: 14, color: "#6b4c35" }}>Status: <span style={{ fontWeight: "bold", color: invoice.status === "paid" ? "#1a6640" : "#c8600a" }}>{invoice.status.toUpperCase()}</span></div>
          </div>
        </div>
        {patient && <div style={{ background: "#fdf8f2", padding: 12, borderRadius: 8, marginBottom: 16 }}>
          <div style={{ fontWeight: "bold" }}>{SPECIES_EMOJI[patient.species] || "🐾"} {patient.name} ({patient.species})</div>
          <div style={{ fontSize: 13, color: "#6b4c35" }}>Owner: {patient.ownerName} · {patient.ownerPhone}</div>
          {invoice.diagnosis && <div style={{ fontSize: 13, marginTop: 4 }}>Diagnosis: <strong>{invoice.diagnosis}</strong></div>}
        </div>}
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, marginBottom: 16 }}>
          <thead><tr style={{ background: "#3d2416", color: "#e8d5b0" }}>
            <th style={{ padding: "8px 12px", textAlign: "left" }}>Item</th>
            <th style={{ padding: "8px 12px", textAlign: "right" }}>Qty</th>
            <th style={{ padding: "8px 12px", textAlign: "right" }}>Unit Price</th>
            <th style={{ padding: "8px 12px", textAlign: "right" }}>Amount</th>
          </tr></thead>
          <tbody>
            <tr style={{ borderBottom: "1px solid #ede7d9" }}>
              <td style={{ padding: "8px 12px" }}>Consultation Fee</td>
              <td style={{ padding: "8px 12px", textAlign: "right" }}>1</td>
              <td style={{ padding: "8px 12px", textAlign: "right" }}>{fmt(invoice.consultFee)}</td>
              <td style={{ padding: "8px 12px", textAlign: "right" }}>{fmt(invoice.consultFee)}</td>
            </tr>
            {invoice.items.map((item, i) => (
              <tr key={i} style={{ borderBottom: "1px solid #ede7d9" }}>
                <td style={{ padding: "8px 12px" }}>{item.name}</td>
                <td style={{ padding: "8px 12px", textAlign: "right" }}>{item.qty} {item.unit}</td>
                <td style={{ padding: "8px 12px", textAlign: "right" }}>{fmt(item.unitPrice)}</td>
                <td style={{ padding: "8px 12px", textAlign: "right" }}>{fmt(item.total)}</td>
              </tr>
            ))}
            {(invoice.customItems || []).filter(c => c.desc && c.amount).map((c, i) => (
              <tr key={`c${i}`} style={{ borderBottom: "1px solid #ede7d9" }}>
                <td style={{ padding: "8px 12px" }}>{c.desc}</td>
                <td style={{ padding: "8px 12px", textAlign: "right" }}>1</td>
                <td style={{ padding: "8px 12px", textAlign: "right" }}>{fmt(c.amount)}</td>
                <td style={{ padding: "8px 12px", textAlign: "right" }}>{fmt(c.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={3} style={{ padding: "8px 12px", textAlign: "right", fontWeight: "bold" }}>Subtotal</td><td style={{ padding: "8px 12px", textAlign: "right" }}>{fmt(invoice.subtotal)}</td></tr>
            <tr><td colSpan={3} style={{ padding: "8px 12px", textAlign: "right" }}>GST (5%)</td><td style={{ padding: "8px 12px", textAlign: "right" }}>{fmt(invoice.tax)}</td></tr>
            <tr style={{ background: "#2c1810", color: "#e8d5b0" }}><td colSpan={3} style={{ padding: "10px 12px", textAlign: "right", fontWeight: "bold", fontSize: 16 }}>Total</td><td style={{ padding: "10px 12px", textAlign: "right", fontWeight: "bold", fontSize: 16, color: "#7ec8a4" }}>{fmt(invoice.total)}</td></tr>
          </tfoot>
        </table>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ padding: "9px 20px", borderRadius: 8, border: "1.5px solid #d4c4a8", background: "transparent", fontSize: 14 }}>Close</button>
        </div>
      </div>
    </Modal>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
//  ACCOUNTING TAB
// ══════════════════════════════════════════════════════════════════════════════
function AccountingTab({ invoices, expenses, setExpenses }) {
  const [showExpForm, setShowExpForm] = useState(false);
  const [expForm, setExpForm] = useState({ date: today(), category: "Supplies", description: "", amount: "" });
  const [period, setPeriod] = useState("all");

  const now = new Date();
  const filterDate = period === "month" ? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}` : period === "year" ? `${now.getFullYear()}` : "";

  const fInvoices = invoices.filter(i => !filterDate || i.date.startsWith(filterDate));
  const fExpenses = expenses.filter(e => !filterDate || e.date.startsWith(filterDate));

  const totalRevenue = fInvoices.filter(i => i.status === "paid").reduce((s, i) => s + i.total, 0);
  const pendingRevenue = fInvoices.filter(i => i.status === "pending").reduce((s, i) => s + i.total, 0);
  const totalExpenses = fExpenses.reduce((s, e) => s + e.amount, 0);
  const netProfit = totalRevenue - totalExpenses;

  const expCategories = ["Supplies", "Medicines Purchase", "Equipment", "Salaries", "Utilities", "Rent", "Other"];

  const saveExpense = () => {
    if (!expForm.description || !expForm.amount) return alert("Please fill all fields.");
    setExpenses(es => [...es, { ...expForm, id: uid(), amount: Number(expForm.amount) }]);
    setExpForm({ date: today(), category: "Supplies", description: "", amount: "" });
    setShowExpForm(false);
  };

  // Group revenue by month for simple chart
  const monthlyData = {};
  invoices.filter(i => i.status === "paid").forEach(i => {
    const m = i.date.slice(0, 7);
    monthlyData[m] = (monthlyData[m] || 0) + i.total;
  });
  const chartData = Object.entries(monthlyData).sort().slice(-6);
  const maxVal = Math.max(...chartData.map(d => d[1]), 1);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontFamily: "Georgia, serif" }}>Accounts & Finance</h2>
        <div style={{ display: "flex", gap: 12 }}>
          <select value={period} onChange={e => setPeriod(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: "1.5px solid #d4c4a8", background: "#fdf8f2", fontSize: 14 }}>
            <option value="all">All Time</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>
          <button className="btn-primary" onClick={() => setShowExpForm(true)} style={{ background: "#2c1810", color: "#e8d5b0", padding: "9px 18px", borderRadius: 8, border: "none", display: "flex", alignItems: "center", gap: 7, fontSize: 14, fontWeight: "bold" }}>
            <Icon name="plus" size={15} /> Add Expense
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        {[
          { label: "Total Revenue", value: fmt(totalRevenue), icon: "₹", color: "#7ec8a4", bg: "#e8f5ee" },
          { label: "Pending Payment", value: fmt(pendingRevenue), icon: "⏳", color: "#e8956a", bg: "#fef0e6" },
          { label: "Total Expenses", value: fmt(totalExpenses), icon: "📤", color: "#e88a8a", bg: "#fee8e8" },
          { label: "Net Profit", value: fmt(netProfit), icon: netProfit >= 0 ? "📈" : "📉", color: netProfit >= 0 ? "#2d7a50" : "#8a2d2d", bg: netProfit >= 0 ? "#d4f0e0" : "#fde8e8" },
        ].map(c => (
          <div key={c.label} className="card" style={{ background: c.bg, borderRadius: 12, padding: 20, border: `1px solid ${c.color}40`, boxShadow: "0 2px 8px rgba(44,24,16,0.06)" }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>{c.icon}</div>
            <div style={{ fontSize: 22, fontWeight: "bold", color: c.color, fontFamily: "Georgia, serif" }}>{c.value}</div>
            <div style={{ fontSize: 12, color: "#6b4c35", textTransform: "uppercase", letterSpacing: 1 }}>{c.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Revenue Chart */}
        <div className="card" style={{ background: "#fff", borderRadius: 12, border: "1.5px solid #d4c4a8", padding: 20, boxShadow: "0 2px 12px rgba(44,24,16,0.07)" }}>
          <div style={{ fontWeight: "bold", marginBottom: 16, fontSize: 14, textTransform: "uppercase", letterSpacing: 1 }}>Monthly Revenue Trend</div>
          {chartData.length === 0 ? <div style={{ color: "#8a6a50", textAlign: "center", padding: 30 }}>No data yet</div> :
            <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 140 }}>
              {chartData.map(([month, val]) => (
                <div key={month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <div style={{ fontSize: 9, color: "#8a6a50" }}>{fmt(val).replace("₹", "₹")}</div>
                  <div style={{ width: "100%", background: "#7ec8a4", borderRadius: "4px 4px 0 0", height: `${(val / maxVal) * 110}px`, minHeight: 4 }} />
                  <div style={{ fontSize: 10, color: "#6b4c35" }}>{month.slice(5)}/{month.slice(2, 4)}</div>
                </div>
              ))}
            </div>
          }
        </div>

        {/* Expense Breakdown */}
        <div className="card" style={{ background: "#fff", borderRadius: 12, border: "1.5px solid #d4c4a8", padding: 20, boxShadow: "0 2px 12px rgba(44,24,16,0.07)" }}>
          <div style={{ fontWeight: "bold", marginBottom: 16, fontSize: 14, textTransform: "uppercase", letterSpacing: 1 }}>Expense Breakdown</div>
          {fExpenses.length === 0 ? <div style={{ color: "#8a6a50", textAlign: "center", padding: 30 }}>No expenses recorded</div> : (() => {
            const byCategory = {};
            fExpenses.forEach(e => { byCategory[e.category] = (byCategory[e.category] || 0) + e.amount; });
            const colors = ["#7ec8a4", "#e8956a", "#a4c8e8", "#e8c8a4", "#c8a4e8", "#e8a4a4"];
            return Object.entries(byCategory).sort((a, b) => b[1] - a[1]).map(([cat, amt], i) => (
              <div key={cat} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: colors[i % colors.length], flexShrink: 0 }} />
                <div style={{ flex: 1, fontSize: 13 }}>{cat}</div>
                <div style={{ width: `${(amt / totalExpenses) * 120}px`, height: 8, background: colors[i % colors.length], borderRadius: 4, opacity: 0.7 }} />
                <div style={{ fontSize: 13, fontWeight: "bold", minWidth: 80, textAlign: "right" }}>{fmt(amt)}</div>
              </div>
            ));
          })()}
        </div>
      </div>

      {/* Expense List */}
      <div className="card" style={{ background: "#fff", borderRadius: 12, border: "1.5px solid #d4c4a8", overflow: "hidden", boxShadow: "0 2px 12px rgba(44,24,16,0.07)", marginTop: 20 }}>
        <div style={{ padding: "14px 20px", borderBottom: "1px solid #ede7d9", fontWeight: "bold", fontSize: 14, textTransform: "uppercase", letterSpacing: 1 }}>Expense Records</div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead><tr style={{ background: "#3d2416", color: "#e8d5b0" }}>
            {["Date", "Category", "Description", "Amount", ""].map(h => (
              <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, letterSpacing: 0.8, textTransform: "uppercase" }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {fExpenses.length === 0 ? <tr><td colSpan={5} style={{ padding: 30, textAlign: "center", color: "#8a6a50" }}>No expenses recorded</td></tr>
              : fExpenses.slice().reverse().map((e, i) => (
                <tr key={e.id} className="row-hover" style={{ borderBottom: "1px solid #ede7d9", background: i % 2 === 0 ? "#fff" : "#fdf8f2" }}>
                  <td style={{ padding: "10px 16px" }}>{e.date}</td>
                  <td style={{ padding: "10px 16px" }}><span style={{ background: "#fdf0e0", color: "#a06020", padding: "2px 8px", borderRadius: 12, fontSize: 12 }}>{e.category}</span></td>
                  <td style={{ padding: "10px 16px", color: "#6b4c35" }}>{e.description}</td>
                  <td style={{ padding: "10px 16px", fontWeight: "bold", color: "#8a2d2d" }}>{fmt(e.amount)}</td>
                  <td style={{ padding: "10px 16px" }}><button onClick={() => setExpenses(es => es.filter(x => x.id !== e.id))} style={{ background: "#fde8e8", color: "#8a2d2d", border: "none", borderRadius: 4, padding: "3px 8px", fontSize: 11 }}>✕</button></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {showExpForm && <Modal onClose={() => setShowExpForm(false)} title="Record Expense">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <FormField label="Date" type="date" value={expForm.date} onChange={v => setExpForm(f => ({ ...f, date: v }))} />
          <div>
            <label style={labelStyle}>Category</label>
            <select value={expForm.category} onChange={e => setExpForm(f => ({ ...f, category: e.target.value }))} style={inputStyle}>
              {expCategories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <FormField label="Description" value={expForm.description} onChange={v => setExpForm(f => ({ ...f, description: v }))} />
          </div>
          <FormField label="Amount (₹)" type="number" value={expForm.amount} onChange={v => setExpForm(f => ({ ...f, amount: v }))} />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
          <button onClick={() => setShowExpForm(false)} style={{ padding: "9px 20px", borderRadius: 8, border: "1.5px solid #d4c4a8", background: "transparent", fontSize: 14 }}>Cancel</button>
          <button className="btn-primary" onClick={saveExpense} style={{ padding: "9px 24px", borderRadius: 8, border: "none", background: "#2c1810", color: "#e8d5b0", fontSize: 14, fontWeight: "bold" }}>Save Expense</button>
        </div>
      </Modal>}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
//  MEDICINES TAB
// ══════════════════════════════════════════════════════════════════════════════
function MedicinesTab({ medicines, setMedicines }) {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editMed, setEditMed] = useState(null);
  const blank = { name: "", category: "Antibiotic", stock: "", unit: "tablets", price: "" };
  const [form, setForm] = useState(blank);

  const categories = ["Antibiotic", "Antiparasitic", "Steroid", "Vaccine", "Supplement", "Analgesic", "Antifungal", "Other"];
  const units = ["tablets", "ml", "dose", "vials", "sachets", "kg", "g"];

  const filtered = medicines.filter(m => m.name.toLowerCase().includes(search.toLowerCase()) || m.category.toLowerCase().includes(search.toLowerCase()));

  const save = () => {
    if (!form.name || !form.price) return alert("Name and price are required.");
    if (editMed) {
      setMedicines(ms => ms.map(m => m.id === editMed.id ? { ...editMed, ...form, stock: Number(form.stock), price: Number(form.price) } : m));
    } else {
      setMedicines(ms => [...ms, { ...form, id: uid(), stock: Number(form.stock), price: Number(form.price) }]);
    }
    setForm(blank); setShowForm(false); setEditMed(null);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontFamily: "Georgia, serif" }}>Medicine Inventory</h2>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#8a6a50" }}><Icon name="search" size={15} /></span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search medicines…" style={{ padding: "8px 12px 8px 34px", borderRadius: 8, border: "1.5px solid #d4c4a8", background: "#fdf8f2", width: 220, fontSize: 14 }} />
          </div>
          <button className="btn-primary" onClick={() => { setShowForm(true); setForm(blank); setEditMed(null); }} style={{ background: "#2c1810", color: "#e8d5b0", padding: "9px 18px", borderRadius: 8, border: "none", display: "flex", alignItems: "center", gap: 7, fontSize: 14, fontWeight: "bold" }}>
            <Icon name="plus" size={15} /> Add Medicine
          </button>
        </div>
      </div>

      {medicines.filter(m => m.stock < 20).length > 0 && (
        <div style={{ background: "#fef0e0", border: "1.5px solid #e8956a", borderRadius: 10, padding: "12px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
          <Icon name="alert" size={18} />
          <span style={{ fontSize: 14, color: "#a06020" }}>
            <strong>Low Stock Alert:</strong> {medicines.filter(m => m.stock < 20).map(m => m.name).join(", ")} — please reorder soon.
          </span>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {filtered.map(med => (
          <div key={med.id} className="card" style={{ background: "#fff", borderRadius: 12, border: `1.5px solid ${med.stock < 20 ? "#e8956a" : "#d4c4a8"}`, padding: 18, boxShadow: "0 2px 8px rgba(44,24,16,0.06)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: "bold", fontSize: 15, color: "#2c1810", marginBottom: 3 }}>💊 {med.name}</div>
                <span style={{ background: "#f0e8d4", color: "#7a4e20", padding: "2px 8px", borderRadius: 12, fontSize: 11 }}>{med.category}</span>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => { setEditMed(med); setForm({ name: med.name, category: med.category, stock: med.stock, unit: med.unit, price: med.price }); setShowForm(true); }} style={{ background: "#e8f0f8", color: "#2d5a8a", border: "none", borderRadius: 6, padding: "5px 8px", fontSize: 11 }}><Icon name="edit" size={12} /></button>
                <button onClick={() => { if (window.confirm("Delete this medicine?")) setMedicines(ms => ms.filter(m => m.id !== med.id)); }} style={{ background: "#fde8e8", color: "#8a2d2d", border: "none", borderRadius: 6, padding: "5px 8px", fontSize: 11 }}><Icon name="trash" size={12} /></button>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
              <div style={{ background: med.stock < 20 ? "#fef0e0" : "#f0f9f4", borderRadius: 8, padding: "8px 12px" }}>
                <div style={{ fontSize: 11, color: "#8a6a50", textTransform: "uppercase" }}>Stock</div>
                <div style={{ fontWeight: "bold", color: med.stock < 20 ? "#c8600a" : "#1a6640", fontSize: 16 }}>{med.stock} <span style={{ fontSize: 12, fontWeight: "normal" }}>{med.unit}</span></div>
              </div>
              <div style={{ background: "#f0f4f9", borderRadius: 8, padding: "8px 12px" }}>
                <div style={{ fontSize: 11, color: "#8a6a50", textTransform: "uppercase" }}>Price</div>
                <div style={{ fontWeight: "bold", color: "#2c4a7a", fontSize: 16 }}>{fmt(med.price)}<span style={{ fontSize: 11, fontWeight: "normal" }}>/{med.unit}</span></div>
              </div>
            </div>
            {/* Quick restock */}
            <div style={{ marginTop: 12, display: "flex", gap: 6 }}>
              <input type="number" min={1} placeholder="Add qty" id={`restock-${med.id}`} style={{ ...inputStyle, flex: 1, fontSize: 12, padding: "6px 10px" }} />
              <button onClick={() => {
                const qty = Number(document.getElementById(`restock-${med.id}`).value);
                if (!qty || qty < 1) return;
                setMedicines(ms => ms.map(m => m.id === med.id ? { ...m, stock: m.stock + qty } : m));
                document.getElementById(`restock-${med.id}`).value = "";
              }} style={{ background: "#3d2416", color: "#e8d5b0", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12 }}>Restock</button>
            </div>
          </div>
        ))}
      </div>

      {showForm && <Modal onClose={() => { setShowForm(false); setEditMed(null); }} title={editMed ? "Edit Medicine" : "Add Medicine"}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div style={{ gridColumn: "1 / -1" }}><FormField label="Medicine Name *" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} /></div>
          <div>
            <label style={labelStyle}>Category</label>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} style={inputStyle}>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Unit</label>
            <select value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} style={inputStyle}>
              {units.map(u => <option key={u}>{u}</option>)}
            </select>
          </div>
          <FormField label="Stock Quantity" type="number" value={form.stock} onChange={v => setForm(f => ({ ...f, stock: v }))} />
          <FormField label="Price per Unit (₹) *" type="number" value={form.price} onChange={v => setForm(f => ({ ...f, price: v }))} />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
          <button onClick={() => { setShowForm(false); setEditMed(null); }} style={{ padding: "9px 20px", borderRadius: 8, border: "1.5px solid #d4c4a8", background: "transparent", fontSize: 14 }}>Cancel</button>
          <button className="btn-primary" onClick={save} style={{ padding: "9px 24px", borderRadius: 8, border: "none", background: "#2c1810", color: "#e8d5b0", fontSize: 14, fontWeight: "bold" }}>{editMed ? "Save Changes" : "Add Medicine"}</button>
        </div>
      </Modal>}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
//  SHARED COMPONENTS
// ══════════════════════════════════════════════════════════════════════════════
function Modal({ onClose, title, children, wide }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(44,24,16,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: "#fff", borderRadius: 14, width: wide ? "min(860px, 95vw)" : "min(540px, 95vw)", maxHeight: "90vh", overflow: "auto", boxShadow: "0 20px 60px rgba(44,24,16,0.4)" }} className="fade-in">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px", borderBottom: "1.5px solid #d4c4a8", position: "sticky", top: 0, background: "#fff", zIndex: 1 }}>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 18, fontWeight: "bold", color: "#2c1810" }}>{title}</div>
          <button onClick={onClose} style={{ background: "#fde8e8", border: "none", borderRadius: 6, padding: "5px 10px", color: "#8a2d2d", cursor: "pointer" }}><Icon name="close" size={16} /></button>
        </div>
        <div style={{ padding: 24 }}>{children}</div>
      </div>
    </div>
  );
}

function FormField({ label, value, onChange, type = "text" }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} style={inputStyle} />
    </div>
  );
}

function InfoBlock({ label, value, highlight }) {
  return (
    <div style={{ background: "#fdf8f2", borderRadius: 8, padding: "10px 14px" }}>
      <div style={{ fontSize: 11, color: "#8a6a50", textTransform: "uppercase", letterSpacing: 1, marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: highlight ? "bold" : "normal", color: highlight ? "#2d7a50" : "#2c1810" }}>{value}</div>
    </div>
  );
}

const labelStyle = { display: "block", fontSize: 12, fontWeight: "600", color: "#6b4c35", marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.6 };
const inputStyle = { width: "100%", padding: "8px 12px", borderRadius: 8, border: "1.5px solid #d4c4a8", background: "#fdf8f2", fontSize: 14, color: "#2c1810" };
