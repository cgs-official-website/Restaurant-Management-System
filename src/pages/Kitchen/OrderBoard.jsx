import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const MOCK_ORDERS = [
  { id: '101', table: '5', status: 'pending', items: [{ name: 'Margherita Pizza', quantity: 2 }, { name: 'Garlic Bread', quantity: 1 }], time: '2 mins ago' },
  { id: '102', table: '12', status: 'preparing', items: [{ name: 'Caesar Salad', quantity: 1 }, { name: 'Pepperoni Pizza', quantity: 1 }], time: '10 mins ago' },
  { id: '103', table: 'Takeaway', status: 'pending', items: [{ name: 'Garlic Bread', quantity: 3 }], time: 'Just now' },
];

export default function OrderBoard() {
  const [orders, setOrders] = useState(MOCK_ORDERS);

  const updateStatus = (id, newStatus) => {
    setOrders(orders.map(order => order.id === id ? { ...order, status: newStatus } : order));
  };

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const preparingOrders = orders.filter(o => o.status === 'preparing');

  const Column = ({ title, statusOrders, nextStatus, nextLabel }) => (
    <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50 flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between mb-4 px-2">
        <h2 className="text-xl font-bold text-white">{title}</h2>
        <span className="bg-slate-700 text-slate-300 px-3 py-1 rounded-full text-sm font-semibold">{statusOrders.length}</span>
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {statusOrders.map(order => (
          <div key={order.id} className="bg-slate-800 rounded-xl p-5 border border-slate-600 shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Order #{order.id}</span>
                <h3 className="text-lg font-bold text-white mt-1">Table {order.table}</h3>
              </div>
              <div className="flex items-center gap-1 text-slate-400 text-sm">
                <Clock className="w-4 h-4" />
                {order.time}
              </div>
            </div>
            
            <ul className="space-y-2 mb-6">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex justify-between text-slate-300">
                  <span>{item.quantity}x {item.name}</span>
                </li>
              ))}
            </ul>

            <button 
              onClick={() => updateStatus(order.id, nextStatus)}
              className="w-full py-2.5 bg-primary/20 hover:bg-primary text-primary hover:text-white border border-primary/50 hover:border-primary rounded-lg font-semibold transition-all"
            >
              {nextLabel}
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Column 
        title="Pending Orders" 
        statusOrders={pendingOrders} 
        nextStatus="preparing" 
        nextLabel="Start Preparing" 
      />
      <Column 
        title="Preparing" 
        statusOrders={preparingOrders} 
        nextStatus="ready" 
        nextLabel="Mark as Ready" 
      />
      
      {/* Completed Column Mock */}
      <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50 flex flex-col h-[calc(100vh-8rem)] opacity-50">
         <div className="flex items-center justify-between mb-4 px-2">
          <h2 className="text-xl font-bold text-white">Ready / Served</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-slate-500">Completed orders disappear after 5 mins</p>
        </div>
      </div>
    </div>
  );
}
