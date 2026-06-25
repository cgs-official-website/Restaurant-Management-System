import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import useStore from '../../store/useStore';
import { Printer } from 'lucide-react';

export default function Billing() {
  const user = useStore(state => state.user);
  const adminSearchQuery = useStore(state => state.adminSearchQuery);
  const refreshTrigger = useStore(state => state.refreshTrigger);

  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [restaurantDetails, setRestaurantDetails] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;

    setLoading(true);
    const fetchBillingData = async () => {
      try {
        // Fetch Restaurant details
        const rDoc = await getDoc(doc(db, 'restaurants', user.uid));
        if (rDoc.exists()) {
          setRestaurantDetails(rDoc.data());
        }

        // Fetch Orders that are ready or served (can be billed)
        const q = query(collection(db, 'restaurants', user.uid, 'orders'), where('status', 'in', ['ready', 'served', 'completed']));
        const querySnapshot = await getDocs(q);
        const fetchedOrders = [];
        querySnapshot.forEach((doc) => {
          fetchedOrders.push({ id: doc.id, ...doc.data() });
        });
        setOrders(fetchedOrders);
      } catch (err) {
        console.error("Error fetching billing data:", err);
      } finally {
        setTimeout(() => setLoading(false), 600);
      }
    };

    fetchBillingData();
  }, [user?.uid, refreshTrigger]);

  const calculateTotals = (items) => {
    if (!items) return { subtotal: 0, cgst: 0, sgst: 0, total: 0 };
    const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const cgst = subtotal * 0.025; // 2.5%
    const sgst = subtotal * 0.025; // 2.5%
    return {
      subtotal,
      cgst,
      sgst,
      total: subtotal + cgst + sgst
    };
  };

  const markAsPaid = async (orderId) => {
    try {
      await updateDoc(doc(db, 'restaurants', user.uid, 'orders', orderId), {
        status: 'completed',
        paymentStatus: 'paid'
      });
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'completed', paymentStatus: 'paid' } : o));
    } catch (err) {
      alert("Failed to mark as paid");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(adminSearchQuery.toLowerCase()) || 
    (o.table && String(o.table).toLowerCase().includes(adminSearchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="space-y-2">
          <div className="h-8 bg-slate-200 rounded-xl w-48"></div>
          <div className="h-4 bg-slate-100 rounded-xl w-64"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-200 space-y-4 h-[500px]">
            <div className="h-6 bg-slate-200 rounded-lg w-32"></div>
            {[1, 2, 3].map(n => (
              <div key={n} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="h-4 bg-slate-200 rounded-lg w-20"></div>
                <div className="h-3 bg-slate-100 rounded-lg w-32"></div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200 h-[500px] flex flex-col justify-between">
            <div className="space-y-4">
              <div className="h-8 bg-slate-200 rounded-xl w-40 mx-auto"></div>
              <div className="h-4 bg-slate-100 rounded-xl w-64 mx-auto"></div>
            </div>
            <div className="space-y-2 flex-1 mt-10">
              <div className="h-4 bg-slate-200 rounded-lg w-full"></div>
              <div className="h-4 bg-slate-200 rounded-lg w-full"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const totals = selectedOrder ? calculateTotals(selectedOrder.items) : null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Billing & Invoices</h1>
        <p className="text-slate-500 mt-1">Generate compliant bills and collect payments.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Orders List */}
        <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-200 h-[calc(100vh-12rem)] overflow-y-auto custom-scrollbar">
          <h3 className="text-xl font-black text-slate-900 mb-6">Orders to Bill</h3>
          {orders.length === 0 ? (
            <p className="text-slate-500">No recent orders to bill.</p>
          ) : filteredOrders.length === 0 ? (
            <p className="text-slate-500">No orders match your search.</p>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map(order => (
                <div 
                  key={order.id} 
                  onClick={() => setSelectedOrder(order)}
                  className={`p-4 rounded-2xl border cursor-pointer transition ${selectedOrder?.id === order.id ? 'bg-primary/20 border-primary shadow-lg shadow-primary/10' : 'bg-slate-50 border-slate-200 hover:border-slate-300'}`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-slate-900">Table {order.table}</span>
                    <span className={`text-xs px-2 py-1 rounded ${order.paymentStatus === 'paid' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-amber-500/20 text-amber-500'}`}>
                      {order.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                    </span>
                  </div>
                  <div className="text-sm text-slate-500">Order #{order.id}</div>
                  <div className="text-sm font-medium text-slate-600 mt-1">Total: ₹{calculateTotals(order.items).total.toFixed(2)}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bill Preview */}
        {selectedOrder ? (
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-3xl text-slate-800 shadow-2xl relative" id="printable-bill">
              <div className="text-center mb-6 border-b pb-6 border-slate-200">
                <h2 className="text-3xl font-black uppercase tracking-tight text-slate-900">{restaurantDetails.name}</h2>
                <p className="text-sm mt-2 text-slate-600 whitespace-pre-line">{restaurantDetails.address}</p>
                <div className="mt-4 text-xs font-medium space-y-1 text-slate-500">
                  <p>FSSAI Lic No: {restaurantDetails.fssaiNumber}</p>
                  {restaurantDetails.gstin && <p>GSTIN: {restaurantDetails.gstin}</p>}
                  <p>PAN: {restaurantDetails.pan}</p>
                </div>
              </div>

              <div className="flex justify-between text-sm mb-6 pb-6 border-b border-slate-200">
                <div>
                  <p className="text-slate-500">Billed To:</p>
                  <p className="font-bold text-slate-800">{selectedOrder.customerName || 'Walk-in Customer'}</p>
                  {selectedOrder.customerMobile && <p className="text-slate-600">Ph: {selectedOrder.customerMobile}</p>}
                </div>
                <div className="text-right">
                  <p className="text-slate-500">Invoice Details:</p>
                  <p className="font-bold text-slate-800">Order #{selectedOrder.id}</p>
                  <p className="text-slate-600">Table: {selectedOrder.table}</p>
                  <p className="text-slate-600">Date: {new Date().toLocaleDateString()}</p>
                </div>
              </div>

              <table className="w-full text-left mb-6 border-b border-slate-200 pb-6 block md:table">
                <thead className="hidden md:table-header-group">
                  <tr className="text-slate-500 border-b border-slate-200">
                    <th className="py-2">Item</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Price</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="block md:table-row-group">
                  {selectedOrder.items?.map((item, idx) => (
                    <tr key={idx} className="border-b md:border-0 border-slate-100 block md:table-row py-2 md:py-0">
                      <td className="py-2 font-medium before:content-['Item:'] md:before:content-none before:font-normal before:text-slate-500 before:mr-2 block md:table-cell">{item.name}</td>
                      <td className="py-2 text-left md:text-center before:content-['Qty:'] md:before:content-none before:text-slate-500 before:mr-2 block md:table-cell">{item.quantity}</td>
                      <td className="py-2 text-left md:text-right before:content-['Price:'] md:before:content-none before:text-slate-500 before:mr-2 block md:table-cell">₹{item.price?.toFixed(2) || '0.00'}</td>
                      <td className="py-2 text-left md:text-right font-medium before:content-['Total:'] md:before:content-none before:text-slate-500 before:mr-2 block md:table-cell">₹{(item.quantity * (item.price || 0)).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="w-full md:w-1/2 ml-auto space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-medium">₹{totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>CGST @ 2.5%</span>
                  <span className="font-medium">₹{totals.cgst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600 pb-2 border-b border-slate-200">
                  <span>SGST @ 2.5%</span>
                  <span className="font-medium">₹{totals.sgst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-black text-slate-900 pt-2">
                  <span>Grand Total</span>
                  <span>₹{totals.total.toFixed(2)}</span>
                </div>
              </div>
              
              <div className="mt-12 text-center text-sm font-medium text-slate-500">
                Thank you for dining with us! Have a great day.
              </div>
            </div>

            <div className="flex gap-4">
              <button onClick={handlePrint} className="flex-1 bg-slate-800 hover:bg-slate-900 text-slate-900 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition">
                <Printer size={20} /> Print Bill
              </button>
              {selectedOrder.paymentStatus !== 'paid' && (
                <button onClick={() => markAsPaid(selectedOrder.id)} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-bold py-4 rounded-2xl transition">
                  Mark as Paid
                </button>
              )}
            </div>

            {/* Print Styles injected locally */}
            <style jsx="true">{`
              @media print {
                body * {
                  visibility: hidden;
                }
                #printable-bill, #printable-bill * {
                  visibility: visible;
                }
                #printable-bill {
                  position: absolute;
                  left: 0;
                  top: 0;
                  width: 100%;
                  box-shadow: none;
                  border: none;
                  border-radius: 0;
                }
              }
            `}</style>
          </div>
        ) : (
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl flex items-center justify-center text-slate-500 p-10 h-64 lg:h-auto">
            Select an order to generate the bill
          </div>
        )}
      </div>
    </div>
  );
}
