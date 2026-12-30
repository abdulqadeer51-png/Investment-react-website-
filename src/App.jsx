import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { RequireAdmin, RequireUser } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { PlatformProvider } from './context/PlatformContext'
import { AdminLayout } from './layouts/AdminLayout'
import { DashboardLayout } from './layouts/DashboardLayout'
import { PublicLayout } from './layouts/PublicLayout'

import { AdminInvestmentsPage } from './pages/admin/AdminInvestmentsPage'
import { AdminMessagesPage } from './pages/admin/AdminMessagesPage'
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage'
import { AdminPackagesPage } from './pages/admin/AdminPackagesPage'
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage'
import { AdminTransactionsPage } from './pages/admin/AdminTransactionsPage'
import { AdminUsersPage } from './pages/admin/AdminUsersPage'
import { AdminWithdrawalsPage } from './pages/admin/AdminWithdrawalsPage'

import { AdminLoginPage } from './pages/auth/AdminLoginPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'

import { DailyProfitsPage } from './pages/dashboard/DailyProfitsPage'
import { InvestmentsPage } from './pages/dashboard/InvestmentsPage'
import { ProfileSettingsPage } from './pages/dashboard/ProfileSettingsPage'
import { UserOverviewPage } from './pages/dashboard/UserOverviewPage'
import { WithdrawalsPage } from './pages/dashboard/WithdrawalsPage'

import { AboutPage } from './pages/public/AboutPage'
import { ContactPage } from './pages/public/ContactPage'
import { FaqPage } from './pages/public/FaqPage'
import { HomePage } from './pages/public/HomePage'
import { HowItWorksPage } from './pages/public/HowItWorksPage'
import { PackagesPage } from './pages/public/PackagesPage'
import { RiskDisclosurePage } from './pages/public/RiskDisclosurePage'

export default function App() {
  return (
    <AuthProvider>
      <PlatformProvider>
        <BrowserRouter>
          <Toaster richColors position="top-right" closeButton />
          <Routes>
            {/* Public Marketing & Info Website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/packages" element={<PackagesPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/risk-disclosure" element={<RiskDisclosurePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Separate Admin Authentication */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Protected User Investor Dashboard */}
            <Route element={<RequireUser />}>
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<UserOverviewPage />} />
                <Route path="investments" element={<InvestmentsPage />} />
                <Route path="profits" element={<DailyProfitsPage />} />
                <Route path="withdrawals" element={<WithdrawalsPage />} />
                <Route path="profile" element={<ProfileSettingsPage />} />
              </Route>
            </Route>

            {/* Strictly Isolated Admin Dashboard */}
            <Route element={<RequireAdmin />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminOverviewPage />} />
                <Route path="investments" element={<AdminInvestmentsPage />} />
                <Route path="withdrawals" element={<AdminWithdrawalsPage />} />
                <Route path="packages" element={<AdminPackagesPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="transactions" element={<AdminTransactionsPage />} />
                <Route path="messages" element={<AdminMessagesPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </PlatformProvider>
    </AuthProvider>
  )
}
