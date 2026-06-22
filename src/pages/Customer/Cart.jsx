import { useNavigate } from 'react-router-dom';
import useStore from '../../store/useStore';
import { Minus, Plus, Trash2, ArrowRight } from 'lucide-react';

export default function Cart() {
  const cart = useStore(state => state.cart);
  const updateQuantity = useStore(state => state.updateQuantity);
  const removeFromCart = useStore(state => state.removeFromCart);
  const clearCart = useStore(state => state.clearCart);
  const setCurrentOrder = useStore(state => state.setCurrentOrder);
  const navigate = useNavigate();

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = subtotal * 0.08; // 8% tax
  const total = subtotal + tax;

  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    // Simulate placing order
    const newOrder = {
      id: Math.random().toString(36).substr(2, 9),
      items: cart,
      status: 'pending',
      total: total,
      createdAt: new Date().toISOString()
    };
    
    setCurrentOrder(newOrder);
    clearCart();
    navigate(`/order/${newOrder.id}`);
  };

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-12 h-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Your cart is empty</h2>
        <p className="text-slate-500 max-w-sm">Looks like you haven't added anything to your order yet.</p>
        <button 
          onClick={() => navigate('/')}
          className="mt-8 px-6 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary-hover transition-colors shadow-sm shadow-primary/30"
        >
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Your Order</h1>
        <p className="text-slate-500">Review your items before placing the order.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <ul className="divide-y divide-slate-100">
          {cart.map(item => (
            <li key={item.id} className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
              <img src={item.image} alt={item.name} className="w-20 h-20 rounded-xl object-cover" />
              <div className="flex-1">
                <h3 className="font-semibold text-slate-800">{item.name}</h3>
                <p className="text-primary font-medium mt-1">${item.price.toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-4 self-start sm:self-auto mt-2 sm:mt-0">
                <div className="flex items-center gap-3 bg-slate-50 rounded-lg p-1 border border-slate-200">
                  <button className="w-8 h-8 flex items-center justify-center rounded-md bg-white text-slate-600 shadow-sm hover:text-primary transition-colors"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-6 text-center font-semibold text-slate-700">{item.quantity}</span>
                  <button className="w-8 h-8 flex items-center justify-center rounded-md bg-white text-slate-600 shadow-sm hover:text-primary transition-colors"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <button 
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Order Summary */}
      <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl shadow-slate-900/20">
        <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
        <div className="space-y-3 text-slate-300">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax (8%)</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          <div className="pt-4 mt-4 border-t border-slate-700 flex justify-between items-end">
            <span className="text-lg font-medium text-white">Total</span>
            <span className="text-3xl font-bold text-white">${total.toFixed(2)}</span>
          </div>
        </div>

        <button 
          onClick={handleCheckout}
          className="w-full mt-8 bg-primary hover:bg-primary-hover text-white py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 group"
        >
          Place Order
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
}
