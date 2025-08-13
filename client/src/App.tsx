import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Navbar } from "@/components/layout/navbar";
import Login from "@/pages/auth/login";
import AdminLogin from "@/pages/auth/admin-login";
import LawyerDashboard from "@/pages/dashboard/lawyer-dashboard";
import AdminDashboard from "@/pages/dashboard/admin-dashboard";
import UserDashboard from "@/pages/dashboard/user-dashboard";
import DocumentAutomation from "@/pages/document-automation";
import ECourtIntegration from "@/pages/ecourt-integration";
import ArgumentGenius from "@/pages/argument-genius";
import WinPredictor from "@/pages/win-predictor";
import NotFound from "@/pages/not-found";
import { useAuth } from "@/lib/auth";

function Router() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/auth/login" component={Login} />
        <Route path="/auth/admin-login" component={AdminLogin} />
        <Route path="/login" component={Login} />
        <Route path="/" component={Login} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="pt-16">
        <Switch>
          <Route path="/">
            <AuthGuard>
              {user?.role === 'admin' && <AdminDashboard />}
              {user?.role === 'lawyer' && <LawyerDashboard />}
              {user?.role === 'user' && <UserDashboard />}
            </AuthGuard>
          </Route>
          <Route path="/dashboard/admin">
            <AuthGuard allowedRoles={['admin']}>
              <AdminDashboard />
            </AuthGuard>
          </Route>
          <Route path="/dashboard/lawyer">
            <AuthGuard allowedRoles={['lawyer']}>
              <LawyerDashboard />
            </AuthGuard>
          </Route>
          <Route path="/dashboard/user">
            <AuthGuard allowedRoles={['user']}>
              <UserDashboard />
            </AuthGuard>
          </Route>
          <Route path="/document-automation">
            <AuthGuard allowedRoles={['lawyer', 'admin']}>
              <DocumentAutomation />
            </AuthGuard>
          </Route>
          <Route path="/ecourt-integration">
            <AuthGuard allowedRoles={['lawyer', 'admin']}>
              <ECourtIntegration />
            </AuthGuard>
          </Route>
          <Route path="/argument-genius">
            <AuthGuard allowedRoles={['lawyer', 'admin']}>
              <ArgumentGenius />
            </AuthGuard>
          </Route>
          <Route path="/win-predictor">
            <AuthGuard allowedRoles={['lawyer', 'admin']}>
              <WinPredictor />
            </AuthGuard>
          </Route>
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
