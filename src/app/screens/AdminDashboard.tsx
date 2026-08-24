import { useState, useCallback } from "react";
import { useNavigate } from "react-router";
import {
  Users, Package, CheckCircle, Menu, Search,
  FileText, Settings, AlertCircle, BarChart3, X, LogOut,
  Activity, ShieldCheck, Bell, ChevronRight, RefreshCw,
  MapPin, IdCard, Mail, MessageSquare, TrendingUp,
} from "lucide-react";
import { useApp } from "../backend/AppContext";
import {
  logout,
  getAdminStats, getAdminClaims, getAdminReports, getRecentReports,
  adminReviewClaim, adminReviewReport,
  type AdminStats, type AdminClaim, type AdminReport,
} from "../backend/api";
import type { Report } from "../backend/mockDb";

// ─────────────────────────────────────────────────────────────────────────────
// Claim card with full lost + found detail + approve / reject
// ─────────────────────────────────────────────────────────────────────────────
function ClaimCard({ claim, onAction }: { claim: AdminClaim; onAction: (id: string, approve: boolean) => void }) {
  const [expanded, setExpanded] = useState(claim.status === "pending" || claim.status === "under_review");

  const badgeColor =
    claim.status === "pending"      ? "bg-yellow-100 text-yellow-700" :
    claim.status === "under_review" ? "bg-blue-100 text-blue-700"    :
    claim.status === "approved"     ? "bg-green-100 text-green-700"  :
                                      "bg-red-100 text-red-700";

  return (
    <div className="p-4 border-b border-gray-50 last:border-0">
      <button className="w-full text-left" onClick={() => setExpanded((v) => !v)}>
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center text-2xl shrink-0">{claim.itemImage}</div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className="bg-blue-100 text-blue-700 text-xs font-mono font-bold px-2 py-0.5 rounded">{claim.claimId}</span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                claim.confidence >= 90 ? "bg-green-100 text-green-700" :
                claim.confidence >= 75 ? "bg-yellow-100 text-yellow-700" : "bg-orange-100 text-orange-700"
              }`}>{claim.confidence}% match</span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${badgeColor}`}>
                {claim.status.replace("_", " ")}
              </span>
            </div>
            <p className="font-semibold text-gray-800 text-sm">{claim.itemName}</p>
            <p className="text-xs text-gray-400">by {claim.userName} · {new Date(claim.submittedAt).toLocaleDateString()}</p>
          </div>
          <ChevronRight className={`w-4 h-4 text-gray-300 shrink-0 mt-1 transition-transform ${expanded ? "rotate-90" : ""}`} />
        </div>
      </button>

      {expanded && (
        <div className="mt-3 space-y-3">
          {/* Lost vs Found side-by-side */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-red-50 rounded-xl p-3 border border-red-100">
              <p className="text-xs font-bold text-red-500 mb-2">LOST ITEM</p>
              <div className="text-2xl text-center mb-1">{claim.itemImage}</div>
              <p className="text-xs font-semibold text-gray-800 text-center truncate">{claim.itemName}</p>
              <div className="flex items-center gap-1 mt-1 justify-center">
                <MapPin className="w-3 h-3 text-gray-400" />
                <p className="text-xs text-gray-500 truncate">{claim.lostLocation}</p>
              </div>
              <p className="text-xs text-gray-400 text-center">{claim.lostDate}</p>
            </div>
            <div className="bg-green-50 rounded-xl p-3 border border-green-100">
              <p className="text-xs font-bold text-green-600 mb-2">FOUND ITEM</p>
              <div className="text-2xl text-center mb-1">{claim.itemImage}</div>
              <p className="text-xs font-semibold text-center text-gray-700">Found by</p>
              <p className="text-xs text-center font-bold text-gray-800 truncate">{claim.foundByName}</p>
              <div className="flex items-center gap-1 mt-1 justify-center">
                <MapPin className="w-3 h-3 text-gray-400" />
                <p className="text-xs text-gray-500 truncate">{claim.foundLocation}</p>
              </div>
              <p className="text-xs text-gray-400 text-center">{claim.foundDate}</p>
            </div>
          </div>

          {/* Claimant info */}
          <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
            <p className="text-xs font-bold text-gray-400 mb-1">CLAIMANT</p>
            <div className="flex items-center gap-2"><IdCard className="w-3.5 h-3.5 text-gray-400" /><p className="text-xs text-gray-700">{claim.userStudentId} — {claim.userName}</p></div>
            <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-gray-400" /><p className="text-xs text-gray-700 truncate">{claim.userEmail}</p></div>
          </div>

          {/* Item description */}
          {claim.itemDescription && claim.itemDescription !== "—" && (
            <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
              <p className="text-xs font-bold text-blue-500 mb-1">ITEM DESCRIPTION</p>
              <p className="text-xs text-gray-700">{claim.itemDescription}</p>
            </div>
          )}

          {/* Claimant's answers */}
          {claim.notes && (
            <div className="bg-purple-50 rounded-xl p-3 border border-purple-100">
              <div className="flex items-center gap-1.5 mb-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-purple-600" />
                <p className="text-xs font-bold text-purple-600">CLAIMANT ANSWERS</p>
              </div>
              <p className="text-xs text-gray-700 whitespace-pre-line">{claim.notes.replace(/ \| /g, "\n")}</p>
            </div>
          )}

          {/* Action */}
          {claim.status === "pending" || claim.status === "under_review" ? (
            <div className="flex gap-2">
              <button onClick={() => onAction(claim.id, true)}  className="flex-1 bg-green-500 hover:bg-green-600 text-white text-xs font-bold py-3 rounded-xl transition-colors">✓ Approve Claim</button>
              <button onClick={() => onAction(claim.id, false)} className="flex-1 bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-3 rounded-xl transition-colors">✕ Reject Claim</button>
            </div>
          ) : (
            <div className={`text-center text-xs font-bold py-3 rounded-xl ${claim.status === "approved" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
              {claim.status === "approved" ? "✓ Approved — Student directed to Faculty Office" : "✕ Rejected — Student notified"}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Report card — admin can verify (keep) or remove (reject)
// ─────────────────────────────────────────────────────────────────────────────
function ReportCard({ report, onAction }: { report: AdminReport; onAction: (id: string, approve: boolean) => void }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="p-4 border-b border-gray-50 last:border-0">
      <button className="w-full text-left" onClick={() => setExpanded((v) => !v)}>
        <div className="flex items-start gap-3">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0 ${report.type === "lost" ? "bg-red-50" : "bg-green-50"}`}>
            {report.itemImage}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${report.type === "lost" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                {report.type === "lost" ? "Lost" : "Found"}
              </span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                report.adminStatus === "active"   ? "bg-blue-100 text-blue-700"   :
                                                    "bg-red-100 text-red-600"
              }`}>
                {report.adminStatus === "active" ? "Active" : "Removed"}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                report.status === "pending" ? "bg-yellow-100 text-yellow-700" :
                report.status === "matched" ? "bg-green-100 text-green-700"  :
                report.status === "claimed" ? "bg-purple-100 text-purple-700": "bg-gray-100 text-gray-600"
              }`}>{report.status}</span>
            </div>
            <p className="font-semibold text-gray-800 text-sm">{report.itemName}</p>
            <p className="text-xs text-gray-400">{report.reporterName} · {report.date}</p>
          </div>
          <ChevronRight className={`w-4 h-4 text-gray-300 shrink-0 mt-1 transition-transform ${expanded ? "rotate-90" : ""}`} />
        </div>
      </button>

      {expanded && (
        <div className="mt-3 space-y-3">
          {/* Reporter info */}
          <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
            <p className="text-xs font-bold text-gray-400 mb-1">REPORTER</p>
            <div className="flex items-center gap-2"><IdCard className="w-3.5 h-3.5 text-gray-400" /><p className="text-xs text-gray-700">{report.reporterStudentId} — {report.reporterName}</p></div>
            <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-gray-400" /><p className="text-xs text-gray-700 truncate">{report.reporterEmail}</p></div>
            <div className="flex items-center gap-2"><Bell className="w-3.5 h-3.5 text-gray-400" /><p className="text-xs text-gray-700">{report.contact}</p></div>
          </div>

          {/* Item details */}
          <div className="bg-blue-50 rounded-xl p-3 border border-blue-100 space-y-1.5">
            <p className="text-xs font-bold text-blue-500 mb-1">ITEM DETAILS</p>
            <div className="flex items-center gap-2"><Package className="w-3.5 h-3.5 text-gray-400" /><p className="text-xs text-gray-700">{report.category}</p></div>
            <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-gray-400" /><p className="text-xs text-gray-700">{report.location}</p></div>
            <p className="text-xs text-gray-600 mt-1">{report.description}</p>
          </div>

          {/* Action */}
          {report.adminStatus === "active" ? (
            <div className="flex gap-2">
              <button
                onClick={() => onAction(report.id, true)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-3 rounded-xl transition-colors"
              >
                ✓ Verify Report
              </button>
              <button
                onClick={() => onAction(report.id, false)}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-3 rounded-xl transition-colors"
              >
                ✕ Remove Report
              </button>
            </div>
          ) : (
            <div className="text-center text-xs font-bold py-3 rounded-xl bg-red-100 text-red-700">
              ✕ Report Removed — Reporter notified
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Dashboard
// ─────────────────────────────────────────────────────────────────────────────
const menuItems = [
  { id: "dashboard", label: "Dashboard",     icon: BarChart3   },
  { id: "reports",   label: "Reports",       icon: FileText    },
  { id: "claims",    label: "Claims",        icon: CheckCircle },
  { id: "users",     label: "Manage Users",  icon: Users       },
  { id: "ai",        label: "AI Monitoring", icon: Activity    },
  { id: "settings",  label: "Settings",      icon: Settings    },
];

export default function AdminDashboard() {
  const navigate    = useNavigate();
  const { setUser } = useApp();

  const [drawerOpen,   setDrawerOpen]   = useState(false);
  const [activeMenu,   setActiveMenu]   = useState("dashboard");
  const [activeTab,    setActiveTab]    = useState<"reports" | "claims">("reports");
  const [stats,        setStats]        = useState<AdminStats>(() => getAdminStats());
  const [claims,       setClaims]       = useState<AdminClaim[]>(() => getAdminClaims());
  const [reports,      setReports]      = useState<AdminReport[]>(() => getAdminReports());
  const [recentItems,  setRecentItems]  = useState<Report[]>(() => getRecentReports(5));
  const [refreshing,   setRefreshing]   = useState(false);

  const load = useCallback(() => {
    setStats(getAdminStats());
    setClaims(getAdminClaims());
    setReports(getAdminReports());
    setRecentItems(getRecentReports(5));
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    load();
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleClaimAction = async (claimId: string, approve: boolean) => {
    await adminReviewClaim(claimId, approve);
    load();
  };

  const handleReportAction = async (reportId: string, approve: boolean) => {
    await adminReviewReport(reportId, approve);
    load();
  };

  const handleLogout = () => { logout(); setUser(null); navigate("/"); };
  const handleNav    = (id: string) => { setActiveMenu(id); setDrawerOpen(false); };

  const pendingClaims  = claims.filter((c) => c.status === "pending" || c.status === "under_review").length;
  const activeReports  = reports.filter((r) => r.adminStatus === "active").length;
  const matchRate      = stats.lostItems > 0
    ? Math.round(((stats.matches + stats.claimed) / stats.lostItems) * 100)
    : 0;

  const statCards = [
    { label: "Total Users",  value: stats.totalUsers, icon: Users,       color: "from-blue-500 to-blue-600"    },
    { label: "Lost Items",   value: stats.lostItems,  icon: Package,     color: "from-red-500 to-red-600"      },
    { label: "Found Items",  value: stats.foundItems, icon: Package,     color: "from-green-500 to-green-600"  },
    { label: "Matches",      value: stats.matches,    icon: TrendingUp,  color: "from-purple-500 to-purple-600"},
  ];

  return (
    <div className="bg-gray-50 h-full flex flex-col overflow-hidden relative">

      {/* Overlay */}
      {drawerOpen && <div className="absolute inset-0 bg-black/40 z-40" onClick={() => setDrawerOpen(false)} />}

      {/* Drawer */}
      <div className={`absolute top-0 left-0 h-full w-72 bg-gradient-to-b from-blue-900 to-blue-800 z-50 flex flex-col shadow-2xl transition-transform duration-300 ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="pt-14 pb-6 px-6 border-b border-blue-700">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-xl"><Search className="w-5 h-5 text-blue-700" /></div>
              <div>
                <p className="text-white font-bold text-base">LostLink AI</p>
                <p className="text-blue-300 text-xs">Admin Panel</p>
              </div>
            </div>
            <button onClick={() => setDrawerOpen(false)} className="text-blue-300 hover:text-white"><X className="w-5 h-5" /></button>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl">🛡️</div>
            <div>
              <p className="text-white font-semibold text-sm">Administrator</p>
              <p className="text-blue-300 text-xs">admin@ccc.edu.ph</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <button key={item.id} onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left ${activeMenu === item.id ? "bg-white text-blue-900 shadow-md font-semibold" : "text-blue-100 hover:bg-blue-700"}`}>
              <item.icon className="w-5 h-5 shrink-0" />
              <span className="text-sm">{item.label}</span>
              {item.id === "claims" && pendingClaims > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{pendingClaims}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="px-4 pb-8">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-300 hover:bg-red-900/30 transition-all">
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 pt-10 pb-4 px-5 shrink-0">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setDrawerOpen(true)} className="bg-white/20 p-2 rounded-xl text-white hover:bg-white/30 transition-colors">
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-white font-bold text-lg leading-tight">Admin Dashboard</h1>
              <p className="text-blue-200 text-xs">City College of Calamba</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleRefresh} className={`bg-white/20 p-2 rounded-xl text-white hover:bg-white/30 transition-colors ${refreshing ? "animate-spin" : ""}`}>
              <RefreshCw className="w-4 h-4" />
            </button>
            <button className="relative bg-white/20 p-2 rounded-xl text-white hover:bg-white/30 transition-colors">
              <Bell className="w-5 h-5" />
              {pendingClaims > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">{pendingClaims}</span>
              )}
            </button>
            <button onClick={() => navigate("/home")} className="bg-white/20 px-3 py-2 rounded-xl text-white text-xs font-medium hover:bg-white/30 transition-colors">
              User View
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-6">

        {/* Stat Cards */}
        <div className="grid grid-cols-2 gap-3">
          {statCards.map((s) => (
            <div key={s.label} className={`bg-gradient-to-br ${s.color} rounded-2xl p-4 text-white shadow-md`}>
              <div className="bg-white/20 p-2 rounded-lg w-fit mb-3"><s.icon className="w-4 h-4" /></div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs opacity-80 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Bars */}
        <div className="bg-white rounded-2xl shadow-sm p-4 border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4 text-sm">Report Overview</h3>
          <div className="space-y-3">
            {[
              { label: "Lost Items",   value: stats.lostItems,  max: Math.max(stats.lostItems, stats.foundItems, 1), color: "from-red-400 to-red-500"       },
              { label: "Found Items",  value: stats.foundItems, max: Math.max(stats.lostItems, stats.foundItems, 1), color: "from-green-400 to-green-500"   },
              { label: "Matched",      value: stats.matches,    max: Math.max(stats.lostItems, 1),                   color: "from-blue-400 to-blue-500"     },
              { label: "Claimed",      value: stats.claimed,    max: Math.max(stats.lostItems, 1),                   color: "from-purple-400 to-purple-500" },
            ].map((b) => (
              <div key={b.label}>
                <div className="flex justify-between mb-1"><span className="text-xs text-gray-600">{b.label}</span><span className="text-xs font-bold text-gray-800">{b.value}</span></div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full bg-gradient-to-r ${b.color} rounded-full transition-all duration-500`} style={{ width: `${Math.max((b.value / b.max) * 100, b.value > 0 ? 5 : 0)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Match Rate + AI Status */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl shadow-sm p-4 border border-gray-100 flex flex-col items-center">
            <h3 className="font-bold text-gray-800 text-xs mb-3 self-start">Match Rate</h3>
            <div className="relative w-20 h-20">
              <svg viewBox="0 0 36 36" className="w-20 h-20 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f3f4f6" strokeWidth="3.5" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="url(#grad)" strokeWidth="3.5"
                  strokeDasharray={`${matchRate} ${100 - matchRate}`} strokeLinecap="round" />
                <defs>
                  <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8b5cf6" /><stop offset="100%" stopColor="#a78bfa" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-bold text-gray-800">{matchRate}%</span>
                <span className="text-xs text-gray-500">success</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-white rounded-2xl shadow-sm p-4 border border-blue-100">
            <div className="flex items-center gap-2 mb-3"><ShieldCheck className="w-4 h-4 text-blue-600" /><h3 className="font-bold text-gray-800 text-xs">AI Status</h3></div>
            <div className="space-y-2.5">
              {[["Accuracy","94.2%","text-green-600"],["Speed","0.8s","text-blue-600"],["Uptime","99.9%","text-purple-600"]].map(([l,v,c])=>(
                <div key={l} className="flex justify-between items-center">
                  <span className="text-xs text-gray-600">{l}</span>
                  <span className={`text-xs font-bold ${c}`}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── REVIEW SECTION with tabs ─────────────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Tab header */}
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => setActiveTab("reports")}
              className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${activeTab === "reports" ? "text-blue-700 border-b-2 border-blue-600 bg-blue-50" : "text-gray-500 hover:bg-gray-50"}`}
            >
              <FileText className="w-3.5 h-3.5" />
              Reports
              <span className={`px-1.5 py-0.5 rounded-full text-xs ${activeTab === "reports" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"}`}>
                {reports.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("claims")}
              className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${activeTab === "claims" ? "text-purple-700 border-b-2 border-purple-600 bg-purple-50" : "text-gray-500 hover:bg-gray-50"}`}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              Claims
              {pendingClaims > 0 && (
                <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">{pendingClaims}</span>
              )}
            </button>
          </div>

          {/* Reports tab */}
          {activeTab === "reports" && (
            <div>
              <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <p className="text-xs text-gray-500">{activeReports} active · {reports.length - activeReports} removed</p>
                <p className="text-xs text-gray-400">Tap a report to review</p>
              </div>
              {reports.length === 0 ? (
                <div className="py-8 text-center"><Package className="w-8 h-8 text-gray-200 mx-auto mb-2" /><p className="text-sm text-gray-400">No reports yet</p></div>
              ) : (
                reports.map((r) => <ReportCard key={r.id} report={r} onAction={handleReportAction} />)
              )}
            </div>
          )}

          {/* Claims tab */}
          {activeTab === "claims" && (
            <div>
              <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <p className="text-xs text-gray-500">{pendingClaims} pending review · {claims.length} total</p>
                <p className="text-xs text-gray-400">Tap a claim to review</p>
              </div>
              {claims.length === 0 ? (
                <div className="py-8 text-center"><CheckCircle className="w-8 h-8 text-gray-200 mx-auto mb-2" /><p className="text-sm text-gray-400">No claims submitted yet</p></div>
              ) : (
                claims.map((c) => <ClaimCard key={c.id} claim={c} onAction={handleClaimAction} />)
              )}
            </div>
          )}
        </div>

        {/* System Alerts */}
        <div className="bg-gradient-to-br from-yellow-50 to-white rounded-2xl shadow-sm border border-yellow-100 p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="bg-yellow-500 p-1.5 rounded-lg"><AlertCircle className="w-4 h-4 text-white" /></div>
            <h3 className="font-bold text-gray-800 text-sm">System Alerts</h3>
          </div>
          <div className="space-y-2">
            {["All systems operational","Last backup: 2 hours ago","Database optimization complete"].map((msg) => (
              <div key={msg} className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />
                <p className="text-xs text-gray-600">{msg}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
