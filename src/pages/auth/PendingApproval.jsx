import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import useStore from '../../store/useStore';

export default function PendingApproval() {
  const navigate = useNavigate();
  const { user, setUser } = useStore();

  useEffect(() => {
    if (!user?.uid) return;

    const unsubscribe = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
      if (docSnap.exists()) {
        const userData = docSnap.data();
        if (userData.status === 'active') {
          // Update global store and redirect
          setUser({ ...user, ...userData });
          navigate('/admin');
        }
      }
    });

    return () => unsubscribe();
  }, [user, navigate, setUser]);

  const handleLogout = () => {
    auth.signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 selection:bg-orange-500/30">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, type: "spring" }}
        className="bg-white p-10 md:p-12 rounded-[2.5rem] shadow-2xl shadow-orange-500/10 max-w-lg w-full text-center relative z-10 border border-slate-100"
      >
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="w-24 h-24 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-8 border-4 border-orange-100"
        >
          <Clock className="w-10 h-10 text-orange-500" />
        </motion.div>
        
        <h1 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Account Under Review</h1>
        <p className="text-slate-500 text-lg mb-8 leading-relaxed font-medium">
          Thank you for registering with Zuna! Your restaurant account is currently being verified by our team.
        </p>
        
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 mb-8 text-left">
          <h3 className="font-bold text-slate-800 mb-2">What happens next?</h3>
          <ul className="text-slate-600 text-sm space-y-3 font-medium">
            <li className="flex gap-2"><div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 flex-shrink-0"></div> We will verify your FSSAI and PAN details to ensure compliance.</li>
            <li className="flex gap-2"><div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 flex-shrink-0"></div> This process typically takes 24-48 hours.</li>
            <li className="flex gap-2"><div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 flex-shrink-0"></div> Once approved, you'll gain full access to customize your digital menu and dashboard.</li>
          </ul>
        </div>

        <button 
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 text-slate-500 font-bold hover:text-orange-600 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" /> Return to Homepage
        </button>
      </motion.div>
    </div>
  );
}
