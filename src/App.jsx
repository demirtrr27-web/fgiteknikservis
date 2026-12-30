import React, { useEffect, useMemo, useState } from "react";
import {
  Wrench,
  Package,
  Truck,
  Phone,
  Users,
  User,
  LogOut,
  Plus,
  Search,
  Copy,
  Check,
  Share2,
  Printer,
  Trash2,
  Lock,
  Unlock,
  Smartphone,
  ChevronRight,
  X,
} from "lucide-react";

const STORAGE_KEY = "fgi_servis_v1";

const DEFAULT_STATE = {
  user: null,
  staff: [
    { id: "admin", name: "Yönetici (Admin)", role: "admin", pin: "1234", phone: "" },
    { id: "saha1", name: "Saha Teknisyeni", role: "staff", pin: "1111", phone: "" },
  ],
  records: [
    {
      id: "SRV-101",
      type: "servis",
      company: "Örnek Endüstriyel A.Ş.",
      contact: "Ahmet Bey",
      phone: "05320000000",
      product: "Fotoselli Kapı Sistemi",
      status: "Bekliyor",
      notes: "Sensör ayarı ve bakım kontrolü.",
      createdAt: new Date().toLocaleDateString("tr-TR"),
    },
  ],
  vehicleParts: [
    { id: "P-1", name: "Fotosel Sensör Takımı", qty: 4, plate: "27 FGi 01" },
    { id: "P-2", name: "Kayış Seti 24V", qty: 2, plate: "27 FGi 01" },
  ],
  contacts: [
    { id: "C-1", company: "Örnek Endüstriyel A.Ş.", contact: "Ahmet Bey", phone: "05320000000" },
  ],
};

