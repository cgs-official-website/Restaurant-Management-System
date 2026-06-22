import { Routes, Route } from 'react-router-dom';
import Landing from './Landing';
import Menu from './Menu';
import Cart from './Cart';
import OrderStatus from './OrderStatus';
import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import useStore from '../../store/useStore';

export default function CustomerLayout() {
  const cart = useStore(state => state.cart);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="flex flex-col min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-primary tracking-tight">RMS</Link>
          <Link to="/cart" className="relative p-2 text-slate-600 hover:text-primary transition-colors">
            <ShoppingCart className="w-6 h-6" />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-primary rounded-full transform translate-x-1/4 -translate-y-1/4 animate-pulse">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order/:id" element={<OrderStatus />} />
        </Routes>
      </main>
    </div>
  );
}
