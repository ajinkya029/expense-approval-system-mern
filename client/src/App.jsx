import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ReceiptText,
  Plus,
  LogOut,
  CheckCircle2,
  Clock3,
  XCircle,
  ShieldCheck,
  Users,
  Wallet,
  ArrowUpRight,
  Search,
} from "lucide-react";
import api from "./api";

const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);
function AuthProvider({ children }) {
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    if (localStorage.getItem("ea_token"))
      api
        .get("/auth/me")
        .then((r) => setUser(r.data.user))
        .catch(() => localStorage.removeItem("ea_token"))
        .finally(() => setLoading(false));
    else setLoading(false);
  }, []);
  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("ea_token", data.token);
    setUser(data.user);
  };
  const register = async (name, email, password) => {
    const { data } = await api.post("/auth/register", {
      name,
      email,
      password,
    });
    localStorage.setItem("ea_token", data.token);
    setUser(data.user);
  };
  const logout = () => {
    localStorage.removeItem("ea_token");
    setUser(null);
  };
  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading workspace…</div>;
  return user ? children : <Navigate to="/login" replace />;
}
function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage register />} />
        <Route
          path="/*"
          element={
            <Protected>
              <Shell />
            </Protected>
          }
        />
      </Routes>
    </AuthProvider>
  );
}

function AuthPage({ register = false }) {
  const { user, login, register: signup } = useAuth(),
    nav = useNavigate();
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      register
        ? await signup(name, email, password)
        : await login(email, password);
      nav("/");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to authenticate.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-screen">
      <div className="auth-visual">
        <div className="brand brand-light">
          <span className="brand-mark">
            <Wallet size={19} />
          </span>{" "}
          spendwise
        </div>
        <div className="visual-copy">
          <span className="eyebrow">EXPENSE MANAGEMENT, SIMPLIFIED</span>
          <h1>
            Every expense.
            <br />
            <em>Under control.</em>
          </h1>
          <p>
            One clear path from submission to approval. Keep teams moving and
            spending accountable.
          </p>
          <div className="visual-stats">
            <div>
              <strong>01</strong>
              <small>Submit</small>
            </div>
            <div>
              <strong>02</strong>
              <small>Review</small>
            </div>
            <div>
              <strong>03</strong>
              <small>Resolve</small>
            </div>
          </div>
        </div>
        <div className="visual-foot">A smarter way to manage team spend.</div>
      </div>
      <div className="auth-panel">
        <div className="auth-form">
          <div className="mobile-brand brand">
            <span className="brand-mark">
              <Wallet size={19} />
            </span>{" "}
            spendwise
          </div>
          <span className="eyebrow muted">
            {register ? "GET STARTED" : "WELCOME BACK"}
          </span>
          <h2>{register ? "Create your account" : "Sign in to Spendwise"}</h2>
          <p className="subtle">
            {register
              ? "Create an employee account to submit and track expenses."
              : "Enter your details to access your workspace."}
          </p>
          <form onSubmit={submit}>
            {register && (
              <label>
                Full name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Your name"
                />
              </label>
            )}
            <label>
              Work email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@company.com"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength="8"
                required
                placeholder="At least 8 characters"
              />
            </label>
            {error && <div className="error">{error}</div>}
            <button className="btn primary full" disabled={busy}>
              {busy ? "Please wait…" : register ? "Create account" : "Sign in"}{" "}
              <ArrowUpRight size={16} />
            </button>
          </form>
          <p className="auth-switch">
            {register ? "Already have an account?" : "New to Spendwise?"}{" "}
            <Link to={register ? "/login" : "/register"}>
              {register ? "Sign in" : "Create an account"}
            </Link>
          </p>
          <div className="demo-hint">
            <strong>Demo access</strong>
            <span>
              admin@example.com · manager@example.com · employee@example.com
            </span>
            <span>Password: Password123!</span>
          </div>
        </div>
      </div>
    </main>
  );
}