const STATUS_LIST = ["Bekliyor", "İşlemde", "Tamamlandı", "Teslim edildi"];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [state, setState] = useState(loadState);
  const [splashDone, setSplashDone] = useState(false);
  const [loginId, setLoginId] = useState("admin");
  const [loginPin, setLoginPin] = useState("");
  const [loginError, setLoginError] = useState("");

  const [tab, setTab] = useState("home");
  const [statusFilter, setStatusFilter] = useState("Tümü");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState("");
  const [partsUnlocked, setPartsUnlocked] = useState(false);
  const [partsPinInput, setPartsPinInput] = useState("");
  const [showPwaModal, setShowPwaModal] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);

  const [form, setForm] = useState({
    type: "servis",
    company: "",
    contact: "",
    phone: "",
    product: "",
    status: "Bekliyor",
    notes: "",
  });

  const [newStaff, setNewStaff] = useState({ name: "", phone: "", pin: "", role: "staff" });
  const [newPart, setNewPart] = useState({ name: "", qty: 1, plate: "27 FGi 01" });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  useEffect(() => {
    if (!state.user) {
      setSplashDone(false);
      return;
    }
    const timer = setTimeout(() => setSplashDone(true), 2500);
    return () => clearTimeout(timer);
  }, [state.user]);

  const companies = useMemo(() => {
    const set = new Set([
      ...state.contacts.map((c) => c.company).filter(Boolean),
      ...state.records.map((r) => r.company).filter(Boolean),
    ]);
    return Array.from(set);
  }, [state.contacts, state.records]);

  const handleLogin = (e) => {
    e.preventDefault();
    const found = state.staff.find(
      (s) => s.id.toLowerCase() === loginId.trim().toLowerCase() && s.pin === loginPin.trim()
    );
    if (!found) {
      setLoginError("Kullanıcı veya şifre hatalı.");
      return;
    }
    setLoginError("");
    setLoginPin("");
    setState((prev) => ({ ...prev, user: found }));
  };

  const handleLogout = () => {
    setPartsUnlocked(false);
    setTab("home");
    setState((prev) => ({ ...prev, user: null }));
  };

  const handleCreateRecord = (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.product.trim()) return;
    const id = `SRV-${Math.floor(100 + Math.random() * 900)}`;
    const record = {
      id,
      ...form,
      company: form.company.trim(),
      contact: form.contact.trim(),
      phone: form.phone.trim(),
      product: form.product.trim(),
      createdAt: new Date().toLocaleDateString("tr-TR"),
    };
    const nextContacts = form.company.trim()
      ? [
          ...state.contacts.filter(
            (c) => c.company.toLowerCase() !== form.company.trim().toLowerCase()
          ),
          {
            id: `C-${Date.now()}`,
            company: form.company.trim(),
            contact: form.contact.trim(),
            phone: form.phone.trim(),
          },
        ]
      : state.contacts;

    setState((prev) => ({
      ...prev,
      records: [record, ...prev.records],
      contacts: nextContacts,
    }));
    setForm({
      type: tab === "servise-alinan" ? "servis-urun" : tab === "montaj" ? "montaj" : "servis",
      company: "",
      contact: "",
      phone: "",
      product: "",
      status: "Bekliyor",
      notes: "",
    });
    setShowNewModal(false);
  };

  const updateStatus = (id, status) => {
    setState((prev) => ({
      ...prev,
      records: prev.records.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
  };

  const handleDelete = (id) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    setState((prev) => ({
      ...prev,
      records: prev.records.filter((r) => r.id !== id),
    }));
    setConfirmDeleteId("");
  };

  const copyPhone = async (id, phone) => {
    if (!phone) return;
    try {
      await navigator.clipboard?.writeText(phone);
      setCopiedId(id);
      setTimeout(() => setCopiedId(""), 1500);
    } catch {}
  };

  const shareWhatsApp = (r) => {
    const text = [
      `FGi Teknik Servis (${r.id})`,
      `Firma: ${r.company}`,
      `Ürün: ${r.product}`,
      `Durum: ${r.status}`,
      r.phone ? `Tel: ${r.phone}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  if (!state.user) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-5 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, #ff6a00 0%, transparent 45%), linear-gradient(135deg, #171717 0%, #262626 100%)",
          }}
        />
        <form
          onSubmit={handleLogin}
          className="relative z-10 w-full max-w-sm rounded-3xl bg-neutral-900/90 border border-white/10 p-6 shadow-2xl backdrop-blur"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="h-12 w-12 rounded-2xl bg-orange-500 flex items-center justify-center font-black text-neutral-950 text-lg">
              FGi
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">FGi Teknik Servis</h1>
              <p className="text-xs text-neutral-400">Yönetim Sistemi</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-neutral-400 block mb-1">Kullanıcı</label>
              <input
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                className="w-full rounded-xl bg-neutral-800 border border-white/10 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
                placeholder="admin"
              />
            </div>
            <div>
              <label className="text-xs text-neutral-400 block mb-1">Şifre</label>
              <input
                type="password"
                value={loginPin}
                onChange={(e) => setLoginPin(e.target.value)}
                className="w-full rounded-xl bg-neutral-800 border border-white/10 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
                placeholder="••••"
              />
            </div>
          </div>

          {loginError && <p className="text-xs text-red-400 mt-3">{loginError}</p>}

          <button
            type="submit"
            className="mt-5 w-full rounded-xl bg-orange-500 hover:bg-orange-600 text-neutral-950 font-bold py-3 text-sm transition"
          >
            Giriş Yap
          </button>
        </form>
      </div>
    );
  }

  if (!splashDone) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="h-16 w-16 rounded-2xl bg-orange-500 text-neutral-950 font-black text-2xl flex items-center justify-center animate-pulse mb-4">
          FGi
        </div>
        <p className="text-sm text-neutral-400">Hoş geldiniz,</p>
        <h2 className="text-xl font-bold mt-1">{state.user.name}</h2>
      </div>
    );
  }

  const filteredRecords = state.records.filter((r) => {
    const matchStatus = statusFilter === "Tümü" || r.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      r.company.toLowerCase().includes(q) ||
      r.product.toLowerCase().includes(q) ||
      r.id.toLowerCase().includes(q);
    if (tab === "servise-alinan") return matchStatus && matchSearch && r.type === "servis-urun";
    if (tab === "montaj") return matchStatus && matchSearch && r.type === "montaj";
    return matchStatus && matchSearch;
  });

  const navItems = [
    { id: "home", label: "Ana Sayfa", icon: Wrench },
    { id: "tutanak", label: "Servis Tutanağı", icon: Wrench },
    { id: "servise-alinan", label: "Servise Alınan", icon: Package },
    { id: "montaj", label: "Montaj Bekleyen", icon: Truck },
    { id: "parcalar", label: "Araç Parçaları", icon: Lock },
    { id: "iletisim", label: "İletişim", icon: Phone },
    { id: "personel", label: "Personel", icon: Users },
    { id: "profil", label: "Profil", icon: User },
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 pb-24">
      <header className="sticky top-0 z-20 bg-neutral-900/95 border-b border-white/10 px-4 py-3 flex items-center justify-between backdrop-blur">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-orange-500 text-neutral-950 font-black flex items-center justify-center">
            FGi
          </div>
          <div>
            <p className="text-sm font-bold leading-none">FGi Teknik Servis</p>
            <p className="text-[11px] text-neutral-400 mt-0.5">{state.user.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPwaModal(true)}
            className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700"
            title="Telefona Ekle"
          >
            <Smartphone className="w-4 h-4 text-orange-400" />
          </button>
          <button
            onClick={handleLogout}
            className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700"
            title="Çıkış"
          >
            <LogOut className="w-4 h-4 text-neutral-300" />
          </button>
        </div>
      </header>

      <div className="px-4 py-2.5 border-b border-white/5 flex gap-2 overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                active
                  ? "bg-orange-500 text-neutral-950 font-bold"
                  : "bg-neutral-900 text-neutral-300 border border-white/10"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      <main className="p-4 max-w-3xl mx-auto space-y-4">
        {tab === "home" && (
          <>
            <div className="grid grid-cols-2 gap-3">
              {STATUS_LIST.map((st) => {
                const count = state.records.filter((r) => r.status === st).length;
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(active ? "Tümü" : st)}
                    className={`text-left rounded-2xl p-4 border transition ${
                      active
                        ? "bg-orange-500/15 border-orange-500"
                        : "bg-neutral-900 border-white/10"
                    }`}
                  >
                    <p className="text-xs text-neutral-400">{st}</p>
                    <p className="text-2xl font-black mt-1">{count}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Firma, ürün veya kayıt no ara..."
                  className="w-full rounded-xl bg-neutral-900 border border-white/10 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-orange-500"
                />
              </div>
              <button
                onClick={() => setShowNewModal(true)}
                className="rounded-xl bg-orange-500 text-neutral-950 font-bold px-4 py-2.5 text-sm flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Yeni
              </button>
            </div>
          </>
        )}

        {(tab === "home" || tab === "tutanak" || tab === "servise-alinan" || tab === "montaj") && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-neutral-300">
                Kayıtlar ({filteredRecords.length})
              </h2>
              {tab !== "home" && (
                <button
                  onClick={() => {
                    setForm((prev) => ({
                      ...prev,
                      type:
                        tab === "servise-alinan"
                          ? "servis-urun"
                          : tab === "montaj"
                            ? "montaj"
                            : "servis",
                    }));
                    setShowNewModal(true);
                  }}
                  className="text-xs bg-orange-500 text-neutral-950 font-bold px-3 py-1.5 rounded-lg"
                >
                  + Kayıt Ekle
                </button>
              )}
            </div>

            {filteredRecords.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl bg-neutral-900 border border-white/10 p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono text-orange-400">{r.id}</span>
                    <h3 className="font-bold text-base">{r.company}</h3>
                    <p className="text-sm text-neutral-300">{r.product}</p>
                  </div>
                  <select
                    value={r.status}
                    onChange={(e) => updateStatus(r.id, e.target.value)}
                    className="rounded-lg bg-neutral-800 border border-white/10 px-2.5 py-1.5 text-xs"
                  >
                    {STATUS_LIST.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                {r.notes && <p className="text-xs text-neutral-400">{r.notes}</p>}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {r.phone && (
                    <>
                      <a
                        href={`tel:${r.phone}`}
                        className="text-xs bg-neutral-800 px-3 py-1.5 rounded-lg text-emerald-400 font-medium"
                      >
                        Ara: {r.phone}
                      </a>
                      <button
                        onClick={() => copyPhone(r.id, r.phone)}
                        className="text-xs bg-neutral-800 px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                      >
                        {copiedId === r.id ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedId === r.id ? "Kopyalandı" : "Kopyala"}
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => shareWhatsApp(r)}
                    className="text-xs bg-neutral-800 px-2.5 py-1.5 rounded-lg flex items-center gap-1 text-green-400"
                  >
                    <Share2 className="w-3.5 h-3.5" /> WhatsApp
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="text-xs bg-neutral-800 px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                  >
                    <Printer className="w-3.5 h-3.5" /> Yazdır/PDF
                  </button>
                  <button
                    onClick={() => handleDelete(r.id)}
                    className={`ml-auto text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1 ${
                      confirmDeleteId === r.id
                        ? "bg-red-600 text-white font-bold"
                        : "bg-neutral-800 text-red-400"
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {confirmDeleteId === r.id ? "Emin misin?" : "Sil"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "parcalar" && (
          <div className="rounded-2xl bg-neutral-900 border border-white/10 p-4 space-y-4">
            {!partsUnlocked ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-orange-400 font-bold">
                  <Lock className="w-4 h-4" /> Araç Yedek Parçalar (Yönetici Kilidi)
                </div>
                <input
                  type="password"
                  value={partsPinInput}
                  onChange={(e) => setPartsPinInput(e.target.value)}
                  placeholder="Yönetici şifresi (1234)"
                  className="w-full rounded-xl bg-neutral-800 border border-white/10 px-3.5 py-2.5 text-sm"
                />
                <button
                  onClick={() => {
                    if (partsPinInput === "1234") {
                      setPartsUnlocked(true);
                      setPartsPinInput("");
                    }
                  }}
                  className="rounded-xl bg-orange-500 text-neutral-950 font-bold px-4 py-2 text-sm"
                >
                  Kilidi Aç
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="font-bold flex items-center gap-2">
                    <Unlock className="w-4 h-4 text-emerald-400" /> Araç Yedek Parçalar
                  </h2>
                  <button
                    onClick={() => setPartsUnlocked(false)}
                    className="text-xs text-neutral-400 underline"
                  >
                    Kilitle
                  </button>
                </div>
                <div className="flex gap-2">
                        <input
                    value={newPart.name}
                    onChange={(e) => setNewPart({ ...newPart, name: e.target.value })}
                    placeholder="Parça adı"
                    className="flex-1 rounded-xl bg-neutral-800 px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    value={newPart.qty}
                    onChange={(e) => setNewPart({ ...newPart, qty: Number(e.target.value) || 1 })}
                    className="w-20 rounded-xl bg-neutral-800 px-3 py-2 text-sm"
                  />
                  <button
                    onClick={() => {
                      if (!newPart.name.trim()) return;
                      setState((prev) => ({
                        ...prev,
                        vehicleParts: [
                          ...prev.vehicleParts,
                          { id: `P-${Date.now()}`, ...newPart, name: newPart.name.trim() },
                        ],
                      }));
                      setNewPart({ name: "", qty: 1, plate: "27 FGi 01" });
                    }}
                    className="rounded-xl bg-orange-500 text-neutral-950 font-bold px-3 text-sm"
                  >
                    Ekle
                  </button>
                </div>
                <div className="space-y-2">
                  {state.vehicleParts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl bg-neutral-800/70 px-3.5 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-neutral-400">{p.plate}</p>
                      </div>
                      <span className="font-bold text-orange-400">{p.qty} adet</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {tab === "iletisim" && (
          <div className="space-y-2.5">
            {state.contacts.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl bg-neutral-900 border border-white/10 p-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-bold">{c.company}</p>
                  <p className="text-xs text-neutral-400">{c.contact || "Yetkili"}</p>
                </div>
                {c.phone && (
                  <a
                    href={`tel:${c.phone}`}
                    className="rounded-xl bg-emerald-500/15 text-emerald-400 px-3 py-2 text-xs font-bold"
                  >
                    {c.phone}
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "personel" && (
          <div className="rounded-2xl bg-neutral-900 border border-white/10 p-4 space-y-4">
            <h2 className="font-bold">Personel Yönetimi</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                value={newStaff.name}
                onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                placeholder="Ad Soyad"
                className="rounded-xl bg-neutral-800 px-3 py-2 text-sm"
              />
              <input
                value={newStaff.phone}
                onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
                placeholder="Telefon"
                className="rounded-xl bg-neutral-800 px-3 py-2 text-sm"
              />
              <input
                value={newStaff.pin}
                onChange={(e) => setNewStaff({ ...newStaff, pin: e.target.value })}
                placeholder="Giriş PIN"
                className="rounded-xl bg-neutral-800 px-3 py-2 text-sm"
              />
            </div>
            <button
              onClick={() => {
                if (!newStaff.name.trim() || !newStaff.pin.trim()) return;
                const id = `staff_${Date.now().toString().slice(-4)}`;
                setState((prev) => ({
                  ...prev,
                  staff: [...prev.staff, { id, ...newStaff, name: newStaff.name.trim() }],
                }));
                setNewStaff({ name: "", phone: "", pin: "", role: "staff" });
              }}
              className="rounded-xl bg-orange-500 text-neutral-950 font-bold px-4 py-2 text-sm"
            >
              Personel Ekle
            </button>
            <div className="space-y-2">
              {state.staff.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl bg-neutral-800/70 px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium">{s.name}</p>
                    <p className="text-xs text-neutral-400">
                      Kullanıcı: {s.id} · Rol: {s.role}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-500" />
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "profil" && (
          <div className="rounded-2xl bg-neutral-900 border border-white/10 p-5 space-y-2">
            <h2 className="font-bold text-lg">{state.user.name}</h2>
            <p className="text-sm text-neutral-400">Kullanıcı kodu: {state.user.id}</p>
            <p className="text-sm text-neutral-400">Yetki: {state.user.role}</p>
          </div>
        )}
      </main>

      {showNewModal && (
        <div className="fixed inset-0 z-30 bg-black/70 flex items-end sm:items-center justify-center p-4">
          <form
            onSubmit={handleCreateRecord}
            className="w-full max-w-md rounded-3xl bg-neutral-900 border border-white/10 p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Yeni Servis Kaydı</h3>
              <button type="button" onClick={() => setShowNewModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              list="fgi-companies"
              required
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              placeholder="Firma adı"
              className="w-full rounded-xl bg-neutral-800 px-3.5 py-2.5 text-sm"
            />
            <datalist id="fgi-companies">
              {companies.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <input
              value={form.contact}
              onChange={(e) => setForm({ ...form, contact: e.target.value })}
              placeholder="Yetkili kişi"
              className="w-full rounded-xl bg-neutral-800 px-3.5 py-2.5 text-sm"
            />
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Telefon (05...)"
              className="w-full rounded-xl bg-neutral-800 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={form.product}
              onChange={(e) => setForm({ ...form, product: e.target.value })}
              placeholder="Ürün / Sistem"
              className="w-full rounded-xl bg-neutral-800 px-3.5 py-2.5 text-sm"
            />
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full rounded-xl bg-neutral-800 px-3.5 py-2.5 text-sm"
            >
              <option value="servis">Servis Tutanağı</option>
              <option value="servis-urun">Servise Alınan Ürün</option>
              <option value="montaj">Montaj Bekleyen</option>
            </select>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Arıza / işlem notu"
              rows={2}
              className="w-full rounded-xl bg-neutral-800 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-orange-500 text-neutral-950 font-bold py-3 text-sm"
            >
              Kaydet
            </button>
          </form>
        </div>
      )}

      {showPwaModal && (
        <div className="fixed inset-0 z-30 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-neutral-900 border border-white/10 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Uygulamayı Telefona Ekle</h3>
              <button onClick={() => setShowPwaModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-neutral-300">
              Android (Chrome): Sağ üst <strong>⋮</strong> → <strong>Ana ekrana ekle</strong>.
            </p>
            <p className="text-sm text-neutral-300">
              iPhone (Safari): Alt orta <strong>Paylaş</strong> → <strong>Ana Ekrana Ekle</strong>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
