import React, { useEffect, useMemo, useState } from "react";
import {
  Home,
  FileText,
  Package,
  Truck,
  Wrench,
  Phone,
  Users,
  User,
  Smartphone,
  LogOut,
  Plus,
  Search,
  Eye,
  EyeOff,
  Menu,
  X,
  Clock,
  Camera,
  Lock,
  Unlock,
  KeyRound,
  Trash2,
} from "lucide-react";

const STORAGE_KEY = "fgi_teknik_servis_v6";
const STATUS_LIST = ["Bekliyor", "İşlemde", "Tamamlandı", "Teslim edildi"];

const STATUS_BORDER = {
  Bekliyor: "border-amber-400",
  "İşlemde": "border-blue-600",
  Tamamlandı: "border-emerald-600",
  "Teslim edildi": "border-neutral-400",
};

function formatDateInput(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addMonths(dateStr, months) {
  if (months === "unlimited") return "Süresiz";
  const base = new Date(`${dateStr || formatDateInput()}T00:00:00`);
  if (Number.isNaN(base.getTime())) return "";
  const copy = new Date(base);
  copy.setMonth(copy.getMonth() + Number(months || 0));
  return copy.toLocaleDateString("tr-TR");
}

function nowStr() {
  const d = new Date();
  return `${d.toLocaleDateString("tr-TR")} ${d.toLocaleTimeString("tr-TR", { hour12: false })}`;
}

const DEFAULT_STATE = {
  user: null,
  staff: [
    {
      id: "admin",
      username: "admin",
      name: "Yönetici",
      role: "admin",
      password: "135799",
      phone: "",
      startDate: formatDateInput(),
      createdAtLabel: nowStr(),
      durationMonths: "unlimited",
    },
    {
      id: "staff_mustafa",
      username: "MUSTAFAİMRAK",
      name: "Mustafa İmrak",
      role: "staff",
      password: "123456",
      phone: "05000000000",
      startDate: formatDateInput(),
      createdAtLabel: nowStr(),
      durationMonths: 12,
    },
    {
      id: "staff_ahmet",
      username: "AHMETKARAYILAN",
      name: "AHMET KARAYILAN",
      role: "staff",
      password: "123456",
      phone: "05000000000",
      startDate: formatDateInput(),
      createdAtLabel: nowStr(),
      durationMonths: 12,
    },
    {
      id: "staff_mehmet",
      username: "MEHMETDEMİR",
      name: "MEHMET ALİ DEMİR",
      role: "staff",
      password: "123456",
      phone: "05000000000",
      startDate: formatDateInput(),
      createdAtLabel: nowStr(),
      durationMonths: 12,
    },
    {
      id: "staff_meral",
      username: "MERALDOGAN",
      name: "MERAL DOGAN",
      role: "staff",
      password: "123456",
      phone: "05000000000",
      startDate: formatDateInput(),
      createdAtLabel: nowStr(),
      durationMonths: 12,
    },
  ],
  records: [],
  vehicleParts: [],
  regionalContacts: [],
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      staff: Array.isArray(parsed.staff) && parsed.staff.length ? parsed.staff : DEFAULT_STATE.staff,
      vehicleParts: Array.isArray(parsed.vehicleParts) ? parsed.vehicleParts : [],
      regionalContacts: Array.isArray(parsed.regionalContacts) ? parsed.regionalContacts : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function FgiShutterMark({ size = "md" }) {
  const box = size === "lg" ? "w-20 h-16" : "w-10 h-9";
  return (
    <div
      className={`${box} rounded-xl bg-gradient-to-b from-blue-600 to-blue-900 border-2 border-orange-500 shadow-lg flex flex-col justify-between p-1.5 relative overflow-hidden`}
    >
      <div className="space-y-1 opacity-40">
        <div className="h-0.5 bg-white/80 rounded" />
        <div className="h-0.5 bg-white/80 rounded" />
        <div className="h-0.5 bg-white/80 rounded" />
      </div>
      <span className="text-center font-black tracking-tight text-white text-xs sm:text-sm drop-shadow">
        FGi
      </span>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState(loadState);
  const [clock, setClock] = useState(nowStr);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [forgotNotice, setForgotNotice] = useState(false);
  const [splashActive, setSplashActive] = useState(false);

  const [tab, setTab] = useState("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("Tümü");
  const [search, setSearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState("");
  const [showPwaModal, setShowPwaModal] = useState(false);
  const [zoomedImage, setZoomedImage] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    category: "tutanak",
    company: "",
    contact: "",
    phone: "",
    faultReason: "",
    photo: "",
    notes: "",
    status: "Bekliyor",
  });

  const [partsUnlocked, setPartsUnlocked] = useState(false);
  const [partsPin, setPartsPin] = useState("");
  const [partsError, setPartsError] = useState("");
  const [newPart, setNewPart] = useState({ name: "", qty: 1, plate: "", photo: "" });

  const [newRegion, setNewRegion] = useState({ region: "", role: "", name: "", phone: "" });

  const [newStaff, setNewStaff] = useState({
    name: "",
    username: "",
    password: "",
    phone: "",
    role: "staff",
    startDate: formatDateInput(),
    durationMonths: "12",
  });
  const [resetPasswords, setResetPasswords] = useState({});
  const [staffFeedback, setStaffFeedback] = useState("");

  const [currentPassInput, setCurrentPassInput] = useState("");
  const [newPassInput, setNewPassInput] = useState("");
  const [profileMsg, setProfileMsg] = useState("");
  const [profileError, setProfileError] = useState("");

  const isAdmin = state.user?.role === "admin";

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  useEffect(() => {
    const t = setInterval(() => setClock(nowStr()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!splashActive) return;
    const timer = setTimeout(() => setSplashActive(false), 2400);
    return () => clearTimeout(timer);
  }, [splashActive]);

  const companies = useMemo(() => {
    const s = new Set([
      ...state.records.map((r) => r.company).filter(Boolean),
      ...state.regionalContacts.map((c) => c.region).filter(Boolean),
    ]);
    return Array.from(s);
  }, [state.records, state.regionalContacts]);
  const handleLogin = (e) => {
    e.preventDefault();
    const u = username.trim().toLowerCase();
    const p = password.trim();
    const found = state.staff.find(
      (s) => (s.username || s.id).toLowerCase() === u && s.password === p
    );
    if (!found) {
      setLoginError("Kullanıcı adı veya parola hatalı.");
      return;
    }
    setLoginError("");
    setPassword("");
    setTab("home");
    setPartsUnlocked(found.role === "admin");
    setState((prev) => ({ ...prev, user: found }));
    setSplashActive(true);
  };

  const handleLogout = () => {
    setSplashActive(false);
    setPartsUnlocked(false);
    setSidebarOpen(false);
    setTab("home");
    setState((prev) => ({ ...prev, user: null }));
  };

  const readFileAsDataUrl = (file, cb) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => cb(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const openFormForTab = (targetTab) => {
    const category =
      targetTab === "servise-alinan"
        ? "servise-alinan"
        : targetTab === "montaj"
          ? "montaj"
          : "tutanak";
    setForm({
      category,
      company: "",
      contact: "",
      phone: "",
      faultReason: "",
      photo: "",
      notes: "",
      status: "Bekliyor",
    });
    setShowForm(true);
  };

  const handleSaveRecord = (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.contact.trim() || !form.phone.trim()) return;
    if (form.category === "servise-alinan" && !form.faultReason.trim()) return;
    const actor = state.user?.name || "Personel";
    const ts = nowStr();
    const typeLabel =
      form.category === "servise-alinan"
        ? "Servise alınan ürün"
        : form.category === "montaj"
          ? "Montaj bekleyen iş"
          : "Servis tutanağı";
    const record = {
      id: `SRV-${Date.now().toString().slice(-4)}`,
      category: form.category,
      typeLabel,
      company: form.company.trim(),
      contact: form.contact.trim(),
      phone: form.phone.trim(),
      faultReason: form.faultReason.trim(),
      photo: form.photo,
      notes: form.notes.trim(),
      status: form.status,
      createdAt: ts,
      createdBy: actor,
      history: [],
    };
    setState((prev) => ({ ...prev, records: [record, ...prev.records] }));
    setShowForm(false);
  };

  const updateRecordStatus = (id, nextStatus) => {
    const actor = state.user?.name || "Personel";
    const ts = nowStr();
    setState((prev) => ({
      ...prev,
      records: prev.records.map((r) =>
        r.id === id
          ? {
              ...r,
              status: nextStatus,
              history: [...(r.history || []), `${ts}: ${actor} durumu "${nextStatus}" yaptı`],
            }
          : r
      ),
    }));
  };

  const shareWhatsApp = (r) => {
    const lines = [
      r.typeLabel || "Servis tutanağı",
      `Firma: ${r.company}`,
      `Yetkili Kişi: ${r.contact}`,
      `İletişim Numarası: ${r.phone}`,
      r.faultReason ? `Arıza Sebebi: ${r.faultReason}` : "",
      r.notes ? `Not: ${r.notes}` : "",
      `Durum: ${r.status}`,
    ].filter(Boolean);
    window.open(
      `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  if (!state.user) {
    return (
      <div className="min-h-screen w-full relative overflow-hidden flex flex-col justify-between bg-gradient-to-b from-sky-500 via-blue-700 to-slate-900">
        <div className="absolute inset-x-0 top-0 h-28 bg-blue-950/90 border-b-4 border-orange-500 flex items-center justify-center">
          <div className="px-6 py-2 rounded-xl bg-slate-900/90 border border-white/15 shadow-xl">
            <span className="text-2xl font-black tracking-wide text-white">FGi</span>
          </div>
        </div>
        <div
          className="absolute inset-x-0 top-28 bottom-0 opacity-55"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(15,23,42,0.75) 0px, rgba(15,23,42,0.75) 38px, rgba(147,197,253,0.35) 38px, rgba(147,197,253,0.35) 46px)",
          }}
        />
        <div className="relative z-10 px-4 py-2.5 bg-neutral-950/90 text-white text-xs flex items-center justify-between">
          <span>FGi Teknik Servis Yönetim Sistemi</span>
          <span className="text-neutral-400">{clock}</span>
        </div>
        <div className="relative z-10 flex-1 flex items-center justify-center p-4">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-sm rounded-3xl bg-slate-800/80 backdrop-blur-md border border-white/20 p-6 shadow-2xl space-y-4"
          >
            <div className="flex flex-col items-center gap-2 pt-1">
              <FgiShutterMark size="lg" />
            </div>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Kullanıcı Adı"
              className="w-full rounded-xl bg-white/95 text-slate-900 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-500"
            />
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Parola"
                className="w-full rounded-xl bg-white/95 text-slate-900 pl-4 pr-11 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-500"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-3 text-slate-500"
              >
                {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setForgotNotice((v) => !v)}
                className="text-xs text-white/90 hover:underline"
              >
                Şifremi Unuttum
              </button>
            </div>
            {forgotNotice && (
              <p className="text-xs text-amber-200 bg-slate-900/70 rounded-lg px-3 py-2">
                Varsayılan yönetici: <strong>admin</strong> / <strong>1234</strong>
              </p>
            )}
            {loginError && <p className="text-xs text-red-300 font-medium">{loginError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 text-sm shadow-lg"
            >
              Giriş Yap
            </button>
          </form>
        </div>
        <div className="h-4" />
      </div>
    );
  }
  if (splashActive) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center gap-4 p-6">
        <div className="animate-pulse">
          <FgiShutterMark size="lg" />
        </div>
        <div className="text-xl font-bold tracking-wide">FGi Teknik Servis</div>
        <div className="text-sm text-orange-400 font-medium">Yükleniyor...</div>
        <div className="w-48 h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-orange-500 animate-pulse w-full" />
        </div>
        <div className="text-xs text-slate-400">Hoş geldiniz, {state.user.name}</div>
      </div>
    );
  }

  const navItems = [
    { id: "home", label: "Ana sayfa", icon: Home },
    { id: "tutanak", label: "Servis Tutanağı", icon: FileText },
    { id: "servise-alinan", label: "Servise Alınan Ürünler", icon: Package },
    { id: "montaj", label: "Montaj Bekleyen Ürünler", icon: Truck },
    { id: "parcalar", label: "Araç Yedek Parçalar", icon: Wrench },
    { id: "iletisim", label: "İletişim", icon: Phone },
    ...(isAdmin ? [{ id: "personel", label: "Personel Yönetimi", icon: Users }] : []),
    { id: "profil", label: "Kişisel Profil", icon: User },
  ];

  const counts = { Bekliyor: 0, "İşlemde": 0, Tamamlandı: 0, "Teslim edildi": 0 };
  for (const r of state.records) {
    if (counts[r.status] !== undefined) counts[r.status] += 1;
  }

  const filteredRecords = state.records.filter((r) => {
    const okStatus = tab !== "home" || statusFilter === "Tümü" || r.status === statusFilter;
    const okCat =
      tab === "home" ||
      (tab === "tutanak" && r.category === "tutanak") ||
      (tab === "servise-alinan" && r.category === "servise-alinan") ||
      (tab === "montaj" && r.category === "montaj");
    const q = search.trim().toLowerCase();
    const okSearch =
      !q ||
      r.company.toLowerCase().includes(q) ||
      r.contact.toLowerCase().includes(q) ||
      r.phone.toLowerCase().includes(q) ||
      (r.faultReason || "").toLowerCase().includes(q);
    return okStatus && okCat && okSearch;
  });

  const renderRecordCard = (r) => (
    <article key={r.id} className="rounded-xl bg-white border border-slate-200 p-4 space-y-2.5 shadow-sm">
      <div className="text-xs text-slate-500">{r.typeLabel || "Servis tutanağı"}</div>
      <div className="text-lg font-bold text-slate-900">{r.company}</div>
      <div className="text-sm text-slate-700">Yetkili Kişi: {r.contact}</div>
      <div className="text-sm text-slate-700">
        İletişim Numarası:{" "}
        <a href={`tel:${r.phone}`} className="underline text-blue-700">
          {r.phone}
        </a>
      </div>
      {r.faultReason && (
        <div className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          <strong>Arıza Sebebi:</strong> {r.faultReason}
        </div>
      )}
      {r.notes && <div className="text-sm text-slate-600">{r.notes}</div>}
      {r.photo && (
        <img
          onClick={() => setZoomedImage(r.photo)}
  src={r.photo}
  alt={r.company}
  className="w-48 max-w-full rounded-lg border border-slate-300 cursor-pointer"
/>
        
      )}
      <div className="text-xs text-slate-500 space-y-0.5 pt-1">
        <div>
          {r.createdAt}, ekleyen: {r.createdBy}
        </div>
        {(r.history || []).map((h, i) => (
          <div key={i}>{h}</div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 pt-2">
        <select
          value={r.status}
          onChange={(e) => updateRecordStatus(r.id, e.target.value)}
          className="rounded-lg border-2 border-emerald-600 bg-white px-3 py-1.5 text-sm font-medium"
        >
          {STATUS_LIST.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <button
          onClick={() => window.print()}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium"
        >
          PDF
        </button>
        <button
          onClick={() => shareWhatsApp(r)}
          className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-sm font-medium text-white"
        >
          WhatsApp
        </button>
      </div>
      <button
        onClick={() => {
          if (confirmDeleteId !== r.id) return setConfirmDeleteId(r.id);
          setState((prev) => ({ ...prev, records: prev.records.filter((x) => x.id !== r.id) }));
          setConfirmDeleteId("");
        }}
        className={`w-full rounded-lg border py-2 text-sm font-medium ${
          confirmDeleteId === r.id
            ? "border-red-600 bg-red-600 text-white"
            : "border-slate-300 bg-white text-slate-800"
        }`}
      >
        Silmek için tekrar dokunun
      </button>
    </article>
  );

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      <div className="bg-neutral-950 text-white px-4 py-2 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            className="md:hidden p-1 rounded bg-neutral-800"
          >
            <Menu className="w-4 h-4" />
          </button>
          <span className="font-medium">FGi Teknik Servis Yönetim Sistemi</span>
        </div>
        <span className="text-slate-300">
          {state.user.name} ({isAdmin ? "Yönetici" : "Personel"})
        </span>
      </div>

      <div className="flex-1 flex relative">
        <aside
          className={`${
            sidebarOpen ? "fixed inset-y-9 left-0 z-30 w-64" : "hidden"
          } md:flex md:static md:w-64 shrink-0 flex-col bg-slate-950 text-slate-100 border-r border-white/10`}
        >
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FgiShutterMark />
              <div>
                <div className="font-bold text-sm leading-tight">FGi Teknik Servis</div>
                <div className="text-[11px] text-slate-400">Yönetim Sistemi</div>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400">
              <X className="w-4 h-4" />
            </button>
          </div>
          <nav className="p-2.5 space-y-1 flex-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setTab(item.id);
                    setShowForm(false);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-left ${
                    active ? "bg-orange-500 text-white shadow" : "text-slate-300 hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
          <div className="p-3 border-t border-white/10 space-y-1.5">
            <button
              onClick={() => setShowPwaModal(true)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:bg-white/5"
            >
              <Smartphone className="w-4 h-4 text-orange-400" /> Uygulamayı Telefona Ekle
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-red-300 hover:bg-red-500/10"
            >
              <LogOut className="w-4 h-4" /> Çıkış Yap
            </button>
          </div>
        </aside>

        <main className="flex-1 p-4 sm:p-6 max-w-4xl mx-auto w-full space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold text-slate-900">
              {navItems.find((n) => n.id === tab)?.label || "Ana sayfa"}
            </h1>
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-slate-200 px-3.5 py-1.5 text-xs text-slate-700 shadow-sm">
              <Clock className="w-3.5 h-3.5 text-orange-500" />
              <span>{clock}</span>
            </div>
          </div>

          {tab === "home" && (
            <>
              <div className="grid grid-cols-2 gap-3.5">
                {STATUS_LIST.map((st) => {
                  const active = statusFilter === st;
                  return (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(active ? "Tümü" : st)}
                      className={`text-left rounded-xl bg-white border-2 p-4 ${STATUS_BORDER[st]} ${
                        active ? "ring-2 ring-orange-500" : ""
                      }`}
                    >
                      <div className="text-3xl font-bold text-slate-900 leading-none">
                        {counts[st]}
                      </div>
                      <div className="text-sm text-slate-700 mt-2.5">{st}</div>
                    </button>
                  );
                })}
              </div>
              <section className="space-y-3">
                <h2 className="text-lg font-bold text-slate-900">Açık işler</h2>
                {filteredRecords.length === 0 ? (
                  <div className="rounded-xl bg-white border border-slate-200 p-10 text-center text-slate-500 space-y-2">
                    <FileText className="w-7 h-7 mx-auto text-slate-400" />
                    <p className="text-sm">Henüz kayıtlı servis tutanağı bulunmuyor.</p>
                  </div>
                ) : (
                  <div className="space-y-3">{filteredRecords.map(renderRecordCard)}</div>
                )}
              </section>
            </>
          )}

          {(tab === "tutanak" || tab === "servise-alinan" || tab === "montaj") && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  onClick={() => openFormForTab(tab)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2.5 text-sm shadow"
                >
                  <Plus className="w-4 h-4" /> Yeni Kayıt Ekle
                </button>
              </div>
              {showForm && (
                <form
                  onSubmit={handleSaveRecord}
                  className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-sm"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Firma İsmi *
                      </label>
                      <input
                        list="fgi-company-list"
                        required
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        placeholder="Firma adı yazın"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                      <datalist id="fgi-company-list">
                        {companies.map((c) => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Firma Yetkilisi *
                      </label>
                      <input
                        required
                        value={form.contact}
                        onChange={(e) => setForm({ ...form, contact: e.target.value })}
                        placeholder="Yetkili adı yazın"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        İletişim Numarası *
                      </label>
                      <input
                        required
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="05xx xxx xx xx"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Görsel
                      </label>
                      <label className="flex items-center gap-2 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm cursor-pointer">
                        <Camera className="w-4 h-4 text-orange-500" />
                        <span className="font-medium text-orange-600">Dosya Seç</span>
                        <span className="text-slate-400 truncate">
                          {form.photo ? "Görsel seçildi" : "Dosya seçilmedi"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            readFileAsDataUrl(e.target.files?.[0], (photo) =>
                              setForm((prev) => ({ ...prev, photo }))
                            )
                          }
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                  {tab === "servise-alinan" && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Arıza Sebebi Açıklaması *
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={form.faultReason}
                        onChange={(e) => setForm({ ...form, faultReason: e.target.value })}
                        placeholder="Ürünün servise alınma / arıza sebebini yazın"
                        className="w-full rounded-xl border border-amber-400 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Açıklama / Not (Opsiyonel)
                    </label>
                    <textarea
                      rows={3}
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="rounded-xl border border-slate-300 px-4 py-2 text-sm"
                    >
                      Vazgeç
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-orange-500 text-white font-semibold px-5 py-2 text-sm"
                    >
                      Kaydet
                    </button>
                  </div>
                </form>
              )}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Firma ismi veya arıza sebebi ile ara..."
                  className="w-full rounded-xl bg-white border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
              {filteredRecords.length === 0 ? (
                <div className="rounded-xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
                  Kayıt bulunamadı.
                </div>
              ) : (
                <div className="space-y-3">{filteredRecords.map(renderRecordCard)}</div>
              )}
            </div>
          )}

          {tab === "parcalar" && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
              {!partsUnlocked ? (
                <div className="space-y-3 max-w-sm">
                  <div className="flex items-center gap-2 font-bold">
                    <Lock className="w-4 h-4 text-orange-500" /> Yönetici Kilidi
                  </div>
                  <input
                    type="password"
                    value={partsPin}
                    onChange={(e) => setPartsPin(e.target.value)}
                    placeholder="Yönetici parolası"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                  {partsError && <p className="text-xs text-red-600">{partsError}</p>}
                  <button
                    onClick={() => {
                      const adminUser = state.staff.find((s) => s.role === "admin");
                      if (partsPin === (adminUser?.password || "1234")) {
                        setPartsUnlocked(true);
                        setPartsPin("");
                        setPartsError("");
                      } else {
                        setPartsError("Yönetici parolası hatalı.");
                      }
                    }}
                    className="rounded-xl bg-orange-500 text-white font-semibold px-4 py-2 text-sm"
                  >
                    Kilidi Aç
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-bold flex items-center gap-2">
                      <Unlock className="w-4 h-4 text-emerald-600" /> Araç Yedek Parçalar
                    </span>
                    <button
                      onClick={() => setPartsUnlocked(false)}
                      className="text-xs underline text-slate-500"
                    >
                      Kilitle
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
                    <input
                      required
                      value={newPart.plate}
                      onChange={(e) => setNewPart({ ...newPart, plate: e.target.value })}
                      placeholder="Araç Plakası (örn. 27 FGi 01)"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      value={newPart.name}
                      onChange={(e) => setNewPart({ ...newPart, name: e.target.value })}
                      placeholder="Parça adı"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      type="number"
                      min={1}
                      value={newPart.qty}
                      onChange={(e) =>
                        setNewPart({ ...newPart, qty: Number(e.target.value) || 1 })
                      }
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <label className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-sm cursor-pointer hover:bg-slate-50">
                      <Camera className="w-4 h-4 text-orange-500" />
                      <span className="truncate">
                        {newPart.photo ? "Fotoğraf Seçildi" : "Fotoğraf Ekle"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          readFileAsDataUrl(e.target.files?.[0], (photo) =>
                            setNewPart((prev) => ({ ...prev, photo }))
                          )
                        }
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div>
                    <button
                      onClick={() => {
                        if (!newPart.name.trim() || !newPart.plate.trim()) return;
                        setState((prev) => ({
                          ...prev,
                          vehicleParts: [
                            ...prev.vehicleParts,
                            {
                              id: `P-${Date.now()}`,
                              name: newPart.name.trim(),
                              plate: newPart.plate.trim().toUpperCase(),
                              qty: newPart.qty,
                              photo: newPart.photo,
                            },
                          ],
                        }));
                        setNewPart({ name: "", qty: 1, plate: "", photo: "" });
                      }}
                      className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold px-5 py-2 text-sm"
                    >
                      Parçayı Ekle
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {state.vehicleParts.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          {p.photo && (
                            <img onClick={() => setZoomedImage(p.photo)}
                              src={p.photo}
                              alt={p.name}
                              className="w-16 h-16 rounded-lg object-cover border border-slate-200"
                            />
                          )}
                          <div>
                            <div className="font-semibold text-sm">{p.name}</div>
                            <div className="text-xs text-slate-600">Plaka: {p.plate}</div>
                          </div>
                        </div>
                        <span className="font-bold text-orange-600 text-sm">{p.qty} adet</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {tab === "iletisim" && (
            <div className="space-y-4">
              {isAdmin && (
                <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
                  <div className="font-bold text-sm text-slate-900">
                    Bölge Sorumlusu Ekle (Sadece Yönetici)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    <input
                      value={newRegion.name}
                      onChange={(e) => setNewRegion({ ...newRegion, name: e.target.value })}
                      placeholder="Ad Soyad"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      value={newRegion.role}
                      onChange={(e) => setNewRegion({ ...newRegion, role: e.target.value })}
                      placeholder="Görevi / Bölgesi"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                    <input
                      value={newRegion.phone}
                      onChange={(e) => setNewRegion({ ...newRegion, phone: e.target.value })}
                      placeholder="Telefon Numarası"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <button
                      onClick={() => {
                        if (!newRegion.name.trim() || !newRegion.phone.trim()) return;
                        setState((prev) => ({
                          ...prev,
                          regionalContacts: [
                            ...prev.regionalContacts,
                            {
                              id: `RC-${Date.now()}`,
                              name: newRegion.name.trim(),
                              role: newRegion.role.trim() || "Bölge Sorumlusu",
                              phone: newRegion.phone.trim(),
                            },
                          ],
                        }));
                        setNewRegion({ region: "", role: "", name: "", phone: "" });
                      }}
                      className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 text-sm"
                    >
                      Rehbere Ekle
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                {state.regionalContacts.length === 0 ? (
                  <div className="rounded-xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
                    Henüz bölge sorumlusu eklenmemiş.
                  </div>
                ) : (
                  state.regionalContacts.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-bold text-slate-900">{c.name || c.region}</div>
                        <div className="text-xs text-slate-600">{c.role}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${c.phone}`}
                          className="rounded-lg bg-emerald-600 text-white px-3 py-1.5 text-xs font-semibold"
                        >
                          {c.phone}
                        </a>
                        {isAdmin && (
                          <button
                            onClick={() =>
                              setState((prev) => ({
                                ...prev,
                                regionalContacts: prev.regionalContacts.filter((x) => x.id !== c.id),
                              }))
                            }
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            aria-label="Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === "personel" && isAdmin && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-5 shadow-sm">
              <div className="space-y-3">
                <h2 className="text-base font-bold text-slate-900">
                  Yeni Personel / Yönetici Kaydı
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <input
                    value={newStaff.name}
                    onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                    placeholder="Ad Soyad *"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    value={newStaff.username}
                    onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })}
                    placeholder="Kullanıcı Adı *"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="password"
                    value={newStaff.password}
                    onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                    placeholder="Şifre *"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    value={newStaff.phone}
                    onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
                    placeholder="Telefon"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <select
                    value={String(newStaff.durationMonths)}
                    onChange={(e) =>
                      setNewStaff({ ...newStaff, durationMonths: e.target.value })
                    }
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="1">1 Ay</option>
                    <option value="3">3 Ay</option>
                    <option value="6">6 Ay</option>
                    <option value="12">12 Ay</option>
                    <option value="unlimited">Süresiz</option>
                  </select>
                  <select
                    value={newStaff.role}
                    onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="staff">Personel</option>
                    <option value="admin">Yönetici</option>
                  </select>
                </div>
                <button
                  onClick={() => {
                    if (
                      !newStaff.name.trim() ||
                      !newStaff.username.trim() ||
                      !newStaff.password.trim()
                    ) {
                      setStaffFeedback("Ad soyad, kullanıcı adı ve şifre zorunludur.");
                      return;
                    }
                    const uname = newStaff.username.trim().toLowerCase();
                    const exists = state.staff.some(
                      (u) => (u.username || u.id).toLowerCase() === uname
                    );
                    if (exists) {
                      setStaffFeedback("Bu kullanıcı adı zaten kayıtlı.");
                      return;
                    }
                    const entry = {
                      id: `u_${Date.now().toString().slice(-5)}`,
                      name: newStaff.name.trim(),
                      username: uname,
                      password: newStaff.password.trim(),
                      phone: newStaff.phone.trim(),
                      role: newStaff.role === "admin" ? "admin" : "staff",
                      startDate: newStaff.startDate || formatDateInput(),
                      createdAtLabel: nowStr(),
                      durationMonths:
                        newStaff.durationMonths === "unlimited"
                          ? "unlimited"
                          : Number(newStaff.durationMonths) || 12,
                    };
                    setState((prev) => ({ ...prev, staff: [...prev.staff, entry] }));
                    setNewStaff({
                      name: "",
                      username: "",
                      password: "",
                      phone: "",
                      role: "staff",
                      startDate: formatDateInput(),
                      durationMonths: "12",
                    });
                    setStaffFeedback("Üye kaydı oluşturuldu.");
                  }}
                  className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 text-sm"
                >
                  Üye Kaydet
                </button>
                {staffFeedback && (
                  <p className="text-xs text-emerald-700 font-medium">{staffFeedback}</p>
                )}
              </div>

<div className="divide-y divide-slate-200 border-t border-slate-200">
                {state.staff.map((s) => {
                  const isUnlimited = s.durationMonths === "unlimited";
                  const durationLabel = isUnlimited
                    ? "Süresiz"
                    : `${s.durationMonths || 12} Ay`;
                  const createdLabel = s.createdAtLabel || s.startDate || "-";
                  return (
                    <div key={s.id} className="py-3.5 space-y-2 text-sm">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <span className="font-bold text-slate-900">{s.name}</span>{" "}
                          <span className="text-xs text-slate-500">
                            ({s.username || s.id} · {s.role === "admin" ? "Yönetici" : "Personel"})
                          </span>
                          {s.phone && (
                            <span className="text-xs text-slate-500 ml-2">{s.phone}</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">
                          Kayıt: {createdLabel} · Süre: {durationLabel}
                          {!isUnlimited && s.startDate
                            ? ` · Bitiş: ${addMonths(s.startDate, s.durationMonths || 12)}`
                            : ""}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <KeyRound className="w-4 h-4 text-slate-400" />
                        <input
                          type="password"
                          value={resetPasswords[s.id] || ""}
                          onChange={(e) =>
                            setResetPasswords((prev) => ({ ...prev, [s.id]: e.target.value }))
                          }
                          placeholder="Yeni şifre"
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs w-44"
                        />
                        <button
                          onClick={() => {
                            const nextPass = (resetPasswords[s.id] || "").trim();
                            if (!nextPass) return;
                            setState((prev) => ({
                              ...prev,
                              staff: prev.staff.map((u) =>
                                u.id === s.id ? { ...u, password: nextPass } : u
                              ),
                              user:
                                prev.user?.id === s.id
                                  ? { ...prev.user, password: nextPass }
                                  : prev.user,
                            }));
                            setResetPasswords((prev) => ({ ...prev, [s.id]: "" }));
                            setStaffFeedback(`${s.name} için şifre güncellendi.`);
                          }}
                          className="rounded-lg border border-slate-300 bg-slate-100 hover:bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1 text-xs font-medium"
                          >
                          <button
                            onClick={()=>{
                              setState((prev)=>({
                                ...prev,
                                staff:prev.staff.filter((u)=>u.id !== s.id),
                              }));
                            }}
                              className="rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-sm text-red-600 hover:bg-red-100"
                        >
                            Sil
                          </button>
        
                          Şifre Değiştir
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {tab === "profil" && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5 max-w-2xl shadow-sm">
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-600">
                    Ad Soyad (Değiştirilemez)
                  </label>
                  <input
                    disabled
                    value={state.user.name}
                    className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-700"
                  />
                </div>
                <div className="text-xs text-slate-500">
                  Kullanıcı Adı: {state.user.username || state.user.id} · Yetki:{" "}
                  {isAdmin ? "Yönetici" : "Personel"}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4 space-y-3">
                <h2 className="text-sm font-bold text-slate-900">Şifre Değiştir</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setProfileError("");
                    setProfileMsg("");
                    if (currentPassInput !== state.user.password) {
                      setProfileError("Mevcut şifre hatalı.");
                      return;
                    }
                    const nextPass = newPassInput.trim();
                    if (nextPass.length < 4) {
                      setProfileError("Yeni şifre en az 4 karakter olmalıdır.");
                      return;
                    }
                    setState((prev) => ({
                      ...prev,
                      user: { ...prev.user, password: nextPass },
                      staff: prev.staff.map((u) =>
                        u.id === prev.user.id ? { ...u, password: nextPass } : u
                      ),
                    }));
                    setCurrentPassInput("");
                    setNewPassInput("");
                    setProfileMsg("Şifreniz başarıyla güncellendi.");
                  }}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="password"
                      required
                      value={currentPassInput}
                      onChange={(e) => setCurrentPassInput(e.target.value)}
                      placeholder="Mevcut Şifre"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                    <input
                      type="password"
                      required
                      value={newPassInput}
                      onChange={(e) => setNewPassInput(e.target.value)}
                      placeholder="Yeni Şifre (en az 4 karakter)"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                     </div>
                  {profileError && (
                    <p className="text-xs text-red-600 font-medium">{profileError}</p>
                  )}
                  {profileMsg && (
                    <p className="text-xs text-emerald-700 font-medium">{profileMsg}</p>
                  )}
                  <button
                    type="submit"
                    className="rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold px-5 py-2.5 text-sm"
                  >
                    Şifreyi Güncelle
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>

      {showPwaModal && (
        <div className="fixed inset-0 z-40 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Uygulamayı Telefona Ekle</h3>
              <button onClick={() => setShowPwaModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600">Android (Chrome): ⋮ → Ana ekrana ekle.</p>
            <p className="text-sm text-slate-600">iPhone (Safari): Paylaş → Ana Ekrana Ekle.</p>
          </div>
        </div>
      )}
    </div>
  );
  {zoomedImage && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    onClick={() => setZoomedImage(null)}
  >
    <img
      src={zoomedImage}
      alt="Büyük Görünüm"
      className="max-h-full max-w-full rounded-lg"
    />
  </div>
)}
}