function Shell() {
  const { user, logout } = useAuth();
  const nav = [
    { to: "/", label: "Overview", icon: LayoutDashboard },
    { to: "/expenses", label: "Expenses", icon: ReceiptText },
    ...(user.role !== "employee"
      ? [{ to: "/review", label: "Approvals", icon: ShieldCheck }]
      : []),
    ...(user.role === "admin"
      ? [{ to: "/team", label: "Team", icon: Users }]
      : []),
  ];
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Wallet size={19} />
          </span>{" "}
          spendwise
        </Link>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className={({}) => ""}>
              <n.icon size={17} />
              {n.label}
              {n.label === "Approvals" && <span className="nav-dot" />}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon">✳</span>
            <strong>Need a hand?</strong>
            <p>Keep your expense records up to date.</p>
          </div>
          <div className="profile">
            <div className="avatar">
              {user.name
                .split(" ")
                .map((x) => x[0])
                .slice(0, 2)
                .join("")}
            </div>
            <div className="profile-info">
              <strong>{user.name}</strong>
              <span>{user.role}</span>
            </div>
            <button className="icon-btn" title="Sign out" onClick={logout}>
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="crumb">Workspace</span>
            <span className="crumb-sep">/</span>
            <strong>
              {user.role === "employee"
                ? "My expenses"
                : user.role === "manager"
                  ? "Team expenses"
                  : "Administration"}
            </strong>
          </div>
          <div className="topbar-right">
            <span className="status-pill">
              <span /> All systems normal
            </span>
            <div className="avatar small">
              {user.name
                .split(" ")
                .map((x) => x[0])
                .slice(0, 2)
                .join("")}
            </div>
          </div>
        </header>
        <div className="page-wrap">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/expenses" element={<ExpensesPage />} />
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

const money = (n, c = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: c,
    maximumFractionDigits: 0,
  }).format(n);
