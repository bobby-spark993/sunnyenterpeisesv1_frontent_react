import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ClientDashboard from './pages/dashboard/ClientDashboard';
import UserDashboard from './pages/dashboard/UserDashboard';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import AdminUsers from './pages/dashboard/admin/Users';
import CompanyManagement from './pages/dashboard/admin/CompanyManagement';
import ProductManagement from './pages/dashboard/admin/ProductManagement';
import PurchaseList from './pages/dashboard/admin/PurchaseList';
import PurchaseForm from './pages/dashboard/admin/PurchaseForm';
import PurchaseDetail from './pages/dashboard/admin/PurchaseDetail';
import ManagerDashboard from './pages/dashboard/ManagerDashboard';
import ModeratorDashboard from './pages/dashboard/ModeratorDashboard';
import SearchResults from './pages/dashboard/SearchResults';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          <Route
            path="/user/dashboard"
            element={
              <ProtectedRoute allowedRoles={['USER']}>
                <DashboardLayout>
                  <UserDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/dashboard"
            element={
              <ProtectedRoute allowedRoles={['CLIENT']}>
                <DashboardLayout>
                  <ClientDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout>
                  <AdminDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout>
                  <AdminUsers />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/companies"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <DashboardLayout>
                  <CompanyManagement />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
                <DashboardLayout>
                  <ProductManagement />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/purchase"
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
                <DashboardLayout>
                  <PurchaseList />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/purchase/new"
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
                <DashboardLayout>
                  <PurchaseForm />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/purchase/:id"
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
                <DashboardLayout>
                  <PurchaseDetail />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/purchase/:id/edit"
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
                <DashboardLayout>
                  <PurchaseForm />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/dashboard"
            element={
              <ProtectedRoute allowedRoles={['MANAGER']}>
                <DashboardLayout>
                  <ManagerDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/moderator/dashboard"
            element={
              <ProtectedRoute allowedRoles={['MODERATOR']}>
                <DashboardLayout>
                  <ModeratorDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/search"
            element={
              <ProtectedRoute allowedRoles={['USER', 'CLIENT', 'ADMIN', 'MANAGER', 'MODERATOR']}>
                <DashboardLayout>
                  <SearchResults />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
