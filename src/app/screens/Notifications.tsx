import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, CheckCircle, AlertCircle, TrendingUp, Bell, Clock, RefreshCw } from "lucide-react";
import BottomNavigation from "../components/BottomNavigation";
import { useApp } from "../backend/AppContext";
import { getNotifications, markAllRead, markOneRead } from "../backend/api";
import type { Notification } from "../backend/mockDb";

const iconMap = {
  match: TrendingUp,
  claim: CheckCircle,
  found: Bell,
  announcement: AlertCircle,
};

const colorMap = {
  match: "bg-green-500",
  claim: "bg-blue-500",
  found: "bg-purple-500",
  announcement: "bg-yellow-500",
};

export default function Notifications() {
  const navigate = useNavigate();
  const { user, refreshUnread } = useApp();
  const userId = user?.id ?? "u1";

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Always re-read from DB on mount and on manual refresh
  const load = useCallback(() => {
    setNotifications(getNotifications(userId));
    refreshUnread();
  }, [userId, refreshUnread]);

  useEffect(() => { load(); }, [load]);

  const handleRefresh = () => {
    setRefreshing(true);
    load();
    setTimeout(() => setRefreshing(false), 400);
  };

  const handleMarkAllRead = () => {
    markAllRead(userId);
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    refreshUnread();
  };

  const handleMarkOneRead = (id: string) => {
    markOneRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
    refreshUnread();
  };

  return (
    <div className="bg-gray-50 h-full flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-b from-blue-600 to-blue-500 pt-12 pb-6 px-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <button onClick={() => navigate("/home")} className="text-white">
                <ArrowLeft className="w-6 h-6" />
              </button>
              <h2 className="text-white text-xl font-bold">Notifications</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleRefresh}
                className={`text-white bg-white/20 p-2 rounded-full hover:bg-white/30 transition-colors ${refreshing ? "animate-spin" : ""}`}
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                onClick={handleMarkAllRead}
                className="text-white text-sm font-medium bg-white/20 px-3 py-2 rounded-full hover:bg-white/30 transition-colors"
              >
                Mark all read
              </button>
            </div>
          </div>
          <p className="text-blue-100 text-center text-sm">
            {notifications.filter((n) => n.unread).length > 0
              ? `${notifications.filter((n) => n.unread).length} unread notification${notifications.filter((n) => n.unread).length > 1 ? "s" : ""}`
              : "You're all caught up"}
          </p>
        </div>

        {/* List */}
        <div className="px-6 py-6 space-y-3 pb-24">
          {notifications.map((n) => {
            const Icon = iconMap[n.type];
            return (
              <div
                key={n.id}
                onClick={() => handleMarkOneRead(n.id)}
                className={`bg-white rounded-2xl shadow-md overflow-hidden transition-all hover:shadow-lg cursor-pointer ${
                  n.unread ? "border-l-4 border-blue-500" : ""
                }`}
              >
                <div className="p-4">
                  <div className="flex items-start gap-4">
                    <div className={`${colorMap[n.type]} p-3 rounded-full shrink-0`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="font-bold text-gray-800">{n.title}</h3>
                        {n.unread && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full shrink-0 mt-1"></div>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mb-2">{n.message}</p>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Clock className="w-3 h-3" />
                        <span>{n.time}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* View match button */}
                {(n.type === "match" || n.type === "found") && n.actionPath && (
                  <div className="bg-gray-50 px-4 py-3 border-t border-gray-100">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleMarkOneRead(n.id); navigate(n.actionPath!); }}
                      className="w-full bg-purple-600 text-white py-2 rounded-full font-medium text-sm hover:bg-purple-700 transition-colors"
                    >
                      View Match
                    </button>
                  </div>
                )}

                {/* Faculty Office action card — shown for claim approval notifications */}
                {n.type === "claim" && (n.title.includes("Approved") || n.title.includes("Owner Found")) && (
                  <div className="border-t border-blue-100">
                    <div className="bg-blue-600 px-4 pt-3 pb-1">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center">
                          <Bell className="w-3 h-3 text-white" />
                        </div>
                        <p className="text-white text-xs font-bold tracking-wide">ACTION REQUIRED</p>
                      </div>
                    </div>
                    <div className="bg-blue-50 px-4 py-3 space-y-1.5">
                      <p className="text-blue-800 text-xs font-semibold">
                        {n.title.includes("Owner Found")
                          ? "Please bring the item to the Faculty Office"
                          : "Please collect your item at the Faculty Office"}
                      </p>
                      <div className="flex items-start gap-2">
                        <span className="text-blue-400 text-xs mt-0.5">📍</span>
                        <p className="text-blue-700 text-xs">Admin Building, Ground Floor</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-blue-400 text-xs mt-0.5">🕐</span>
                        <p className="text-blue-700 text-xs">Mon – Fri · 8:00 AM – 5:00 PM</p>
                      </div>
                      {n.title.includes("Approved") && (
                        <div className="flex items-start gap-2">
                          <span className="text-blue-400 text-xs mt-0.5">📋</span>
                          <p className="text-blue-700 text-xs">Bring valid ID and this notification</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {notifications.length === 0 && (
            <div className="flex flex-col items-center justify-center px-6 py-12">
              <div className="bg-gray-100 p-6 rounded-full mb-4">
                <Bell className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="font-bold text-gray-800 text-lg mb-2">No notifications yet</h3>
              <p className="text-gray-600 text-center">{"We'll notify you when there are updates"}</p>
            </div>
          )}
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
