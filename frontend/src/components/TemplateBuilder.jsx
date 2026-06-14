import { useState, useEffect } from "react";
import { templatesAPI } from "../lib/api";

export default function TemplateBuilder() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [form, setForm] = useState({
    name: "",
    subject: "",
    body: "",
    variables: ["contact_name", "company_name", "phone"], // default variables
  });
  const [newVariable, setNewVariable] = useState("");

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const response = await templatesAPI.getAll();
      setTemplates(response.data);
    } catch (error) {
      console.error("Error loading templates:", error);
      alert("Failed to load templates");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddVariable = () => {
    if (newVariable.trim()) {
      const cleanVar = newVariable.trim().toLowerCase().replace(/[^a-z0-9_]/g, "_");
      if (!form.variables.includes(cleanVar)) {
        setForm((prev) => ({
          ...prev,
          variables: [...prev.variables, cleanVar],
        }));
      }
      setNewVariable("");
    }
  };

  const handleRemoveVariable = (variable) => {
    setForm((prev) => ({
      ...prev,
      variables: prev.variables.filter((v) => v !== variable),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.subject || !form.body) {
      alert("Name, subject, and body are required");
      return;
    }

    try {
      await templatesAPI.create(form);
      setForm({ name: "", subject: "", body: "", variables: ["contact_name", "company_name", "phone"] });
      loadTemplates();
      alert("Template created successfully!");
    } catch (error) {
      console.error("Error creating template:", error);
      alert("Failed to create template");
    }
  };

  const handleDeleteTemplate = async (id, name) => {
    if (!confirm(`Hapus template "${name}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await templatesAPI.delete(id);
      if (selectedTemplate?.id === id) setSelectedTemplate(null);
      loadTemplates();
    } catch (error) {
      console.error("Error deleting template:", error);
      alert("Gagal menghapus template.");
    }
  };

  const insertVariable = (variable) => {
    const textarea = document.getElementById("template-body");
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = form.body;
    const newText = text.substring(0, start) + `{{${variable}}}` + text.substring(end);
    setForm((prev) => ({ ...prev, body: newText }));
    // Refocus the textarea and set cursor
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + variable.length + 4, start + variable.length + 4);
    }, 50);
  };

  // Helper to generate dynamic live preview with highlighted variables
  const getPreviewBody = () => {
    let preview = form.body;
    if (!preview) {
      return `<div class="text-slate-400 italic text-center py-12 text-xs">Ketik sesuatu di editor untuk melihat live preview email di sini...</div>`;
    }

    // Default mock data for replacement preview
    const mockData = {
      contact_name: "Sarah Connor",
      company_name: "Cyberdyne Systems",
      phone: "+1 (555) 438-2323",
      email: "sarah@cyberdyne.com",
    };

    // Replace known variables with styled pills in preview
    form.variables.forEach((variable) => {
      const val = mockData[variable] || `[${variable.toUpperCase()}]`;
      const regex = new RegExp(`{{${variable}}}`, "g");
      preview = preview.replace(
        regex,
        `<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/80 font-bold font-mono text-[11px] shadow-sm">${val}</span>`
      );
    });

    // Replace any other unmatched double brace variables
    preview = preview.replace(
      /{{([^{}]+)}}/g,
      `<span class="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-bold font-mono text-[11px]">[$1]</span>`
    );

    // Replace carriage returns with breaks
    return `<div class="prose prose-sm text-slate-700 max-w-none text-xs leading-relaxed space-y-3">${preview.replace(/\n/g, "<br />")}</div>`;
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
          <span>📧</span> Email Templates
        </h2>
        <p className="text-slate-500 text-xs mt-1">
          Rancang template kustom dengan variabel dinamis untuk personalisasi email otomatis.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mb-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          
          {/* Left Column: Form & Editor Box */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase flex items-center gap-2">
                <span className="w-1.5 h-3.5 bg-emerald-500 rounded-full"></span>
                Template Editor
              </h3>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Template Name *</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="E.g., Job Application Template"
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all bg-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Subject *</label>
                <input
                  type="text"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="E.g., Application for {{position}} at {{company_name}}"
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all bg-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Body *</label>
                <textarea
                  id="template-body"
                  name="body"
                  value={form.body}
                  onChange={handleChange}
                  placeholder="Tulis isi email. Gunakan format {{variabel}} untuk data dinamis."
                  rows="9"
                  required
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all bg-white font-mono leading-relaxed"
                />
              </div>

              {/* Variable Injector Chips */}
              <div className="pt-2">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block mb-2">Available Variables (Click to Insert)</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {form.variables.map((variable) => (
                    <div
                      key={variable}
                      className="inline-flex items-center gap-1 bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-lg px-2.5 py-1 text-xs transition-colors cursor-pointer group"
                    >
                      <button
                        type="button"
                        onClick={() => insertVariable(variable)}
                        className="font-semibold font-mono text-[10.5px] cursor-pointer"
                        title="Click to insert at cursor"
                      >
                        {`{{${variable}}}`}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveVariable(variable)}
                        className="text-rose-500 hover:text-rose-700 font-bold ml-1 text-[11px] cursor-pointer shrink-0 opacity-40 group-hover:opacity-100 transition-opacity"
                        title="Remove variable"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Custom Variable Input */}
                <div className="flex gap-2 max-w-xs">
                  <input
                    type="text"
                    value={newVariable}
                    onChange={(e) => setNewVariable(e.target.value)}
                    placeholder="New variable name..."
                    onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), handleAddVariable())}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddVariable}
                    className="px-3 py-1.5 bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs rounded-lg cursor-pointer transition-colors"
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-100 hover:shadow-emerald-200 transition-all active:scale-95 cursor-pointer"
            >
              Save Template
            </button>
          </div>

          {/* Right Column: Live HTML Preview Box */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 flex flex-col h-full min-h-[400px]">
            <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase mb-4 flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-indigo-500 rounded-full"></span>
              Live Email Preview (Mockup)
            </h3>
            
            <div className="flex-1 flex flex-col border border-slate-200 rounded-xl overflow-hidden shadow-inner bg-slate-50/20">
              {/* Fake Email Client Header */}
              <div className="bg-slate-100/70 border-b border-slate-200 px-4 py-3 text-[10.5px] text-slate-500 space-y-1">
                <div>
                  <span className="font-bold text-slate-400">Subject:</span>{" "}
                  <span className="text-slate-800 font-medium">{form.subject || "(No subject yet)"}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-400">To:</span>{" "}
                  <span className="text-slate-700">sarah@cyberdyne.com</span>
                </div>
              </div>
              
              {/* Rendered Preview Body */}
              <div className="flex-1 p-5 overflow-y-auto bg-white" dangerouslySetInnerHTML={{ __html: getPreviewBody() }} />
            </div>
          </div>
          
        </div>
      </form>

      {/* Grid of Existing Templates */}
      <div className="mt-10">
        <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase mb-5 pb-2.5 border-b border-slate-200">
          Saved Templates ({templates.length})
        </h3>
        
        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">Loading templates...</div>
        ) : templates.length === 0 ? (
          <div className="py-16 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
            <span className="text-3xl">📧</span>
            <p className="text-slate-500 text-xs mt-2.5 font-medium">No templates saved yet. Create your first template above!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <div
                key={template.id}
                onClick={() => setSelectedTemplate(template)}
                className={`bg-white border rounded-2xl p-5 cursor-pointer transition-all hover:border-indigo-500 hover:shadow-md ${
                  selectedTemplate?.id === template.id
                    ? "border-indigo-500 ring-2 ring-indigo-50 shadow-sm"
                    : "border-slate-200/60 shadow-sm"
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h4 className="text-xs font-bold text-slate-800 truncate" title={template.name}>
                    {template.name}
                  </h4>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[9px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
                      Template
                    </span>
                    {/* Delete Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTemplate(template.id, template.name);
                      }}
                      className="text-rose-500 hover:text-white hover:bg-rose-500 border border-rose-100 hover:border-transparent rounded-lg p-0.5 px-1.5 font-bold text-[10px] transition-all duration-150 cursor-pointer"
                      title="Hapus template ini"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <p className="text-[10.5px] text-slate-500 font-medium line-clamp-1 mb-2">
                  <span className="font-bold text-slate-400">Subj:</span> {template.subject}
                </p>
                <p className="text-[10.5px] text-slate-400 line-clamp-3 leading-relaxed border-t border-slate-100 pt-2.5">
                  {template.body.replace(/<[^>]*>/g, "")}
                </p>
                {template.variables?.length > 0 && (
                  <div className="mt-3.5 flex flex-wrap gap-1">
                    {template.variables.map((v) => (
                      <span key={v} className="text-[9px] text-indigo-700 bg-indigo-50 border border-indigo-100/50 px-1.5 py-0.5 rounded font-mono">
                        {`{{${v}}}`}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
