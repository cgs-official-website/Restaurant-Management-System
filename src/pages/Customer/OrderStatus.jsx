import { useParams, useNavigate } from 'react-router-dom';
import useStore from '../../store/useStore';
import { useEffect, useState } from 'react';
import { Clock, ChefHat, CheckCircle2, Utensils, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';

export default function OrderStatus() {
  const { id } = useParams();
  const currentOrderFromStore = useStore(state => state.currentOrder);
  const currentRestaurant = useStore(state => state.currentRestaurant);
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restaurantId = currentRestaurant?.id || currentOrderFromStore?.restaurantId;
    if (!restaurantId || !id) {
      setLoading(false);
      return;
    }

    const docRef = doc(db, 'restaurants', restaurantId, 'orders', id);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setOrder(data);
        setStatus(data.status || 'pending');
      }
      setLoading(false);
    }, (err) => {
      console.error("Error listening to order status:", err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [id, currentRestaurant?.id, currentOrderFromStore?.restaurantId]);

  const displayOrder = order || currentOrderFromStore;

  const steps = [
    { id: 'pending', title: 'Received', icon: Clock },
    { id: 'preparing', title: 'Preparing', icon: ChefHat },
    { id: 'ready', title: 'Ready', icon: CheckCircle2 },
    { id: 'served', title: 'Served', icon: Utensils },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === status);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-slate-500 space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
        <p className="font-medium">Loading status...</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="container mx-auto px-4 py-8 max-w-3xl"
    >
      <div className="bg-white p-8 sm:p-12 rounded-[3rem] shadow-2xl border border-slate-200 text-center relative overflow-hidden">
        {/* Animated Background blobs */}
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-primary/20 rounded-full blur-[80px]"></div>
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px]"></div>

        <div className="relative z-10">
          <h2 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">Order Status</h2>
          <p className="text-slate-500 mb-16 text-lg">
            ID: <span className="font-mono bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg text-primary">#{id}</span>
          </p>

          {/* Horizontal Stepper */}
          <div className="relative flex justify-between items-center mb-20 px-2 sm:px-8">
            {/* Progress Line Background */}
            <div className="absolute left-[10%] right-[10%] top-8 h-2 bg-slate-100 -z-10 rounded-full"></div>
            {/* Active Progress Line */}
            <motion.div 
              className="absolute left-[10%] top-8 h-2 bg-gradient-to-r from-orange-500 to-primary -z-10 rounded-full shadow-[0_0_15px_rgba(249,115,22,0.5)]"
              initial={{ width: '0%' }}
              animate={{ width: `${(currentStepIndex / (steps.length - 1)) * 80}%` }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
            ></motion.div>

            {steps.map((step, index) => {
              const isActive = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;
              
              return (
                <div key={step.id} className="flex flex-col items-center gap-4">
                  <motion.div 
                    initial={false}
                    animate={{ 
                      scale: isCurrent ? 1.2 : 1,
                      backgroundColor: isActive ? '#f97316' : '#111',
                      borderColor: isActive ? '#ea580c' : '#333',
                      color: isActive ? '#ffffff' : '#64748b'
                    }}
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center border-4 z-10 transition-colors ${isCurrent ? 'shadow-[0_0_20px_rgba(249,115,22,0.4)]' : ''}`}
                  >
                    <step.icon className="w-6 h-6" />
                  </motion.div>
                  <span className={`font-bold text-sm sm:text-base tracking-wide ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Summary Card */}
          <div className="bg-slate-50 rounded-3xl p-8 text-left border border-slate-200 shadow-inner">
            <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-3 text-xl">
              <ShoppingBag className="w-6 h-6 text-primary" /> Order Summary
            </h3>
            {displayOrder ? (
              <ul className="space-y-4 mb-6">
                {displayOrder.items?.map((item, idx) => (
                  <li key={idx} className="flex justify-between text-slate-600 items-center">
                    <span className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-primary text-sm">{item.quantity}x</span> 
                      <span className="font-medium">{item.name}</span>
                    </span>
                    <span className="font-bold text-slate-900">₹{(Number(item.price) * item.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-500 mb-4">Fetching order details...</p>
            )}
            <div className="pt-6 border-t border-slate-200 flex justify-between items-end">
              <span className="text-lg font-medium text-slate-500">Total Paid</span>
              <span className="text-3xl font-black text-primary">₹{displayOrder ? (Number(displayOrder.total) || 0).toFixed(2) : '0.00'}</span>
            </div>
          </div>

          {(status === 'served' || status === 'completed') && (
            <motion.button 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => navigate(`/${currentRestaurant?.slug || ''}/menu`)}
              className="mt-12 px-8 py-5 w-full bg-white text-black font-black text-lg rounded-2xl hover:scale-[1.02] transition-transform shadow-xl shadow-white/10"
            >
              Order Again
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
