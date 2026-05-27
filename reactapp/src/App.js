import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './components/Landing';
import Login from './components/Login';
import Signup from './components/Signup';
import PrivateRoute from './components/PrivateRoute';
import RoleGuard from './components/RoleGuard';
import Dashboard from './components/Dashboard';
import Accounts from './components/Accounts';
import Categories from './components/Categories';
import Transactions from './components/Transactions';
import Budgets from './components/Budgets';
import Goals from './components/Goals';
import Analytics from './components/Analytics';
import AdminPanel from './components/AdminPanel';
import Homepage from './components/Homepage';
import AuthProvider from './components/AuthProvider';
import AppLayout from './components/AppLayout';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="/homepage" element={<PrivateRoute><AppLayout><Homepage /></AppLayout></PrivateRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><AppLayout><Dashboard /></AppLayout></PrivateRoute>} />
          <Route path="/accounts" element={<PrivateRoute><AppLayout><Accounts /></AppLayout></PrivateRoute>} />
          <Route path="/categories" element={<PrivateRoute><AppLayout><Categories /></AppLayout></PrivateRoute>} />
          <Route path="/transactions" element={<PrivateRoute><AppLayout><Transactions /></AppLayout></PrivateRoute>} />
          <Route path="/budgets" element={<PrivateRoute><RoleGuard requiredPermission="view_budgets"><AppLayout><Budgets /></AppLayout></RoleGuard></PrivateRoute>} />
          <Route path="/goals" element={<PrivateRoute><RoleGuard requiredPermission="view_goals"><AppLayout><Goals /></AppLayout></RoleGuard></PrivateRoute>} />
          <Route path="/analytics" element={<PrivateRoute><RoleGuard requiredPermission="view_analytics"><AppLayout><Analytics /></AppLayout></RoleGuard></PrivateRoute>} />
          <Route path="/admin" element={<PrivateRoute><RoleGuard requiredPermission="admin_access"><AppLayout><AdminPanel /></AppLayout></RoleGuard></PrivateRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
export default App;
