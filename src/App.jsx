import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";
import Diagnosis from "./pages/diagnosis/Diagnosis";
import DiagnosisResult from "./pages/diagnosis/DiagnosisResult";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/diagnosis" element={<Diagnosis />} />
          <Route path="/diagnosis/result" element={<DiagnosisResult />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;