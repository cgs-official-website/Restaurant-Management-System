import { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './Dashboard';
import ManageMenu from './ManageMenu';
import ManageOrders from './ManageOrders';
import ManageTables from './ManageTables';
import Billing from './Billing';
import SettingsPage from './Settings';
import { LayoutDashboard, UtensilsCrossed, Receipt, Settings, Menu, X, QrCode, FileText, Store, LogOut, Bell, Search, RefreshCw } from 'lucide-react';
import { doc, getDoc, collection, query, orderBy, limit, onSnapshot, writeBatch, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { signOut } from 'firebase/auth';
import useStore from '../../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminLayout() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const user = useStore((state) => state.user);
  const restaurantProfile = useStore((state) => state.restaurantProfile);
  const setRestaurantProfile = useStore((state) => state.setRestaurantProfile);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout Error:", err);
    }
  };

  useEffect(() => {
    if (!user?.uid) return;
    const fetchProfile = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'restaurants', user.uid));
        if (docSnap.exists()) {
          setRestaurantProfile({ id: user.uid, ...docSnap.data() });
        }
      } catch (err) {
        console.error("Error fetching restaurant profile:", err);
      }
    };
    fetchProfile();
  }, [user?.uid, setRestaurantProfile]);

  useEffect(() => {
    if (restaurantProfile?.name) {
      document.title = `${restaurantProfile.name} | Admin`;
    } else {
      document.title = "Zuna Admin";
    }
  }, [restaurantProfile?.name]);

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isSearchMobileOpen, setIsSearchMobileOpen] = useState(false);
  const notificationsRef = useRef([]);

  const adminSearchQuery = useStore((state) => state.adminSearchQuery);
  const setAdminSearchQuery = useStore((state) => state.setAdminSearchQuery);
  const triggerRefresh = useStore((state) => state.triggerRefresh);

  const playNotificationSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.12); // E5
      
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch (e) {
      console.error("Audio Context error:", e);
    }
  };

  useEffect(() => {
    if (!user?.uid) return;

    const notifRef = collection(db, 'restaurants', user.uid, 'notifications');
    const q = query(notifRef, orderBy('createdAt', 'desc'), limit(15));

    let isInitialLoad = true;

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      let unread = 0;
      snapshot.forEach((doc) => {
        const data = doc.data();
        list.push({ id: doc.id, ...data });
        if (!data.read) unread++;
      });

      if (!isInitialLoad) {
        const hasNewUnread = list.some(item => !item.read && !notificationsRef.current.some(existing => existing.id === item.id));
        if (hasNewUnread) {
          playNotificationSound();
        }
      }

      notificationsRef.current = list;
      setNotifications(list);
      setUnreadCount(unread);
      isInitialLoad = false;
    });

    return () => unsubscribe();
  }, [user?.uid]);

  const markAllAsRead = async () => {
    if (!user?.uid) return;
    try {
      const batch = writeBatch(db);
      notifications.forEach((notif) => {
        if (!notif.read) {
          const docRef = doc(db, 'restaurants', user.uid, 'notifications', notif.id);
          batch.update(docRef, { read: true });
        }
      });
      await batch.commit();
    } catch (err) {
      console.error("Error marking notifications as read:", err);
    }
  };

  const deleteNotification = async (id) => {
    if (!user?.uid) return;
    try {
      await deleteDoc(doc(db, 'restaurants', user.uid, 'notifications', id));
    } catch (err) {
      console.error("Error deleting notification:", err);
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Menu', path: '/admin/menu', icon: UtensilsCrossed },
    { name: 'Orders', path: '/admin/orders', icon: Receipt },
    { name: 'Tables & QR', path: '/admin/tables', icon: QrCode },
    { name: 'Billing', path: '/admin/billing', icon: FileText },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 selection:bg-primary/30">
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden" 
          onClick={closeMobileMenu}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 w-64 bg-slate-50 border-r border-slate-200 shadow-2xl flex flex-col z-50 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-3 group">
            <img src="/logo.png" alt="Zuna Logo" className="w-10 h-10 object-contain rounded-xl transition-transform group-hover:scale-105" />
            <span className="text-2xl font-black tracking-tight text-slate-900">Zuna</span>
          </Link>
          <button className="md:hidden text-slate-500 hover:text-slate-900 transition-colors" onClick={closeMobileMenu}>
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Rounded Restaurant Card matching user's design */}
        {restaurantProfile && (
          <div className="px-4 pt-4 pb-2">
            <div className="bg-slate-100/70 border border-slate-200/80 rounded-3xl p-3.5 shadow-sm flex items-center gap-3">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-md shadow-slate-200/50 border border-slate-200/40 shrink-0 overflow-hidden p-1.5">
                <img src={restaurantProfile.brandLogo || "/logo.png"} alt="Logo" className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-slate-900 font-black text-[13px] leading-tight truncate">
                  {restaurantProfile.name || 'My Restaurant'}
                </span>
                <span className="text-slate-400 font-bold text-[9px] tracking-wider uppercase mt-1">
                  RESTAURANT ADMIN
                </span>
              </div>
            </div>
          </div>
        )}

        <nav className="flex-grow p-4 space-y-2 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={closeMobileMenu}
                className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all font-bold ${
                  isActive 
                    ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-200">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-4 px-4 py-3.5 w-full rounded-2xl text-red-500 hover:bg-red-50 hover:text-red-600 transition-all font-bold"
          >
            <LogOut className="w-5 h-5 text-red-500" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden bg-slate-50">
        {/* Top Responsive Navbar */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-20 flex items-center justify-between shrink-0 relative z-30">
          <AnimatePresence mode="wait">
            {isSearchMobileOpen ? (
              <motion.div 
                key="search-active"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute inset-0 bg-white px-4 flex items-center gap-3 z-50"
              >
                <button 
                  onClick={() => {
                    setIsSearchMobileOpen(false);
                    setAdminSearchQuery('');
                  }}
                  className="p-2.5 text-slate-500 hover:text-slate-900 rounded-2xl transition-colors cursor-pointer"
                >
                  <X className="w-6 h-6" />
                </button>
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input 
                    type="text"
                    autoFocus
                    placeholder="Search active view..."
                    value={adminSearchQuery}
                    onChange={(e) => setAdminSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-2xl bg-slate-100 border border-transparent focus:bg-white focus:border-primary/50 text-slate-900 outline-none transition-all text-sm font-semibold"
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="nav-normal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-between w-full h-full"
              >
                {/* Mobile hamburger & brand / Desktop title */}
                <div className="flex items-center gap-3 sm:gap-4">
                  <button 
                    className="p-2 text-slate-500 hover:bg-slate-50 rounded-xl transition-colors md:hidden cursor-pointer"
                    onClick={() => setIsMobileMenuOpen(true)}
                  >
                    <Menu className="w-6 h-6" />
                  </button>
                  <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center overflow-hidden border border-slate-200 md:hidden shadow-sm shrink-0 p-1">
                    <img src={restaurantProfile?.brandLogo || "/logo.png"} alt="Logo" className="w-full h-full object-contain" />
                  </div>
                </div>

                {/* Search bar, Refresh, Notification, Profile */}
                <div className="flex items-center gap-1.5 sm:gap-3 md:gap-4 flex-1 justify-end max-w-xl">
                  {/* Search Bar (Only shown on pages with search lists) */}
                  {['/admin/menu', '/admin/orders', '/admin/tables', '/admin/billing', '/admin'].some(path => location.pathname === path || (path !== '/admin' && location.pathname.startsWith(path))) && (
                    <>
                      {/* Desktop search input */}
                      <div className="hidden md:block relative flex-1 max-w-[280px]">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input 
                          type="text"
                          placeholder="Search active view..."
                          value={adminSearchQuery}
                          onChange={(e) => setAdminSearchQuery(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-100 border border-transparent focus:bg-white focus:border-primary/50 text-slate-900 outline-none transition-all text-xs font-semibold"
                        />
                      </div>
                      
                      {/* Mobile search trigger button */}
                      <button 
                        onClick={() => setIsSearchMobileOpen(true)}
                        className="p-2.5 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-2xl transition-all md:hidden cursor-pointer"
                        title="Search"
                      >
                        <Search className="w-5 h-5" />
                      </button>
                    </>
                  )}

                  {/* Refresh button */}
                  <button 
                    onClick={triggerRefresh}
                    className="p-2.5 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-2xl transition-all cursor-pointer"
                    title="Refresh Data"
                  >
                    <RefreshCw className="w-5 h-5" />
                  </button>

                  {/* Notification bell and badge */}
                  <div className="relative">
                    <button 
                      onClick={() => setIsNotifOpen(!isNotifOpen)}
                      className="p-2.5 text-slate-500 hover:text-primary hover:bg-primary/10 rounded-2xl transition-all relative cursor-pointer"
                    >
                      <Bell className="w-5 h-5" />
                      {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-[9px] font-black text-white rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                          {unreadCount}
                        </span>
                      )}
                    </button>

                    {/* Notification dropdown */}
                    <AnimatePresence>
                      {isNotifOpen && (
                        <>
                          <div className="fixed inset-0 z-40" onClick={() => setIsNotifOpen(false)} />
                          <motion.div 
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="fixed md:absolute top-24 md:top-auto left-4 right-4 md:left-auto md:right-0 mt-3 w-auto md:w-80 max-w-md md:max-w-none mx-auto md:mx-0 bg-white border border-slate-200 rounded-3xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[360px] sm:max-h-[400px] text-slate-800"
                          >
                            <div className="p-4 sm:p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                              <span className="font-black text-slate-950 text-base">Notifications</span>
                              <div className="flex items-center gap-3">
                                {unreadCount > 0 && (
                                  <button 
                                    onClick={markAllAsRead}
                                    className="text-xs text-primary font-bold hover:underline cursor-pointer"
                                  >
                                    Mark all as read
                                  </button>
                                )}
                                <button 
                                  onClick={() => setIsNotifOpen(false)}
                                  className="p-1 text-slate-400 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-all cursor-pointer"
                                  title="Close Notifications"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                            <div className="overflow-y-auto flex-1 custom-scrollbar divide-y divide-slate-100">
                              {notifications.length === 0 ? (
                                <div className="p-8 text-center text-slate-400 text-sm font-medium">
                                  No notifications yet
                                </div>
                              ) : (
                                notifications.map((notif) => (
                                  <div 
                                    key={notif.id} 
                                    className={`p-4.5 transition-colors text-left flex items-start gap-3.5 relative group ${notif.read ? 'bg-white' : 'bg-primary/5'}`}
                                  >
                                    <div className="mt-1 shrink-0">
                                      {notif.type === 'order' ? (
                                        <div className="p-2 bg-primary/10 rounded-xl text-primary"><Receipt className="w-4 h-4" /></div>
                                      ) : (
                                        <div className="p-2 bg-slate-100 rounded-xl text-slate-600"><Store className="w-4 h-4" /></div>
                                      )}
                                    </div>
                                    <div className="flex-1 min-w-0 pr-6">
                                      <p className="text-xs font-bold text-slate-950 truncate">{notif.title}</p>
                                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{notif.message}</p>
                                      <p className="text-[10px] text-slate-400 font-bold mt-2">
                                        {notif.createdAt ? new Date(notif.createdAt.toDate ? notif.createdAt.toDate() : notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                      </p>
                                    </div>
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        deleteNotification(notif.id);
                                      }}
                                      className="absolute top-4 right-4 p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                      title="Delete Notification"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ))
                              )}
                            </div>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Profile Avatar */}
                  <div className="flex items-center border-l border-slate-200 pl-3 md:pl-4">
                    <Link to="/admin/settings" className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center shadow-inner overflow-hidden border border-slate-200 hover:border-primary/50 transition-all shrink-0 p-1.5">
                      <img src={restaurantProfile?.brandLogo || "/logo.png"} alt="Logo" className="w-full h-full object-contain" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <div className="flex-1 overflow-auto p-4 sm:p-8 lg:p-10 custom-scrollbar">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/menu" element={<ManageMenu />} />
            <Route path="/orders" element={<ManageOrders />} />
            <Route path="/tables" element={<ManageTables />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
