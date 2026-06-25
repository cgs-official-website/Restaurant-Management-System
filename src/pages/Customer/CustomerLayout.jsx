import { Routes, Route, Link, useParams, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import Landing from './Landing';
import Menu from './Menu';
import Cart from './Cart';
import OrderStatus from './OrderStatus';
import OrderFlow from './OrderFlow';
import { ShoppingCart, Utensils } from 'lucide-react';
import useStore from '../../store/useStore';
import { motion } from 'framer-motion';

export default function CustomerLayout() {
  const { restaurantSlug } = useParams();
  const cart = useStore(state => state.cart);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  
  const setCurrentRestaurant = useStore(state => state.setCurrentRestaurant);
  const currentRestaurant = useStore(state => state.currentRestaurant);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchRestaurant = async () => {
      if (!restaurantSlug) return;
      try {
        const q = query(collection(db, 'restaurants'), where('slug', '==', restaurantSlug));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          const doc = querySnapshot.docs[0];
          setCurrentRestaurant({ id: doc.id, ...doc.data() });
        } else {
          setError(true);
        }
      } catch (err) {
        console.error("Error fetching restaurant:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurant();
  }, [restaurantSlug, setCurrentRestaurant]);

  useEffect(() => {
    if (currentRestaurant?.name) {
      document.title = currentRestaurant.name;
    }
  }, [currentRestaurant?.name]);

  if (loading) {
    return <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center font-bold tracking-widest uppercase">Loading Experience...</div>;
  }

  if (error || !currentRestaurant) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center">
        <h1 className="text-4xl font-black mb-4">404</h1>
        <p className="text-slate-500">Restaurant not found.</p>
        <Link to="/" className="mt-8 text-amber-500 hover:text-slate-900 transition-colors">Return to Zuna</Link>
      </div>
    );
  }

  // Inject dynamic theme variables
  const themeStyles = {
    '--color-primary': currentRestaurant.themeColor || '#f59e0b',
    // Calculate a slightly darker/hover version of the primary color (for simplicity, using same color or a slight opacity, but valid CSS color math requires more complex setup. We will just set it same for now, or fallback)
    '--color-primary-hover': currentRestaurant.themeColor || '#d97706',
  };

  return (
    <div 
      style={themeStyles} 
      className="flex flex-col min-h-screen bg-slate-50 text-slate-900 selection:bg-primary/30"
    >
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-50/80 backdrop-blur-xl border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link to={`/${restaurantSlug}`} className="flex items-center gap-3 group">
             <img src={currentRestaurant.brandLogo || "/logo.png"} alt="Logo" className="w-10 h-10 object-contain rounded-xl" />
             <span className="text-2xl font-black tracking-tight text-slate-900 group-hover:text-primary transition-colors">
               {currentRestaurant.name || 'RMS'}
             </span>
          </Link>
          <Link to={`/${restaurantSlug}/cart`} className="relative p-2 text-slate-500 hover:text-slate-900 transition-colors group">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center border border-slate-200 group-hover:border-primary/50 transition-colors shadow-lg">
              <ShoppingCart className="w-6 h-6" />
            </div>
            {cartCount > 0 && (
              <motion.span 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-0 right-0 inline-flex items-center justify-center w-6 h-6 text-xs font-bold text-slate-900 bg-primary rounded-full border-2 border-[#050505] shadow-lg shadow-primary/40"
              >
                {cartCount}
              </motion.span>
            )}
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order" element={<OrderFlow />} />
          <Route path="/order/:id" element={<OrderStatus />} />
        </Routes>
      </main>
    </div>
  );
}
