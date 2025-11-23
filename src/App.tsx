import { useState } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

import Layout from "./components/Layout";
import LoginPage from "./components/LoginPage";
import Dashboard from "./components/Dashboard";
import VehicleManagement from "./components/VehicleManagement";
import TripTracking from "./components/TripTracking";
import ExpenseManagement from "./components/ExpenseManagement";
import ServiceReminders from "./components/ServiceReminders";

function AppContent() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");

  if (loading) return null;

  if (!user) return <LoginPage />;

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard />;
      case "vehicles":
        return <VehicleManagement />;
      case "trips":
        return <TripTracking />;
      case "expenses":
        return <ExpenseManagement />;
      case "reminders":
        return <ServiceReminders />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
