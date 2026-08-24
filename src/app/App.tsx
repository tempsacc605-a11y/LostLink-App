import { RouterProvider } from "react-router";
import { router } from "./routes";
import { AppProvider } from "./backend/AppContext";

export default function App() {
  return (
    <AppProvider>
      {/* Desktop View: Phone Frame */}
      <div className="hidden md:flex min-h-screen bg-gray-900 items-center justify-center p-4">
        <div className="w-full max-w-[430px] h-[932px] bg-white rounded-[3rem] shadow-2xl overflow-hidden relative border-8 border-gray-800">
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-7 bg-gray-800 rounded-b-3xl z-50"></div>
          {/* Screen Content */}
          <div className="w-full h-full overflow-hidden">
            <RouterProvider router={router} />
          </div>
        </div>
      </div>

      {/* Mobile View: Full Screen */}
      <div className="md:hidden w-full h-screen bg-white overflow-hidden">
        <RouterProvider router={router} />
      </div>
    </AppProvider>
  );
}
