import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './Dashboard';
import ManageMenu from './ManageMenu';
import ManageOrders from './ManageOrders';
import { LayoutDashboard, UtensilsCrossed, Receipt, Settings } from 'lucide-react';

export default function AdminLayout() {
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Menu', path: '/admin/menu', icon: UtensilsCrossed },
    { name: 'Orders', path: '/admin/orders', icon: Receipt },
  ];

  return (
    <div className="flex h-screen bg-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 shadow-sm flex flex-col hidden md:flex">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">RMS <span className="text-primary">Admin</span></h2>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${
                  isActive 
                    ? 'bg-primary/10 text-primary' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-slate-400'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-100">
          <button className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-slate-600 hover:bg-slate-50 transition-colors font-medium">
            <Settings className="w-5 h-5 text-slate-400" />
            Settings
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-slate-200 px-4 h-16 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">RMS <span className="text-primary">Admin</span></h2>
          {/* Mobile menu toggle could go here */}
        </header>

        <div className="flex-1 overflow-auto p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/menu" element={<ManageMenu />} />
            <Route path="/orders" element={<ManageOrders />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
