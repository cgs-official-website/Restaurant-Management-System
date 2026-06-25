import { Routes, Route, Link } from 'react-router-dom';
import OrderBoard from './OrderBoard';
import { ChefHat } from 'lucide-react';

export default function KitchenLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900 selection:bg-primary/30">
      {/* Header */}
      <header className="bg-slate-50/80 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link to="/kitchen" className="flex items-center gap-3 group">
            <img src="/logo.png" alt="Zuna Logo" className="w-11 h-11 object-contain rounded-xl transition-transform group-hover:scale-105" />
            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-900 group-hover:text-primary transition-colors">Kitchen</h1>
              <p className="text-xs text-slate-500 font-medium tracking-widest uppercase">Live Queue</p>
            </div>
          </Link>
          <div className="flex items-center gap-4 bg-slate-100 border border-slate-200 px-4 py-2 rounded-full">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]"></div>
            <span className="text-sm font-bold text-slate-600">System Online</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<OrderBoard />} />
        </Routes>
      </main>
    </div>
  );
}
