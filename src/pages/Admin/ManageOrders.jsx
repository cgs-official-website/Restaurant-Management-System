import { useState, useEffect } from 'react';
import { Search, Filter, Eye, Receipt } from 'lucide-react';
import EmptyState from '../../components/EmptyState';
import { motion } from 'framer-motion';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import useStore from '../../store/useStore';

export default function ManageOrders() {
  const user = useStore(state => state.user);
  const adminSearchQuery = useStore(state => state.adminSearchQuery);
  const setAdminSearchQuery = useStore(state => state.setAdminSearchQuery);
  const refreshTrigger = useStore(state => state.refreshTrigger);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;

    setLoading(true);
    const q = collection(db, 'restaurants', user.uid, 'orders');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedOrders = [];
      snapshot.forEach((doc) => {
        fetchedOrders.push({ id: doc.id, ...doc.data() });
      });
      // Sort by creation time descending
      fetchedOrders.sort((a, b) => {
        const aTime = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : new Date(a.createdAt).getTime();
        const bTime = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : new Date(b.createdAt).getTime();
        return bTime - aTime;
      });
      setOrders(fetchedOrders);
      setTimeout(() => setLoading(false), 600);
    });

    return () => unsubscribe();
  }, [user?.uid, refreshTrigger]);

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(adminSearchQuery.toLowerCase()) || 
    (o.table && String(o.table).toLowerCase().includes(adminSearchQuery.toLowerCase())) ||
    (o.customerName && o.customerName.toLowerCase().includes(adminSearchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-8 bg-slate-200 rounded-xl w-48"></div>
            <div className="h-4 bg-slate-100 rounded-xl w-64"></div>
          </div>
          <div className="h-10 bg-slate-200 rounded-xl w-32"></div>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-6 bg-slate-50 border-b border-slate-200">
            <div className="h-10 bg-slate-200 rounded-xl w-64"></div>
          </div>
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4, 5].map(n => (
              <div key={n} className="flex justify-between items-center py-3 border-b border-slate-100">
                <div className="h-4 bg-slate-200 rounded-lg w-20"></div>
                <div className="h-4 bg-slate-200 rounded-lg w-24"></div>
                <div className="h-4 bg-slate-200 rounded-lg w-40"></div>
                <div className="h-4 bg-slate-200 rounded-lg w-16"></div>
                <div className="h-6 bg-slate-200 rounded-full w-24"></div>
                <div className="h-8 bg-slate-200 rounded-lg w-10"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Order History</h1>
          <p className="text-slate-500 mt-1">Track and manage all customer orders.</p>
        </div>
        <button className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-900 px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg">
          <Filter className="w-5 h-5" />
          Filter Orders
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 bg-slate-50">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search by Order ID or Table..." 
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-100 border border-slate-200 focus:ring-2 focus:ring-primary/50 focus:border-primary text-slate-900 outline-none transition-all"
              value={adminSearchQuery}
              onChange={(e) => setAdminSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-500 text-sm border-b border-slate-200">
                <th className="p-6 font-bold uppercase tracking-wider">Order ID</th>
                <th className="p-6 font-bold uppercase tracking-wider">Table/Type</th>
                <th className="p-6 font-bold uppercase tracking-wider">Items</th>
                <th className="p-6 font-bold uppercase tracking-wider">Total</th>
                <th className="p-6 font-bold uppercase tracking-wider">Status</th>
                <th className="p-6 font-bold uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-0">
                    <EmptyState 
                      icon={Receipt} 
                      title="No Orders Found" 
                      description={adminSearchQuery ? "No orders match your search criteria." : "There are currently no orders to display."}
                    />
                  </td>
                </tr>
              ) : filteredOrders.map((order) => {
                const totalQuantity = order.items?.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0) || 0;
                return (
                  <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-6 font-mono text-slate-900 bg-slate-100 my-2 inline-block rounded-md border border-slate-200 px-2 py-1 ml-4 mt-4">#{order.id}</td>
                    <td className="p-6 text-slate-900 font-bold">{order.table === 'Takeaway' ? 'Takeaway' : `Table ${order.table}`}</td>
                    <td className="p-6 text-slate-500">{totalQuantity} items</td>
                    <td className="p-6 font-bold text-primary">₹{(Number(order.total) || 0).toFixed(2)}</td>
                    <td className="p-6">
                      <span className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider border ${
                        order.status === 'served' || order.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        order.status === 'ready' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                        order.status === 'preparing' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                        'bg-red-500/10 text-red-400 border-red-500/20'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-6 text-right">
                      <button className="p-2.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors border border-transparent hover:border-slate-200 inline-flex items-center gap-2 text-sm font-bold">
                        <Eye className="w-4 h-4" /> View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
