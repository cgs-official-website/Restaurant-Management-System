import { TrendingUp, Users, ShoppingBag, IndianRupee, QrCode, Link as LinkIcon } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { collection, getDocs, doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import useStore from '../../store/useStore';
import EmptyState from '../../components/EmptyState';

const getOrderDate = (order) => {
  if (!order.createdAt) return new Date();
  if (order.createdAt.toDate) return order.createdAt.toDate();
  if (order.createdAt.seconds) return new Date(order.createdAt.seconds * 1000);
  return new Date(order.createdAt);
};

export default function Dashboard() {
  const user = useStore(state => state.user);
  const refreshTrigger = useStore(state => state.refreshTrigger);
  const adminSearchQuery = useStore(state => state.adminSearchQuery);

  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [restaurantSlug, setRestaurantSlug] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [revenueData, setRevenueData] = useState([
    { time: '10am', value: 0 },
    { time: '12pm', value: 0 },
    { time: '2pm', value: 0 },
    { time: '4pm', value: 0 },
    { time: '6pm', value: 0 },
    { time: '8pm', value: 0 },
    { time: '10pm', value: 0 },
  ]);

  const [topItemsData, setTopItemsData] = useState([
    { name: 'No Items Sold Yet', sales: 0 }
  ]);

  const [stats, setStats] = useState([
    { name: 'Total Revenue', value: '₹0.00', change: '+0%', icon: IndianRupee, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { name: 'Active Orders', value: '0', change: '+0%', icon: ShoppingBag, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { name: 'Customers Today', value: '0', change: '+0%', icon: Users, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
    { name: 'Avg. Ticket', value: '₹0.00', change: '+0%', icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ]);

  useEffect(() => {
    if (!user?.uid) return;

    setLoading(true);
    let initialStatsLoaded = false;
    let initialDataLoaded = false;

    const checkLoaded = () => {
      if (initialStatsLoaded && initialDataLoaded) {
        setTimeout(() => setLoading(false), 600);
      }
    };

    const fetchInitialData = async () => {
      try {
        const rDoc = await getDoc(doc(db, 'restaurants', user.uid));
        if (rDoc.exists()) {
          setRestaurantSlug(rDoc.data().slug || '');
        }

        const snap = await getDocs(collection(db, 'restaurants', user.uid, 'tables'));
        const tableData = [];
        snap.forEach(doc => {
          tableData.push({ id: doc.id, ...doc.data() });
        });
        setTables(tableData);
      } catch (err) {
        console.error("Error fetching tables", err);
      } finally {
        initialDataLoaded = true;
        checkLoaded();
      }
    };
    fetchInitialData();

    // Live listener for stats and charts
    const ordersRef = collection(db, 'restaurants', user.uid, 'orders');
    const unsubscribe = onSnapshot(ordersRef, (snapshot) => {
      const orderList = [];
      snapshot.forEach(d => {
        orderList.push({ id: d.id, ...d.data() });
      });

      // Compute metrics
      const completedOrders = orderList.filter(o => ['ready', 'served', 'completed'].includes(o.status));
      const totalRevenue = completedOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
      const activeOrders = orderList.filter(o => ['pending', 'preparing', 'ready'].includes(o.status)).length;
      
      const todayStr = new Date().toDateString();
      const todayOrders = orderList.filter(o => {
        const oDate = getOrderDate(o);
        return oDate.toDateString() === todayStr;
      });

      const uniqueCustomersToday = new Set(todayOrders.map(o => o.customerMobile || o.customerName || o.id)).size;
      const avgTicket = completedOrders.length > 0 ? (totalRevenue / completedOrders.length) : 0;

      setStats([
        { name: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, change: '+0%', icon: IndianRupee, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
        { name: 'Active Orders', value: String(activeOrders), change: '+0%', icon: ShoppingBag, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { name: 'Customers Today', value: String(uniqueCustomersToday), change: '+0%', icon: Users, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
        { name: 'Avg. Ticket', value: `₹${avgTicket.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, change: '+0%', icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-500/10' },
      ]);

      // Revenue Chart: Group today's orders by hours
      const hourlySlots = {
        '10am': 0, '12pm': 0, '2pm': 0, '4pm': 0, '6pm': 0, '8pm': 0, '10pm': 0
      };
      
      todayOrders.forEach(o => {
        const oDate = getOrderDate(o);
        const hour = oDate.getHours();
        if (hour >= 9 && hour < 11) hourlySlots['10am'] += Number(o.total) || 0;
        else if (hour >= 11 && hour < 13) hourlySlots['12pm'] += Number(o.total) || 0;
        else if (hour >= 13 && hour < 15) hourlySlots['2pm'] += Number(o.total) || 0;
        else if (hour >= 15 && hour < 17) hourlySlots['4pm'] += Number(o.total) || 0;
        else if (hour >= 17 && hour < 19) hourlySlots['6pm'] += Number(o.total) || 0;
        else if (hour >= 19 && hour < 21) hourlySlots['8pm'] += Number(o.total) || 0;
        else if (hour >= 21 || hour < 9) hourlySlots['10pm'] += Number(o.total) || 0;
      });

      const revChart = Object.keys(hourlySlots).map(time => ({
        time,
        value: hourlySlots[time]
      }));
      setRevenueData(revChart);

      // Top Selling Items Chart
      const itemSales = {};
      orderList.forEach(o => {
        if (Array.isArray(o.items)) {
          o.items.forEach(item => {
            if (item.name) {
              itemSales[item.name] = (itemSales[item.name] || 0) + (Number(item.quantity) || 1);
            }
          });
        }
      });

      const sortedItems = Object.keys(itemSales).map(name => ({
        name,
        sales: itemSales[name]
      })).sort((a, b) => b.sales - a.sales).slice(0, 5);

      if (sortedItems.length > 0) {
        setTopItemsData(sortedItems);
      }
      
      initialStatsLoaded = true;
      checkLoaded();
    });

    return () => unsubscribe();
  }, [user?.uid, refreshTrigger]);

  const generateUrl = (tableNumber) => {
    return `${window.location.origin}/${restaurantSlug}/order?table=${tableNumber}`;
  };

  const filteredTables = tables.filter(t => 
    String(t.number).toLowerCase().includes(adminSearchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="space-y-2">
          <div className="h-8 bg-slate-200 rounded-xl w-64"></div>
          <div className="h-4 bg-slate-200 rounded-xl w-96"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="bg-white p-6 rounded-3xl border border-slate-200 h-36 flex flex-col justify-between shadow-sm">
              <div className="flex justify-between items-center">
                <div className="h-4 bg-slate-200 rounded-lg w-24"></div>
                <div className="h-10 w-10 bg-slate-200 rounded-xl"></div>
              </div>
              <div className="h-8 bg-slate-200 rounded-lg w-32"></div>
            </div>
          ))}
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 h-48 flex flex-col justify-between shadow-sm">
          <div className="h-6 bg-slate-200 rounded-lg w-48 mb-4"></div>
          <div className="flex-1 bg-slate-100 rounded-2xl"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 h-96 flex flex-col justify-between shadow-sm">
            <div className="h-6 bg-slate-200 rounded-lg w-32 mb-4"></div>
            <div className="flex-1 bg-slate-100 rounded-2xl"></div>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-200 h-96 flex flex-col justify-between shadow-sm">
            <div className="h-6 bg-slate-200 rounded-lg w-32 mb-4"></div>
            <div className="flex-1 bg-slate-100 rounded-2xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Dashboard Overview</h1>
        <p className="text-slate-500 mt-1">Real-time performance metrics and quick actions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={stat.name} 
            className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xl hover:border-slate-200 transition-colors relative overflow-hidden"
          >
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl ${stat.bg}`}></div>
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div className={`w-14 h-14 rounded-2xl ${stat.bg} flex items-center justify-center border border-slate-200`}>
                <stat.icon className={`w-7 h-7 ${stat.color}`} />
              </div>
              <span className={`text-sm font-black px-3 py-1.5 rounded-lg ${stat.change.startsWith('+') ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                {stat.change}
              </span>
            </div>
            <h3 className="text-slate-500 font-bold relative z-10">{stat.name}</h3>
            <p className="text-3xl font-black text-slate-900 mt-1 relative z-10">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* QR Code Generator Section */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xl">
        <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
          <QrCode className="text-primary" /> Generate Table QR Codes
        </h3>
        
        {tables.length === 0 ? (
          <EmptyState 
             icon={QrCode}
             title="No Tables Configured"
             description="Generate QR codes by adding tables in the Manage Tables section first."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-2">
              <label className="text-sm font-bold text-slate-500">Select Table</label>
              <select 
                className="w-full bg-white border border-slate-200 text-slate-900 rounded-xl p-3 outline-none focus:border-primary"
                onChange={(e) => {
                  const t = tables.find(t => t.id === e.target.value);
                  setSelectedTable(t);
                }}
                defaultValue=""
              >
                <option value="" disabled>Select a table...</option>
                {filteredTables.map(t => (
                  <option key={t.id} value={t.id}>Table {t.number} - {t.capacity} pax</option>
                ))}
              </select>
            </div>
            
            {selectedTable && (
              <div className="lg:col-span-2 flex flex-col sm:flex-row gap-6 items-center bg-white p-4 rounded-2xl border border-slate-200">
                <div className="bg-white p-2 rounded-xl">
                  <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(generateUrl(selectedTable.number))}`} alt="QR Code" className="w-32 h-32" />
                </div>
                <div className="flex-1 w-full">
                  <h4 className="text-slate-900 font-bold mb-2">Table {selectedTable.number} Ordering Link</h4>
                  <div className="flex items-center gap-2 bg-white p-3 rounded-lg border border-slate-200">
                    <LinkIcon size={16} className="text-slate-500" />
                    <input type="text" readOnly value={generateUrl(selectedTable.number)} className="bg-transparent text-slate-600 text-sm w-full outline-none" />
                  </div>
                  <button onClick={() => navigator.clipboard.writeText(generateUrl(selectedTable.number))} className="mt-3 text-sm text-primary hover:text-orange-400 font-bold transition">
                    Copy Link
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xl lg:col-span-2">
          <h3 className="text-xl font-black text-slate-900 mb-6">Today's Revenue</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', background: '#111', color: '#fff', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)' }}
                  itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="value" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Items Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xl">
          <h3 className="text-xl font-black text-slate-900 mb-6">Top Selling Items</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topItemsData} layout="vertical" margin={{ top: 0, right: 0, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#333" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 600 }} width={100} />
                <Tooltip 
                  cursor={{ fill: '#222' }}
                  contentStyle={{ borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', background: '#111', color: '#fff' }}
                />
                <Bar dataKey="sales" fill="#f97316" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
