import { useNavigate, useLocation } from "react-router";
import { Search, ScanLine, Bell, User } from "lucide-react";

export default function BottomNavigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="bg-white border-t border-gray-200 py-3 px-4 z-50 shadow-lg">
      <div className="flex justify-around">
        <button
          onClick={() => navigate("/home")}
          className={`flex flex-col items-center gap-1 ${
            isActive("/home") ? "text-blue-600" : "text-gray-400"
          }`}
        >
          <Search className="w-6 h-6" />
          <span className={`text-xs ${isActive("/home") ? "font-medium" : ""}`}>Home</span>
        </button>
        <button
          onClick={() => navigate("/ai-scanner")}
          className={`flex flex-col items-center gap-1 ${
            isActive("/ai-scanner") ? "text-blue-600" : "text-gray-400"
          }`}
        >
          <ScanLine className="w-6 h-6" />
          <span className={`text-xs ${isActive("/ai-scanner") ? "font-medium" : ""}`}>Scanner</span>
        </button>
        <button
          onClick={() => navigate("/notifications")}
          className={`flex flex-col items-center gap-1 ${
            isActive("/notifications") ? "text-blue-600" : "text-gray-400"
          }`}
        >
          <Bell className="w-6 h-6" />
          <span className={`text-xs ${isActive("/notifications") ? "font-medium" : ""}`}>Alerts</span>
        </button>
        <button
          onClick={() => navigate("/profile")}
          className={`flex flex-col items-center gap-1 ${
            isActive("/profile") ? "text-blue-600" : "text-gray-400"
          }`}
        >
          <User className="w-6 h-6" />
          <span className={`text-xs ${isActive("/profile") ? "font-medium" : ""}`}>Profile</span>
        </button>
      </div>
    </div>
  );
}
