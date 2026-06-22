import { Routes, Route, Link } from 'react-router-dom';
import OrderBoard from './OrderBoard';
import { ChefHat } from 'lucide-react';

export default function KitchenLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-900 text-slate-100">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 shadow-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/kitchen" className="flex items-center gap-2 text-2xl font-bold text-white tracking-tight">
            <ChefHat className="text-primary" />
            Kitchen Panel
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400">Live Orders</span>
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<OrderBoard />} />
        </Routes>
      </main>
    </div>
  );
}
