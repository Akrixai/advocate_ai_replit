import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Link, useLocation } from "wouter";
import { 
  Scale, 
  FileText, 
  Brain, 
  TrendingUp, 
  Users,
  Settings,
  LogOut,
  Home,
  Gavel,
  Target
} from "lucide-react";

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className = "" }: SidebarProps) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  const navigation = [
    {
      name: 'Dashboard',
      href: '/',
      icon: Home,
      current: location === '/',
      roles: ['admin', 'lawyer', 'user']
    },
    {
      name: 'Document Automation',
      href: '/document-automation',
      icon: FileText,
      current: location === '/document-automation',
      roles: ['admin', 'lawyer']
    },
    {
      name: 'eCourt Integration',
      href: '/ecourt-integration',
      icon: Gavel,
      current: location === '/ecourt-integration',
      roles: ['admin', 'lawyer']
    },
    {
      name: 'Argument Genius',
      href: '/argument-genius',
      icon: Brain,
      current: location === '/argument-genius',
      roles: ['admin', 'lawyer']
    },
    {
      name: 'Win Predictor',
      href: '/win-predictor',
      icon: Target,
      current: location === '/win-predictor',
      roles: ['admin', 'lawyer']
    },
  ];

  const adminNavigation = [
    {
      name: 'User Management',
      href: '/admin/users',
      icon: Users,
      current: location === '/admin/users',
    },
    {
      name: 'System Settings',
      href: '/admin/settings',
      icon: Settings,
      current: location === '/admin/settings',
    },
  ];

  const filteredNavigation = navigation.filter(item => 
    item.roles.includes(user?.role || 'user')
  );

  return (
    <div className={`flex h-full w-64 flex-col fixed inset-y-0 z-50 bg-white border-r border-gray-200 ${className}`}>
      {/* Logo */}
      <div className="flex items-center justify-center h-16 px-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
            <Scale className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">Advocate AI Pro</h1>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-1">
        {filteredNavigation.map((item) => (
          <Link key={item.name} href={item.href}>
            <Button
              variant={item.current ? "default" : "ghost"}
              className={`w-full justify-start ${
                item.current
                  ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
              data-testid={`sidebar-${item.name.toLowerCase().replace(' ', '-')}`}
            >
              <item.icon className="w-5 h-5 mr-3" />
              {item.name}
            </Button>
          </Link>
        ))}

        {/* Admin Section */}
        {user?.role === 'admin' && (
          <>
            <Separator className="my-4" />
            <div className="px-3 py-2">
              <h3 className="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Administration
              </h3>
            </div>
            {adminNavigation.map((item) => (
              <Link key={item.name} href={item.href}>
                <Button
                  variant={item.current ? "default" : "ghost"}
                  className={`w-full justify-start ${
                    item.current
                      ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <item.icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Button>
              </Link>
            ))}
          </>
        )}
      </nav>

      {/* User Section */}
      <div className="px-4 py-4 border-t border-gray-200">
        <div className="flex items-center space-x-3 mb-3">
          <div className="w-8 h-8 bg-gradient-to-r from-emerald-400 to-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-semibold">
              {user?.fullName?.charAt(0) || user?.username?.charAt(0) || 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gray-900 truncate">
              {user?.fullName || user?.username}
            </div>
            <div className="text-xs text-gray-500 capitalize">{user?.role}</div>
          </div>
        </div>

        <Button
          variant="ghost"
          onClick={logout}
          className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
