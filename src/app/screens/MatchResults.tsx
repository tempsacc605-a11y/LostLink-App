import { useState, useCallback } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft, TrendingUp, Clock, MapPin, Package,
  CheckCircle, AlertCircle, RefreshCw,
} from "lucide-react";
import BottomNavigation from "../components/BottomNavigation";
import { getMatches, getClaimStatus } from "../backend/api";
import { useApp } from "../backend/AppContext";
import type { Claim } from "../backend/mockDb";

const TABS = [
  { id: "mine", label: "My Items"    },
  { id: "all",  label: "All Matches" },
];

export default function MatchResults() {
  const navigate    = useNavigate();
  const { user }    = useApp();
  // Default to "My Items" so users see their own matches first
  const [tab, setTab]         = useState<"all" | "mine">("mine");
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const allMatches = getMatches(); // refreshKey dependency forces re-read
  void refreshKey;
  const matches = tab === "mine"
    ? allMatches.filter(
        (m) => m.lost?.userId === user?.id || m.found?.userId === user?.id
      )
    : allMatches;

  const confidenceColor = (c: number) =>
    c >= 80 ? "from-green-500 to-emerald-500" :
    c >= 60 ? "from-yellow-500 to-orange-400" :
              "from-orange-400 to-red-400";

  const confidenceLabel = (c: number) =>
    c >= 80 ? "High Match" : c >= 60 ? "Possible Match" : "Low Match";

  return (
    <div className="bg-gray-50 h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-b from-purple-700 to-purple-500 pt-12 pb-5 px-6 shrink-0">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/home")} className="text-white">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h2 className="text-white text-xl font-bold">Match Results</h2>
          </div>
          <button
            onClick={refresh}
            className="bg-white/20 p-2 rounded-xl text-white hover:bg-white/30 transition-colors"
            title="Refresh matches"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <p className="text-purple-100 text-center text-sm">
          {allMatches.length} AI-powered match{allMatches.length !== 1 ? "es" : ""} found
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 shrink-0">
        <div className="flex gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as "all" | "mine")}
              className={`flex-1 py-2 rounded-full font-semibold text-sm transition-all ${
                tab === t.id
                  ? "bg-purple-600 text-white shadow-md"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {t.label}
              {t.id === "mine" && (
                <span className="ml-1 text-xs opacity-80">
                  ({allMatches.filter((m) => m.lost?.userId === user?.id || m.found?.userId === user?.id).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      <div className="flex-1 px-4 py-4 overflow-y-auto space-y-4 pb-24">
        {matches.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center px-6">
            <div className="bg-purple-50 p-6 rounded-full mb-4">
              <Package className="w-12 h-12 text-purple-300" />
            </div>
            <h3 className="font-bold text-gray-700 text-lg mb-2">
              {tab === "mine" ? "No matches for your items yet" : "No matches yet"}
            </h3>
            <p className="text-gray-500 text-sm mb-2">
              {tab === "mine"
                ? "Once you report a lost or found item, the AI will scan existing reports for matches."
                : "Submit a lost or found report and the AI will search for matches."}
            </p>
            {tab === "mine" && (
              <p className="text-gray-400 text-xs mb-6">
                Tip: Tap the ↺ button above after submitting to refresh.
              </p>
            )}
            <div className="flex gap-3">
              <button onClick={() => navigate("/report-lost")}  className="bg-red-500 text-white px-4 py-2.5 rounded-full font-semibold text-sm">Report Lost</button>
              <button onClick={() => navigate("/report-found")} className="bg-green-500 text-white px-4 py-2.5 rounded-full font-semibold text-sm">Report Found</button>
            </div>
          </div>
        )}

        {matches.map((match) => {
          const isLoser   = match.lost?.userId  === user?.id;
          const isFinder  = match.found?.userId === user?.id;
          const existingClaim = user ? getClaimStatus(match.id, user.id) : undefined;

          return (
            <div key={match.id} className="bg-white rounded-2xl shadow-lg overflow-hidden">
              {/* Confidence header */}
              <div className={`bg-gradient-to-r ${confidenceColor(match.confidence)} px-4 py-3 flex items-center justify-between`}>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-white" />
                  <span className="text-white font-semibold text-sm">{confidenceLabel(match.confidence)}</span>
                </div>
                <span className="text-white text-2xl font-bold">{match.confidence}%</span>
              </div>

              <div className="p-4">
                {/* Lost / Found side by side */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className={`rounded-xl p-4 flex flex-col items-center border-2 ${isLoser ? "bg-red-50 border-red-200" : "bg-red-50 border-red-100"}`}>
                    <p className="text-xs font-bold text-red-400 mb-1.5 tracking-wide">LOST ITEM</p>
                    <span className="text-4xl mb-1">{match.lost?.image ?? "📦"}</span>
                    <p className="text-xs font-semibold text-gray-800 text-center">{match.lost?.itemName ?? "—"}</p>
                    <p className="text-xs text-gray-500 text-center mt-0.5">{match.lostUser?.name ?? "—"}</p>
                    {isLoser && (
                      <span className="mt-1.5 bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full font-bold">You</span>
                    )}
                  </div>
                  <div className={`rounded-xl p-4 flex flex-col items-center border-2 ${isFinder ? "bg-green-50 border-green-200" : "bg-green-50 border-green-100"}`}>
                    <p className="text-xs font-bold text-green-500 mb-1.5 tracking-wide">FOUND ITEM</p>
                    <span className="text-4xl mb-1">{match.found?.image ?? "📦"}</span>
                    <p className="text-xs font-semibold text-gray-800 text-center">{match.found?.itemName ?? "—"}</p>
                    <p className="text-xs text-gray-500 text-center mt-0.5">{match.foundUser?.name ?? "—"}</p>
                    {isFinder && (
                      <span className="mt-1.5 bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-bold">You</span>
                    )}
                  </div>
                </div>

                {/* Category */}
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-purple-100 text-purple-800 px-3 py-0.5 rounded-full text-xs font-semibold">
                    {match.lost?.category ?? "—"}
                  </span>
                </div>

                {/* Locations */}
                <div className="space-y-1.5 mb-4">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    <span>Lost at: <span className="text-gray-700 font-medium">{match.lost?.location ?? "—"}</span> on {match.lost?.date ?? "—"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <MapPin className="w-3.5 h-3.5 text-green-500 shrink-0" />
                    <span>Found at: <span className="text-gray-700 font-medium">{match.found?.location ?? "—"}</span> on {match.found?.date ?? "—"}</span>
                  </div>
                </div>

                {/* Descriptions */}
                {(match.lost?.description || match.found?.description) && (
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {match.lost?.description && (
                      <div className="bg-red-50 rounded-xl p-2.5">
                        <p className="text-xs font-bold text-red-400 mb-1">Lost desc.</p>
                        <p className="text-xs text-gray-600 line-clamp-3">{match.lost.description}</p>
                      </div>
                    )}
                    {match.found?.description && (
                      <div className="bg-green-50 rounded-xl p-2.5">
                        <p className="text-xs font-bold text-green-500 mb-1">Found desc.</p>
                        <p className="text-xs text-gray-600 line-clamp-3">{match.found.description}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Action — only the person who LOST the item can claim it */}
                {isLoser ? (
                  existingClaim ? (
                    <button
                      onClick={() => navigate("/claim-verification", { state: { matchId: match.id } })}
                      className={`w-full py-3 rounded-full font-semibold text-sm border flex items-center justify-center gap-2 ${
                        existingClaim.status === "approved"
                          ? "bg-green-100 text-green-700 border-green-200"
                          : existingClaim.status === "rejected"
                          ? "bg-red-100 text-red-700 border-red-200"
                          : "bg-gray-100 text-gray-600 border-gray-200"
                      }`}
                    >
                      {existingClaim.status === "approved"  && <><CheckCircle className="w-4 h-4" /> Approved — View Details</>}
                      {existingClaim.status === "rejected"  && <><AlertCircle className="w-4 h-4" /> Rejected — View Details</>}
                      {(existingClaim.status === "pending" || existingClaim.status === "under_review") && (
                        <><Clock className="w-4 h-4" /> Claim Under Review</>
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={() => navigate("/claim-verification", { state: { matchId: match.id } })}
                      className="w-full bg-gradient-to-r from-purple-600 to-purple-500 text-white py-3 rounded-full font-semibold shadow-md hover:from-purple-700 hover:to-purple-600 transition-all"
                    >
                      Claim This Item
                    </button>
                  )
                ) : isFinder ? (
                  <div className="w-full bg-green-50 border border-green-200 text-green-700 py-3 rounded-full text-sm font-semibold text-center flex items-center justify-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    You reported this found item
                  </div>
                ) : (
                  <div className="w-full bg-gray-50 border border-gray-200 text-gray-500 py-3 rounded-full text-sm text-center">
                    Campus-wide match
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <BottomNavigation />
    </div>
  );
}
