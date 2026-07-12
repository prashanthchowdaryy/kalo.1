import React, { useState, useMemo, useEffect, useRef, createContext, useContext } from "react";
import {
  Home as HomeIcon, Receipt, Plus, UtensilsCrossed, BarChart3, Settings as SettingsIcon,
  Search, Filter, X, Check, Trash2, Pencil, ChevronLeft, ChevronRight, Sun, Moon,
  TrendingUp, ShoppingBag, Car, Film, GraduationCap, HeartPulse, Zap, CreditCard,
  MoreHorizontal, Flame, Wheat, Droplet, Drumstick, Sparkles, AlertTriangle,
  ArrowUpRight, Coffee, ShoppingCart, CalendarDays, Clock, ChevronDown, Wallet
} from "lucide-react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip,
  BarChart, Bar, PieChart, Pie, Cell
} from "recharts";

/* ============================================================================
   KALO — Part 1: Frontend UI, navigation, responsive design, mock data.
   Single-file artifact for preview purposes. In the real repo this maps to:
     /src/data (mock + future api client), /src/context, /src/components,
     /src/pages, /src/hooks, /src/lib/format.js  — see chat summary.
============================================================================ */

/* ---------------------------- Design tokens -------------------------------- */
const ThemeStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;600&display=swap');

    .kalo-root {
      --bg: #F6F5F1; --surface: #FFFFFF; --surface-2: #EFEEE8;
      --ink: #17181C; --ink-soft: #6B6A65; --ink-faint: #9C9B95;
      --line: rgba(23,24,28,0.09);
      --teal: #1F7A6C; --teal-soft: #E4F2EE; --teal-strong: #145E52;
      --berry: #9C3255; --berry-soft: #F7E7EC; --berry-strong: #7A2542;
      --amber: #B5740B; --amber-soft: #FBF1DE;
      --danger: #B23B3B; --danger-soft: #FBEAEA;
      --shadow: 0 1px 2px rgba(23,24,28,0.04), 0 8px 24px rgba(23,24,28,0.06);
      --font-display: 'Sora', 'Inter', sans-serif;
      --font-body: 'Inter', sans-serif;
      --font-mono: 'JetBrains Mono', monospace;
      background: var(--bg); color: var(--ink);
      font-family: var(--font-body);
      min-height: 100vh; width: 100%;
    }
    .kalo-root.dark {
      --bg: #131416; --surface: #1C1E22; --surface-2: #24262B;
      --ink: #F2F1ED; --ink-soft: #A6A5A0; --ink-faint: #777672;
      --line: rgba(242,241,237,0.09);
      --teal: #3FBBA3; --teal-soft: rgba(63,187,163,0.14); --teal-strong: #66D2BC;
      --berry: #E17C9B; --berry-soft: rgba(225,124,155,0.14); --berry-strong: #EF9CB6;
      --amber: #E0AC4C; --amber-soft: rgba(224,172,76,0.14);
      --danger: #E27373; --danger-soft: rgba(226,115,115,0.14);
      --shadow: 0 1px 2px rgba(0,0,0,0.3), 0 8px 24px rgba(0,0,0,0.35);
    }
    .kalo-root * { box-sizing: border-box; }
    .kalo-display { font-family: var(--font-display); letter-spacing: -0.01em; }
    .kalo-mono { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
    .kalo-scrollbar-none::-webkit-scrollbar { display: none; }
    .kalo-card { background: var(--surface); border-radius: 20px; box-shadow: var(--shadow); }
    .kalo-tile { background: var(--surface-2); border-radius: 16px; }
    .kalo-line { border-color: var(--line); }
    .kalo-btn-primary { background: var(--ink); color: var(--bg); }
    .kalo-fade-in { animation: kaloFade .28s ease both; }
    @keyframes kaloFade { from { opacity:0; transform: translateY(6px);} to {opacity:1; transform:none;} }
    @keyframes kaloSheetUp { from { transform: translateY(100%);} to { transform: translateY(0);} }
    @keyframes kaloPop { from { opacity:0; transform: scale(.94);} to {opacity:1; transform:scale(1);} }
    .kalo-skel { background: linear-gradient(90deg, var(--surface-2) 25%, var(--line) 37%, var(--surface-2) 63%); background-size: 400% 100%; animation: kaloShimmer 1.4s ease infinite; border-radius: 10px; }
    @keyframes kaloShimmer { 0% {background-position: 100% 50%;} 100% {background-position: 0 50%;} }
    input, select, textarea { font-family: var(--font-body); }
    .kalo-input { width:100%; background: var(--surface-2); border: 1px solid transparent; border-radius: 12px; padding: 11px 13px; font-size: 14px; color: var(--ink); outline: none; transition: border-color .15s; }
    .kalo-input:focus { border-color: var(--teal); }
    .kalo-input::placeholder { color: var(--ink-faint); }
    .kalo-label { font-size: 12.5px; color: var(--ink-soft); font-weight: 500; margin-bottom: 6px; display:block; }
  `}</style>
);

/* ---------------------------- Category metadata ---------------------------- */
const CATEGORIES = [
  { id: "food", label: "Food", icon: UtensilsCrossed, hex: "#9C3255" },
  { id: "travel", label: "Travel", icon: Car, hex: "#B5740B" },
  { id: "shopping", label: "Shopping", icon: ShoppingBag, hex: "#6E5AA8" },
  { id: "bills", label: "Bills", icon: Zap, hex: "#4A5568" },
  { id: "entertainment", label: "Entertainment", icon: Film, hex: "#3D6BB3" },
  { id: "education", label: "Education", icon: GraduationCap, hex: "#2C7A9E" },
  { id: "health", label: "Health", icon: HeartPulse, hex: "#C0473F" },
  { id: "groceries", label: "Groceries", icon: ShoppingCart, hex: "#1F7A6C" },
  { id: "subscriptions", label: "Subscriptions", icon: CreditCard, hex: "#7E5BA6" },
  { id: "other", label: "Other", icon: MoreHorizontal, hex: "#8A8880" },
];
const catMeta = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];

const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snacks"];
const mealTypeLabel = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snacks: "Snacks" };
const mealTypeIcon = { breakfast: Coffee, lunch: UtensilsCrossed, dinner: UtensilsCrossed, snacks: Sparkles };

/* ------------------------------- Utilities --------------------------------- */
const pad = (n) => String(n).padStart(2, "0");
const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
const daysInMonth = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const pick = (arr) => arr[randInt(0, arr.length - 1)];
const uid = (() => { let n = 1; return (p) => `${p}_${Date.now().toString(36)}_${n++}`; })();

function fmtINR(n) {
  const v = Math.round(n);
  return "₹" + v.toLocaleString("en-IN");
}
function fmtDateShort(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}
function fmtDateFull(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
}
function fmtTime12(t) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const ap = h >= 12 ? "PM" : "AM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${pad(m)} ${ap}`;
}
function clamp01(x) { return Math.max(0, Math.min(1, x)); }

/* ------------------------------ Mock data gen ------------------------------ */
const EXPENSE_TITLES = {
  food: ["Lunch at cafe", "Chai and snacks", "Dinner order", "Street food", "Bakery run", "Weekend brunch"],
  travel: ["Cab ride", "Metro recharge", "Fuel top-up", "Auto fare", "Bus pass"],
  shopping: ["Clothing", "Home decor", "Footwear", "Gadgets accessory", "Gift purchase"],
  bills: ["Electricity bill", "Mobile recharge", "Internet bill", "Water bill", "Gas cylinder"],
  entertainment: ["Movie tickets", "Streaming rental", "Gaming top-up", "Concert tickets"],
  education: ["Online course", "Book purchase", "Workshop fee", "Stationery"],
  health: ["Pharmacy", "Doctor visit", "Gym fee", "Supplements"],
  groceries: ["Weekly groceries", "Vegetables and fruits", "Dairy essentials", "Supermarket run"],
  subscriptions: ["Music subscription", "Cloud storage", "News subscription", "OTT subscription"],
  other: ["Miscellaneous", "Household item", "Repair service", "Donation"],
};
const AMOUNT_RANGE = {
  food: [120, 420], travel: [40, 320], shopping: [250, 1800], bills: [350, 2200],
  entertainment: [180, 700], education: [200, 2200], health: [150, 1400],
  groceries: [300, 1400], subscriptions: [149, 999], other: [60, 500],
};
const CATEGORY_FREQ_WEIGHTS = { food: 5, travel: 3, groceries: 2, shopping: 2, entertainment: 1.5, bills: 0.7, health: 1, education: 0.4, subscriptions: 0.3, other: 1 };

