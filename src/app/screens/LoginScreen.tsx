import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Eye, EyeOff, Search, Package, Loader2, RotateCcw } from "lucide-react";
import { login, loginAsGuest } from "../backend/api";
import { useApp } from "../backend/AppContext";
import { resetDB } from "../backend/mockDb";

export default function LoginScreen() {
  const navigate = useNavigate();
  const { setUser } = useApp();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      setUser(user);
      if (user.role === "Admin") {
        navigate("/admin");
      } else {
        navigate("/home");
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Login failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = () => {
    const user = loginAsGuest();
    setUser(user);
    navigate("/home");
  };

  return (
    <div className="bg-white h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-b from-blue-600 to-blue-500 pt-12 pb-8 px-6 shrink-0">
        <button onClick={() => navigate("/")} className="text-white mb-6">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex items-center justify-center mb-4">
          <div className="bg-white p-3 rounded-full shadow-lg">
            <div className="relative">
              <Search className="w-8 h-8 text-blue-600" />
              <Package className="w-5 h-5 text-blue-600 absolute -bottom-1 -right-1" />
            </div>
          </div>
        </div>
        <h2 className="text-white text-2xl font-bold text-center">Welcome Back</h2>
        <p className="text-blue-100 text-center mt-1">Sign in to continue</p>
      </div>

      {/* Form */}
      <div className="flex-1 px-6 py-8 overflow-y-auto">
        <div className="space-y-6">
          {/* Test credentials hint */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-700 space-y-1">
            <div className="flex items-center justify-between mb-1">
              <p className="font-semibold">Test Accounts:</p>
              <button
                onClick={() => { resetDB(); window.location.reload(); }}
                className="flex items-center gap-1 bg-blue-100 hover:bg-blue-200 text-blue-700 px-2 py-1 rounded-lg text-xs font-medium transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Data
              </button>
            </div>
            <p>👦 juan@ccc.edu.ph / password123</p>
            <p>👧 maria@ccc.edu.ph / password123</p>
            <p>🧑 pedro@ccc.edu.ph / password123</p>
            <p>👩‍🏫 ana@ccc.edu.ph / password123</p>
            <p className="pt-1 border-t border-blue-200">🛡️ admin@ccc.edu.ph / admin123</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-gray-700 font-medium mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@ccc.edu.ph"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                placeholder="Enter your password"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors pr-12"
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-gray-700">Remember Me</span>
            </label>
            <button className="text-blue-600 font-medium">Forgot Password?</button>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-4 rounded-full font-semibold shadow-lg hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-5 h-5 animate-spin" />}
            {loading ? "Signing in..." : "Login"}
          </button>

          <button
            onClick={handleGuest}
            className="w-full text-blue-600 py-3 rounded-full font-medium hover:bg-blue-50 transition-colors"
          >
            Continue as Guest
          </button>

          <p className="text-center text-gray-600">
            {"Don't have an account? "}
            <button onClick={() => navigate("/register")} className="text-blue-600 font-semibold">
              Create Account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
