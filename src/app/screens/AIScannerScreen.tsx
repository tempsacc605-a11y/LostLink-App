import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Camera, Upload, Sparkles, Scan } from "lucide-react";
import BottomNavigation from "../components/BottomNavigation";

export default function AIScannerScreen() {
  const navigate = useNavigate();
  const [isScanning, setIsScanning] = useState(false);

  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      navigate("/match-results");
    }, 3000);
  };

  return (
    <div className="bg-gradient-to-b from-blue-900 via-blue-800 to-blue-600 h-full flex flex-col overflow-hidden">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-10 w-32 h-32 bg-blue-400 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-40 right-10 w-40 h-40 bg-cyan-400 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }}></div>
        <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-blue-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }}></div>
      </div>

      {/* Header */}
      <div className="relative z-10 pt-12 pb-6 px-6">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => navigate("/home")} className="text-white">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h2 className="text-white text-xl font-bold">AI Scanner</h2>
        </div>
        <p className="text-blue-100 text-center">Point camera at item or upload image</p>
      </div>

      {/* Scanner Area */}
      <div className="flex-1 relative z-10 flex flex-col items-center justify-center px-6">
        {/* Camera Frame */}
        <div className="relative w-full max-w-sm">
          <div className="aspect-square bg-black/30 backdrop-blur-sm rounded-3xl border-4 border-blue-400 shadow-2xl overflow-hidden relative">
            {/* Corner Brackets */}
            <div className="absolute top-4 left-4 w-12 h-12 border-t-4 border-l-4 border-cyan-400"></div>
            <div className="absolute top-4 right-4 w-12 h-12 border-t-4 border-r-4 border-cyan-400"></div>
            <div className="absolute bottom-4 left-4 w-12 h-12 border-b-4 border-l-4 border-cyan-400"></div>
            <div className="absolute bottom-4 right-4 w-12 h-12 border-b-4 border-r-4 border-cyan-400"></div>

            {/* Center Icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              {isScanning ? (
                <div className="relative">
                  <Scan className="w-20 h-20 text-cyan-400 animate-pulse" />
                  <div className="absolute inset-0 bg-cyan-400 blur-2xl opacity-50 animate-ping"></div>
                </div>
              ) : (
                <Camera className="w-20 h-20 text-blue-200" />
              )}
            </div>

            {/* Scanning Line */}
            {isScanning && (
              <div className="absolute inset-0 overflow-hidden">
                <div className="w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-scan shadow-[0_0_20px_rgba(34,211,238,0.8)]"></div>
              </div>
            )}
          </div>

          {/* Glowing Ring */}
          {isScanning && (
            <div className="absolute inset-0 rounded-3xl border-4 border-cyan-400 animate-ping"></div>
          )}
        </div>

        {/* Status Text */}
        <div className="mt-8 text-center">
          {isScanning ? (
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2">
                <Sparkles className="w-6 h-6 text-cyan-400 animate-pulse" />
                <p className="text-cyan-400 text-xl font-bold">Scanning with AI...</p>
                <Sparkles className="w-6 h-6 text-cyan-400 animate-pulse" />
              </div>
              <p className="text-blue-200">Analyzing image patterns</p>
              <div className="flex justify-center gap-1 mt-4">
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
              </div>
            </div>
          ) : (
            <p className="text-white text-lg font-semibold">Ready to scan</p>
          )}
        </div>
      </div>

        {/* Controls */}
        <div className="relative z-10 px-6 pb-24 space-y-4">
        <button
          onClick={handleScan}
          disabled={isScanning}
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white py-4 rounded-full font-semibold shadow-2xl hover:from-cyan-600 hover:to-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Scan className="w-5 h-5" />
          {isScanning ? "Scanning..." : "Start AI Scan"}
        </button>

        <button className="w-full bg-white/10 backdrop-blur-sm border-2 border-white/30 text-white py-4 rounded-full font-semibold hover:bg-white/20 transition-all flex items-center justify-center gap-2">
          <Upload className="w-5 h-5" />
          Upload Image
        </button>

          <p className="text-center text-blue-200 text-sm">
            AI-powered recognition for instant matching
          </p>
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation />

      <style>{`
        @keyframes scan {
          0% {
            transform: translateY(0);
          }
          100% {
            transform: translateY(400px);
          }
        }
        .animate-scan {
          animation: scan 2s linear infinite;
        }
      `}</style>
    </div>
  );
}
