
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Layout
import MainLayout from "./layouts/MainLayout";

import History from "./pages/history/History";
import HistoryDetail from "./pages/history/HistoryDetail";

// Auth Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// User Pages
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Diagnosis from "./pages/diagnosis/Diagnosis";
import DiagnosisResult from "./pages/diagnosis/DiagnosisResult";
import Chatbot from "./pages/chatbot/Chatbot";
// Tambahkan halaman lain jika file-nya sudah tersedia

// import History from "./pages/history/History";
// import HistoryDetail from "./pages/history/HistoryDetail";
// import Profile from "./pages/profile/Profile";

// Admin Pages jika sudah tersedia
// import AdminDashboard from "./pages/admin/Dashboard";
// import ManageSymptoms from "./pages/admin/ManageSymptoms";
// import ManageDamages from "./pages/admin/ManageDamages";
// import ManageRules from "./pages/admin/ManageRules";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* =================================
            HALAMAN PUBLIK
            Menggunakan Navbar MainLayout
        ================================= */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
        </Route>

        {/* =================================
            HALAMAN AUTH
            Tanpa Navbar MainLayout
        ================================= */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* =================================
            HALAMAN USER
            Menggunakan DashboardSidebar
        ================================= */}
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/diagnosis" element={<Diagnosis />} />

        <Route
          path="/diagnosis/result"
          element={<DiagnosisResult />}
        />

        
        <Route path="/chatbot" element={<Chatbot />} />
        

        <Route path="/history" element={<History />} />
        <Route path="/history/:historyId" element={<HistoryDetail />} />
      

        {/* =================================
            HALAMAN PROFILE
        ================================= */}
        {/*
        <Route path="/profile" element={<Profile />} />
        */}

        {/* =================================
            HALAMAN ADMIN
        ================================= */}
        {/*
        <Route path="/admin" element={<AdminDashboard />} />
        <Route
          path="/admin/symptoms"
          element={<ManageSymptoms />}
        />
        <Route
          path="/admin/damages"
          element={<ManageDamages />}
        />
        <Route
          path="/admin/rules"
          element={<ManageRules />}
        />
        */}

        {/* =================================
            HALAMAN TIDAK DITEMUKAN
        ================================= */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
