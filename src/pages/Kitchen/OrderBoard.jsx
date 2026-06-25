import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import useStore from '../../store/useStore';
import { Clock, CheckCircle } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const Column = ({ title, statusOrders, nextStatus, nextLabel, colorClass, gradient, onUpdateStatus }) => (
  <div className={`bg-slate-100/70 rounded-[2rem] p-6 border border-slate-200 flex flex-col h-[calc(100vh-10rem)] shadow-xl relative overflow-hidden`}>
    <div className={`absolute top-0 left-0 right-0 h-1 ${gradient}`}></div>
    <div className="flex items-center justify-between mb-8 px-2 relative z-10">
      <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
        <span className={`w-3 h-3 rounded-full ${colorClass} shadow-[0_0_10px_currentColor]`}></span>
        {title}
      </h2>
      <span className="bg-slate-50 border border-slate-200 text-slate-900 px-4 py-1.5 rounded-full text-sm font-black">{statusOrders.length}</span>
    </div>
    
    <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar relative z-10">
      <AnimatePresence>
        {statusOrders.map((order) => (
          <motion.div 
            layout
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            key={order.id} 
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md relative overflow-hidden group hover:border-slate-300 transition-all duration-300 flex flex-col"
          >
            <div className={`absolute top-0 left-0 w-1.5 h-full ${colorClass}`}></div>
            <div className="flex justify-between items-start mb-6">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">#{order.id}</span>
                <h3 className="text-2xl font-black text-slate-900 mt-1">
                  {order.table === 'Takeaway' ? 'Takeaway' : `T-${order.table}`}
                </h3>
              </div>
              <div className="flex items-center gap-2 text-slate-500 text-sm font-bold bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                <Clock className="w-4 h-4" />
                {order.time}
              </div>
            </div>
            
            <ul className="space-y-4 mb-8 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex text-slate-600 items-start text-lg">
                  <span className="font-medium"><span className="text-primary font-black mr-3 px-2 py-0.5 bg-primary/10 rounded-md">{item.quantity}x</span> {item.name}</span>
                </li>
              ))}
            </ul>

            {nextStatus && (
              <button 
                onClick={() => onUpdateStatus(order.id, nextStatus)}
                className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black transition-all flex justify-center items-center gap-2 shadow-lg"
              >
                <CheckCircle className="w-5 h-5" /> {nextLabel}
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  </div>
);

export default function OrderBoard() {
  const user = useStore(state => state.user);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!user) return;
    
    const restaurantId = user.role === 'admin' ? user.uid : user.ownerUid;
    if (!restaurantId) return;

    const q = query(collection(db, 'restaurants', restaurantId, 'orders'), where('status', 'in', ['pending', 'preparing', 'ready']));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedOrders = [];
      snapshot.forEach((doc) => {
        fetchedOrders.push({ id: doc.id, ...doc.data() });
      });
      // Optional: Sort by time
      fetchedOrders.sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
      setOrders(fetchedOrders);
    });

    return () => unsubscribe();
  }, [user]);

  const updateStatus = async (id, newStatus) => {
    try {
      const restaurantId = user.role === 'admin' ? user.uid : user.ownerUid;
      await updateDoc(doc(db, 'restaurants', restaurantId, 'orders', id), {
        status: newStatus
      });
      toast.success(`Order marked as ${newStatus}`, { style: { background: '#fff', color: '#0f172a', border: '1px solid #e2e8f0' }});
    } catch (err) {
      toast.error('Failed to update order');
    }
  };

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const preparingOrders = orders.filter(o => o.status === 'preparing');
  const readyOrders = orders.filter(o => o.status === 'ready');

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8"
    >
      <Toaster position="top-center" />
      
      <Column 
        title="Pending" 
        colorClass="bg-red-500"
        gradient="bg-gradient-to-r from-red-500 to-transparent"
        statusOrders={pendingOrders} 
        nextStatus="preparing" 
        nextLabel="Start Preparing" 
        onUpdateStatus={updateStatus}
      />
      <Column 
        title="Preparing" 
        colorClass="bg-amber-500"
        gradient="bg-gradient-to-r from-amber-500 to-transparent"
        statusOrders={preparingOrders} 
        nextStatus="ready" 
        nextLabel="Mark as Ready" 
        onUpdateStatus={updateStatus}
      />
      <Column 
        title="Ready to Serve" 
        colorClass="bg-emerald-500"
        gradient="bg-gradient-to-r from-emerald-500 to-transparent"
        statusOrders={readyOrders} 
        nextStatus="served" 
        nextLabel="Mark as Served" 
        onUpdateStatus={updateStatus}
      />
    </motion.div>
  );
}
