import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import { Plus, Minus, Search, Sparkles, UtensilsCrossed } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import EmptyState from '../../components/EmptyState';

export default function Menu() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { restaurantSlug } = useParams();
  const tableParam = searchParams.get('table');
  
  const tableNumber = useStore(state => state.tableNumber);
  const setTableNumber = useStore(state => state.setTableNumber);
  const currentRestaurant = useStore(state => state.currentRestaurant);
  
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  
  const addToCart = useStore(state => state.addToCart);
  const cart = useStore(state => state.cart);

  useEffect(() => {
    if (tableParam) {
      setTableNumber(tableParam);
    } else if (!tableNumber) {
      navigate(`/${restaurantSlug}`);
    }
  }, [tableParam, tableNumber, setTableNumber, navigate, restaurantSlug]);

  useEffect(() => {
    if (!currentRestaurant?.id) return;

    const fetchMenu = async () => {
      try {
        const menuRef = collection(db, 'restaurants', currentRestaurant.id, 'menu');
        const snap = await getDocs(menuRef);
        const fetchedItems = [];
        snap.forEach(doc => {
          fetchedItems.push({ id: doc.id, ...doc.data() });
        });
        setItems(fetchedItems);
      } catch (err) {
        console.error("Error fetching menu items:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [currentRestaurant?.id]);

  const categories = ['All', ...new Set(items.map(item => item.category).filter(Boolean))];

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCat = activeCategory === 'All' || item.category === activeCategory;
    return matchesSearch && matchesCat;
  });

  const getItemQuantity = (id) => {
    const item = cart.find(i => i.id === id);
    return item ? item.quantity : 0;
  };

  const handleAddToCart = (item) => {
    addToCart(item);
    toast.success(`Added ${item.name}`, {
      style: { borderRadius: '12px', background: '#111', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' },
      icon: '✨'
    });
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-500 space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
        <p className="font-medium">Loading menu...</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="container mx-auto px-4 py-8 space-y-8 pb-20"
    >
      <Toaster position="bottom-center" />
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Our Menu</h1>
          {tableNumber && (
            <p className="text-primary mt-1 font-medium flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> 
              Dining at: {tableNumber === 'Takeaway' ? 'Takeaway' : `Table ${tableNumber}`}
            </p>
          )}
        </div>
      </div>

      {/* Search & Filter */}
      <div className="space-y-4 sticky top-[80px] z-40 bg-slate-50/90 backdrop-blur-xl py-4 border-b border-slate-200">
        <div className="relative max-w-2xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search our culinary offerings..." 
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-slate-200 focus:border-primary/50 text-slate-900 placeholder-slate-500 shadow-inner outline-none transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        {/* Categories */}
        {categories.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-6 py-2.5 rounded-full whitespace-nowrap text-sm font-bold transition-all duration-300 ${
                  activeCategory === cat 
                    ? 'bg-primary text-slate-900 shadow-lg shadow-primary/30' 
                    : 'bg-slate-100 text-slate-500 border border-slate-200 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Menu Grid / Empty State */}
      {filteredItems.length === 0 ? (
        <EmptyState 
          icon={UtensilsCrossed}
          title="No Dishes Found"
          description={search ? "No dishes match your search criteria." : "There are currently no items on the menu."}
        />
      ) : (
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {filteredItems.map((item) => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                key={item.id} 
                className="group relative bg-white rounded-3xl overflow-hidden border border-slate-200 hover:border-primary/30 transition-all duration-500 flex flex-col"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                
                <div className="relative h-56 overflow-hidden">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-transparent to-transparent opacity-90" />
                  <div className={`absolute top-4 left-4 w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 backdrop-blur-md border ${item.isVeg ? 'border-green-500/50' : 'border-red-500/50'}`}>
                     <div className={`w-3 h-3 rounded-full ${item.isVeg ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  </div>
                </div>
                
                <div className="p-6 flex flex-col flex-grow relative z-10">
                  <div className="flex justify-between items-start mb-2 gap-4">
                    <h3 className="font-bold text-xl text-slate-900 leading-tight group-hover:text-primary transition-colors">{item.name}</h3>
                    <span className="font-bold text-xl text-primary whitespace-nowrap">₹{(Number(item.price) || 0).toFixed(2)}</span>
                  </div>
                  <p className="text-sm text-slate-500 mb-8 flex-grow font-light">{item.description}</p>
                  
                  <div className="flex justify-between items-center mt-auto">
                    {getItemQuantity(item.id) > 0 ? (
                      <div className="flex items-center w-full justify-between bg-slate-100 rounded-2xl p-1.5 border border-slate-200 backdrop-blur-md">
                        <button className="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-100 text-slate-900 hover:text-primary hover:bg-primary/20 transition-all"
                          onClick={() => useStore.getState().updateQuantity(item.id, getItemQuantity(item.id) - 1)}
                        >
                          <Minus className="w-5 h-5" />
                        </button>
                        <span className="font-bold text-slate-900 text-lg">{getItemQuantity(item.id)}</span>
                        <button className="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-100 text-slate-900 hover:text-primary hover:bg-primary/20 transition-all"
                          onClick={() => addToCart(item)}
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => handleAddToCart(item)}
                        className="w-full py-4 bg-slate-100 hover:bg-primary border border-slate-200 hover:border-primary text-slate-900 font-bold rounded-2xl transition-all duration-300 flex justify-center items-center gap-2"
                      >
                        <Plus className="w-5 h-5" /> Add to Order
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </motion.div>
  );
}
