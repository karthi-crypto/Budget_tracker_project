import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline, Box } from '@mui/material';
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
import TopNav from './components/TopNav';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <TopNav />
            <Box component="main" sx={{ flexGrow: 1, paddingTop: '64px' }}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              <Route path="/homepage" element={
                <PrivateRoute>
                  <Homepage />
                </PrivateRoute>
              } />
              
              <Route path="/dashboard" element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              } />
              
              <Route path="/accounts" element={
                <PrivateRoute>
                  <Accounts />
                </PrivateRoute>
              } />
              
              <Route path="/categories" element={
                <PrivateRoute>
                  <Categories />
                </PrivateRoute>
              } />
              
              <Route path="/transactions" element={
                <PrivateRoute>
                  <Transactions />
                </PrivateRoute>
              } />
              
              <Route path="/budgets" element={
                <PrivateRoute>
                  <RoleGuard requiredPermission="view_budgets">
                    <Budgets />
                  </RoleGuard>
                </PrivateRoute>
              } />
              
              <Route path="/goals" element={
                <PrivateRoute>
                  <RoleGuard requiredPermission="view_goals">
                    <Goals />
                  </RoleGuard>
                </PrivateRoute>
              } />
              
              <Route path="/analytics" element={
                <PrivateRoute>
                  <RoleGuard requiredPermission="view_analytics">
                    <Analytics />
                  </RoleGuard>
                </PrivateRoute>
              } />
              
              <Route path="/admin" element={
                <PrivateRoute>
                  <RoleGuard requiredPermission="admin_access">
                    <AdminPanel />
                  </RoleGuard>
                </PrivateRoute>
              } />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </Box>
          </Box>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
export default App;