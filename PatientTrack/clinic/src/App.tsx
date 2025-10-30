import { HashRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import PatientRegistration from "./pages/PatientRegistration";
import PatientFolder from "./pages/PatientFolder";
import Laboratory from "./pages/Laboratory";
import PatientList from "./pages/PatientList";
import Prescription from "./pages/Prescription";
import NotFound from "./pages/NotFound";
import Settings from "./pages/Settings";
import Contact from "./pages/Contact";
import Profile from "./pages/Profile";
import Reports from "./pages/Reports";
import UserManagement from "./pages/UserManagement";
import UserRegistration from "./pages/UserRegistration";
import LabRequest from "./pages/LabRequest";
import LabQueue from "./pages/LabQueue";

function App() {
  return (
    <ThemeProvider>
        <HashRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/app" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="registration" element={<PatientRegistration />} />
            <Route path="patient/:id" element={<PatientFolder />} />
            <Route path="patient/search" element={<PatientList />} />
            <Route path="laboratory" element={<Laboratory />} />
            <Route path="prescription" element={<Prescription />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
            <Route path="Contact" element={<Contact />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="users/create" element={<UserRegistration />} />
            <Route path="lab-request" element={<LabRequest />} />
            <Route path="lab-queue" element={<LabQueue />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </HashRouter>
    </ThemeProvider>
  );
}

export default App;
