import { Navigate, Route, Routes } from "react-router-dom";
import { HomePage } from "@/pages/HomePage";
import { AboutPage } from "@/pages/AboutPage";
import { ContactPage } from "@/pages/ContactPage";
import { PropertiesPage } from "@/pages/PropertiesPage";
import { PropertyDetailPage } from "@/pages/PropertyDetailPage";
import { AdminLoginPage } from "@/pages/admin/AdminLoginPage";
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";
import { AdminPropertiesPage } from "@/pages/admin/AdminPropertiesPage";
import { AdminPropertyNewPage } from "@/pages/admin/AdminPropertyNewPage";
import { AdminPropertyEditPage } from "@/pages/admin/AdminPropertyEditPage";
import { AdminSettingsPage } from "@/pages/admin/AdminSettingsPage";
import { AdminContentPage } from "@/pages/admin/AdminContentPage";
import { AdminLeadsPage } from "@/pages/admin/AdminLeadsPage";
import { AdminLayout } from "@/pages/admin/AdminLayout";
import { NotFoundPage } from "@/pages/NotFoundPage";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/properties" element={<PropertiesPage />} />
      <Route path="/properties/:id" element={<PropertyDetailPage />} />

      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="properties" element={<AdminPropertiesPage />} />
        <Route path="properties/new" element={<AdminPropertyNewPage />} />
        <Route path="properties/:id/edit" element={<AdminPropertyEditPage />} />
        <Route path="leads" element={<AdminLeadsPage />} />
        <Route path="content" element={<AdminContentPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