function weightedCategory() {
  const entries = Object.entries(CATEGORY_FREQ_WEIGHTS);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rand(0, total);
  for (const [id, w] of entries) { if (r < w) return id; r -= w; }
  return "other";
}

const MEAL_LIB = {
  breakfast: [
    { name: "Poha with sprouts", cal: [280, 380], p: [8, 12], c: [45, 60], f: [7, 11] },
    { name: "Idli sambar", cal: [260, 340], p: [8, 11], c: [42, 55], f: [5, 8] },
    { name: "Oats with fruits", cal: [300, 400], p: [9, 13], c: [48, 62], f: [6, 10] },
    { name: "Paratha with curd", cal: [400, 520], p: [10, 14], c: [55, 68], f: [14, 20] },
  ],
  lunch: [
    { name: "Dal, rice and sabzi", cal: [550, 680], p: [18, 24], c: [80, 100], f: [12, 18] },
    { name: "Chicken curry with roti", cal: [600, 750], p: [32, 42], c: [55, 70], f: [18, 26] },
    { name: "Rajma chawal", cal: [520, 640], p: [16, 22], c: [85, 105], f: [10, 15] },
    { name: "Paneer bowl with salad", cal: [480, 600], p: [22, 28], c: [40, 55], f: [18, 24] },
  ],
  dinner: [
    { name: "Grilled chicken with veggies", cal: [520, 660], p: [35, 45], c: [30, 45], f: [16, 22] },
    { name: "Vegetable khichdi", cal: [420, 540], p: [12, 16], c: [65, 80], f: [8, 12] },
    { name: "Fish curry with rice", cal: [560, 700], p: [28, 36], c: [60, 75], f: [14, 20] },
    { name: "Tofu stir fry", cal: [440, 560], p: [20, 26], c: [35, 48], f: [16, 22] },
  ],
  snacks: [
    { name: "Roasted makhana", cal: [110, 180], p: [3, 5], c: [14, 20], f: [4, 7] },
    { name: "Fruit bowl", cal: [90, 160], p: [1, 3], c: [20, 30], f: [0, 2] },
    { name: "Mixed nuts", cal: [160, 240], p: [5, 8], c: [8, 14], f: [12, 18] },
    { name: "Protein shake", cal: [140, 220], p: [18, 26], c: [8, 16], f: [2, 5] },
  ],
};
const mealTime = { breakfast: ["07:30", "08:15", "08:45", "09:10"], lunch: ["12:45", "13:15", "13:40", "14:00"], dinner: ["19:30", "20:00", "20:30", "21:00"], snacks: ["16:00", "16:45", "17:30"] };

function generateMockData() {
  const today = new Date();
  const expenses = [];
  const meals = [];
  for (let i = 29; i >= 0; i--) {
    const day = addDays(today, -i);
    const iso = toISODate(day);
    const numExpenses = randInt(2, 5);
    for (let j = 0; j < numExpenses; j++) {
      const cat = weightedCategory();
      const [lo, hi] = AMOUNT_RANGE[cat];
      expenses.push({
        id: uid("exp"),
        title: pick(EXPENSE_TITLES[cat]),
        category: cat,
        amount: Math.round(rand(lo, hi)),
        date: iso,
        time: `${pad(randInt(7, 22))}:${pad(pick([0, 15, 30, 45]))}`,
        note: "",
      });
    }
    for (const type of MEAL_TYPES) {
      if (type === "snacks" && Math.random() < 0.35) continue;
      const lib = pick(MEAL_LIB[type]);
      meals.push({
        id: uid("meal"),
        name: lib.name,
        type,
        description: lib.name,
        calories: Math.round(rand(...lib.cal)),
        protein: Math.round(rand(...lib.p)),
        carbs: Math.round(rand(...lib.c)),
        fat: Math.round(rand(...lib.f)),
        date: iso,
        time: pick(mealTime[type]),
      });
    }
  }
  return { expenses, meals };
}

const DEFAULT_SETTINGS = {
  currency: "INR",
  theme: "light",
  goals: { calories: 2200, protein: 140, carbs: 250, fat: 70 },
  budgets: { daily: 800, weekly: 5200, monthly: 21000 },
};

/* -------------------------------- Context ----------------------------------- */
const AppCtx = createContext(null);
const useApp = () => useContext(AppCtx);

