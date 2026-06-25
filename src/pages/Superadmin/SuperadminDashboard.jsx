import React, { useEffect, useState } from 'react';
import { collection, query, getDocs, updateDoc, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, CheckCircle2, XCircle, Search, Power, Shield, Store, Send, Megaphone, MessageSquare, X } from 'lucide-react';
import EmptyState from '../../components/EmptyState';

export default function SuperadminDashboard() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'restaurants'));
      const querySnapshot = await getDocs(q);
      const data = [];
      querySnapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() });
      });
      setRestaurants(data);
    } catch (err) {
      console.error("Error fetching restaurants:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const [selectedRestaurantId, setSelectedRestaurantId] = useState(null);
  const [messageTitle, setMessageTitle] = useState('');
  const [messageText, setMessageText] = useState('');

  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastText, setBroadcastText] = useState('');
  const [broadcasting, setBroadcasting] = useState(false);

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!selectedRestaurantId || !messageText) return;
    try {
      const notificationId = Math.random().toString(36).substr(2, 9).toUpperCase();
      await setDoc(doc(db, 'restaurants', selectedRestaurantId, 'notifications', notificationId), {
        id: notificationId,
        title: messageTitle || 'Superadmin Message',
        message: messageText,
        type: 'system',
        read: false,
        createdAt: serverTimestamp()
      });
      alert("Notification sent successfully!");
      setMessageText('');
      setMessageTitle('');
      setSelectedRestaurantId(null);
    } catch (err) {
      console.error(err);
      alert("Failed to send notification");
    }
  };

  const handleGlobalBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastText) return;
    setBroadcasting(true);
    try {
      const promises = [];
      restaurants.forEach((restaurant) => {
        const notificationId = Math.random().toString(36).substr(2, 9).toUpperCase();
        promises.push(
          setDoc(doc(db, 'restaurants', restaurant.id, 'notifications', notificationId), {
            id: notificationId,
            title: broadcastTitle || 'Superadmin Announcement',
            message: broadcastText,
            type: 'system',
            read: false,
            createdAt: serverTimestamp()
          })
        );
      });
      await Promise.all(promises);
      alert("Broadcast sent successfully to all restaurants!");
      setBroadcastText('');
      setBroadcastTitle('');
      setIsBroadcastOpen(false);
    } catch (err) {
      console.error(err);
      alert("Failed to send broadcast");
    } finally {
      setBroadcasting(false);
    }
  };

  const handleStatusChange = async (restaurantId, currentStatus, newStatus) => {
    try {
      await updateDoc(doc(db, 'restaurants', restaurantId), {
        status: newStatus
      });
      await updateDoc(doc(db, 'users', restaurantId), {
        status: newStatus
      });
      
      // Write system notification to the restaurant's notifications subcollection
      const notificationId = Math.random().toString(36).substr(2, 9).toUpperCase();
      await setDoc(doc(db, 'restaurants', restaurantId, 'notifications', notificationId), {
        id: notificationId,
        title: 'Account Status Updated',
        message: `Superadmin updated your account status to: ${newStatus}`,
        type: 'system',
        read: false,
        createdAt: serverTimestamp()
      });

      setRestaurants(restaurants.map(r => r.id === restaurantId ? { ...r, status: newStatus } : r));
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Failed to update status");
    }
  };

  const filteredRestaurants = restaurants.filter(r => 
    r.name?.toLowerCase().includes(search.toLowerCase()) || 
    r.fssaiNumber?.includes(search)
  );

  if (loading) {
    return <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center font-bold tracking-widest uppercase">Initializing Command Center...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-primary/30 font-sans">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-[0_0_15px_rgba(255,105,0,0.15)] overflow-hidden p-1.5 sm:p-2">
              <img src="/logo.png" alt="Zuna Logo" className="w-full h-full object-contain drop-shadow-sm" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900 leading-none">Zuna <span className="text-primary">Command</span></h1>
              <p className="text-[10px] sm:text-xs text-slate-500 font-bold tracking-widest uppercase mt-0.5">Superadmin</p>
            </div>
          </div>
          <button 
            onClick={() => { auth.signOut(); window.location.href='/login'; }} 
            className="flex items-center gap-2 px-3 sm:px-5 py-2 sm:py-2.5 bg-red-50 hover:bg-red-500 hover:text-white text-red-600 rounded-xl font-bold transition-colors border border-red-100 hover:border-transparent text-sm sm:text-base"
          >
            <Power className="w-4 h-4 sm:w-5 sm:h-5" /> <span className="hidden sm:inline">System Logout</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-10">
          <div>
            <h2 className="text-3xl font-black text-slate-900">Network Oversight</h2>
            <p className="text-slate-500 mt-1 font-medium">Manage restaurant approvals and compliance.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full lg:w-auto">
            <button 
              onClick={() => setIsBroadcastOpen(true)}
              className="flex items-center justify-center gap-2 px-5 py-3 bg-primary text-white font-bold rounded-2xl hover:bg-primary-hover hover:scale-102 active:scale-98 transition-all shadow-lg shadow-primary/20 text-sm sm:text-base cursor-pointer"
            >
              <Megaphone className="w-5 h-5" />
              Broadcast Announcement
            </button>
            
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input 
                type="text" 
                placeholder="Search by name or FSSAI..." 
                className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10 text-slate-900 font-medium outline-none transition-all shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                  <th className="p-6 font-bold uppercase tracking-wider">Entity</th>
                  <th className="p-6 font-bold uppercase tracking-wider">Compliance</th>
                  <th className="p-6 font-bold uppercase tracking-wider">Subscription</th>
                  <th className="p-6 font-bold uppercase tracking-wider">Status</th>
                  <th className="p-6 font-bold uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRestaurants.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-0">
                      <EmptyState 
                        icon={Store}
                        title="No Restaurants Found"
                        description={search ? "No restaurants match your search criteria." : "There are currently no restaurants registered in the system."}
                      />
                    </td>
                  </tr>
                ) : filteredRestaurants.map((r, i) => (
                  <motion.tr 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    key={r.id} 
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="p-6">
                      <div className="font-black text-slate-900 text-lg">{r.name}</div>
                      <div className="text-sm text-slate-500 mt-1 font-medium">{r.address}</div>
                    </td>
                    <td className="p-6 text-sm text-slate-600 space-y-1 font-medium">
                      <div className="flex items-center gap-2"><span className="font-bold text-slate-400 w-12">FSSAI:</span> {r.fssaiNumber}</div>
                      <div className="flex items-center gap-2"><span className="font-bold text-slate-400 w-12">GSTIN:</span> {r.gstin || 'N/A'}</div>
                      <div className="flex items-center gap-2"><span className="font-bold text-slate-400 w-12">PAN:</span> {r.pan}</div>
                    </td>
                    <td className="p-6">
                      <span className="capitalize px-3 py-1.5 bg-primary/10 border border-primary/20 text-primary rounded-full font-bold text-xs tracking-wider">
                        {r.plan}
                      </span>
                    </td>
                    <td className="p-6">
                      <span className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border flex items-center gap-2 w-max ${
                        r.status === 'active' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 
                        r.status === 'rejected' ? 'bg-red-50 text-red-600 border-red-200' : 
                        'bg-amber-50 text-amber-600 border-amber-200'
                      }`}>
                        {r.status === 'pending_approval' && <ShieldAlert className="w-4 h-4" />}
                        {r.status === 'active' && <CheckCircle2 className="w-4 h-4" />}
                        {r.status === 'rejected' && <XCircle className="w-4 h-4" />}
                        {r.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-6">
                      <div className="flex justify-end items-center gap-2">
                        <button 
                          onClick={() => setSelectedRestaurantId(r.id)}
                          className="bg-slate-100 hover:bg-primary text-slate-600 hover:text-white border border-slate-200 hover:border-transparent p-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center cursor-pointer"
                          title="Send Direct Message"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                        {r.status === 'pending_approval' && (
                          <>
                            <button onClick={() => handleStatusChange(r.id, r.status, 'active')} className="bg-emerald-50 hover:bg-emerald-500 text-emerald-600 hover:text-white border border-emerald-200 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm cursor-pointer">Approve</button>
                            <button onClick={() => handleStatusChange(r.id, r.status, 'rejected')} className="bg-red-50 hover:bg-red-500 text-red-600 hover:text-white border border-red-200 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm cursor-pointer">Reject</button>
                          </>
                        )}
                        {r.status === 'active' && (
                          <button onClick={() => handleStatusChange(r.id, r.status, 'rejected')} className="bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 border border-slate-200 hover:border-red-200 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm cursor-pointer">Suspend</button>
                        )}
                        {r.status === 'rejected' && (
                          <button onClick={() => handleStatusChange(r.id, r.status, 'active')} className="bg-emerald-50 hover:bg-emerald-500 text-emerald-600 hover:text-white border border-emerald-200 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm cursor-pointer">Re-activate</button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Broadcast Announcement Modal */}
      <AnimatePresence>
        {isBroadcastOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white w-full max-w-lg rounded-[2rem] border border-slate-200 shadow-2xl overflow-hidden"
            >
              <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/20">
                    <Megaphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-lg leading-tight">Broadcast Announcement</h3>
                    <p className="text-xs text-slate-500 font-medium">This will notify all restaurants instantly.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsBroadcastOpen(false)}
                  className="p-2 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleGlobalBroadcast} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Scheduled System Maintenance"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary outline-none transition-all text-slate-900 font-semibold"
                    value={broadcastTitle}
                    onChange={(e) => setBroadcastTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Message</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Provide details about updates, policy changes, or system announcements..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary outline-none transition-all text-slate-900 font-medium resize-none"
                    value={broadcastText}
                    onChange={(e) => setBroadcastText(e.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsBroadcastOpen(false)}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={broadcasting}
                    className="px-6 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl font-bold transition-all shadow-md shadow-primary/20 flex items-center gap-2 hover:scale-102 active:scale-98 disabled:opacity-50 cursor-pointer"
                  >
                    {broadcasting ? 'Broadcasting...' : 'Broadcast'}
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Send Direct Message Modal */}
      <AnimatePresence>
        {selectedRestaurantId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white w-full max-w-lg rounded-[2rem] border border-slate-200 shadow-2xl overflow-hidden"
            >
              <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/20">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-lg leading-tight">Send Message</h3>
                    <p className="text-xs text-slate-500 font-medium">To: {restaurants.find(r => r.id === selectedRestaurantId)?.name || 'Restaurant'}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedRestaurantId(null)}
                  className="p-2 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSendNotification} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Subject / Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Document Verification Required"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary outline-none transition-all text-slate-900 font-semibold"
                    value={messageTitle}
                    onChange={(e) => setMessageTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Message</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Write your message here..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary outline-none transition-all text-slate-900 font-medium resize-none"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedRestaurantId(null)}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-xl font-bold transition-all shadow-md shadow-primary/20 flex items-center gap-2 hover:scale-102 active:scale-98 cursor-pointer"
                  >
                    Send Message
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
