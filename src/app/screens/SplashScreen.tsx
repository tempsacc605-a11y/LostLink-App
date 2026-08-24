import { useNavigate } from "react-router";
import { Search, Package } from "lucide-react";

export default function SplashScreen() {
  const navigate = useNavigate();

  return (
    <div className="bg-white min-h-screen flex flex-col">
      {/* Header with gradient */}
      <div className="bg-gradient-to-b from-blue-600 to-blue-500 pt-12 pb-8 px-6 rounded-b-3xl">
        <div className="flex items-center justify-center mb-4">
          <div className="bg-white p-4 rounded-full shadow-lg">
            <div className="relative">
              <Search className="w-10 h-10 text-blue-600" />
              <Package className="w-6 h-6 text-blue-600 absolute -bottom-1 -right-1" />
            </div>
          </div>
        </div>
        <h1 className="text-white text-4xl font-bold text-center">LostLink AI</h1>
        <p className="text-blue-100 text-lg text-center mt-2">Smart Lost & Found for Smarter Campuses</p>
      </div>

      {/* Hero Image Section */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="text-center">
          <div className="bg-gradient-to-br from-blue-50 to-white p-8 rounded-3xl shadow-xl mb-8">
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="bg-blue-100 p-4 rounded-2xl">
                <Package className="w-12 h-12 text-blue-600 mx-auto" />
                <p className="text-xs mt-2 text-blue-800">Backpack</p>
              </div>
              <div className="bg-blue-100 p-4 rounded-2xl">
                <div className="w-12 h-12 mx-auto bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-2xl">🔑</span>
                </div>
                <p className="text-xs mt-2 text-blue-800">Keys</p>
              </div>
              <div className="bg-blue-100 p-4 rounded-2xl">
                <div className="w-12 h-12 mx-auto bg-blue-600 rounded-lg"></div>
                <p className="text-xs mt-2 text-blue-800">Wallet</p>
              </div>
            </div>
            <div className="flex justify-center gap-4">
              <div className="bg-blue-100 p-4 rounded-2xl">
                <div className="w-12 h-12 mx-auto bg-blue-600 rounded-full"></div>
                <p className="text-xs mt-2 text-blue-800">Tumbler</p>
              </div>
              <div className="bg-blue-100 p-4 rounded-2xl">
                <div className="w-12 h-12 mx-auto bg-blue-600 rounded-xl flex items-center justify-center">
                  <Search className="w-6 h-6 text-white" />
                </div>
                <p className="text-xs mt-2 text-blue-800">AI Scan</p>
              </div>
            </div>
          </div>
          <p className="text-gray-600 text-sm">Campus Background • AI Recognition</p>
        </div>
      </div>

      {/* Buttons */}
      <div className="px-6 pb-8 space-y-4">
        <button
          onClick={() => navigate("/login")}
          className="w-full bg-blue-600 text-white py-4 rounded-full font-semibold shadow-lg hover:bg-blue-700 transition-colors"
        >
          Login
        </button>
        <button
          onClick={() => navigate("/register")}
          className="w-full bg-white text-blue-600 py-4 rounded-full font-semibold border-2 border-blue-600 hover:bg-blue-50 transition-colors"
        >
          Create Account
        </button>
        <p className="text-center text-gray-500 text-sm pt-2">Powered by AI Recognition Technology</p>
      </div>
    </div>
  );
}
