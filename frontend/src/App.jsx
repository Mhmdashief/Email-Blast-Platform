import { useState, useEffect } from "react";
import ContactsManager from "./components/ContactsManager";
import TemplateBuilder from "./components/TemplateBuilder";
import EmailBlast from "./components/EmailBlast";
import { contactsAPI, templatesAPI, blastsAPI } from "./lib/api";

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState({
    contacts: 0,
    templates: 0,
    blasts: 0,
    loading: true,
  });

  useEffect(() => {
    async function fetchStats() {
      try {
        const [c, t, b] = await Promise.all([
          contactsAPI.getAll(),
          templatesAPI.getAll(),
          blastsAPI.getAll(),
        ]);
        setStats({
          contacts: c.data.length,
          templates: t.data.length,
          blasts: b.data.length,
          loading: false,
        });
      } catch (err) {
        console.error("Failed to fetch dashboard stats", err);
        setStats((prev) => ({ ...prev, loading: false }));
      }
    }
    fetchStats();
  }, [activeTab]); // Refresh stats whenever activeTab changes

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 text-slate-800 antialiased font-sans">
      {/* Premium Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80 backdrop-blur-md bg-white/95">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="flex justify-between items-center h-16">
            {/* Brand Logo */}
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200/50">
                <span className="text-xl">📨</span>
              </div>
              <div>
                <span className="font-extrabold text-lg bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 bg-clip-text text-transparent tracking-tight">
                  CampaignFlow
                </span>
                <span className="text-[10px] block font-bold text-slate-400 -mt-1 tracking-wider uppercase">
                  Email Blast Platform
                </span>
              </div>
            </div>

            {/* Supabase Status Pill */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100/80 shadow-sm shadow-emerald-50">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10.5px] font-bold text-emerald-800 tracking-wide uppercase">
                Active Database
              </span>
            </div>
          </div>

          {/* Horizontally Scrollable Tabbed Menu */}
          <nav className="flex gap-6 overflow-x-auto no-scrollbar scroll-smooth -mb-px">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`py-3.5 px-1 font-semibold text-sm border-b-2 transition-all duration-200 cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                activeTab === "dashboard"
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              <span>📊</span> Dashboard
            </button>
            <button
              onClick={() => setActiveTab("contacts")}
              className={`py-3.5 px-1 font-semibold text-sm border-b-2 transition-all duration-200 cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                activeTab === "contacts"
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              <span>📇</span> Contacts
            </button>
            <button
              onClick={() => setActiveTab("templates")}
              className={`py-3.5 px-1 font-semibold text-sm border-b-2 transition-all duration-200 cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                activeTab === "templates"
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              <span>📧</span> Templates
            </button>
            <button
              onClick={() => setActiveTab("blast")}
              className={`py-3.5 px-1 font-semibold text-sm border-b-2 transition-all duration-200 cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                activeTab === "blast"
                  ? "border-indigo-600 text-indigo-600"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              <span>🚀</span> Campaign Blast
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto w-full px-4 py-8 md:px-6 flex-1">
        {activeTab === "dashboard" && (
          <div className="space-y-8 animate-fadeIn">
            {/* Banner Section */}
            <div className="relative overflow-hidden bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white rounded-3xl p-6 md:p-10 shadow-lg shadow-indigo-950/10 border border-slate-800">
              <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-radial-gradient from-indigo-500/10 via-transparent to-transparent opacity-60 pointer-events-none"></div>
              <div className="relative max-w-xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/20 text-xs font-semibold text-indigo-200 mb-4">
                  🚀 Campaign Manager
                </span>
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
                  Kirim Email Kustom Secara Massal
                </h1>
                <p className="mt-3 text-slate-300 text-sm md:text-base leading-relaxed">
                  Platform canggih untuk menyederhanakan pengiriman lamaran kerja, penawaran bisnis, atau buletin promosi dengan personalisasi dinamis.
                </p>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 hover:shadow-md transition-all group duration-300 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-400 tracking-wider uppercase block">Total Contacts</span>
                  <span className="text-3xl font-extrabold text-slate-800 mt-1 block tracking-tight">
                    {stats.loading ? "..." : stats.contacts}
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-2xl">📇</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 hover:shadow-md transition-all group duration-300 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-400 tracking-wider uppercase block">Templates Saved</span>
                  <span className="text-3xl font-extrabold text-slate-800 mt-1 block tracking-tight">
                    {stats.loading ? "..." : stats.templates}
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-2xl">📧</span>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 hover:shadow-md transition-all group duration-300 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-400 tracking-wider uppercase block">Campaigns Sent</span>
                  <span className="text-3xl font-extrabold text-slate-800 mt-1 block tracking-tight">
                    {stats.loading ? "..." : stats.blasts}
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-2xl">🚀</span>
                </div>
              </div>
            </div>

            {/* Split Details Section */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {/* Step By Step Guide (Col 3) */}
              <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200/60 md:col-span-3">
                <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2.5">
                  <span className="w-1 h-5 bg-indigo-600 rounded-full"></span>
                  Alur Langkah Penggunaan
                </h3>
                <div className="space-y-6">
                  <div className="flex gap-4 items-start">
                    <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold shrink-0">
                      1
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">Kelola Penerima (Contacts)</h4>
                      <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                        Masukkan data penerima secara manual dengan data spesifik seperti nama, email, perusahaan, dan nomor kontak.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold shrink-0">
                      2
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">Buat Template Email (Templates)</h4>
                      <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                        Rancang pesan Anda dengan tag variabel dinamis seperti <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 text-[10px] font-mono">{"{{contact_name}}"}</code> yang akan berubah secara otomatis untuk tiap penerima.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold shrink-0">
                      3
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">Kirim & Pantau Hasil (Campaign Blast)</h4>
                      <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                        Pilih template, tentukan penerimanya, dan kirimkan secara massal. Pantau laporan sukses dan log error jika ada email yang gagal terkirim.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status & Tips Card (Col 2) */}
              <div className="bg-gradient-to-b from-indigo-50/20 to-purple-50/20 p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200/60 md:col-span-2 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <span>💡</span> Tips Efektivitas Email
                  </h3>
                  <ul className="space-y-3.5 text-slate-600 text-xs leading-relaxed">
                    <li className="flex items-start gap-2.5">
                      <span className="text-indigo-600 mt-0.5">•</span>
                      <span>Gunakan judul email yang menarik dan spesifik, jangan biarkan kosong.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-indigo-600 mt-0.5">•</span>
                      <span>Pastikan semua variabel di template email telah sesuai dengan kolom di daftar kontak.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-indigo-600 mt-0.5">•</span>
                      <span>Periksa konfigurasi SMTP Gmail Anda untuk memastikan limit email harian tidak terlampaui.</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-8 pt-4 border-t border-slate-200/80 text-center">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Powered by Supabase & SMTP Mailer
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Components */}
        <div className="animate-fadeIn">
          {activeTab === "contacts" && <ContactsManager />}
          {activeTab === "templates" && <TemplateBuilder />}
          {activeTab === "blast" && <EmailBlast />}
        </div>
      </main>
    </div>
  );
}

export default App;