function AppProvider({ children }) {
  const [{ expenses: initExp, meals: initMeal }] = useState(() => generateMockData());
  const [expenses, setExpenses] = useState(initExp);
  const [meals, setMeals] = useState(initMeal);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [toasts, setToasts] = useState([]);

  const pushToast = (message, type = "default") => {
    const id = uid("toast");
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  };

  const addExpense = (data) => { setExpenses((e) => [{ id: uid("exp"), note: "", ...data }, ...e]); pushToast("Expense added"); };
  const updateExpense = (id, data) => { setExpenses((e) => e.map((x) => (x.id === id ? { ...x, ...data } : x))); pushToast("Expense updated"); };
  const deleteExpense = (id) => { setExpenses((e) => e.filter((x) => x.id !== id)); pushToast("Expense deleted"); };

  const addMeal = (data) => { setMeals((m) => [{ id: uid("meal"), ...data }, ...m]); pushToast("Meal added"); };
  const updateMeal = (id, data) => { setMeals((m) => m.map((x) => (x.id === id ? { ...x, ...data } : x))); pushToast("Meal updated"); };
  const deleteMeal = (id) => { setMeals((m) => m.filter((x) => x.id !== id)); pushToast("Meal deleted"); };

  const updateSettings = (patch) => { setSettings((s) => ({ ...s, ...patch })); pushToast("Settings saved"); };

  const value = {
    expenses, meals, settings,
    addExpense, updateExpense, deleteExpense,
    addMeal, updateMeal, deleteMeal,
    updateSettings, pushToast, toasts,
  };
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

/* --------------------------------- Toasts ------------------------------------ */
function ToastStack() {
  const { toasts } = useApp();
  return (
    <div style={{ position: "fixed", left: 0, right: 0, bottom: 96, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, zIndex: 80, pointerEvents: "none" }}>
      {toasts.map((t) => (
        <div key={t.id} className="kalo-fade-in kalo-mono" style={{
          background: "var(--ink)", color: "var(--bg)", padding: "10px 16px", borderRadius: 999,
          fontSize: 13, fontFamily: "var(--font-body)", boxShadow: "var(--shadow)", maxWidth: "88%",
        }}>{t.message}</div>
      ))}
    </div>
  );
}

/* ------------------------------ Confirm dialog -------------------------------- */
function ConfirmDialog({ open, title, message, confirmLabel = "Delete", onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(10,10,10,0.45)", zIndex: 200, display: "flex", alignItems: "flex-end", justifyContent: "center" }} onClick={onCancel}>
      <div className="kalo-card" style={{ width: "100%", maxWidth: 440, margin: 16, padding: 22, animation: "kaloPop .18s ease both" }} onClick={(e) => e.stopPropagation()}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: "var(--danger-soft)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
          <AlertTriangle size={20} color="var(--danger)" />
        </div>
        <div className="kalo-display" style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>{title}</div>
        <div style={{ fontSize: 14, color: "var(--ink-soft)", marginBottom: 20, lineHeight: 1.5 }}>{message}</div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onCancel} style={{ flex: 1, padding: "12px 0", borderRadius: 12, border: "1px solid var(--line)", background: "transparent", color: "var(--ink)", fontWeight: 500, fontSize: 14 }}>Cancel</button>
          <button onClick={onConfirm} style={{ flex: 1, padding: "12px 0", borderRadius: 12, border: "none", background: "var(--danger)", color: "#fff", fontWeight: 500, fontSize: 14 }}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- Modal shell -------------------------------- */
function BottomSheet({ open, onClose, children, title, height = "auto" }) {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 150, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(10,10,10,0.45)" }} onClick={onClose} />
      <div className="kalo-scrollbar-none" style={{
        position: "relative", width: "100%", maxWidth: 480, background: "var(--surface)",
        borderRadius: "24px 24px 0 0", padding: "10px 20px 24px", maxHeight: "88vh", overflowY: "auto",
        animation: "kaloSheetUp .26s cubic-bezier(.2,.8,.2,1) both", boxShadow: "var(--shadow)",
      }}>
        <div style={{ width: 40, height: 4, borderRadius: 99, background: "var(--line)", margin: "6px auto 14px" }} />
        {title && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div className="kalo-display" style={{ fontSize: 18, fontWeight: 600 }}>{title}</div>
            <button onClick={onClose} aria-label="Close" style={{ background: "var(--surface-2)", border: "none", borderRadius: 10, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <X size={16} color="var(--ink-soft)" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

/* --------------------------------- Progress bits ------------------------------- */
function ProgressBar({ value, max, hex, label, sub }) {
  const pct = Math.round(clamp01(max ? value / max : 0) * 100);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 500 }}>{label}</span>
        <span className="kalo-mono" style={{ fontSize: 12.5, color: "var(--ink-soft)" }}>{sub}</span>
      </div>
      <div style={{ height: 8, borderRadius: 99, background: "var(--surface-2)", overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", borderRadius: 99, background: hex, transition: "width .4s ease" }} />
      </div>
    </div>
  );
}

function OrbitProgress({ moneyPct, caloriePct, centerTop, centerBottom }) {
  const size = 168, stroke = 12, r1 = (size - stroke) / 2, r2 = r1 - stroke - 6;
  const c1 = 2 * Math.PI * r1, c2 = 2 * Math.PI * r2;
  return (
    <div style={{ position: "relative", width: size, height: size, margin: "0 auto" }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r1} stroke="var(--surface-2)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r1} stroke="var(--berry)" strokeWidth={stroke} fill="none"
          strokeDasharray={c1} strokeDashoffset={c1 * (1 - clamp01(moneyPct))} strokeLinecap="round" style={{ transition: "stroke-dashoffset .5s ease" }} />
        <circle cx={size / 2} cy={size / 2} r={r2} stroke="var(--surface-2)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r2} stroke="var(--teal)" strokeWidth={stroke} fill="none"
          strokeDasharray={c2} strokeDashoffset={c2 * (1 - clamp01(caloriePct))} strokeLinecap="round" style={{ transition: "stroke-dashoffset .5s ease" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 }}>
        <div className="kalo-mono" style={{ fontSize: 17, fontWeight: 600 }}>{centerTop}</div>
        <div style={{ width: 22, height: 1, background: "var(--line)", margin: "2px 0" }} />
        <div className="kalo-mono" style={{ fontSize: 14, fontWeight: 600, color: "var(--teal)" }}>{centerBottom}</div>
      </div>
    </div>
  );
}

/* --------------------------------- Empty state --------------------------------- */
function EmptyState({ icon: Icon, title, body, actionLabel, onAction }) {
  return (
    <div style={{ textAlign: "center", padding: "40px 20px" }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--surface-2)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
        <Icon size={24} color="var(--ink-soft)" />
      </div>
      <div className="kalo-display" style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 13.5, color: "var(--ink-soft)", marginBottom: actionLabel ? 16 : 0, lineHeight: 1.5 }}>{body}</div>
      {actionLabel && (
        <button onClick={onAction} className="kalo-btn-primary" style={{ border: "none", borderRadius: 12, padding: "10px 18px", fontSize: 13.5, fontWeight: 500 }}>{actionLabel}</button>
      )}
    </div>
  );
}

function Skeleton({ h = 16, w = "100%", r = 10 }) {
  return <div className="kalo-skel" style={{ height: h, width: w, borderRadius: r }} />;
}

/* --------------------------------- Header --------------------------------- */
function greetingFor(date) {
  const h = date.getHours();
  if (h < 5) return "Still up?";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Winding down?";
}
function Header({ onOpenSettings, onOpenCalendar }) {
  const now = new Date();
  return (
    <div style={{ padding: "18px 20px 6px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div>
        <div className="kalo-display" style={{ fontSize: 20, fontWeight: 700 }}>{greetingFor(now)}</div>
        <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>{now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={onOpenCalendar} aria-label="Calendar" style={{ width: 38, height: 38, borderRadius: 12, background: "var(--surface)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow)" }}>
          <CalendarDays size={18} color="var(--ink)" />
        </button>
        <button onClick={onOpenSettings} aria-label="Settings" style={{ width: 38, height: 38, borderRadius: 12, background: "var(--surface)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow)" }}>
          <SettingsIcon size={18} color="var(--ink)" />
        </button>
      </div>
    </div>
  );
}

/* --------------------------------- Bottom nav --------------------------------- */
function BottomNav({ active, onChange, onAdd }) {
  const items = [
    { id: "home", label: "Home", icon: HomeIcon },
    { id: "expenses", label: "Expenses", icon: Receipt },
    { id: "add", label: "Add", icon: Plus },
    { id: "meals", label: "Meals", icon: UtensilsCrossed },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
  ];
  return (
    <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, display: "flex", justifyContent: "center", zIndex: 60, paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div style={{
        width: "100%", maxWidth: 480, background: "var(--surface)", borderTop: "1px solid var(--line)",
        display: "flex", alignItems: "center", justifyContent: "space-around", padding: "8px 6px 10px",
      }}>
        {items.map((it) => {
          if (it.id === "add") {
            return (
              <button key={it.id} onClick={onAdd} aria-label="Quick add" style={{
                width: 52, height: 52, borderRadius: 18, background: "var(--ink)", border: "none",
                display: "flex", alignItems: "center", justifyContent: "center", marginTop: -22,
                boxShadow: "0 6px 16px rgba(0,0,0,0.22)",
              }}>
                <Plus size={24} color="var(--bg)" />
              </button>
            );
          }
          const isActive = active === it.id;
          const Icon = it.icon;
          return (
            <button key={it.id} onClick={() => onChange(it.id)} style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: 3, background: "none", border: "none",
              padding: "4px 10px", color: isActive ? "var(--ink)" : "var(--ink-faint)",
            }}>
              <Icon size={20} strokeWidth={isActive ? 2.4 : 2} />
              <span style={{ fontSize: 10.5, fontWeight: isActive ? 600 : 500 }}>{it.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------------- Forms --------------------------------- */
function useFormToast() { const { pushToast } = useApp(); return pushToast; }

function ExpenseForm({ initial, onSubmit, onClose }) {
  const isEdit = !!initial;
  const [title, setTitle] = useState(initial?.title || "");
  const [amount, setAmount] = useState(initial?.amount ?? "");
  const [category, setCategory] = useState(initial?.category || "food");
  const [date, setDate] = useState(initial?.date || toISODate(new Date()));
  const [time, setTime] = useState(initial?.time || `${pad(new Date().getHours())}:${pad(new Date().getMinutes())}`);
  const [note, setNote] = useState(initial?.note || "");
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!title.trim()) e.title = "Enter a title.";
    if (!amount || Number(amount) <= 0) e.amount = "Enter an amount greater than 0.";
    if (!date) e.date = "Pick a date.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  return (
    <div>
      <div style={{ marginBottom: 14 }}>
        <label className="kalo-label">Title</label>
        <input className="kalo-input" placeholder="e.g. Lunch at cafe" value={title} onChange={(e) => setTitle(e.target.value)} />
        {errors.title && <div style={{ color: "var(--danger)", fontSize: 12, marginTop: 4 }}>{errors.title}</div>}
      </div>
      <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
        <div style={{ flex: 1 }}>
          <label className="kalo-label">Amount (₹)</label>
          <input className="kalo-input" type="number" placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)} />
          {errors.amount && <div style={{ color: "var(--danger)", fontSize: 12, marginTop: 4 }}>{errors.amount}</div>}
        </div>
        <div style={{ flex: 1 }}>
          <label className="kalo-label">Category</label>
          <select className="kalo-input" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
      </div>
      <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
        <div style={{ flex: 1 }}>
          <label className="kalo-label">Date</label>
          <input className="kalo-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          {errors.date && <div style={{ color: "var(--danger)", fontSize: 12, marginTop: 4 }}>{errors.date}</div>}
        </div>
        <div style={{ flex: 1 }}>
          <label className="kalo-label">Time</label>
          <input className="kalo-input" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
      </div>
      <div style={{ marginBottom: 20 }}>
        <label className="kalo-label">Note (optional)</label>
        <textarea className="kalo-input" rows={2} placeholder="Add a note" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <button
        onClick={() => { if (!validate()) return; onSubmit({ title: title.trim(), amount: Number(amount), category, date, time, note: note.trim() }); onClose(); }}
        className="kalo-btn-primary" style={{ width: "100%", border: "none", borderRadius: 12, padding: "13px 0", fontSize: 14.5, fontWeight: 600 }}
      >
        {isEdit ? "Save changes" : "Add expense"}
      </button>
    </div>
  );
}

function MealForm({ initial, onSubmit, onClose }) {
  const isEdit = !!initial;
  const [name, setName] = useState(initial?.name || "");
  const [type, setType] = useState(initial?.type || "breakfast");
  const [description, setDescription] = useState(initial?.description || "");
  const [calories, setCalories] = useState(initial?.calories ?? "");
  const [protein, setProtein] = useState(initial?.protein ?? "");
  const [carbs, setCarbs] = useState(initial?.carbs ?? "");
  const [fat, setFat] = useState(initial?.fat ?? "");
  const [date, setDate] = useState(initial?.date || toISODate(new Date()));
  const [time, setTime] = useState(initial?.time || `${pad(new Date().getHours())}:${pad(new Date().getMinutes())}`);
  const [errors, setErrors] = useState({});
  const { pushToast } = useApp();

  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = "Enter a meal name.";
    if (!calories || Number(calories) <= 0) e.calories = "Enter calories.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  return (
    <div>
      <button
        onClick={() => pushToast("AI estimation arrives in Part 3")}
        style={{
          width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          border: "1px dashed var(--line)", borderRadius: 12, padding: "11px 0", marginBottom: 16,
          background: "var(--surface-2)", color: "var(--ink-faint)", fontSize: 13, fontWeight: 500,
        }}
      >
        <Sparkles size={15} /> Estimate with AI — coming in Part 3
      </button>
      <div style={{ marginBottom: 14 }}>
        <label className="kalo-label">Meal name</label>
        <input className="kalo-input" placeholder="e.g. Paneer bowl with salad" value={name} onChange={(e) => setName(e.target.value)} />
        {errors.name && <div style={{ color: "var(--danger)", fontSize: 12, marginTop: 4 }}>{errors.name}</div>}
      </div>
      <div style={{ marginBottom: 14 }}>
        <label className="kalo-label">Meal type</label>
        <div style={{ display: "flex", gap: 8 }}>
          {MEAL_TYPES.map((t) => (
            <button key={t} onClick={() => setType(t)} style={{
              flex: 1, padding: "9px 0", borderRadius: 10, fontSize: 12.5, fontWeight: 500,
              border: type === t ? "1px solid var(--teal)" : "1px solid var(--line)",
              background: type === t ? "var(--teal-soft)" : "transparent", color: type === t ? "var(--teal-strong)" : "var(--ink-soft)",
            }}>{mealTypeLabel[t]}</button>
          ))}
        </div>
      </div>
      <div style={{ marginBottom: 14 }}>
        <label className="kalo-label">Food description</label>
        <textarea className="kalo-input" rows={2} placeholder="What did you eat?" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
        <div style={{ flex: 1 }}>
          <label className="kalo-label">Calories</label>
          <input className="kalo-input" type="number" placeholder="0" value={calories} onChange={(e) => setCalories(e.target.value)} />
          {errors.calories && <div style={{ color: "var(--danger)", fontSize: 12, marginTop: 4 }}>{errors.calories}</div>}
        </div>
        <div style={{ flex: 1 }}>
          <label className="kalo-label">Protein (g)</label>
          <input className="kalo-input" type="number" placeholder="0" value={protein} onChange={(e) => setProtein(e.target.value)} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
        <div style={{ flex: 1 }}>
          <label className="kalo-label">Carbs (g)</label>
          <input className="kalo-input" type="number" placeholder="0" value={carbs} onChange={(e) => setCarbs(e.target.value)} />
        </div>
        <div style={{ flex: 1 }}>
          <label className="kalo-label">Fat (g)</label>
          <input className="kalo-input" type="number" placeholder="0" value={fat} onChange={(e) => setFat(e.target.value)} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <div style={{ flex: 1 }}>
          <label className="kalo-label">Date</label>
          <input className="kalo-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div style={{ flex: 1 }}>
          <label className="kalo-label">Time</label>
          <input className="kalo-input" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
      </div>
      <button
        onClick={() => {
          if (!validate()) return;
          onSubmit({ name: name.trim(), type, description: description.trim(), calories: Number(calories) || 0, protein: Number(protein) || 0, carbs: Number(carbs) || 0, fat: Number(fat) || 0, date, time });
          onClose();
        }}
        className="kalo-btn-primary" style={{ width: "100%", border: "none", borderRadius: 12, padding: "13px 0", fontSize: 14.5, fontWeight: 600 }}
      >
        {isEdit ? "Save changes" : "Add meal"}
      </button>
    </div>
  );
}

/* --------------------------------- Quick add sheet --------------------------------- */
function QuickAddSheet({ open, onClose, onPickExpense, onPickMeal }) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Quick add">
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <button onClick={onPickExpense} style={{ display: "flex", alignItems: "center", gap: 14, padding: 16, borderRadius: 16, background: "var(--berry-soft)", border: "none", textAlign: "left" }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "var(--surface)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Wallet size={19} color="var(--berry)" />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14.5, color: "var(--berry-strong)" }}>Add expense</div>
            <div style={{ fontSize: 12.5, color: "var(--ink-soft)" }}>Log money you spent</div>
          </div>
        </button>
        <button onClick={onPickMeal} style={{ display: "flex", alignItems: "center", gap: 14, padding: 16, borderRadius: 16, background: "var(--teal-soft)", border: "none", textAlign: "left" }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "var(--surface)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <UtensilsCrossed size={19} color="var(--teal)" />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14.5, color: "var(--teal-strong)" }}>Add meal</div>
            <div style={{ fontSize: 12.5, color: "var(--ink-soft)" }}>Log what you ate</div>
          </div>
        </button>
      </div>
    </BottomSheet>
  );
}

/* --------------------------------- List item rows --------------------------------- */
function ExpenseRow({ e, onEdit, onDelete }) {
  const meta = catMeta(e.category);
  const Icon = meta.icon;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
      <div style={{ width: 40, height: 40, borderRadius: 12, background: `${meta.hex}1A`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon size={17} color={meta.hex} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.title}</div>
        <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>{meta.label} · {fmtDateShort(e.date)} · {fmtTime12(e.time)}</div>
      </div>
      <div className="kalo-mono" style={{ fontSize: 14.5, fontWeight: 600, marginRight: 4 }}>{fmtINR(e.amount)}</div>
      <div style={{ display: "flex", gap: 4 }}>
        <button onClick={() => onEdit(e)} aria-label="Edit expense" style={{ width: 28, height: 28, borderRadius: 8, border: "none", background: "var(--surface-2)", display: "flex", alignItems: "center", justifyContent: "center" }}><Pencil size={13} color="var(--ink-soft)" /></button>
        <button onClick={() => onDelete(e)} aria-label="Delete expense" style={{ width: 28, height: 28, borderRadius: 8, border: "none", background: "var(--surface-2)", display: "flex", alignItems: "center", justifyContent: "center" }}><Trash2 size={13} color="var(--danger)" /></button>
      </div>
    </div>
  );
}

function MealRow({ m, onEdit, onDelete }) {
  return (
    <div style={{ padding: "12px 0", borderBottom: "1px solid var(--line)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 500 }}>{m.name}</div>
          <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 2 }}>{fmtTime12(m.time)} · {fmtDateShort(m.date)}</div>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          <button onClick={() => onEdit(m)} aria-label="Edit meal" style={{ width: 28, height: 28, borderRadius: 8, border: "none", background: "var(--surface-2)", display: "flex", alignItems: "center", justifyContent: "center" }}><Pencil size={13} color="var(--ink-soft)" /></button>
          <button onClick={() => onDelete(m)} aria-label="Delete meal" style={{ width: 28, height: 28, borderRadius: 8, border: "none", background: "var(--surface-2)", display: "flex", alignItems: "center", justifyContent: "center" }}><Trash2 size={13} color="var(--danger)" /></button>
        </div>
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 8 }}>
        <span className="kalo-mono" style={{ fontSize: 12, color: "var(--ink-soft)" }}><Flame size={11} style={{ marginRight: 3, verticalAlign: -1 }} />{m.calories} kcal</span>
        <span className="kalo-mono" style={{ fontSize: 12, color: "var(--ink-soft)" }}>P {m.protein}g</span>
        <span className="kalo-mono" style={{ fontSize: 12, color: "var(--ink-soft)" }}>C {m.carbs}g</span>
        <span className="kalo-mono" style={{ fontSize: 12, color: "var(--ink-soft)" }}>F {m.fat}g</span>
      </div>
    </div>
  );
}

/* ============================= HOME PAGE ============================= */
function HomePage({ loading, onNavigate }) {
  const { expenses, meals, settings } = useApp();
  const todayISO = toISODate(new Date());
  const todayExpenses = useMemo(() => expenses.filter((e) => e.date === todayISO), [expenses, todayISO]);
  const todayMeals = useMemo(() => meals.filter((m) => m.date === todayISO), [meals, todayISO]);

  const spentToday = todayExpenses.reduce((s, e) => s + e.amount, 0);
  const budgetRemaining = Math.max(0, settings.budgets.daily - spentToday);
  const calories = todayMeals.reduce((s, m) => s + m.calories, 0);
  const protein = todayMeals.reduce((s, m) => s + m.protein, 0);
  const carbs = todayMeals.reduce((s, m) => s + m.carbs, 0);
  const fat = todayMeals.reduce((s, m) => s + m.fat, 0);
  const calRemaining = Math.max(0, settings.goals.calories - calories);

  const recent = useMemo(() => {
    const a = todayExpenses.map((e) => ({ kind: "expense", time: e.time, data: e }));
    const b = todayMeals.map((m) => ({ kind: "meal", time: m.time, data: m }));
    return [...a, ...b].sort((x, y) => (x.time < y.time ? 1 : -1)).slice(0, 5);
  }, [todayExpenses, todayMeals]);

  if (loading) {
    return (
      <div style={{ padding: 20 }}>
        <Skeleton h={168} w={168} r={999} />
        <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Skeleton h={70} /><Skeleton h={70} /><Skeleton h={70} /><Skeleton h={70} />
        </div>
      </div>
    );
  }

  const budgetStatus = spentToday <= settings.budgets.daily ? { label: "On track", hex: "var(--teal)", bg: "var(--teal-soft)" } : { label: "Over budget", hex: "var(--danger)", bg: "var(--danger-soft)" };

  return (
    <div className="kalo-fade-in" style={{ padding: "8px 20px 28px" }}>
      <div className="kalo-card" style={{ padding: 22, marginBottom: 16 }}>
        <OrbitProgress
          moneyPct={settings.budgets.daily ? spentToday / settings.budgets.daily : 0}
          caloriePct={settings.goals.calories ? calories / settings.goals.calories : 0}
          centerTop={fmtINR(budgetRemaining)}
          centerBottom={`${calRemaining} kcal left`}
        />
        <div style={{ display: "flex", justifyContent: "center", gap: 18, marginTop: 14 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--ink-soft)" }}><span style={{ width: 8, height: 8, borderRadius: 99, background: "var(--berry)" }} /> Budget used</span>
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--ink-soft)" }}><span style={{ width: 8, height: 8, borderRadius: 99, background: "var(--teal)" }} /> Calories used</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <div className="kalo-tile" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: "var(--ink-soft)", marginBottom: 6 }}>Spent today</div>
          <div className="kalo-mono" style={{ fontSize: 19, fontWeight: 600 }}>{fmtINR(spentToday)}</div>
        </div>
        <div className="kalo-tile" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: "var(--ink-soft)", marginBottom: 6 }}>Budget remaining</div>
          <div className="kalo-mono" style={{ fontSize: 19, fontWeight: 600 }}>{fmtINR(budgetRemaining)}</div>
        </div>
        <div className="kalo-tile" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: "var(--ink-soft)", marginBottom: 6 }}>Calories consumed</div>
          <div className="kalo-mono" style={{ fontSize: 19, fontWeight: 600 }}>{calories}</div>
        </div>
        <div className="kalo-tile" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: "var(--ink-soft)", marginBottom: 6 }}>Calories remaining</div>
          <div className="kalo-mono" style={{ fontSize: 19, fontWeight: 600 }}>{calRemaining}</div>
        </div>
      </div>

      <div className="kalo-card" style={{ padding: 18, marginBottom: 16, display: "flex", flexDirection: "column", gap: 14 }}>
        <ProgressBar value={calories} max={settings.goals.calories} hex="var(--teal)" label="Calories" sub={`${calories} / ${settings.goals.calories} kcal`} />
        <ProgressBar value={protein} max={settings.goals.protein} hex="#3D6BB3" label="Protein" sub={`${protein} / ${settings.goals.protein} g`} />
        <ProgressBar value={carbs} max={settings.goals.carbs} hex="var(--amber)" label="Carbohydrates" sub={`${carbs} / ${settings.goals.carbs} g`} />
        <ProgressBar value={fat} max={settings.goals.fat} hex="var(--berry)" label="Fat" sub={`${fat} / ${settings.goals.fat} g`} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
        <div className="kalo-tile" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>Total expenses today</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 4 }}>{todayExpenses.length} logged</div>
        </div>
        <div className="kalo-tile" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>Meals logged</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 4 }}>{todayMeals.length} meals</div>
        </div>
        <div className="kalo-tile" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>Protein consumed</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 4 }}>{protein} g</div>
        </div>
        <div className="kalo-tile" style={{ padding: 14, background: budgetStatus.bg }}>
          <div style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>Budget status</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 4, color: budgetStatus.hex }}>{budgetStatus.label}</div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div className="kalo-display" style={{ fontSize: 16, fontWeight: 600 }}>Recent activity</div>
        <button onClick={() => onNavigate("expenses")} style={{ background: "none", border: "none", fontSize: 12.5, color: "var(--teal)", fontWeight: 500, display: "flex", alignItems: "center", gap: 2 }}>View all <ArrowUpRight size={13} /></button>
      </div>
      <div className="kalo-card" style={{ padding: "4px 16px" }}>
        {recent.length === 0 ? (
          <EmptyState icon={Receipt} title="Nothing logged yet" body="Add an expense or meal to see it here." />
        ) : recent.map((r, i) => r.kind === "expense" ? <ExpenseRow key={r.data.id} e={r.data} onEdit={() => onNavigate("expenses")} onDelete={() => onNavigate("expenses")} /> : <MealRow key={r.data.id} m={r.data} onEdit={() => onNavigate("meals")} onDelete={() => onNavigate("meals")} />)}
      </div>
    </div>
  );
}