const dateFmt = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
function Status({ status }) {
  const Icon =
    status === "approved"
      ? CheckCircle2
      : status === "rejected"
        ? XCircle
        : Clock3;
  return (
    <span className={`status ${status}`}>
      <Icon size={13} />
      {status}
    </span>
  );
}
function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow muted">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
function Dashboard() {
  const { user } = useAuth(),
    [expenses, setExpenses] = useState([]),
    [busy, setBusy] = useState(true);
  useEffect(() => {
    api
      .get("/expenses")
      .then((r) => setExpenses(r.data.expenses))
      .finally(() => setBusy(false));
  }, []);
  const total = expenses.reduce((s, e) => s + e.amount, 0),
    pending = expenses.filter((e) => e.status === "pending"),
    approved = expenses.filter((e) => e.status === "approved");
  return (
    <>
      <PageHeading
        eyebrow="YOUR WORKSPACE"
        title={`Good ${new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, ${user.name.split(" ")[0]}.`}
        description="Here’s what’s happening with your expenses."
        action={
          <Link className="btn primary" to="/expenses?new=1">
            <Plus size={16} /> New expense
          </Link>
        }
      />
      <section className="stats-grid">
        <StatCard
          label="Total submitted"
          value={money(total)}
          note={`${expenses.length} expense requests`}
          icon={Wallet}
          tone="violet"
        />
        <StatCard
          label="Awaiting review"
          value={pending.length}
          note="Needs attention"
          icon={Clock3}
          tone="amber"
        />
        <StatCard
          label="Approved"
          value={approved.length}
          note="Successfully processed"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Approval rate"
          value={`${expenses.length ? Math.round((approved.length / expenses.length) * 100) : 0}%`}
          note="Of all requests"
          icon={ArrowUpRight}
          tone="blue"
        />
      </section>
      <section className="content-card">
        <div className="card-heading">
          <div>
            <h3>Recent expenses</h3>
            <p>Your latest expense activity</p>
          </div>
          <Link to="/expenses" className="text-link">
            View all <ArrowUpRight size={14} />
          </Link>
        </div>
        <ExpenseTable expenses={expenses.slice(0, 5)} busy={busy} />
      </section>
    </>
  );
}
function StatCard({ label, value, note, icon: Icon, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>
        <Icon size={19} />
      </div>
      <span className="stat-label">{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function ExpensesPage() {
  const [expenses, setExpenses] = useState([]),
    [loading, setLoading] = useState(true),
    [showForm, setShowForm] = useState(
      new URLSearchParams(location.search).has("new"),
    ),
    [filter, setFilter] = useState("all"),
    [query, setQuery] = useState(""),
    [error, setError] = useState("");
  const load = () =>
    api
      .get("/expenses")
      .then((r) => setExpenses(r.data.expenses))
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load expenses."),
      )
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
  }, []);
  const visible = expenses.filter(
    (e) =>
      (filter === "all" || e.status === filter) &&
      `${e.title} ${e.category}`.toLowerCase().includes(query.toLowerCase()),
  );
  async function remove(id) {
    if (!confirm("Delete this pending expense?")) return;
    await api.delete(`/expenses/${id}`);
    load();
  }
  return (
    <>
      <PageHeading
        eyebrow="EXPENSES"
        title="Expense requests"
        description="Track, manage, and submit your business expenses."
        action={
          <button className="btn primary" onClick={() => setShowForm(true)}>
            <Plus size={16} /> New expense
          </button>
        }
      />
      {error && <div className="error">{error}</div>}
      <section className="content-card">
        <div className="toolbar">
          <div className="tabs">
            {["all", "pending", "approved", "rejected"].map((x) => (
              <button
                className={filter === x ? "active" : ""}
                onClick={() => setFilter(x)}
                key={x}
              >
                {x[0].toUpperCase() + x.slice(1)}{" "}
                <span>
                  {x === "all"
                    ? expenses.length
                    : expenses.filter((e) => e.status === x).length}
                </span>
              </button>
            ))}
          </div>
          <div className="searchbox">
            <Search size={15} />
            <input
              placeholder="Search expenses…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        <ExpenseTable expenses={visible} busy={loading} onDelete={remove} />
      </section>
      {showForm && (
        <ExpenseModal
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            load();
          }}
        />
      )}
    </>
  );
}
function ExpenseTable({ expenses, busy, onDelete }) {
  if (busy) return <div className="empty">Loading expenses…</div>;
  if (!expenses.length)
    return (
      <div className="empty">
        <ReceiptText size={28} />
        <strong>No expenses found</strong>
        <span>New requests will appear here once submitted.</span>
      </div>
    );
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>EXPENSE</th>
            <th>SUBMITTED BY</th>
            <th>DATE</th>
            <th>AMOUNT</th>
            <th>STATUS</th>
            {onDelete && <th />}
          </tr>
        </thead>
        <tbody>
          {expenses.map((e) => (
            <tr key={e._id}>
              <td>
                <div className="expense-name">
                  <span className="category-icon">
                    <ReceiptText size={16} />
                  </span>
                  <div>
                    <strong>{e.title}</strong>
                    <small>{e.category}</small>
                  </div>
                </div>
              </td>
              <td>{e.submittedBy?.name || "You"}</td>
              <td>{dateFmt(e.expenseDate)}</td>
              <td className="amount">{money(e.amount, e.currency)}</td>
              <td>
                <Status status={e.status} />
              </td>
              {onDelete && (
                <td>
                  {e.status === "pending" && (
                    <button
                      className="subtle-btn"
                      onClick={() => onDelete(e._id)}
                    >
                      Delete
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function ExpenseModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
      title: "",
      description: "",
      amount: "",
      currency: "INR",
      category: "Travel",
      expenseDate: new Date().toISOString().slice(0, 10),
      receiptUrl: "",
    }),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.post("/expenses", { ...form, amount: Number(form.amount) });
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit request.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal">
        <div className="modal-head">
          <div>
            <span className="eyebrow muted">NEW REQUEST</span>
            <h2>Submit an expense</h2>
            <p>Add the details for your reimbursement request.</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={submit} className="modal-form">
          <label>
            Expense title
            <input
              name="title"
              value={form.title}
              onChange={change}
              required
              maxLength="120"
              placeholder="e.g. Client meeting travel"
            />
          </label>
          <div className="form-row">
            <label>
              Amount
              <input
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={change}
                required
                placeholder="0.00"
              />
            </label>
            <label>
              Currency
              <select name="currency" value={form.currency} onChange={change}>
                <option>INR</option>
                <option>USD</option>
                <option>EUR</option>
                <option>GBP</option>
              </select>
            </label>
          </div>
          <div className="form-row">
            <label>
              Category
              <select name="category" value={form.category} onChange={change}>
                {[
                  "Travel",
                  "Meals",
                  "Accommodation",
                  "Software",
                  "Office supplies",
                  "Other",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Expense date
              <input
                type="date"
                name="expenseDate"
                value={form.expenseDate}
                onChange={change}
                required
              />
            </label>
          </div>
          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={change}
              rows="3"
              placeholder="Add context for your approver…"
            />
          </label>
          <label>
            Receipt URL <span className="optional">(optional)</span>
            <input
              name="receiptUrl"
              type="url"
              value={form.receiptUrl}
              onChange={change}
              placeholder="https://…"
            />
          </label>
          {error && <div className="error">{error}</div>}
          <div className="modal-actions">
            <button type="button" className="btn secondary" onClick={onClose}>
              Cancel
            </button>
            <button className="btn primary" disabled={busy}>
              {busy ? "Submitting…" : "Submit for approval"}{" "}
              <ArrowUpRight size={15} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
function ReviewPage() {
  const { user } = useAuth(),
    [expenses, setExpenses] = useState([]),
    [loading, setLoading] = useState(true),
    [note, setNote] = useState({}),
    [error, setError] = useState("");
  const load = () =>
    api
      .get("/expenses")
      .then((r) => setExpenses(r.data.expenses))
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load approvals."),
      )
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
  }, []);
  async function decide(id, decision) {
    try {
      await api.patch(`/expenses/${id}/${decision}`, { note: note[id] || "" });
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Unable to update request.");
    }
  }
  const pending = expenses.filter(
    (e) =>
      e.status === "pending" &&
      (user.role === "admin" || e.submittedBy?._id !== user.id),
  );
  return (
    <>
      <PageHeading
        eyebrow="REVIEW CENTER"
        title="Approval queue"
        description="Review submitted expenses and record a decision."
      />
      <div className="review-summary">
        <div>
          <Clock3 size={19} />
          <strong>{pending.length}</strong>
          <span>Requests awaiting your review</span>
        </div>
        <span className="review-role">Signed in as {user.role}</span>
      </div>
      {error && <div className="error">{error}</div>}
      {loading ? (
        <div className="empty">Loading queue…</div>
      ) : !pending.length ? (
        <div className="content-card empty">
          <CheckCircle2 size={30} />
          <strong>You're all caught up</strong>
          <span>There are no pending requests to review.</span>
        </div>
      ) : (
        <div className="review-list">
          {pending.map((e) => (
            <article className="review-card" key={e._id}>
              <div className="review-top">
                <div className="expense-name">
                  <span className="category-icon">
                    <ReceiptText size={16} />
                  </span>
                  <div>
                    <strong>{e.title}</strong>
                    <small>
                      {e.category} · Submitted by {e.submittedBy?.name}
                    </small>
                  </div>
                </div>
                <strong className="review-amount">
                  {money(e.amount, e.currency)}
                </strong>
              </div>
              <p className="review-description">
                {e.description || "No additional description provided."}
              </p>
              <div className="review-meta">
                <span>
                  Expense date <b>{dateFmt(e.expenseDate)}</b>
                </span>
                {e.receiptUrl && (
                  <a href={e.receiptUrl} target="_blank" rel="noreferrer">
                    View receipt <ArrowUpRight size={13} />
                  </a>
                )}
              </div>
              <div className="review-controls">
                <input
                  placeholder="Add a note (optional)"
                  value={note[e._id] || ""}
                  onChange={(x) =>
                    setNote({ ...note, [e._id]: x.target.value })
                  }
                />
                <button
                  className="btn reject"
                  onClick={() => decide(e._id, "reject")}
                >
                  {" "}
                  <XCircle size={15} /> Reject
                </button>
                <button
                  className="btn approve"
                  onClick={() => decide(e._id, "approve")}
                >
                  <CheckCircle2 size={15} /> Approve
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
function TeamPage() {
  const [users, setUsers] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const load = () =>
    api
      .get("/users")
      .then((r) => setUsers(r.data.users))
      .catch((e) =>
        setError(e.response?.data?.message || "Could not load team."),
      )
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
  }, []);
  async function changeRole(id, role) {
    try {
      await api.patch(`/users/${id}/role`, { role });
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not update role.");
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="ADMINISTRATION"
        title="Team members"
        description="Manage workspace access and approval permissions."
      />
      {error && <div className="error">{error}</div>}
      <section className="content-card">
        <div className="card-heading">
          <div>
            <h3>Workspace users</h3>
            <p>Assign employee, manager, or admin access.</p>
          </div>
          <span className="count-chip">{users.length} members</span>
        </div>
        {loading ? (
          <div className="empty">Loading team…</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>MEMBER</th>
                  <th>EMAIL</th>
                  <th>ROLE</th>
                  <th>JOINED</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div className="member-cell">
                        <span className="avatar small">
                          {u.name
                            .split(" ")
                            .map((x) => x[0])
                            .slice(0, 2)
                            .join("")}
                        </span>
                        <strong>{u.name}</strong>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <select
                        className="role-select"
                        value={u.role}
                        onChange={(e) => changeRole(u._id, e.target.value)}
                      >
                        <option value="employee">Employee</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td>{dateFmt(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
export default App;
