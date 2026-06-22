import { useState, useEffect } from 'react';
import useStore from '../../store/useStore';
import { Plus, Minus, Search } from 'lucide-react';

// Mock data until Firebase is fully connected
const MOCK_MENU = [
  { id: '1', name: 'Margherita Pizza', price: 12.99, category: 'Pizza', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&q=80&w=400', description: 'Classic tomato and mozzarella' },
  { id: '2', name: 'Pepperoni Pizza', price: 14.99, category: 'Pizza', image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&q=80&w=400', description: 'Double pepperoni and extra cheese' },
  { id: '3', name: 'Caesar Salad', price: 8.99, category: 'Salads', image: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&q=80&w=400', description: 'Crisp romaine, parmesan, croutons' },
  { id: '4', name: 'Garlic Bread', price: 5.99, category: 'Sides', image: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&q=80&w=400', description: 'Toasted baguette with garlic butter' },
];

export default function Menu() {
  const [items, setItems] = useState(MOCK_MENU);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  
  const addToCart = useStore(state => state.addToCart);
  const cart = useStore(state => state.cart);

  const categories = ['All', ...new Set(items.map(item => item.category))];

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCat = activeCategory === 'All' || item.category === activeCategory;
    return matchesSearch && matchesCat;
  });

  const getItemQuantity = (id) => {
    const item = cart.find(i => i.id === id);
    return item ? item.quantity : 0;
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search menu..." 
            className="w-full pl-10 pr-4 py-3 rounded-xl border-none ring-1 ring-slate-200 shadow-sm focus:ring-2 focus:ring-primary outline-none transition-all bg-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        {/* Categories (Horizontal Scroll) */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
                activeCategory === cat 
                  ? 'bg-slate-900 text-white' 
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredItems.map(item => (
          <div key={item.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition-shadow group flex flex-col">
            <div className="relative h-48 overflow-hidden">
              <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="p-5 flex flex-col flex-grow">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg text-slate-800 leading-tight">{item.name}</h3>
                <span className="font-semibold text-primary">${item.price.toFixed(2)}</span>
              </div>
              <p className="text-sm text-slate-500 mb-6 flex-grow">{item.description}</p>
              
              <div className="flex justify-between items-center mt-auto">
                {getItemQuantity(item.id) > 0 ? (
                  <div className="flex items-center gap-3 bg-slate-50 rounded-lg p-1 border border-slate-200">
                    <button className="w-8 h-8 flex items-center justify-center rounded-md bg-white text-slate-600 shadow-sm hover:text-primary transition-colors"
                      onClick={() => useStore.getState().updateQuantity(item.id, getItemQuantity(item.id) - 1)}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-4 text-center font-semibold text-slate-700">{getItemQuantity(item.id)}</span>
                    <button className="w-8 h-8 flex items-center justify-center rounded-md bg-white text-slate-600 shadow-sm hover:text-primary transition-colors"
                      onClick={() => addToCart(item)}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => addToCart(item)}
                    className="w-full py-2.5 bg-primary/10 hover:bg-primary text-primary hover:text-white font-semibold rounded-lg transition-colors flex justify-center items-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add to Order
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