/* ============================= EXPENSES PAGE ============================= */
function ExpensesPage() {
  const { expenses, deleteExpense, updateExpense, settings } = useApp();
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [sort, setSort] = useState("date_desc");
  const [showFilters, setShowFilters] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const todayISO = toISODate(new Date());
  const weekStart = toISODate(addDays(new Date(), -6));
  const monthStart = toISODate(startOfMonth(new Date()));

  const todayTotal = useMemo(() => expenses.filter((e) => e.date === todayISO).reduce((s, e) => s + e.amount, 0), [expenses]);
  const weekTotal = useMemo(() => expenses.filter((e) => e.date >= weekStart).reduce((s, e) => s + e.amount, 0), [expenses]);
  const monthTotal = useMemo(() => expenses.filter((e) => e.date >= monthStart).reduce((s, e) => s + e.amount, 0), [expenses]);
  const monthRemaining = Math.max(0, settings.budgets.monthly - monthTotal);

  const filtered = useMemo(() => {
    let list = expenses.filter((e) => e.title.toLowerCase().includes(search.toLowerCase()));
    if (catFilter !== "all") list = list.filter((e) => e.category === catFilter);
    list = [...list].sort((a, b) => {
      if (sort === "date_desc") return (a.date + a.time < b.date + b.time) ? 1 : -1;
      if (sort === "date_asc") return (a.date + a.time > b.date + b.time) ? 1 : -1;
      if (sort === "amount_desc") return b.amount - a.amount;
      if (sort === "amount_asc") return a.amount - b.amount;
      return 0;
    });
    return list;
  }, [expenses, search, catFilter, sort]);

  return (
    <div className="kalo-fade-in" style={{ padding: "16px 20px 28px" }}>
      <div className="kalo-display" style={{ fontSize: 20, fontWeight: 700, marginBottom: 14 }}>Expenses</div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <div className="kalo-tile" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>Today</div>
          <div className="kalo-mono" style={{ fontSize: 17, fontWeight: 600 }}>{fmtINR(todayTotal)}</div>
        </div>
        <div className="kalo-tile" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>This week</div>
          <div className="kalo-mono" style={{ fontSize: 17, fontWeight: 600 }}>{fmtINR(weekTotal)}</div>
        </div>
        <div className="kalo-tile" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>This month</div>
          <div className="kalo-mono" style={{ fontSize: 17, fontWeight: 600 }}>{fmtINR(monthTotal)}</div>
        </div>
        <div className="kalo-tile" style={{ padding: 14 }}>
          <div style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>Monthly budget left</div>
          <div className="kalo-mono" style={{ fontSize: 17, fontWeight: 600, color: monthRemaining === 0 ? "var(--danger)" : "var(--ink)" }}>{fmtINR(monthRemaining)}</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: showFilters ? 10 : 16 }}>
        <div style={{ flex: 1, position: "relative" }}>
          <Search size={15} color="var(--ink-faint)" style={{ position: "absolute", left: 12, top: 11 }} />
          <input className="kalo-input" style={{ paddingLeft: 34 }} placeholder="Search expenses" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button onClick={() => setShowFilters((v) => !v)} style={{ width: 40, borderRadius: 12, background: showFilters ? "var(--ink)" : "var(--surface-2)", border: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Filter size={16} color={showFilters ? "var(--bg)" : "var(--ink-soft)"} />
        </button>
      </div>

      {showFilters && (
        <div className="kalo-fade-in" style={{ marginBottom: 16 }}>
          <div className="kalo-scrollbar-none" style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 10, paddingBottom: 2 }}>
            {["all", ...CATEGORIES.map((c) => c.id)].map((c) => (
              <button key={c} onClick={() => setCatFilter(c)} style={{
                whiteSpace: "nowrap", padding: "7px 13px", borderRadius: 999, fontSize: 12.5, fontWeight: 500,
                border: catFilter === c ? "1px solid var(--teal)" : "1px solid var(--line)",
                background: catFilter === c ? "var(--teal-soft)" : "transparent", color: catFilter === c ? "var(--teal-strong)" : "var(--ink-soft)",
              }}>{c === "all" ? "All" : catMeta(c).label}</button>
            ))}
          </div>
          <select className="kalo-input" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="date_desc">Newest first</option>
            <option value="date_asc">Oldest first</option>
            <option value="amount_desc">Amount: high to low</option>
            <option value="amount_asc">Amount: low to high</option>
          </select>
        </div>
      )}

      <div className="kalo-card" style={{ padding: "4px 16px" }}>
        {filtered.length === 0 ? (
          <EmptyState icon={Search} title="No expenses found" body="Try a different search term or clear your filters." />
        ) : filtered.map((e) => (
          <ExpenseRow key={e.id} e={e}
            onEdit={(exp) => { setEditing(exp); setFormOpen(true); }}
            onDelete={(exp) => setConfirmTarget(exp)}
          />
        ))}
      </div>

      <BottomSheet open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} title={editing ? "Edit expense" : "Add expense"}>
        <ExpenseForm initial={editing} onClose={() => { setFormOpen(false); setEditing(null); }}
          onSubmit={(data) => editing ? updateExpense(editing.id, data) : null} />
      </BottomSheet>

      <ConfirmDialog open={!!confirmTarget} title="Delete expense?" message={confirmTarget ? `This will remove "${confirmTarget.title}" permanently.` : ""}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => { deleteExpense(confirmTarget.id); setConfirmTarget(null); }} />
    </div>
  );
}

