import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { getCurrentUser, getUnreadCount, type User } from "../backend/api";
import { type User as UserType } from "./mockDb";

interface AppState {
  user: UserType | null;
  unreadCount: number;
  setUser: (u: UserType | null) => void;
  refreshUnread: () => void;
}

const AppContext = createContext<AppState>({
  user: null,
  unreadCount: 0,
  setUser: () => {},
  refreshUnread: () => {},
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(() => getCurrentUser());
  const [unreadCount, setUnreadCount] = useState<number>(() => {
    const u = getCurrentUser();
    return u ? getUnreadCount(u.id) : 0;
  });

  const setUser = useCallback((u: UserType | null) => {
    setUserState(u);
    setUnreadCount(u ? getUnreadCount(u.id) : 0);
  }, []);

  const refreshUnread = useCallback(() => {
    if (user) setUnreadCount(getUnreadCount(user.id));
  }, [user]);

  return (
    <AppContext.Provider value={{ user, unreadCount, setUser, refreshUnread }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
