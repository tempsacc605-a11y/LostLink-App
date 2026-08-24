import { useNavigate } from "react-router";
import { ArrowLeft, Camera, Mail, Phone, IdCard, Edit, Package, CheckCircle, Clock, Settings, LogOut, ChevronRight } from "lucide-react";
import BottomNavigation from "../components/BottomNavigation";
import { useApp } from "../backend/AppContext";
import { logout, getUserReports } from "../backend/api";

export default function UserProfile() {
  const navigate = useNavigate();
  const { user, setUser } = useApp();

  const userReports = user ? getUserReports(user.id) : [];
  const claimedReports = userReports.filter((r) => r.status === "claimed");
  const recentReports = userReports.slice(0, 4);

  const settingsOptions = [
    { label: "Notification Preferences", icon: Settings },
    { label: "Privacy Settings", icon: Settings },
    { label: "Language", icon: Settings },
    { label: "Help & Support", icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    setUser(null);
    navigate("/");
  };

  return (
    <div className="bg-gray-50 h-full flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-b from-blue-600 to-blue-500 pt-12 pb-20 px-6">
          <div className="flex items-center justify-between mb-8">
            <button onClick={() => navigate("/home")} className="text-white">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h2 className="text-white text-xl font-bold">Profile</h2>
            <button className="text-white">
              <Edit className="w-6 h-6" />
            </button>
          </div>

          <div className="flex flex-col items-center">
            <div className="relative mb-4">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-xl">
                <span className="text-5xl">{user?.avatar ?? "👤"}</span>
              </div>
              <button className="absolute bottom-0 right-0 bg-white text-blue-600 p-2 rounded-full shadow-lg">
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <h3 className="text-white text-2xl font-bold">{user?.name ?? "Guest"}</h3>
            <p className="text-blue-100">{user?.role ?? "Student"}</p>
          </div>
        </div>

        {/* Info Cards */}
        <div className="px-6 -mt-12 mb-6">
          <div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <IdCard className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500">Student ID</p>
                <p className="font-semibold text-gray-800">{user?.studentId ?? "—"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <Mail className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500">Email</p>
                <p className="font-semibold text-gray-800">{user?.email ?? "—"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-purple-100 p-2 rounded-lg">
                <Phone className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500">Phone</p>
                <p className="font-semibold text-gray-800">{user?.phone ?? "—"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Report History */}
        <div className="px-6 mb-6">
          <h3 className="font-bold text-gray-800 mb-3">Report History</h3>
          {recentReports.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-md p-6 text-center">
              <Package className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">No reports yet</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-md overflow-hidden">
              {recentReports.map((report, index) => (
                <div
                  key={report.id}
                  className={`p-4 flex items-center gap-4 ${
                    index !== recentReports.length - 1 ? "border-b border-gray-100" : ""
                  }`}
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-50 rounded-xl flex items-center justify-center text-2xl">
                    {report.image}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800">{report.itemName}</h4>
                    <p className="text-xs text-gray-600">{report.date}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      report.status === "matched" ? "bg-green-100 text-green-800" :
                      report.status === "claimed" ? "bg-purple-100 text-purple-800" :
                      "bg-yellow-100 text-yellow-800"
                    }`}>
                      {report.status}
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Claimed Items */}
        {claimedReports.length > 0 && (
          <div className="px-6 mb-6">
            <h3 className="font-bold text-gray-800 mb-3">Claimed Items</h3>
            <div className="bg-white rounded-2xl shadow-md overflow-hidden">
              {claimedReports.map((item, index) => (
                <div
                  key={item.id}
                  className={`p-4 flex items-center gap-4 ${
                    index !== claimedReports.length - 1 ? "border-b border-gray-100" : ""
                  }`}
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-50 rounded-xl flex items-center justify-center text-2xl">
                    {item.image}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800">{item.itemName}</h4>
                    <p className="text-xs text-gray-600">{item.location} • {item.date}</p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Settings */}
        <div className="px-6 mb-6">
          <h3 className="font-bold text-gray-800 mb-3">Settings</h3>
          <div className="bg-white rounded-2xl shadow-md overflow-hidden">
            {settingsOptions.map((option, index) => (
              <button
                key={index}
                className={`w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors ${
                  index !== settingsOptions.length - 1 ? "border-b border-gray-100" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <option.icon className="w-5 h-5 text-gray-600" />
                  <span className="font-medium text-gray-800">{option.label}</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>
            ))}
          </div>
        </div>

        {/* Logout */}
        <div className="px-6 pb-24">
          <button
            onClick={handleLogout}
            className="w-full bg-red-500 text-white py-4 rounded-full font-semibold shadow-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