/* ============================= MEALS PAGE ============================= */
function MealsPage() {
  const { meals, deleteMeal, updateMeal, settings } = useApp();
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const todayISO = toISODate(new Date());
  const todayMeals = useMemo(() => meals.filter((m) => m.date === todayISO), [meals]);

  const totals = todayMeals.reduce((a, m) => ({ cal: a.cal + m.calories, p: a.p + m.protein, c: a.c + m.carbs, f: a.f + m.fat }), { cal: 0, p: 0, c: 0, f: 0 });

  const grouped = MEAL_TYPES.map((t) => ({ type: t, items: todayMeals.filter((m) => m.type === t).sort((a, b) => a.time < b.time ? 1 : -1) }));

  return (
    <div className="kalo-fade-in" style={{ padding: "16px 20px 28px" }}>
      <div className="kalo-display" style={{ fontSize: 20, fontWeight: 700, marginBottom: 14 }}>Meals</div>

      <div className="kalo-card" style={{ padding: 18, marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>Consumed</div>
            <div className="kalo-mono" style={{ fontSize: 22, fontWeight: 600 }}>{totals.cal} <span style={{ fontSize: 13, color: "var(--ink-soft)", fontWeight: 500 }}>kcal</span></div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>Goal</div>
            <div className="kalo-mono" style={{ fontSize: 22, fontWeight: 600, color: "var(--ink-soft)" }}>{settings.goals.calories}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <ProgressBar value={totals.p} max={settings.goals.protein} hex="#3D6BB3" label="Protein" sub={`${totals.p} / ${settings.goals.protein} g`} />
          <ProgressBar value={totals.c} max={settings.goals.carbs} hex="var(--amber)" label="Carbohydrates" sub={`${totals.c} / ${settings.goals.carbs} g`} />
          <ProgressBar value={totals.f} max={settings.goals.fat} hex="var(--berry)" label="Fat" sub={`${totals.f} / ${settings.goals.fat} g`} />
        </div>
      </div>

      {grouped.map(({ type, items }) => {
        const Icon = mealTypeIcon[type];
        return (
          <div key={type} style={{ marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <Icon size={15} color="var(--ink-soft)" />
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>{mealTypeLabel[type]}</div>
              <div style={{ fontSize: 12, color: "var(--ink-faint)" }}>({items.length})</div>
            </div>
            <div className="kalo-card" style={{ padding: items.length ? "4px 16px" : "0" }}>
              {items.length === 0 ? (
                <EmptyState icon={Icon} title={`No ${mealTypeLabel[type].toLowerCase()} logged`} body="Tap the add button to log this meal." />
              ) : items.map((m) => (
                <MealRow key={m.id} m={m}
                  onEdit={(meal) => { setEditing(meal); setFormOpen(true); }}
                  onDelete={(meal) => setConfirmTarget(meal)}
                />
              ))}
            </div>
          </div>
        );
      })}

      <BottomSheet open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} title={editing ? "Edit meal" : "Add meal"}>
        <MealForm initial={editing} onClose={() => { setFormOpen(false); setEditing(null); }}
          onSubmit={(data) => editing ? updateMeal(editing.id, data) : null} />
      </BottomSheet>

      <ConfirmDialog open={!!confirmTarget} title="Delete meal?" message={confirmTarget ? `This will remove "${confirmTarget.name}" permanently.` : ""}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => { deleteMeal(confirmTarget.id); setConfirmTarget(null); }} />
    </div>
  );
}

/* ============================= ANALYTICS PAGE ============================= */
const CHART_COLORS = ["#9C3255", "#B5740B", "#6E5AA8", "#4A5568", "#3D6BB3", "#2C7A9E", "#C0473F", "#1F7A6C", "#7E5BA6", "#8A8880"];

function StatTile({ label, value, sub }) {
  return (
    <div className="kalo-tile" style={{ padding: 14 }}>
      <div style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>{label}</div>
      <div className="kalo-mono" style={{ fontSize: 16.5, fontWeight: 600, marginTop: 4 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: "var(--ink-faint)", marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function DailyAnalytics() {
  const { expenses, meals, settings } = useApp();
  const todayISO = toISODate(new Date());
  const todayExp = expenses.filter((e) => e.date === todayISO);
  const todayMeals = meals.filter((m) => m.date === todayISO);
  const total = todayExp.reduce((s, e) => s + e.amount, 0);
  const calories = todayMeals.reduce((s, m) => s + m.calories, 0);
  const protein = todayMeals.reduce((s, m) => s + m.protein, 0);
  const carbs = todayMeals.reduce((s, m) => s + m.carbs, 0);
  const fat = todayMeals.reduce((s, m) => s + m.fat, 0);

  const byCat = CATEGORIES.map((c) => ({ name: c.label, value: todayExp.filter((e) => e.category === c.id).reduce((s, e) => s + e.amount, 0) })).filter((d) => d.value > 0);

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <StatTile label="Total spending" value={fmtINR(total)} />
        <StatTile label="Calories consumed" value={`${calories} kcal`} />
        <StatTile label="Meals logged" value={todayMeals.length} />
        <StatTile label="Expenses logged" value={todayExp.length} />
      </div>
      <div className="kalo-card" style={{ padding: 18, marginBottom: 16 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 12 }}>Macro progress</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <ProgressBar value={calories} max={settings.goals.calories} hex="var(--teal)" label="Calories" sub={`${calories}/${settings.goals.calories}`} />
          <ProgressBar value={protein} max={settings.goals.protein} hex="#3D6BB3" label="Protein" sub={`${protein}/${settings.goals.protein}g`} />
          <ProgressBar value={carbs} max={settings.goals.carbs} hex="var(--amber)" label="Carbs" sub={`${carbs}/${settings.goals.carbs}g`} />
          <ProgressBar value={fat} max={settings.goals.fat} hex="var(--berry)" label="Fat" sub={`${fat}/${settings.goals.fat}g`} />
        </div>
      </div>
      <div className="kalo-card" style={{ padding: 18 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 8 }}>Expenses by category</div>
        {byCat.length === 0 ? <EmptyState icon={PieChartIconFallback} title="No expenses today" body="Log an expense to see the breakdown." /> : (
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byCat} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} paddingAngle={2}>
                  {byCat.map((d, i) => <Cell key={d.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <RTooltip formatter={(v) => fmtINR(v)} contentStyle={{ borderRadius: 10, border: "1px solid var(--line)", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
function PieChartIconFallback(props) { return <BarChart3 {...props} />; }

function WeeklyAnalytics() {
  const { expenses, meals } = useApp();
  const days = Array.from({ length: 7 }, (_, i) => toISODate(addDays(new Date(), i - 6)));
  const rows = days.map((d) => {
    const spend = expenses.filter((e) => e.date === d).reduce((s, e) => s + e.amount, 0);
    const cal = meals.filter((m) => m.date === d).reduce((s, m) => s + m.calories, 0);
    const prot = meals.filter((m) => m.date === d).reduce((s, m) => s + m.protein, 0);
    return { day: fmtDateShort(d).split(" ")[0], date: d, spend, cal, prot };
  });
  const total = rows.reduce((s, r) => s + r.spend, 0);
  const avgSpend = Math.round(total / 7);
  const highest = rows.reduce((a, b) => (b.spend > a.spend ? b : a), rows[0]);
  const totalCal = rows.reduce((s, r) => s + r.cal, 0);
  const avgCal = Math.round(totalCal / 7);
  const avgProt = Math.round(rows.reduce((s, r) => s + r.prot, 0) / 7);

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <StatTile label="Total expenditure" value={fmtINR(total)} />
        <StatTile label="Average daily spend" value={fmtINR(avgSpend)} />
        <StatTile label="Highest spending day" value={highest.day} sub={fmtINR(highest.spend)} />
        <StatTile label="Total calories" value={`${totalCal} kcal`} />
        <StatTile label="Average calories" value={`${avgCal} kcal/day`} />
        <StatTile label="Average protein" value={`${avgProt} g/day`} />
      </div>
      <div className="kalo-card" style={{ padding: 18, marginBottom: 16 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 8 }}>Spending trend</div>
        <div style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--ink-soft)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--ink-soft)" }} axisLine={false} tickLine={false} width={30} />
              <RTooltip formatter={(v) => fmtINR(v)} contentStyle={{ borderRadius: 10, border: "1px solid var(--line)", fontSize: 12 }} />
              <Line type="monotone" dataKey="spend" stroke="#9C3255" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="kalo-card" style={{ padding: 18 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 8 }}>Calorie trend</div>
        <div style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--ink-soft)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--ink-soft)" }} axisLine={false} tickLine={false} width={30} />
              <RTooltip contentStyle={{ borderRadius: 10, border: "1px solid var(--line)", fontSize: 12 }} />
              <Line type="monotone" dataKey="cal" stroke="#1F7A6C" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function MonthlyAnalytics() {
  const { expenses, meals, settings } = useApp();
  const monthStart = toISODate(startOfMonth(new Date()));
  const monthExp = expenses.filter((e) => e.date >= monthStart);
  const monthMeals = meals.filter((m) => m.date >= monthStart);
  const total = monthExp.reduce((s, e) => s + e.amount, 0);
  const remaining = Math.max(0, settings.budgets.monthly - total);
  const daysElapsed = new Date().getDate();
  const avgSpend = Math.round(total / daysElapsed);

  const byCat = CATEGORIES.map((c, i) => ({ name: c.label, value: monthExp.filter((e) => e.category === c.id).reduce((s, e) => s + e.amount, 0), fill: CHART_COLORS[i % CHART_COLORS.length] })).filter((d) => d.value > 0).sort((a, b) => b.value - a.value);
  const highestCat = byCat[0]?.name || "—";

  const dayMap = {};
  for (let i = 0; i < daysElapsed; i++) {
    const iso = toISODate(addDays(startOfMonth(new Date()), i));
    dayMap[iso] = { spend: 0, cal: 0, prot: 0 };
  }
  monthExp.forEach((e) => { if (dayMap[e.date]) dayMap[e.date].spend += e.amount; });
  monthMeals.forEach((m) => { if (dayMap[m.date]) { dayMap[m.date].cal += m.calories; dayMap[m.date].prot += m.protein; } });
  const daysArr = Object.values(dayMap);
  const avgCal = Math.round(daysArr.reduce((s, d) => s + d.cal, 0) / daysElapsed);
  const avgProt = Math.round(daysArr.reduce((s, d) => s + d.prot, 0) / daysElapsed);
  const dailyBudget = settings.budgets.daily;
  const daysWithinBudget = daysArr.filter((d) => d.spend <= dailyBudget).length;
  const daysCalGoalMet = daysArr.filter((d) => d.cal > 0 && d.cal <= settings.goals.calories).length;

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <StatTile label="Total expenditure" value={fmtINR(total)} />
        <StatTile label="Monthly budget remaining" value={fmtINR(remaining)} />
        <StatTile label="Average daily spend" value={fmtINR(avgSpend)} />
        <StatTile label="Highest spending category" value={highestCat} />
        <StatTile label="Average calories" value={`${avgCal} kcal/day`} />
        <StatTile label="Average protein" value={`${avgProt} g/day`} />
        <StatTile label="Days within budget" value={`${daysWithinBudget}/${daysElapsed}`} />
        <StatTile label="Calorie goals achieved" value={`${daysCalGoalMet}/${daysElapsed}`} />
      </div>
      <div className="kalo-card" style={{ padding: 18 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 8 }}>Category spending breakdown</div>
        <div style={{ height: Math.max(180, byCat.length * 34) }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byCat} layout="vertical" margin={{ left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: "var(--ink-soft)" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "var(--ink-soft)" }} axisLine={false} tickLine={false} width={90} />
              <RTooltip formatter={(v) => fmtINR(v)} contentStyle={{ borderRadius: 10, border: "1px solid var(--line)", fontSize: 12 }} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {byCat.map((d) => <Cell key={d.name} fill={d.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function AnalyticsPage() {
  const [tab, setTab] = useState("daily");
  return (
    <div className="kalo-fade-in" style={{ padding: "16px 20px 28px" }}>
      <div className="kalo-display" style={{ fontSize: 20, fontWeight: 700, marginBottom: 14 }}>Analytics</div>
      <div style={{ display: "flex", background: "var(--surface-2)", borderRadius: 12, padding: 4, marginBottom: 18 }}>
        {["daily", "weekly", "monthly"].map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: "9px 0", borderRadius: 9, fontSize: 13, fontWeight: 600, border: "none",
            background: tab === t ? "var(--surface)" : "transparent", color: tab === t ? "var(--ink)" : "var(--ink-soft)",
            boxShadow: tab === t ? "var(--shadow)" : "none", textTransform: "capitalize",
          }}>{t}</button>
        ))}
      </div>
      {tab === "daily" && <DailyAnalytics />}
      {tab === "weekly" && <WeeklyAnalytics />}
      {tab === "monthly" && <MonthlyAnalytics />}
    </div>
  );
}

/* ============================= CALENDAR PAGE ============================= */
function CalendarPage({ onClose }) {
  const { expenses, meals } = useApp();
  const [cursor, setCursor] = useState(startOfMonth(new Date()));
  const [selected, setSelected] = useState(toISODate(new Date()));

  const dataDates = useMemo(() => {
    const s = new Set();
    expenses.forEach((e) => s.add(e.date));
    meals.forEach((m) => s.add(m.date));
    return s;
  }, [expenses, meals]);

  const total = daysInMonth(cursor);
  const firstWeekday = new Date(cursor.getFullYear(), cursor.getMonth(), 1).getDay();
  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= total; d++) cells.push(toISODate(new Date(cursor.getFullYear(), cursor.getMonth(), d)));

  const dayExpenses = expenses.filter((e) => e.date === selected);
  const dayMeals = meals.filter((m) => m.date === selected);
  const spend = dayExpenses.reduce((s, e) => s + e.amount, 0);
  const cal = dayMeals.reduce((s, m) => s + m.calories, 0);
  const prot = dayMeals.reduce((s, m) => s + m.protein, 0);
  const carbs = dayMeals.reduce((s, m) => s + m.carbs, 0);
  const fat = dayMeals.reduce((s, m) => s + m.fat, 0);

  return (
    <div className="kalo-fade-in" style={{ padding: "16px 20px 32px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div className="kalo-display" style={{ fontSize: 20, fontWeight: 700 }}>Calendar</div>
        <button onClick={onClose} aria-label="Close" style={{ width: 34, height: 34, borderRadius: 10, border: "none", background: "var(--surface-2)", display: "flex", alignItems: "center", justifyContent: "center" }}><X size={16} color="var(--ink-soft)" /></button>
      </div>
      <div className="kalo-card" style={{ padding: 18, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} style={{ border: "none", background: "var(--surface-2)", borderRadius: 8, width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center" }}><ChevronLeft size={16} /></button>
          <div style={{ fontWeight: 600, fontSize: 14.5 }}>{cursor.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</div>
          <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} style={{ border: "none", background: "var(--surface-2)", borderRadius: 8, width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center" }}><ChevronRight size={16} /></button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4, marginBottom: 6 }}>
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <div key={i} style={{ textAlign: "center", fontSize: 11, color: "var(--ink-faint)" }}>{d}</div>)}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4 }}>
          {cells.map((iso, i) => {
            if (!iso) return <div key={i} />;
            const isSel = iso === selected;
            const isToday = iso === toISODate(new Date());
            const hasData = dataDates.has(iso);
            return (
              <button key={i} onClick={() => setSelected(iso)} style={{
                aspectRatio: "1", borderRadius: 10, border: isToday ? "1px solid var(--teal)" : "1px solid transparent",
                background: isSel ? "var(--ink)" : "transparent", color: isSel ? "var(--bg)" : "var(--ink)",
                fontSize: 12.5, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: isToday ? 700 : 400,
              }}>
                {Number(iso.slice(-2))}
                {hasData && <span style={{ position: "absolute", bottom: 3, width: 4, height: 4, borderRadius: 99, background: isSel ? "var(--bg)" : "var(--teal)" }} />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="kalo-display" style={{ fontSize: 15, fontWeight: 600, marginBottom: 10 }}>{fmtDateFull(selected)}</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <StatTile label="Total spending" value={fmtINR(spend)} />
        <StatTile label="Total calories" value={`${cal} kcal`} />
      </div>
      <div className="kalo-card" style={{ padding: 18, marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Macro summary</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <ProgressBar value={prot} max={Math.max(prot, 140)} hex="#3D6BB3" label="Protein" sub={`${prot} g`} />
          <ProgressBar value={carbs} max={Math.max(carbs, 250)} hex="var(--amber)" label="Carbs" sub={`${carbs} g`} />
          <ProgressBar value={fat} max={Math.max(fat, 70)} hex="var(--berry)" label="Fat" sub={`${fat} g`} />
        </div>
      </div>
      <div className="kalo-card" style={{ padding: "4px 16px", marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 600, padding: "12px 0 4px" }}>Expenses</div>
        {dayExpenses.length === 0 ? <EmptyState icon={Receipt} title="No expenses" body="Nothing logged this day." /> : dayExpenses.map((e) => <ExpenseRow key={e.id} e={e} onEdit={() => {}} onDelete={() => {}} />)}
      </div>
      <div className="kalo-card" style={{ padding: "4px 16px" }}>
        <div style={{ fontSize: 13, fontWeight: 600, padding: "12px 0 4px" }}>Meals</div>
        {dayMeals.length === 0 ? <EmptyState icon={UtensilsCrossed} title="No meals" body="Nothing logged this day." /> : dayMeals.map((m) => <MealRow key={m.id} m={m} onEdit={() => {}} onDelete={() => {}} />)}
      </div>
    </div>
  );
}

/* ============================= SETTINGS PAGE ============================= */
function SettingsPage({ onClose }) {
  const { settings, updateSettings } = useApp();
  const [goals, setGoals] = useState(settings.goals);
  const [budgets, setBudgets] = useState(settings.budgets);

  const numField = (label, value, onChange, unit) => (
    <div style={{ marginBottom: 12 }}>
      <label className="kalo-label">{label}</label>
      <div style={{ position: "relative" }}>
        <input className="kalo-input" type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />
        <span style={{ position: "absolute", right: 13, top: 11, fontSize: 12.5, color: "var(--ink-faint)" }}>{unit}</span>
      </div>
    </div>
  );

  return (
    <div className="kalo-fade-in" style={{ padding: "16px 20px 32px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div className="kalo-display" style={{ fontSize: 20, fontWeight: 700 }}>Settings</div>
        <button onClick={onClose} aria-label="Close" style={{ width: 34, height: 34, borderRadius: 10, border: "none", background: "var(--surface-2)", display: "flex", alignItems: "center", justifyContent: "center" }}><X size={16} color="var(--ink-soft)" /></button>
      </div>

      <div className="kalo-card" style={{ padding: 18, marginBottom: 16 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 12 }}>Appearance</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 13.5 }}>Theme</span>
          <div style={{ display: "flex", background: "var(--surface-2)", borderRadius: 10, padding: 3 }}>
            <button onClick={() => updateSettings({ theme: "light" })} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 8, border: "none", fontSize: 12.5, fontWeight: 500, background: settings.theme === "light" ? "var(--surface)" : "transparent", color: settings.theme === "light" ? "var(--ink)" : "var(--ink-soft)" }}><Sun size={14} />Light</button>
            <button onClick={() => updateSettings({ theme: "dark" })} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 8, border: "none", fontSize: 12.5, fontWeight: 500, background: settings.theme === "dark" ? "var(--surface)" : "transparent", color: settings.theme === "dark" ? "var(--ink)" : "var(--ink-soft)" }}><Moon size={14} />Dark</button>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14 }}>
          <span style={{ fontSize: 13.5 }}>Currency</span>
          <span className="kalo-mono" style={{ fontSize: 13.5, color: "var(--ink-soft)" }}>INR (₹)</span>
        </div>
      </div>

      <div className="kalo-card" style={{ padding: 18, marginBottom: 16 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 12 }}>Nutrition goals</div>
        {numField("Daily calorie goal", goals.calories, (v) => setGoals((g) => ({ ...g, calories: v })), "kcal")}
        {numField("Protein goal", goals.protein, (v) => setGoals((g) => ({ ...g, protein: v })), "g")}
        {numField("Carbohydrate goal", goals.carbs, (v) => setGoals((g) => ({ ...g, carbs: v })), "g")}
        {numField("Fat goal", goals.fat, (v) => setGoals((g) => ({ ...g, fat: v })), "g")}
      </div>

      <div className="kalo-card" style={{ padding: 18, marginBottom: 20 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 12 }}>Budgets</div>
        {numField("Daily budget", budgets.daily, (v) => setBudgets((b) => ({ ...b, daily: v })), "₹")}
        {numField("Weekly budget", budgets.weekly, (v) => setBudgets((b) => ({ ...b, weekly: v })), "₹")}
        {numField("Monthly budget", budgets.monthly, (v) => setBudgets((b) => ({ ...b, monthly: v })), "₹")}
      </div>

      <button onClick={() => updateSettings({ goals, budgets })} className="kalo-btn-primary" style={{ width: "100%", border: "none", borderRadius: 12, padding: "13px 0", fontSize: 14.5, fontWeight: 600 }}>Save changes</button>
    </div>
  );
}

/* ============================= APP ROOT ============================= */
function Shell() {
  const { settings } = useApp();
  const [tab, setTab] = useState("home");
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [expenseFormOpen, setExpenseFormOpen] = useState(false);
  const [mealFormOpen, setMealFormOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const { addExpense, addMeal } = useApp();

  useEffect(() => { const t = setTimeout(() => setLoading(false), 500); return () => clearTimeout(t); }, []);

  const showOverlayPage = settingsOpen ? "settings" : calendarOpen ? "calendar" : null;

  return (
    <div className={`kalo-root${settings.theme === "dark" ? " dark" : ""}`} style={{ maxWidth: 480, margin: "0 auto", position: "relative", paddingBottom: 90 }}>
      {!showOverlayPage && <Header onOpenSettings={() => setSettingsOpen(true)} onOpenCalendar={() => setCalendarOpen(true)} />}

      {showOverlayPage === "settings" && <SettingsPage onClose={() => setSettingsOpen(false)} />}
      {showOverlayPage === "calendar" && <CalendarPage onClose={() => setCalendarOpen(false)} />}

      {!showOverlayPage && tab === "home" && <HomePage loading={loading} onNavigate={setTab} />}
      {!showOverlayPage && tab === "expenses" && <ExpensesPage />}
      {!showOverlayPage && tab === "meals" && <MealsPage />}
      {!showOverlayPage && tab === "analytics" && <AnalyticsPage />}

      {!showOverlayPage && (
        <BottomNav active={tab} onChange={setTab} onAdd={() => setQuickAddOpen(true)} />
      )}

      <QuickAddSheet
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onPickExpense={() => { setQuickAddOpen(false); setExpenseFormOpen(true); }}
        onPickMeal={() => { setQuickAddOpen(false); setMealFormOpen(true); }}
      />
      <BottomSheet open={expenseFormOpen} onClose={() => setExpenseFormOpen(false)} title="Add expense">
        <ExpenseForm onClose={() => setExpenseFormOpen(false)} onSubmit={(data) => addExpense(data)} />
      </BottomSheet>
      <BottomSheet open={mealFormOpen} onClose={() => setMealFormOpen(false)} title="Add meal">
        <MealForm onClose={() => setMealFormOpen(false)} onSubmit={(data) => addMeal(data)} />
      </BottomSheet>

      <ToastStack />
    </div>
  );
}

export default function KaloApp() {
  return (
    <AppProvider>
      <ThemeStyles />
      <Shell />
    </AppProvider>
  );
}
