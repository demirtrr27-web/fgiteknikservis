import React, { useEffect, useMemo, useState } from "react";
import { Plus, Search, Camera, LogOut, X } from "lucide-react";

const STORAGE_KEY = "fgi_servis_light_v1";
const STATUS_LIST = ["Bekliyor", "İşlemde", "Tamamlandı", "Teslim edildi"];

const STATUS_STYLE = {
  Bekliyor: "border-amber-400 text-amber-500",
  "İşlemde": "border-blue-600 text-blue-600",
  Tamamlandı: "border-emerald-600 text-emerald-600",
  "Teslim edildi": "border-neutral-400 text-neutral-600",
};

const DEFAULT_STATE = {
  user: { id: "admin", name: "Mustafa İmrak", role: "admin" },
  records: [
    {
      id: "SRV-101",
      type: "Servis tutanağı",
      company: "Beyoğlu Çikolata",
      contact: "Ali bey",
      phone: "05350003500",
      photo: "",
      status: "Tamamlandı",
      createdAt: "29.12.2026 23:00:04",
      createdBy: "Mustafa İmrak",
      history: ['29.12.2026 23:00:17: Mustafa İmrak durumu "Tamamlandı" yaptı'],
    },
  ],
};

function nowStr() {
  const d = new Date();
  const date = d.toLocaleDateString("tr-TR");
  const time = d.toLocaleTimeString("tr-TR", { hour12: false });
  return `${date} ${time}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [state, setState] = useState(loadState);
  const [statusFilter, setStatusFilter] = useState("Tümü");
  const [search, setSearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState("");
  const [showNewModal, setShowNewModal] = useState(false);

  const [form, setForm] = useState({
    type: "Servis tutanağı",
    company: "",
    contact: "",
    phone: "",
    status: "Bekliyor",
    photo: "",
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const counts = useMemo(() => {
    const map = { Bekliyor: 0, "İşlemde": 0, Tamamlandı: 0, "Teslim edildi": 0 };
    for (const r of state.records) {
      if (map[r.status] !== undefined) map[r.status] += 1;
    }
    return map;
  }, [state.records]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.records.filter((r) => {
      const okStatus = statusFilter === "Tümü" || r.status === statusFilter;
      const okSearch =
        !q ||
        r.company.toLowerCase().includes(q) ||
        (r.contact || "").toLowerCase().includes(q) ||
        (r.phone || "").toLowerCase().includes(q);
      return okStatus && okSearch;
    });
  }, [state.records, statusFilter, search]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, photo: String(reader.result || "") }));
    reader.readAsDataURL(file);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.company.trim()) return;
    const actor = state.user?.name || "Yönetici";
    const ts = nowStr();
    const record = {
      id: `SRV-${Date.now().toString().slice(-4)}`,
      type: form.type,
      company: form.company.trim(),
      contact: form.contact.trim(),
      phone: form.phone.trim(),
      photo: form.photo,
      status: form.status,
      createdAt: ts,
      createdBy: actor,
      history: [],
    };
    setState((prev) => ({ ...prev, records: [record, ...prev.records] }));
    setForm({ type: "Servis tutanağı", company: "", contact: "", phone: "", status: "Bekliyor", photo: "" });
    setShowNewModal(false);
  };

  const handleStatusChange = (id, nextStatus) => {
    const actor = state.user?.name || "Yönetici";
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
      `${r.type} — ${r.company}`,
      r.contact ? `Yetkili Kişi: ${r.contact}` : "",
      r.phone ? `İletişim Numarası: ${r.phone}` : "",
      `Durum: ${r.status}`,
    ].filter(Boolean);
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-slate-100 text-neutral-900 pb-10">
      <header className="sticky top-0 z-20 bg-neutral-950 text-white px-4 py-3 flex items-center justify-between shadow">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setStatusFilter("Tümü");
              setSearch("");
            }}
            className="text-lg leading-none px-1"
            title="Filtreyi sıfırla"
          >
            ✕
          </button>
          <span className="font-semibold text-base tracking-tight">FGi Teknik Servis</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowNewModal(true)}
            className="flex items-center gap-1 rounded-lg bg-white text-neutral-950 px-3 py-1.5 text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Yeni Kayıt
          </button>
          <button
            onClick={() => setState((prev) => ({ ...prev, user: null }))}
            className="p-1.5 rounded-lg bg-neutral-800 text-neutral-200"
            title="Çıkış"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-5 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight">Ana sayfa</h1>
          {statusFilter !== "Tümü" && (
            <button
              onClick={() => setStatusFilter("Tümü")}
              className="text-xs font-medium text-neutral-600 underline"
            >
              Filtre: {statusFilter} (Temizle)
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          {STATUS_LIST.map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                onClick={() => setStatusFilter(active ? "Tümü" : st)}
                className={`text-left rounded-xl bg-white border-2 p-4 transition ${
                  STATUS_STYLE[st]
                } ${active ? "ring-2 ring-offset-2 ring-neutral-900" : ""}`}
              >
                <div className="text-3xl font-bold text-neutral-900 leading-none">{counts[st]}</div>
                <div className="text-base text-neutral-800 mt-2.5">{st}</div>
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Firma, yetkili veya telefon ara..."
            className="w-full rounded-xl bg-white border border-neutral-300 pl-10 pr-3.5 py-2.5 text-sm outline-none focus:border-neutral-900"
          />
        </div>

        <section className="space-y-3.5">
          <h2 className="text-xl font-bold text-neutral-900">Açık işler</h2>

          {filtered.length === 0 && (
            <div className="rounded-xl bg-white border border-neutral-200 p-6 text-center text-sm text-neutral-500">
              Gösterilecek kayıt yok.
            </div>
          )}

          {filtered.map((r) => (
            <article
              key={r.id}
              className="rounded-xl bg-white border border-neutral-200 p-4 space-y-2.5 shadow-sm"
            >
              <div className="text-sm text-neutral-500">{r.type || "Servis tutanağı"}</div>
              <div className="text-lg font-bold text-neutral-900 leading-snug">{r.company}</div>
              {r.contact && <div className="text-sm text-neutral-800">Yetkili Kişi: {r.contact}</div>}
              {r.phone && (
                <div className="text-sm text-neutral-800">
                  İletişim Numarası:{" "}
                  <a href={`tel:${r.phone}`} className="underline">
                    {r.phone}
                  </a>
                </div>
              )}

              {r.photo && (
                <div className="pt-1">
                  <img
                    src={r.photo}
                    alt={`${r.company} servis tutanağı`}
                    className="w-48 max-w-full rounded-md border border-neutral-200 object-cover"
                  />
                </div>
              )}

              <div className="pt-1 text-xs text-neutral-500 space-y-1 leading-relaxed">
                <div>
                  {r.createdAt}, ekleyen: {r.createdBy}
                </div>
                {(r.history || []).map((h, i) => (
                  <div key={i}>{h}</div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <select
                  value={r.status}
                  onChange={(e) => handleStatusChange(r.id, e.target.value)}
                  className="rounded-lg border-2 border-emerald-600 bg-white px-3.5 py-2 text-sm font-medium text-neutral-900 outline-none"
                >
                  {STATUS_LIST.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => window.print()}
                  className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-900"
                >
                  PDF
                </button>

                <button
                  onClick={() => shareWhatsApp(r)}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white"
                >
                  WhatsApp
                </button>
              </div>

              <button
                onClick={() => {
                  if (confirmDeleteId !== r.id) {
                    setConfirmDeleteId(r.id);
                    return;
                  }
                  setState((prev) => ({ ...prev, records: prev.records.filter((x) => x.id !== r.id) }));
                  setConfirmDeleteId("");
                }}
                className={`w-full rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
                  confirmDeleteId === r.id
                    ? "border-red-600 bg-red-600 text-white"
                    : "border-neutral-300 bg-white text-neutral-900"
                }`}
              >
                {confirmDeleteId === r.id ? "Kaydı silmek için tekrar dokunun" : "Silmek için tekrar dokunun"}
              </button>
            </article>
          ))}
        </section>
      </main>

      {showNewModal && (
        <div className="fixed inset-0 z-30 bg-black/60 flex items-end sm:items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-2xl bg-white p-5 space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Yeni Servis Tutanağı</h3>
              <button type="button" onClick={() => setShowNewModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              required
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              placeholder="Firma adı (örn. Beyoğlu Çikolata)"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
            <input
              value={form.contact}
              onChange={(e) => setForm({ ...form, contact: e.target.value })}
              placeholder="Yetkili kişi"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="İletişim numarası"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            >
              {STATUS_LIST.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-neutral-400 py-3 text-sm text-neutral-700 cursor-pointer">
              <Camera className="w-4 h-4" />
              {form.photo ? "Tutanak fotoğrafı seçildi" : "Tutanak fotoğrafı ekle"}
              <input type="file" accept="image/*" capture="environment" onChange={handlePhotoChange} className="hidden" />
            </label>
            <button type="submit" className="w-full rounded-lg bg-neutral-950 text-white font-semibold py-2.5 text-sm">
              Kaydet
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
