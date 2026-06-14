import { useState, useEffect } from "react";
import { contactsAPI } from "../lib/api";

export default function ContactsManager() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    email: "",
    company_name: "",
    contact_name: "",
    phone: "",
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      setLoading(true);
      const response = await contactsAPI.getAll();
      setContacts(response.data);
    } catch (error) {
      console.error("Error loading contacts:", error);
      alert("Failed to load contacts");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);

    if (!form.email) {
      alert("Email is required");
      return;
    }

    try {
      await contactsAPI.create(form);
      setForm({ email: "", company_name: "", contact_name: "", phone: "" });
      setSubmitted(false);
      loadContacts();
    } catch (error) {
      console.error("Error adding contact:", error);
      alert("Failed to add contact");
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this contact?")) {
      try {
        await contactsAPI.delete(id);
        loadContacts();
      } catch (error) {
        console.error("Error deleting contact:", error);
        alert("Failed to delete contact");
      }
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

  // Client-side search filtering
  const filteredContacts = contacts.filter((c) =>
    `${c.email} ${c.contact_name || ""} ${c.company_name || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <span>📇</span> Contacts Directory
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            Manage your recipient mailing list and personal details.
          </p>
        </div>

        {/* Dynamic Search Bar */}
        <div className="relative max-w-xs w-full sm:w-64 shrink-0">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            🔍
          </span>
          <input
            type="text"
            placeholder="Search contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 bg-white transition-all shadow-sm"
          />
        </div>
      </div>

      {/* Main Responsive Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Create Contact Card Form (Col 1) */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 lg:col-span-1">
          <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase mb-4 flex items-center gap-2">
            <span className="w-1.5 h-3.5 bg-indigo-600 rounded-full"></span>
            Add New Contact
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Email Address *</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="name@company.com"
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Contact Name</label>
              <input
                type="text"
                name="contact_name"
                value={form.contact_name}
                onChange={handleChange}
                placeholder="E.g., Sarah Connor"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Company Name</label>
              <input
                type="text"
                name="company_name"
                value={form.company_name}
                onChange={handleChange}
                placeholder="E.g., Cyberdyne Systems"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="E.g., +12345678"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitted}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-200 hover:shadow-indigo-300 transition-all active:scale-95 cursor-pointer mt-2"
            >
              {submitted ? "Adding..." : "Save Contact"}
            </button>
          </form>
        </div>

        {/* Right Column: Table List (Col 2) */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-indigo-600 rounded-full"></span>
              All Contacts ({filteredContacts.length})
            </h3>
            {search && (
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                Filtered Results
              </span>
            )}
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400 text-xs">Loading contacts...</div>
          ) : filteredContacts.length === 0 ? (
            <div className="py-16 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
              <span className="text-3xl">📇</span>
              <p className="text-slate-500 text-xs mt-2.5 font-medium">
                {search ? "No contacts match your search." : "No contacts available. Start by adding one!"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-6">
              <div className="inline-block min-w-full align-middle px-6">
                <div className="overflow-hidden border border-slate-100 rounded-xl shadow-sm">
                  <table className="min-w-full divide-y divide-slate-100">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 tracking-wider uppercase">Contact</th>
                        <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 tracking-wider uppercase">Company</th>
                        <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 tracking-wider uppercase">Phone</th>
                        <th className="px-4 py-3 text-right text-[10px] font-bold text-slate-400 tracking-wider uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {filteredContacts.map((contact) => {
                        const avatarClass = getAvatarBg(contact.contact_name);
                        const initials = getInitials(contact.contact_name, contact.email);
                        return (
                          <tr key={contact.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center gap-3">
                                {/* Avatar Badge */}
                                <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-[11px] shrink-0 ${avatarClass}`}>
                                  {initials}
                                </div>
                                <div className="leading-tight">
                                  <div className="text-xs font-bold text-slate-800">
                                    {contact.contact_name || "Anonymous Contact"}
                                  </div>
                                  <div className="text-[10.5px] text-slate-400 mt-0.5">
                                    {contact.email}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className="text-xs text-slate-600 bg-slate-100/80 border border-slate-200/50 px-2 py-0.5 rounded font-medium">
                                {contact.company_name || "-"}
                              </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-500">
                              {contact.phone || "-"}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-right text-xs">
                              <button
                                onClick={() => handleDelete(contact.id)}
                                className="text-rose-600 hover:text-white hover:bg-rose-600 border border-rose-100 hover:border-transparent rounded-lg px-2.5 py-1 font-semibold transition-all duration-200 cursor-pointer"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
