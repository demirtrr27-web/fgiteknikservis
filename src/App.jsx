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
      <header
