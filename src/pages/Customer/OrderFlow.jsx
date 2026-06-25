import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import useStore from '../../store/useStore';
import { doc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { motion } from 'framer-motion';
import { Utensils, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';

export default function OrderFlow() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { restaurantSlug } = useParams();
  const table = searchParams.get('table');

  const [restaurantName, setRestaurantName] = useState('');
  const [restaurantId, setRestaurantId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    mobile: ''
  });

  const { setCurrentOrder, setTableNumber } = useStore();

  useEffect(() => {
    if (!restaurantSlug || !table) {
      setError("Invalid QR Code link. Missing restaurant or table info.");
      setLoading(false);
      return;
    }

    const fetchRestaurant = async () => {
      try {
        const q = query(collection(db, 'restaurants'), where('slug', '==', restaurantSlug));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          const rDoc = querySnapshot.docs[0];
          if (rDoc.data().status === 'active') {
            setRestaurantName(rDoc.data().name);
            setRestaurantId(rDoc.id);
          } else {
            setError("Restaurant is not active or does not exist.");
          }
        } else {
          setError("Restaurant does not exist.");
        }
      } catch (err) {
        setError("Error fetching restaurant details.");
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurant();
  }, [restaurantSlug, table]);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Save to store
    setCurrentOrder({
      customerName: formData.name,
      customerMobile: formData.mobile,
      restaurantId,
      table
    });
    setTableNumber(table);
    // Navigate to menu
    navigate(`/${restaurantSlug}/menu`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] text-slate-500 space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="font-medium tracking-wide">Loading table details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto mt-20 bg-white p-8 rounded-[2rem] border border-red-500/20 text-center shadow-2xl"
      >
        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-4">Oops!</h2>
        <p className="text-slate-500 font-medium">{error}</p>
        <button 
          onClick={() => navigate('/')}
          className="mt-8 px-6 py-3 bg-slate-100 hover:bg-slate-100 text-slate-900 rounded-xl font-bold transition-colors"
        >
          Go to Homepage
        </button>
      </motion.div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 flex items-center justify-center min-h-[80vh]">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="max-w-md w-full bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/20 rounded-full blur-[80px] pointer-events-none"></div>
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner border border-primary/20">
              <Utensils className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{restaurantName}</h1>
            <div className="inline-flex items-center gap-2 mt-4 px-4 py-1.5 bg-primary/10 rounded-full border border-primary/20">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              <p className="text-primary font-bold text-sm tracking-widest uppercase">Table {table}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-600 mb-2">Your Name</label>
              <input 
                type="text" 
                required 
                value={formData.name} 
                onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                className="w-full bg-slate-100 text-slate-900 px-5 py-4 rounded-2xl border border-slate-200 focus:border-primary focus:bg-slate-100 outline-none transition-all font-medium" 
                placeholder="Enter your name"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-600 mb-2">Mobile Number</label>
              <input 
                type="tel" 
                required 
                value={formData.mobile} 
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })} 
                className="w-full bg-slate-100 text-slate-900 px-5 py-4 rounded-2xl border border-slate-200 focus:border-primary focus:bg-slate-100 outline-none transition-all font-medium" 
                placeholder="10-digit mobile number"
              />
            </div>

            <button 
              type="submit" 
              className="w-full bg-primary hover:bg-primary-hover text-white font-black py-4 rounded-2xl mt-8 transition-all flex justify-center items-center gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 group hover:-translate-y-0.5"
            >
              View Menu & Order <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
