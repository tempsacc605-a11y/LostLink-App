import { useNavigate } from "react-router";
import { Search, Bell, Upload, ScanLine, List, TrendingUp, Package, CheckCircle, Clock } from "lucide-react";
import BottomNavigation from "../components/BottomNavigation";
import { useApp } from "../backend/AppContext";
import { getAllStats, getUserReports } from "../backend/api";

export default function HomeDashboard() {
  const navigate = useNavigate();
  const { user, unreadCount } = useApp();

  const stats = getAllStats();
  const userReports = user ? getUserReports(user.id).slice(0, 3) : [];

  const statCards = [
    { label: "Lost Items", value: stats.lost, icon: Package, color: "bg-red-500" },
    { label: "Found Items", value: stats.found, icon: Upload, color: "bg-green-500" },
    { label: "Matches", value: stats.matched, icon: TrendingUp, color: "bg-blue-500" },
    { label: "Claimed", value: stats.claimed, icon: CheckCircle, color: "bg-purple-500" },
  ];

  const quickActions = [
    { label: "Report Lost Item", icon: Package, path: "/report-lost", gradient: "from-red-500 to-red-600" },
    { label: "Report Found Item", icon: Upload, path: "/report-found", gradient: "from-green-500 to-green-600" },
    { label: "AI Scanner", icon: ScanLine, path: "/ai-scanner", gradient: "from-blue-500 to-blue-600" },
    { label: "View Matches", icon: List, path: "/match-results", gradient: "from-purple-500 to-purple-600" },
  ];

  return (
    <div className="bg-gray-50 h-full flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-b from-blue-600 to-blue-500 pt-12 pb-6 px-6 rounded-b-3xl shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md">
                <span className="text-2xl">{user?.avatar ?? "👤"}</span>
              </div>
              <div>
                <p className="text-white font-semibold">Welcome back!</p>
                <p className="text-blue-100 text-sm">{user?.name ?? "Guest"}</p>
              </div>
            </div>
            <button onClick={() => navigate("/notifications")} className="relative text-white">
              <Bell className="w-6 h-6" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search for lost items..."
              className="w-full pl-12 pr-4 py-3 rounded-full bg-white shadow-md focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="px-6 py-6">
          <h3 className="font-bold text-gray-800 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            {quickActions.map((action) => (
              <button
                key={action.label}
                onClick={() => navigate(action.path)}
                className={`bg-gradient-to-br ${action.gradient} text-white p-4 rounded-2xl shadow-lg hover:shadow-xl transition-shadow`}
              >
                <action.icon className="w-8 h-8 mb-2" />
                <p className="font-semibold text-sm">{action.label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Statistics */}
        <div className="px-6 pb-6">
          <h3 className="font-bold text-gray-800 mb-4">Campus Statistics</h3>
          <div className="grid grid-cols-2 gap-4">
            {statCards.map((stat) => (
              <div key={stat.label} className="bg-white p-4 rounded-2xl shadow-md">
                <div className="flex items-center justify-between mb-2">
                  <stat.icon className="w-6 h-6 text-gray-600" />
                  <div className={`${stat.color} w-2 h-2 rounded-full`}></div>
                </div>
                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Reports */}
        <div className="px-6 pb-24">
          <h3 className="font-bold text-gray-800 mb-4">My Recent Reports</h3>
          {userReports.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-md p-8 text-center">
              <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No reports yet. Tap a quick action to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {userReports.map((report) => (
                <div key={report.id} className="bg-white p-4 rounded-2xl shadow-md flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-50 rounded-xl flex items-center justify-center text-3xl">
                    {report.image}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800">{report.itemName}</h4>
                    <p className="text-sm text-gray-600">{report.location}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <p className="text-xs text-gray-500">{report.date}</p>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    report.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                    report.status === "matched" ? "bg-green-100 text-green-800" :
                    report.status === "claimed" ? "bg-purple-100 text-purple-800" :
                    "bg-gray-100 text-gray-800"
                  }`}>
                    {report.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
