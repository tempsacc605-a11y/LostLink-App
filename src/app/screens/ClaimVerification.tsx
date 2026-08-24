import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { ArrowLeft, Upload, CheckCircle, Clock, AlertCircle, Loader2, RefreshCw, MapPin, School } from "lucide-react";
import BottomNavigation from "../components/BottomNavigation";
import { submitClaim, getClaimStatus, getMatches } from "../backend/api";
import { useApp } from "../backend/AppContext";
import type { Claim } from "../backend/mockDb";

const STEPS = [
  { id: 1, label: "Pending",      icon: Clock,         color: "bg-yellow-500" },
  { id: 2, label: "Under Review", icon: AlertCircle,   color: "bg-blue-500"   },
  { id: 3, label: "Approved",     icon: CheckCircle,   color: "bg-green-500"  },
  { id: 4, label: "Claimed",      icon: CheckCircle,   color: "bg-purple-500" },
];

function stepFromStatus(status: Claim["status"]): number {
  if (status === "pending")      return 1;
  if (status === "under_review") return 2;
  if (status === "approved")     return 3;
  if (status === "rejected")     return 3;
  return 4;
}

export default function ClaimVerification() {
  const navigate    = useNavigate();
  const location    = useLocation();
  const { user, refreshUnread } = useApp();

  const matchId: string | undefined = (location.state as { matchId?: string } | null)?.matchId;

  // Look up match details
  const allMatches = getMatches();
  const match      = allMatches.find((m) => m.id === matchId);

  // Existing claim for this match (if already submitted)
  const [claim, setClaim]     = useState<Claim | undefined>(() =>
    matchId && user ? getClaimStatus(matchId, user.id) : undefined
  );
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]           = useState("");

  const [answers, setAnswers] = useState(["", "", ""]);
  const [notes, setNotes]     = useState("");

  const alreadySubmitted = !!claim;
  const currentStep      = claim ? stepFromStatus(claim.status) : 0;

  const handleRefresh = () => {
    if (!matchId || !user) return;
    setRefreshing(true);
    const updated = getClaimStatus(matchId, user.id);
    setClaim(updated);
    refreshUnread();
    setTimeout(() => setRefreshing(false), 500);
  };

  // Auto-refresh every 5s while under review
  useEffect(() => {
    if (!alreadySubmitted || claim?.status === "approved" || claim?.status === "rejected") return;
    const t = setInterval(handleRefresh, 5000);
    return () => clearInterval(t);
  }, [alreadySubmitted, claim?.status]);

  const handleSubmit = async () => {
    if (!matchId) { setError("No match selected. Go back and choose an item."); return; }
    if (!user)    { setError("You must be logged in to submit a claim.");         return; }
    if (answers.some((a) => !a.trim())) {
      setError("Please answer all verification questions.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const allNotes = [
        ...answers.map((a, i) => `Q${i + 1}: ${a}`),
        notes ? `Notes: ${notes}` : "",
      ].filter(Boolean).join(" | ");

      const newClaim = await submitClaim(matchId, allNotes);
      setClaim(newClaim);
      refreshUnread();
    } catch {
      setError("Failed to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const questions = [
    "What color / brand is the item?",
    "Any distinctive marks, stickers, or damage?",
    "What was inside the item when you lost it?",
  ];

  // ── Approved screen ───────────────────────────────────────────────────
  if (claim?.status === "approved") {
    return (
      <div className="bg-gray-50 h-full flex flex-col overflow-hidden">
        <div className="bg-gradient-to-b from-green-600 to-green-500 pt-12 pb-6 px-6 shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/match-results")} className="text-white">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h2 className="text-white text-xl font-bold">Claim Approved!</h2>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-8 pb-24 flex flex-col items-center">
          <div className="bg-green-100 p-6 rounded-full mb-6">
            <CheckCircle className="w-16 h-16 text-green-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2 text-center">Your Claim is Approved!</h3>
          <p className="text-gray-500 text-center mb-8">
            The admin has verified your ownership. Please proceed to collect your item.
          </p>

          {/* Faculty Office Instructions */}
          <div className="w-full bg-blue-600 rounded-2xl p-5 mb-4 text-white shadow-lg">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-white/20 p-2 rounded-xl">
                <School className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-lg">Go to the Faculty Office</h4>
            </div>
            <div className="space-y-2 text-blue-100 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                <span>City College of Calamba — Admin Building, Ground Floor, Faculty Office</span>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Office Hours: Monday – Friday, 8:00 AM – 5:00 PM</span>
              </div>
            </div>
          </div>

          {/* What to bring */}
          <div className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
            <h4 className="font-bold text-gray-800 mb-3">What to Bring</h4>
            <div className="space-y-2.5">
              {[
                "Valid School ID",
                "A copy of your claim reference (screenshot this screen)",
                "Any proof of ownership you mentioned in your claim",
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-green-700 text-xs font-bold">{i + 1}</span>
                  </div>
                  <p className="text-gray-600 text-sm">{item}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Item being claimed */}
          {match?.lost && (
            <div className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6">
              <p className="text-xs text-gray-400 font-semibold mb-2">ITEM TO COLLECT</p>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 bg-purple-50 rounded-xl flex items-center justify-center text-3xl">
                  {match.lost.image}
                </div>
                <div>
                  <p className="font-bold text-gray-800">{match.lost.itemName}</p>
                  <p className="text-xs text-gray-500">Found at: {match.found?.location ?? "—"}</p>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={() => navigate("/home")}
            className="w-full bg-green-600 text-white py-4 rounded-full font-semibold shadow-lg"
          >
            Back to Home
          </button>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  // ── Rejected screen ───────────────────────────────────────────────────
  if (claim?.status === "rejected") {
    return (
      <div className="bg-gray-50 h-full flex flex-col overflow-hidden">
        <div className="bg-gradient-to-b from-red-600 to-red-500 pt-12 pb-6 px-6 shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/match-results")} className="text-white">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h2 className="text-white text-xl font-bold">Claim Rejected</h2>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-8 pb-24 flex flex-col items-center">
          <div className="bg-red-100 p-6 rounded-full mb-6">
            <AlertCircle className="w-16 h-16 text-red-500" />
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2 text-center">Claim Not Approved</h3>
          <p className="text-gray-500 text-center mb-8">
            The admin could not verify your ownership. Please contact the faculty office if you believe this is a mistake.
          </p>
          <div className="w-full bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-6">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
              <p className="text-sm text-yellow-800">
                You may visit the Faculty Office in person with valid proof of ownership to appeal this decision.
              </p>
            </div>
          </div>
          <button onClick={() => navigate("/home")} className="w-full bg-blue-600 text-white py-4 rounded-full font-semibold shadow-lg">
            Back to Home
          </button>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  // ── Already submitted — tracking screen ───────────────────────────────
  if (alreadySubmitted) {
    return (
      <div className="bg-gray-50 h-full flex flex-col overflow-hidden">
        <div className="bg-gradient-to-b from-purple-600 to-purple-500 pt-12 pb-6 px-6 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate("/match-results")} className="text-white">
                <ArrowLeft className="w-6 h-6" />
              </button>
              <h2 className="text-white text-xl font-bold">Claim Status</h2>
            </div>
            <button
              onClick={handleRefresh}
              className={`text-white bg-white/20 p-2 rounded-xl ${refreshing ? "animate-spin" : ""}`}
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
          <p className="text-purple-100 text-center text-sm mt-2">Tap ↺ to check for updates</p>
        </div>

        {/* Progress Tracker */}
        <div className="bg-white px-6 py-6 shadow-sm shrink-0">
          <div className="relative">
            <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200">
              <div
                className="h-full bg-gradient-to-r from-purple-600 to-purple-400 transition-all duration-700"
                style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
              />
            </div>
            <div className="relative flex justify-between">
              {STEPS.map((step) => (
                <div key={step.id} className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-md ${
                    currentStep >= step.id ? step.color : "bg-gray-200"
                  }`}>
                    <step.icon className="w-5 h-5 text-white" />
                  </div>
                  <p className={`text-xs mt-2 font-medium text-center ${
                    currentStep >= step.id ? "text-gray-800" : "text-gray-400"
                  }`}>
                    {step.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 pb-24 space-y-4">
          {/* Item preview */}
          {match?.lost && (
            <div className="bg-white rounded-2xl shadow-sm p-4 border border-gray-100">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-purple-50 rounded-xl flex items-center justify-center text-3xl border-2 border-purple-100">
                  {match.lost.image}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800">{match.lost.itemName}</h3>
                  <p className="text-sm text-gray-500">Found at: {match.found?.location ?? "—"}</p>
                  <span className="inline-block bg-green-100 text-green-800 px-2 py-0.5 rounded-full text-xs font-bold mt-1">
                    {match.confidence}% Match
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Status card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h4 className="font-bold text-gray-800 mb-3">Current Status</h4>
            <div className={`flex items-center gap-3 p-3 rounded-xl ${
              claim?.status === "pending"      ? "bg-yellow-50 border border-yellow-200" :
              claim?.status === "under_review" ? "bg-blue-50 border border-blue-200"    :
              "bg-gray-50 border border-gray-200"
            }`}>
              {claim?.status === "pending" ? (
                <Clock className="w-5 h-5 text-yellow-600" />
              ) : (
                <AlertCircle className="w-5 h-5 text-blue-600" />
              )}
              <div>
                <p className="font-semibold text-gray-800 capitalize">
                  {claim?.status?.replace("_", " ") ?? "Pending"}
                </p>
                <p className="text-xs text-gray-500">
                  {claim?.status === "pending"
                    ? "Waiting for admin to start review"
                    : "Admin is reviewing your claim — check back soon"}
                </p>
              </div>
            </div>
          </div>

          {/* Submitted answers */}
          {claim?.notes && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h4 className="font-bold text-gray-800 mb-2">Your Submitted Details</h4>
              <p className="text-sm text-gray-600 whitespace-pre-line">{claim.notes.replace(/ \| /g, "\n")}</p>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <p className="text-sm text-blue-800">
                Once approved, you will receive a notification and instructions to collect your item from the Faculty Office.
              </p>
            </div>
          </div>

          <button onClick={() => navigate("/home")} className="w-full bg-purple-600 text-white py-4 rounded-full font-semibold shadow-lg">
            Back to Home
          </button>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  // ── Submission form ───────────────────────────────────────────────────
  return (
    <div className="bg-gray-50 h-full flex flex-col overflow-hidden">
      <div className="bg-gradient-to-b from-purple-600 to-purple-500 pt-12 pb-6 px-6 shrink-0">
        <div className="flex items-center gap-4 mb-2">
          <button onClick={() => navigate("/match-results")} className="text-white">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h2 className="text-white text-xl font-bold">Claim Verification</h2>
        </div>
        <p className="text-purple-100 text-center text-sm">Prove ownership to claim your item</p>
      </div>

      <div className="flex-1 px-6 py-6 overflow-y-auto space-y-5 pb-28">
        {/* Item preview */}
        {match?.lost ? (
          <div className="bg-white rounded-2xl shadow-sm p-4 border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-50 rounded-xl flex items-center justify-center text-3xl border-2 border-blue-100">
                {match.lost.image}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-800">{match.lost.itemName}</h3>
                <p className="text-sm text-gray-500">Found at: {match.found?.location ?? "—"}</p>
                <span className="inline-block bg-green-100 text-green-800 px-2 py-0.5 rounded-full text-xs font-bold mt-1">
                  {match.confidence}% Match
                </span>
              </div>
            </div>
          </div>
        ) : (
          !matchId && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 text-sm text-yellow-800">
              No item selected. Please go back to Match Results and tap "Claim This Item".
            </div>
          )
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>
        )}

        {/* Upload proof */}
        <div>
          <label className="block text-gray-700 font-medium mb-2">Upload Proof of Ownership</label>
          <div className="border-2 border-dashed border-purple-300 rounded-2xl p-6 bg-purple-50 hover:bg-purple-100 transition-colors cursor-pointer">
            <div className="flex flex-col items-center gap-2">
              <div className="bg-purple-600 p-3 rounded-full">
                <Upload className="w-5 h-5 text-white" />
              </div>
              <p className="font-semibold text-gray-700 text-sm">Upload Image</p>
              <p className="text-xs text-gray-500">Receipt, photo with the item, etc.</p>
            </div>
          </div>
        </div>

        {/* Verification questions */}
        <div>
          <h3 className="font-bold text-gray-800 mb-3">Verification Questions</h3>
          <div className="space-y-3">
            {questions.map((q, i) => (
              <div key={i}>
                <label className="block text-gray-600 text-sm mb-1.5">{i + 1}. {q}</label>
                <input
                  type="text"
                  value={answers[i]}
                  onChange={(e) => setAnswers((prev) => { const n = [...prev]; n[i] = e.target.value; return n; })}
                  placeholder="Your answer..."
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none transition-colors text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-gray-700 font-medium mb-2">Additional Notes <span className="text-gray-400 font-normal">(Optional)</span></label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any extra detail that proves this is yours..."
            rows={3}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:outline-none transition-colors resize-none text-sm"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={submitting || !matchId}
          className="w-full bg-gradient-to-r from-purple-600 to-purple-500 text-white py-4 rounded-full font-semibold shadow-lg hover:from-purple-700 hover:to-purple-600 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {submitting && <Loader2 className="w-5 h-5 animate-spin" />}
          {submitting ? "Submitting..." : "Submit Claim"}
        </button>

        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-1 text-sm">What happens next?</h4>
              <p className="text-xs text-blue-800">
                Your claim goes to the admin for review. If approved, you will be notified and directed to the Faculty Office to collect your item.
              </p>
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
