import { createBrowserRouter } from "react-router";
import SplashScreen from "./screens/SplashScreen";
import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import HomeDashboard from "./screens/HomeDashboard";
import ReportLostItem from "./screens/ReportLostItem";
import ReportFoundItem from "./screens/ReportFoundItem";
import AIScannerScreen from "./screens/AIScannerScreen";
import MatchResults from "./screens/MatchResults";
import Notifications from "./screens/Notifications";
import ClaimVerification from "./screens/ClaimVerification";
import AdminDashboard from "./screens/AdminDashboard";
import UserProfile from "./screens/UserProfile";

export const router = createBrowserRouter([
  { path: "/", Component: SplashScreen },
  { path: "/login", Component: LoginScreen },
  { path: "/register", Component: RegisterScreen },
  { path: "/home", Component: HomeDashboard },
  { path: "/report-lost", Component: ReportLostItem },
  { path: "/report-found", Component: ReportFoundItem },
  { path: "/ai-scanner", Component: AIScannerScreen },
  { path: "/match-results", Component: MatchResults },
  { path: "/notifications", Component: Notifications },
  { path: "/claim-verification", Component: ClaimVerification },
  { path: "/admin", Component: AdminDashboard },
  { path: "/profile", Component: UserProfile },
]);
