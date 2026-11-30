import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const ProductStore = lazy(() => import('../../modules/store/ProductStore').then(m => ({ default: m.ProductStore })));
const LoginPanel = lazy(() => import('../../modules/auth/LoginPanel').then(m => ({ default: m.LoginPanel })));
const RegisterPanel = lazy(() => import('../../modules/auth/RegisterPanel').then(m => ({ default: m.RegisterPanel })));
const ResetPasswordPanel = lazy(() => import('../../modules/auth/ResetPasswordPanel').then(m => ({ default: m.ResetPasswordPanel })));
const GuichePanel = lazy(() => import('../../modules/guiche/GuichePanel').then(m => ({ default: m.GuichePanel })));
const AdminProducts = lazy(() => import('../../modules/admin/AdminProducts').then(m => ({ default: m.AdminProducts })));
const UserDashboard = lazy(() => import('../../modules/dashboard/UserDashboard').then(m => ({ default: m.UserDashboard })));
const PrivacyPolicyPanel = lazy(() => import('../../modules/legal/PrivacyPolicyPanel').then(m => ({ default: m.PrivacyPolicyPanel })));

function RouteLoadingFallback() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center p-6 text-center animate-fade-in">
      <div className="w-10 h-10 border-4 border-neo-dark border-t-neo-brand rounded-full animate-spin mb-4" />
      <p className="font-heading font-semibold text-sm text-neo-dark">
        Carregando módulo...
      </p>
    </div>
  );
}

const PrivateRoute: React.FC<{ children: React.ReactNode; allowedRole?: 'USER' | 'ADMIN' }> = ({
  children,
  allowedRole,
}) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user?.role !== allowedRole) {
    if (user?.role !== 'ADMIN') {
      return <Navigate to="/dashboard" replace />;
    }
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
};

export function AppRouter() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        {/* Rotas Públicas */}
        <Route path="/store" element={<ProductStore />} />
        <Route path="/privacidade" element={<PrivacyPolicyPanel />} />
        <Route path="/termos" element={<PrivacyPolicyPanel />} />
        <Route path="/login" element={<LoginPanel />} />
        <Route path="/register" element={<RegisterPanel />} />
        <Route path="/reset-password" element={<ResetPasswordPanel />} />

        {/* Rota Privada do Guichê POS (ADMIN) */}
        <Route
          path="/guiche"
          element={
            <PrivateRoute allowedRole="ADMIN">
              <GuichePanel />
            </PrivateRoute>
          }
        />

        {/* Central Administrativa Unificada (/admin e /admin/products) */}
        <Route
          path="/admin"
          element={
            <PrivateRoute allowedRole="ADMIN">
              <AdminProducts />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/products"
          element={
            <PrivateRoute allowedRole="ADMIN">
              <AdminProducts />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/produtos"
          element={
            <PrivateRoute allowedRole="ADMIN">
              <AdminProducts />
            </PrivateRoute>
          }
        />

        {/* Rota Privada da Carteira e Painel do Aluno */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <UserDashboard />
            </PrivateRoute>
          }
        />

        {/* Rota Raiz e Fallback */}
        <Route path="/" element={<Navigate to="/store" replace />} />
        <Route path="*" element={<Navigate to="/store" replace />} />
      </Routes>
    </Suspense>
  );
}
