import { useState, useEffect } from "react";
import { blastsAPI, templatesAPI, contactsAPI } from "../lib/api";

export default function EmailBlast() {
  const [blasts, setBlasts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [recipientSearch, setRecipientSearch] = useState("");

  const [form, setForm] = useState({
    template_id: "",
    recipient_ids: [],
    custom_subject: "",
  });

  // Attachment & link state
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [portfolioLink, setPortfolioLink] = useState("");

  const [selectedBlast, setSelectedBlast] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [blastsRes, templatesRes, contactsRes] = await Promise.all([
        blastsAPI.getAll(),
        templatesAPI.getAll(),
        contactsAPI.getAll(),
      ]);
      setBlasts(blastsRes.data);
      setTemplates(templatesRes.data);
      setContacts(contactsRes.data);
    } catch (error) {
      console.error("Error loading data:", error);
      alert("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateSelect = (templateId) => {
    setForm((prev) => ({
      ...prev,
      template_id: templateId,
      custom_subject: "",
    }));
  };

  const handleRecipientToggle = (contactId) => {
    setForm((prev) => ({
      ...prev,
      recipient_ids: prev.recipient_ids.includes(contactId)
        ? prev.recipient_ids.filter((id) => id !== contactId)
        : [...prev.recipient_ids, contactId],
    }));
  };

  // Client-side recipient search
  const filteredContacts = contacts.filter((c) =>
    `${c.email} ${c.contact_name || ""} ${c.company_name || ""}`
      .toLowerCase()
      .includes(recipientSearch.toLowerCase())
  );

  const handleSelectAllFiltered = () => {
    const filteredIds = filteredContacts.map((c) => c.id);
    const allFilteredSelected = filteredIds.every((id) => form.recipient_ids.includes(id));

    if (allFilteredSelected) {
      // Deselect all filtered
      setForm((prev) => ({
        ...prev,
        recipient_ids: prev.recipient_ids.filter((id) => !filteredIds.includes(id)),
      }));
    } else {
      // Select all filtered (keeping previously selected ones)
      setForm((prev) => {
        const uniqueIds = Array.from(new Set([...prev.recipient_ids, ...filteredIds]));
        return {
          ...prev,
          recipient_ids: uniqueIds,
        };
      });
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();

    if (!form.template_id) {
      alert("Please select a template");
      return;
    }

    if (form.recipient_ids.length === 0) {
      alert("Please select at least one recipient");
      return;
    }

    if (!confirm(`Kirim email ke ${form.recipient_ids.length} penerima?`)) {
      return;
    }

    try {
      setSending(true);

      // Build FormData so we can send files + JSON fields together
      const formData = new FormData();
      formData.append("template_id", form.template_id);
      formData.append("recipient_ids", JSON.stringify(form.recipient_ids));
      formData.append("custom_subject", form.custom_subject);
      formData.append("portfolio_link", portfolioLink);

      attachedFiles.forEach((file) => {
        formData.append("attachments", file);
      });

      const response = await blastsAPI.send(formData);
      alert(response.data.message);
      // Reset form
      setForm({ template_id: "", recipient_ids: [], custom_subject: "" });
      setAttachedFiles([]);
      setPortfolioLink("");
      loadData();
    } catch (error) {
      console.error("Error sending blast:", error);
      alert(error.response?.data?.error || "Failed to send email blast");
    } finally {
      setSending(false);
    }
  };

  const handleViewBlast = async (blastId) => {
    try {
      const response = await blastsAPI.getDetail(blastId);
      setSelectedBlast(response.data);
    } catch (error) {
      console.error("Error loading blast details:", error);
      alert("Failed to load blast details");
    }
  };

  // Avatar helper functions
  const getInitials = (name, email) => {
    if (name && name.trim()) {
      const parts = name.trim().split(/\s+/);
      if (parts.length > 1) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }
      return parts[0].substring(0, 2).toUpperCase();
    }
    return email ? email.substring(0, 2).toUpperCase() : "?";
  };

  const getAvatarBg = (name) => {
    const colors = [
      "bg-indigo-50 text-indigo-600 border-indigo-100",
      "bg-emerald-50 text-emerald-600 border-emerald-100",
      "bg-rose-50 text-rose-600 border-rose-100",
      "bg-amber-50 text-amber-600 border-amber-100",
      "bg-sky-50 text-sky-600 border-sky-100",
      "bg-purple-50 text-purple-600 border-purple-100",
    ];
    if (!name) return colors[0];
    const charCodeSum = name.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
    return colors[charCodeSum % colors.length];
  };

  if (loading) return <div className="bg-white p-8 rounded-2xl border border-slate-100 text-center"><p className="text-slate-500 text-sm">Loading...</p></div>;

  return (
    <div className="space-y-8">
      {/* Title Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
          <span>🚀</span> Campaign Blast
        </h2>
        <p className="text-slate-500 text-xs mt-1">
          Kirim kampanye email massal dan personal ke daftar kontak Anda dalam beberapa langkah mudah.
        </p>
      </div>

      {/* Guided Steps Form */}
      <form onSubmit={handleSend} className="space-y-6">
        
        {/* STEP 1: SELECT TEMPLATE */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-600 font-bold text-xs flex items-center justify-center">1</span>
            <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase">Select Email Template</h3>
          </div>

          {templates.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
              Belum ada template. Silakan buat template terlebih dahulu di tab Templates.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {templates.map((template) => {
                const isSelected = form.template_id === template.id;
                return (
                  <div
                    key={template.id}
                    onClick={() => handleTemplateSelect(template.id)}
                    className={`p-4 rounded-xl border-2 text-left cursor-pointer transition-all duration-200 hover:shadow-sm ${
                      isSelected
                        ? "border-rose-500 bg-rose-50/10 shadow-sm shadow-rose-100/50"
                        : "border-slate-200/60 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-xs text-slate-800 line-clamp-1">{template.name}</span>
                      {isSelected && <span className="text-rose-500 text-xs font-bold">✓ Selected</span>}
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-1 line-clamp-1">Subj: {template.subject}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* STEP 2: SELECT RECIPIENTS */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4">
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-600 font-bold text-xs flex items-center justify-center">2</span>
              <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase">Select Recipients</h3>
            </div>

            {/* In-line Recipient Search */}
            <div className="relative w-full sm:w-60 shrink-0">
              <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400 text-xs">
                🔍
              </span>
              <input
                type="text"
                placeholder="Filter recipients..."
                value={recipientSearch}
                onChange={(e) => setRecipientSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-100 bg-white transition-all shadow-sm"
              />
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden max-h-[300px] overflow-y-auto">
            {contacts.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                Belum ada kontak. Silakan isi kontak terlebih dahulu di tab Contacts.
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                Tidak ada kontak yang cocok dengan filter.
              </div>
            ) : (
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider w-12">
                      <input
                        type="checkbox"
                        checked={filteredContacts.length > 0 && filteredContacts.every((c) => form.recipient_ids.includes(c.id))}
                        onChange={handleSelectAllFiltered}
                        className="w-3.5 h-3.5 text-rose-600 border-slate-300 rounded focus:ring-rose-500 cursor-pointer"
                      />
                    </th>
                    <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Recipient</th>
                    <th className="px-4 py-2.5 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Company</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredContacts.map((contact) => {
                    const isChecked = form.recipient_ids.includes(contact.id);
                    const avatarClass = getAvatarBg(contact.contact_name);
                    const initials = getInitials(contact.contact_name, contact.email);
                    return (
                      <tr
                        key={contact.id}
                        onClick={() => handleRecipientToggle(contact.id)}
                        className={`hover:bg-slate-50/50 transition-colors cursor-pointer ${isChecked ? "bg-rose-50/5" : ""}`}
                      >
                        <td className="px-4 py-2 w-12" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleRecipientToggle(contact.id)}
                            className="w-3.5 h-3.5 text-rose-600 border-slate-300 rounded focus:ring-rose-500 cursor-pointer"
                          />
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-7 h-7 rounded-full border flex items-center justify-center font-bold text-[10px] shrink-0 ${avatarClass}`}>
                              {initials}
                            </div>
                            <div className="leading-tight">
                              <span className="text-xs font-bold text-slate-800 block">{contact.contact_name || "Anonymous"}</span>
                              <span className="text-[10px] text-slate-400">{contact.email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap text-xs text-slate-500">
                          {contact.company_name || "-"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
          <div className="mt-3 flex justify-between items-center text-xs text-slate-500 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200/50">
            <span className="font-semibold text-slate-600">Selected Recipients: {form.recipient_ids.length}</span>
            <span className="font-bold text-rose-600">Total Available: {contacts.length}</span>
          </div>
        </div>

        {/* STEP 3: CUSTOMIZE, ATTACH & SEND */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 space-y-5">
          <div className="flex items-center gap-3">
            <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-600 font-bold text-xs flex items-center justify-center">3</span>
            <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase">Launch Campaign</h3>
          </div>

          {/* Custom Subject */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Custom Subject (Opsional — kosongkan untuk pakai subject template)</label>
            <input
              type="text"
              value={form.custom_subject}
              onChange={(e) => setForm((prev) => ({ ...prev, custom_subject: e.target.value }))}
              placeholder="Leave empty to use original template subject"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100 transition-all bg-white"
            />
          </div>

          {/* Portfolio / Link Divider */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase flex items-center gap-1.5">
              <span>🔗</span> Link Portofolio / LinkedIn / CV Online (Opsional)
            </label>
            <input
              type="url"
              value={portfolioLink}
              onChange={(e) => setPortfolioLink(e.target.value)}
              placeholder="https://linkedin.com/in/nama-anda"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all bg-white"
            />
            <p className="text-[10px] text-slate-400">Link ini akan ditambahkan secara otomatis di bagian bawah setiap email yang dikirim.</p>
          </div>

          {/* File Attachment */}
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase flex items-center gap-1.5">
              <span>📎</span> Lampiran File (PDF, Word, Gambar — maks. 5 file, 10MB/file)
            </label>

            {/* File Dropzone styled input */}
            <label
              htmlFor="blast-attachments"
              className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer bg-slate-50/50 hover:bg-indigo-50/40 hover:border-indigo-300 transition-all group"
            >
              <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">📂</span>
              <span className="text-[10.5px] font-semibold text-slate-500 group-hover:text-indigo-600">Klik untuk pilih file atau drag &amp; drop</span>
              <span className="text-[9.5px] text-slate-400 mt-0.5">.pdf, .doc, .docx, .jpg, .png</span>
              <input
                id="blast-attachments"
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  if (files.length + attachedFiles.length > 5) {
                    alert("Maksimal 5 file lampiran.");
                    return;
                  }
                  setAttachedFiles((prev) => {
                    const names = prev.map((f) => f.name);
                    const unique = files.filter((f) => !names.includes(f.name));
                    return [...prev, ...unique];
                  });
                  e.target.value = "";
                }}
              />
            </label>

            {/* File chips list */}
            {attachedFiles.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-1">
                {attachedFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 rounded-lg pl-2.5 pr-1.5 py-1 text-[10.5px] text-indigo-700 font-semibold"
                  >
                    <span>📄</span>
                    <span className="max-w-[140px] truncate" title={file.name}>{file.name}</span>
                    <span className="text-slate-400 text-[9px] ml-0.5">({(file.size / 1024).toFixed(0)} KB)</span>
                    <button
                      type="button"
                      onClick={() => setAttachedFiles((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-rose-400 hover:text-rose-600 font-bold ml-0.5 cursor-pointer transition-colors text-xs"
                      title="Hapus lampiran"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Send Button */}
          <button
            type="submit"
            disabled={sending || !form.template_id || form.recipient_ids.length === 0}
            className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-rose-200 hover:shadow-rose-300 transition-all active:scale-95 cursor-pointer disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed disabled:shadow-none"
          >
            {sending
              ? "⏳ Mengirim Campaign..."
              : `🚀 Kirim ke ${form.recipient_ids.length || 0} Penerima${attachedFiles.length > 0 ? ` (+${attachedFiles.length} lampiran)` : ""}`}
          </button>
        </div>
      </form>

      {/* Blasts History Section */}
      <div className="mt-10">
        <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase mb-5 pb-2.5 border-b border-slate-200">
          📊 Campaign History
        </h3>

        {blasts.length === 0 ? (
          <div className="py-16 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
            <span className="text-3xl">🚀</span>
            <p className="text-slate-500 text-xs mt-2.5 font-medium">No campaigns sent yet. Send your first blast above!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {blasts.map((blast) => {
              const total = blast.recipient_count || 1;
              const successPct = ((blast.success_count || 0) / total) * 100;
              const failurePct = ((blast.failure_count || 0) / total) * 100;

              return (
                <div key={blast.id} className="bg-white border border-slate-200/60 rounded-2xl p-5 hover:shadow-md transition-all flex flex-col justify-between shadow-sm">
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-3">
                      <h4 className="text-xs font-bold text-slate-800 truncate" title={blast.subject}>{blast.subject}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider shrink-0 ${
                        blast.status === "sending" ? "bg-amber-50 text-amber-600 border border-amber-100" :
                        blast.status === "completed" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" :
                        blast.status === "failed" ? "bg-rose-50 text-rose-600 border border-rose-100" :
                        "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}>
                        {blast.status}
                      </span>
                    </div>

                    <p className="text-[10.5px] text-slate-400 mt-1 flex justify-between">
                      <span>Recipients:</span> <span className="font-bold text-slate-700">{blast.recipient_count}</span>
                    </p>

                    {/* Progress Bar Visual (Dual Green/Red Indicator) */}
                    {blast.success_count !== undefined && (
                      <div className="mt-3.5 space-y-1.5">
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden flex">
                          <div style={{ width: `${successPct}%` }} className="h-full bg-emerald-500 transition-all duration-500" title={`Success: ${blast.success_count}`} />
                          <div style={{ width: `${failurePct}%` }} className="h-full bg-rose-500 transition-all duration-500" title={`Failed: ${blast.failure_count}`} />
                        </div>
                        <div className="flex justify-between text-[9px] font-bold">
                          <span className="text-emerald-600">✓ {blast.success_count} success</span>
                          <span className="text-rose-600">✗ {blast.failure_count} failed</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="text-[9px] text-slate-400 mt-4 font-medium">
                      {new Date(blast.created_at).toLocaleString()}
                    </p>
                    <button
                      onClick={() => handleViewBlast(blast.id)}
                      className="w-full mt-3.5 px-3 py-1.5 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 font-bold text-xs rounded-xl transition-all cursor-pointer border border-slate-200/50"
                    >
                      View Logs
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal with Backdrop Blur */}
      {selectedBlast && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center z-50 p-4 transition-all duration-300 animate-fadeIn" onClick={() => setSelectedBlast(null)}>
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[80vh] overflow-hidden relative shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            {/* Close Button */}
            <button
              className="absolute top-4 right-4 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-400 p-1.5 rounded-full transition-colors cursor-pointer text-sm"
              onClick={() => setSelectedBlast(null)}
            >
              ✕
            </button>

            <div className="mb-4">
              <h3 className="text-base font-bold text-slate-800">Campaign Details</h3>
              <p className="text-slate-400 text-xs">Laporan pengiriman email terperinci.</p>
            </div>

            <div className="space-y-2.5 text-xs text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-200/50 mb-4">
              <p className="flex justify-between">
                <span className="font-semibold text-slate-400">Subject:</span> 
                <span className="font-bold text-slate-800">{selectedBlast.blast.subject}</span>
              </p>
              <p className="flex justify-between">
                <span className="font-semibold text-slate-400">Status:</span> 
                <span className="font-bold text-slate-800 uppercase">{selectedBlast.blast.status}</span>
              </p>
              <p className="flex justify-between">
                <span className="font-semibold text-slate-400">Total Recipients:</span> 
                <span className="font-bold text-slate-800">{selectedBlast.blast.recipient_count}</span>
              </p>
              {selectedBlast.blast.success_count !== undefined && (
                <p className="flex justify-between">
                  <span className="font-semibold text-slate-400">Delivery Success:</span> 
                  <span className="font-bold text-emerald-600">✓ {selectedBlast.blast.success_count} sent ({((selectedBlast.blast.success_count / (selectedBlast.blast.recipient_count || 1)) * 100).toFixed(0)}%)</span>
                </p>
              )}
            </div>

            {/* Scrollable logs list */}
            <div className="flex-1 overflow-y-auto">
              {selectedBlast.logs.length === 0 ? (
                <div className="py-8 text-center text-slate-400 italic text-xs">No individual email logs available.</div>
              ) : (
                <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  <table className="min-w-full divide-y divide-slate-100 text-[11px]">
                    <thead className="bg-slate-50 sticky top-0">
                      <tr>
                        <th className="p-2.5 text-left font-bold text-slate-400 uppercase tracking-wider">Recipient Email</th>
                        <th className="p-2.5 text-left font-bold text-slate-400 uppercase tracking-wider">Status</th>
                        <th className="p-2.5 text-left font-bold text-slate-400 uppercase tracking-wider">Message</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {selectedBlast.logs.map((log, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/30">
                          <td className="p-2.5 font-medium text-slate-700">{log.recipient_email}</td>
                          <td className="p-2.5">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                              log.status === "sent" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"
                            }`}>
                              {log.status}
                            </span>
                          </td>
                          <td className="p-2.5 text-slate-400 max-w-xs truncate" title={log.error_message}>{log.error_message || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
