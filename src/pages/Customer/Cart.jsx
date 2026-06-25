import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import useStore from '../../store/useStore';
import { Minus, Plus, Trash2, ArrowRight, Receipt } from 'lucide-react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';

export default function Cart() {
  const cart = useStore(state => state.cart);
  const updateQuantity = useStore(state => state.updateQuantity);
  const removeFromCart = useStore(state => state.removeFromCart);
  const clearCart = useStore(state => state.clearCart);
  const setCurrentOrder = useStore(state => state.setCurrentOrder);
  const navigate = useNavigate();
  const { restaurantSlug } = useParams();

  const currentRestaurant = useStore(state => state.currentRestaurant);
  const tableNumber = useStore(state => state.tableNumber);
  const currentOrder = useStore(state => state.currentOrder);

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    const restaurantId = currentRestaurant?.id || currentOrder?.restaurantId;
    const table = tableNumber || currentOrder?.table || 'Takeaway';
    const customerName = currentOrder?.customerName || 'Walk-in Customer';
    const customerMobile = currentOrder?.customerMobile || '';

    if (!restaurantId) {
      alert("Restaurant context is missing. Please scan the QR code again.");
      return;
    }

    const orderId = Math.random().toString(36).substr(2, 9).toUpperCase();
    const orderData = {
      id: orderId,
      items: cart.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image || ''
      })),
      status: 'pending',
      total: total,
      customerName,
      customerMobile,
      table,
      createdAt: serverTimestamp(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    try {
      await setDoc(doc(db, 'restaurants', restaurantId, 'orders', orderId), orderData);
      
      // Write notification for Admin
      const notificationId = Math.random().toString(36).substr(2, 9).toUpperCase();
      await setDoc(doc(db, 'restaurants', restaurantId, 'notifications', notificationId), {
        id: notificationId,
        title: 'New Order Received',
        message: `${customerName} (Table ${table}) placed a new order for ${cart.map(i => `${i.quantity}x ${i.name}`).join(', ')}.`,
        type: 'order',
        read: false,
        createdAt: serverTimestamp(),
        orderId
      });

      setCurrentOrder(orderData);
      clearCart();
      navigate(`/${restaurantSlug}/order/${orderId}`);
    } catch (err) {
      console.error("Error saving order to firestore:", err);
      alert("Failed to confirm order. Please try again.");
    }
  };

  if (cart.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="container mx-auto px-4 py-8 flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6"
      >
        <div className="w-32 h-32 bg-slate-100 rounded-full flex items-center justify-center mb-4 border border-slate-200 shadow-2xl">
          <Receipt className="w-12 h-12 text-slate-500" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Your tray is empty</h2>
        <p className="text-slate-500 max-w-sm font-light text-lg">Indulge your cravings. Discover our menu and add some masterpieces.</p>
        <button 
          onClick={() => navigate(`/${restaurantSlug}/menu`)}
          className="mt-8 px-8 py-4 bg-white text-black font-bold rounded-full hover:scale-105 transition-transform shadow-xl shadow-white/10"
        >
          Explore Menu
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="container mx-auto px-4 py-8 max-w-4xl grid grid-cols-1 lg:grid-cols-3 gap-8"
    >
      <div className="lg:col-span-2 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">Your Order</h1>
          <p className="text-slate-500">Review your selections before finalizing.</p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xl">
          <ul className="divide-y divide-slate-200">
            {cart.map((item, i) => (
              <motion.li 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                key={item.id} 
                className="p-6 flex flex-col sm:flex-row sm:items-center gap-6 hover:bg-slate-50 transition-colors"
              >
                <div className="relative w-24 h-24 rounded-2xl overflow-hidden shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                </div>
                
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-900 mb-1">{item.name}</h3>
                  <p className="text-primary font-bold">₹{item.price.toFixed(2)}</p>
                </div>
                
                <div className="flex items-center gap-6 self-start sm:self-auto">
                  <div className="flex items-center gap-2 bg-slate-100 rounded-2xl p-1.5 border border-slate-200">
                    <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 text-slate-900 hover:text-primary hover:bg-primary/20 transition-all"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center font-bold text-slate-900">{item.quantity}</span>
                    <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 text-slate-900 hover:text-primary hover:bg-primary/20 transition-all"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    className="p-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-slate-900 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>

      {/* Order Summary */}
      <div className="lg:col-span-1">
        <div className="bg-gradient-to-b from-[#111] to-[#0a0a0a] rounded-3xl p-8 border border-slate-200 shadow-2xl sticky top-28">
          <h3 className="text-xl font-bold text-slate-900 mb-6">Summary</h3>
          <div className="space-y-4 text-slate-500 font-medium">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-slate-900">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax (8%)</span>
              <span className="text-slate-900">₹{tax.toFixed(2)}</span>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-200 flex justify-between items-end">
              <span className="text-lg text-slate-600">Total</span>
              <span className="text-4xl font-black text-primary">₹{total.toFixed(2)}</span>
            </div>
          </div>

          <button 
            onClick={handleCheckout}
            className="w-full mt-10 bg-primary hover:bg-primary-hover text-white py-4 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-3 shadow-lg shadow-primary/20 group"
          >
            Confirm Order
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
