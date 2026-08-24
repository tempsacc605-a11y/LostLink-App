import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Upload, MapPin, Calendar, Phone, Sparkles, Loader2, CheckCircle } from "lucide-react";
import BottomNavigation from "../components/BottomNavigation";
import { submitReport } from "../backend/api";
import { useApp } from "../backend/AppContext";
import { ITEM_CATEGORIES } from "../backend/constants";
import type { ItemCategory } from "../backend/mockDb";

export default function ReportLostItem() {
  const navigate = useNavigate();
  const { refreshUnread } = useApp();
  const [category, setCategory] = useState<ItemCategory | "">("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [matched, setMatched] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    itemName: "",
    description: "",
    location: "",
    date: "",
    contact: "",
  });

  const set = (field: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async () => {
    setError("");
    if (!form.itemName || !category || !form.location || !form.date) {
      setError("Please fill in item name, category, location, and date.");
      return;
    }
    setLoading(true);
    try {
      const report = await submitReport({
        type: "lost",
        itemName: form.itemName,
        category: category as ItemCategory,
        description: form.description,
        location: form.location,
        date: form.date,
        contact: form.contact,
      });
      setSubmitted(true);
      setMatched(report.status === "matched");
      refreshUnread();
    } catch {
      setError("Failed to submit report. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-gray-50 h-full flex flex-col items-center justify-center px-6 pb-24">
        <div className={`${matched ? "bg-green-100" : "bg-blue-100"} p-6 rounded-full mb-6`}>
          <CheckCircle className={`w-16 h-16 ${matched ? "text-green-600" : "text-blue-600"}`} />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Report Submitted!</h2>
        {matched ? (
          <p className="text-gray-600 text-center mb-6">
            Great news — the AI found a potential match for your item!
          </p>
        ) : (
          <p className="text-gray-600 text-center mb-6">
            {"We'll notify you as soon as a match is found."}
          </p>
        )}
        <div className="flex flex-col gap-3 w-full">
          {matched && (
            <button
              onClick={() => navigate("/match-results")}
              className="w-full bg-green-600 text-white py-4 rounded-full font-semibold shadow-lg"
            >
              View Match
            </button>
          )}
          <button
            onClick={() => navigate("/home")}
            className="w-full bg-blue-600 text-white py-4 rounded-full font-semibold shadow-lg"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 h-full flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto">
        <div className="bg-gradient-to-b from-blue-600 to-blue-500 pt-12 pb-6 px-6">
          <div className="flex items-center gap-4 mb-4">
            <button onClick={() => navigate("/home")} className="text-white">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h2 className="text-white text-xl font-bold">Report Lost Item</h2>
          </div>
        </div>

        <div className="px-6 py-6 pb-24">
          <div className="space-y-6">
            <div>
              <label className="block text-gray-700 font-medium mb-2">Upload Image</label>
              <div className="border-2 border-dashed border-blue-300 rounded-2xl p-8 bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer">
                <div className="flex flex-col items-center gap-3">
                  <div className="bg-blue-600 p-4 rounded-full">
                    <Upload className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-gray-700">Tap to upload</p>
                    <p className="text-sm text-gray-500">or drag and drop</p>
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-gray-700 font-medium mb-2">Item Name *</label>
              <input
                type="text"
                value={form.itemName}
                onChange={set("itemName")}
                placeholder="e.g., Blue Backpack"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2 flex items-center gap-2">
                Category *
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span className="text-xs text-blue-600">AI Auto-detect</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors bg-white"
              >
                <option value="">Select category...</option>
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Description</label>
              <textarea
                value={form.description}
                onChange={set("description")}
                placeholder="Describe your item in detail..."
                rows={4}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors resize-none"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Last Seen Location *</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={form.location}
                  onChange={set("location")}
                  placeholder="e.g., Library 2nd Floor"
                  className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Date Lost *</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  value={form.date}
                  onChange={set("date")}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Contact Information</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="tel"
                  value={form.contact}
                  onChange={set("contact")}
                  placeholder="Your phone number"
                  className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-4 rounded-full font-semibold shadow-lg hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-5 h-5 animate-spin" />}
              {loading ? "Submitting..." : "Submit Report"}
            </button>
          </div>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
