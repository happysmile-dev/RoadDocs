import { Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./components/AppLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Drivers from "./pages/Drivers.jsx";
import DriverDetail from "./pages/DriverDetail.jsx";
import Equipment from "./pages/Equipment.jsx";
import Documents from "./pages/Documents.jsx";
import Company from "./pages/Company.jsx";
import SafetySummaries from "./pages/SafetySummaries.jsx";
import Academy from "./pages/Academy.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/drivers" element={<Drivers />} />
        <Route path="/drivers/:id" element={<DriverDetail />} />
        <Route path="/equipment" element={<Equipment />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/safety" element={<SafetySummaries />} />
        <Route path="/company" element={<Company />} />
        <Route path="/academy" element={<Academy />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
