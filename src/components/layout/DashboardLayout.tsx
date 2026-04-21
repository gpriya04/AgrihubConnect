import { ReactNode, useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import {
  LayoutDashboard, Package, ShoppingCart, MapPin, BarChart3,
  Users, Settings, LogOut, Menu, Bell, Truck, Sprout,
  TrendingUp, ClipboardList, UserCheck, Home, Store,
  CheckCheck, ShoppingBag, CreditCard, AlertTriangle, Info, X
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { UserRole } from '@/lib/types';

interface NavItem {
  label: string;
  path: string;
  icon: ReactNode;
  badge?: number;
}

const navByRole: Record<UserRole, NavItem[]> = {
  farmer: [
    { label: 'Dashboard', path: '/farmer', icon: <LayoutDashboard className="h-5 w-5" /> },
    { label: 'My Products', path: '/farmer/products', icon: <Package className="h-5 w-5" /> },
    { label: 'Orders', path: '/farmer/orders', icon: <ClipboardList className="h-5 w-5" />, badge: 2 },
    { label: 'Analytics', path: '/farmer/analytics', icon: <TrendingUp className="h-5 w-5" /> },
    { label: 'Cluster Pricing', path: '/farmer/cluster-pricing', icon: <BarChart3 className="h-5 w-5" /> },
    { label: 'Profile', path: '/farmer/profile', icon: <Settings className="h-5 w-5" /> },
  ],
  buyer: [
    { label: 'Dashboard', path: '/buyer', icon: <LayoutDashboard className="h-5 w-5" /> },
    { label: 'Marketplace', path: '/buyer/marketplace', icon: <Store className="h-5 w-5" /> },
    { label: 'My Cart', path: '/buyer/cart', icon: <ShoppingCart className="h-5 w-5" /> },
    { label: 'My Orders', path: '/buyer/orders', icon: <ClipboardList className="h-5 w-5" /> },
  ],
  coordinator: [
    { label: 'Dashboard', path: '/coordinator', icon: <LayoutDashboard className="h-5 w-5" /> },
    { label: 'Farmers', path: '/coordinator/farmers', icon: <Users className="h-5 w-5" />, badge: 1 },
    { label: 'Inventory', path: '/coordinator/inventory', icon: <Package className="h-5 w-5" /> },
    { label: 'Orders', path: '/coordinator/orders', icon: <ClipboardList className="h-5 w-5" />, badge: 3 },
    { label: 'Routes', path: '/coordinator/routes', icon: <Truck className="h-5 w-5" /> },
    { label: 'Forecasts', path: '/coordinator/forecasts', icon: <BarChart3 className="h-5 w-5" /> },
    { label: 'Analytics', path: '/coordinator/analytics', icon: <TrendingUp className="h-5 w-5" /> },
    { label: 'Buyers', path: '/coordinator/buyers', icon: <UserCheck className="h-5 w-5" /> },
  ],
  admin: [
    { label: 'Dashboard', path: '/admin', icon: <LayoutDashboard className="h-5 w-5" /> },
    { label: 'Hubs', path: '/admin/hubs', icon: <MapPin className="h-5 w-5" /> },
    { label: 'Users', path: '/admin/users', icon: <Users className="h-5 w-5" /> },
    { label: 'Analytics', path: '/admin/analytics', icon: <BarChart3 className="h-5 w-5" /> },
    { label: 'Settings', path: '/admin/settings', icon: <Settings className="h-5 w-5" /> },
  ],
  delivery: [
    { label: 'Dashboard', path: '/delivery', icon: <LayoutDashboard className="h-5 w-5" /> },
    { label: 'Shipments', path: '/delivery/shipments', icon: <Truck className="h-5 w-5" />, badge: 2 },
    { label: 'Route Map', path: '/delivery/map', icon: <MapPin className="h-5 w-5" /> },
    { label: 'Settings', path: '/delivery/settings', icon: <Settings className="h-5 w-5" /> },
  ],
};

const roleLabels: Record<UserRole, string> = {
  farmer: 'Farmer',
  buyer: 'Buyer',
  coordinator: 'Hub Coordinator',
  admin: 'Admin',
  delivery: 'Delivery Partner',
};

const notificationTypeConfig: Record<string, { icon: ReactNode; color: string; bg: string }> = {
  order: { icon: <ShoppingBag className="h-4 w-4" />, color: 'text-primary', bg: 'bg-primary/10' },
  payment: { icon: <CreditCard className="h-4 w-4" />, color: 'text-secondary', bg: 'bg-secondary/10' },
  delivery: { icon: <Truck className="h-4 w-4" />, color: 'text-accent', bg: 'bg-accent/10' },
  application: { icon: <UserCheck className="h-4 w-4" />, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  alert: { icon: <AlertTriangle className="h-4 w-4" />, color: 'text-destructive', bg: 'bg-destructive/10' },
};

function getNotifConfig(type: string) {
  return notificationTypeConfig[type] ?? { icon: <Info className="h-4 w-4" />, color: 'text-muted-foreground', bg: 'bg-muted' };
}

function formatTimeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout, cart } = useAuth();
  const { notifications, markAsRead, markAllAsRead } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  // Close notification panel when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    if (notifOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

  if (!user) return null;

  const navItems = navByRole[user.role] || [];
  const userNotifications = notifications.filter((n) => n.userId === user.id);
  const unreadNotifications = userNotifications.filter((n) => !n.isRead).length;

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="h-screen flex bg-background overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Fixed height and scrollable internally */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-sidebar text-sidebar-foreground transform transition-transform duration-300 lg:static lg:translate-x-0 border-r border-sidebar-border flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        {/* Logo Section - Fixed */}
        <div className="p-5 border-b border-sidebar-border flex-shrink-0">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-gradient-hero flex items-center justify-center">
              <Sprout className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <span className="font-display text-lg font-bold text-sidebar-foreground">
                FarmConnect
              </span>
              <span className="block text-xs text-sidebar-foreground/60">
                {roleLabels[user.role]}
              </span>
            </div>
          </Link>
        </div>

        {/* Nav - Scrollable */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                  ? 'bg-sidebar-accent text-sidebar-primary'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                  }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge && item.badge > 0 && (
                  <Badge className="ml-auto bg-secondary text-secondary-foreground text-xs h-5 min-w-[20px] flex items-center justify-center">
                    {item.badge}
                  </Badge>
                )}
                {item.label === 'My Cart' && cartCount > 0 && (
                  <Badge className="ml-auto bg-secondary text-secondary-foreground text-xs h-5 min-w-[20px] flex items-center justify-center">
                    {cartCount}
                  </Badge>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User section - Fixed at bottom */}
        <div className="p-4 border-t border-sidebar-border flex-shrink-0">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-9 w-9 rounded-full bg-sidebar-accent flex items-center justify-center text-sm font-bold text-sidebar-primary">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {user.name}
              </p>
              <p className="text-xs text-sidebar-foreground/50 truncate">
                {user.email}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main content wrapper */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top bar - Fixed layout (flex-shrink-0) */}
        <header className="flex-shrink-0 sticky top-0 z-30 bg-card/80 backdrop-blur-md border-b border-border px-4 lg:px-6 h-14 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="flex-1" />

          {/* Notification Bell + Panel */}
          <div className="relative" ref={notifRef}>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-[10px] flex items-center justify-center font-bold animate-pulse">
                  {unreadNotifications}
                </span>
              )}
            </Button>

            {/* Notification Dropdown Panel */}
            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 sm:w-96 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/90">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-primary" />
                    <span className="font-semibold text-sm">Notifications</span>
                    {unreadNotifications > 0 && (
                      <Badge className="bg-destructive text-destructive-foreground text-[10px] h-4 px-1.5">
                        {unreadNotifications}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {unreadNotifications > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs h-7 px-2 text-muted-foreground hover:text-foreground"
                        onClick={() => markAllAsRead(user.id)}
                      >
                        <CheckCheck className="h-3 w-3 mr-1" />
                        Mark all read
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => setNotifOpen(false)}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Notification List */}
                <div className="max-h-[420px] overflow-y-auto divide-y divide-border/50">
                  {userNotifications.length === 0 ? (
                    <div className="py-12 text-center text-muted-foreground">
                      <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
                      <p className="text-sm">No notifications yet</p>
                    </div>
                  ) : (
                    userNotifications.map((notif) => {
                      const config = getNotifConfig(notif.type);
                      return (
                        <div
                          key={notif.id}
                          className={`flex gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-muted/50 ${!notif.isRead ? 'bg-primary/5' : ''}`}
                          onClick={() => {
                            if (!notif.isRead) markAsRead(notif.id);
                          }}
                        >
                          {/* Icon */}
                          <div className={`${config.bg} ${config.color} h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5`}>
                            {config.icon}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className={`text-sm font-medium truncate ${!notif.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
                                {notif.title}
                              </p>
                              {!notif.isRead && (
                                <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                              {notif.message}
                            </p>
                            <p className="text-[10px] text-muted-foreground/70 mt-1">
                              {formatTimeAgo(notif.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Footer */}
                {userNotifications.length > 0 && (
                  <div className="px-4 py-2.5 border-t border-border bg-muted/30 text-center">
                    <p className="text-[11px] text-muted-foreground">
                      {userNotifications.filter(n => n.isRead).length} of {userNotifications.length} notifications read
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <Link to="/">
            <Button variant="ghost" size="icon">
              <Home className="h-5 w-5" />
            </Button>
          </Link>
        </header>

        {/* Page content - Scrollable */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
