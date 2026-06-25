import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { motion } from 'framer-motion';
import { Store, ArrowRight, Loader2 } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
      
      // Fetch user role
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        if (userData.role === 'superadmin') {
          navigate('/superadmin');
        } else if (userData.role === 'admin') {
          if (userData.status === 'active') {
            navigate('/admin');
          } else {
            navigate('/pending-approval');
          }
        } else if (userData.role === 'chef') {
          navigate('/kitchen');
        } else {
          navigate('/');
        }
      } else {
        setError("User profile not found.");
      }
    } catch (err) {
      console.error("Login Error:", err);
      setError("Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans selection:bg-orange-500/30">
      {/* Left Form Section */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-24 xl:px-32 bg-white relative z-10 shadow-2xl">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm mx-auto"
        >
          <Link to="/" className="inline-flex items-center gap-3 mb-12 group">
            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center overflow-hidden p-1 shadow-sm group-hover:scale-105 transition-transform border border-slate-200">
              <img src="/logo.png" alt="Zuna Logo" className="w-full h-full object-contain" />
            </div>
            <span className="text-2xl font-black tracking-tight text-slate-900">Zuna</span>
          </Link>

          <h2 className="text-4xl font-black text-slate-900 mb-2">Welcome back</h2>
          <p className="text-slate-500 mb-8 font-medium">Please enter your details to sign in.</p>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm font-medium border border-red-100 flex items-center gap-2"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Email address</label>
              <input 
                type="email" 
                name="email" 
                required 
                value={formData.email} 
                onChange={handleChange} 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all font-medium text-slate-900" 
                placeholder="you@restaurant.com"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-bold text-slate-700">Password</label>
                <a href="#" className="text-sm font-bold text-orange-600 hover:text-orange-500">Forgot password?</a>
              </div>
              <input 
                type="password" 
                name="password" 
                required 
                value={formData.password} 
                onChange={handleChange} 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all font-medium text-slate-900" 
                placeholder="••••••••"
              />
            </div>
            
            <button 
              type="submit" 
              disabled={loading} 
              className="w-full bg-orange-500 text-white p-4 rounded-xl font-bold hover:bg-orange-600 transition-all disabled:opacity-50 mt-4 flex justify-center items-center gap-2 shadow-lg shadow-orange-500/30 hover:shadow-orange-500/40 hover:-translate-y-0.5"
            >
              {loading ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Signing in...</>
              ) : (
                <>Sign in <ArrowRight className="w-5 h-5" /></>
              )}
            </button>
          </form>

          <div className="mt-10 text-center text-slate-600 font-medium">
            Don't have an account? <Link to="/register" className="text-orange-600 font-bold hover:underline">Register your restaurant</Link>
          </div>
        </motion.div>
      </div>

      {/* Right Graphic Section */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-slate-900 items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-[#111] to-orange-900/40 z-0"></div>
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-orange-500/20 rounded-full blur-[120px] -z-0 translate-x-1/3 -translate-y-1/3"></div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10 text-center px-12"
        >
          <div className="w-24 h-24 bg-white/10 backdrop-blur-xl rounded-3xl mx-auto flex items-center justify-center mb-8 border border-white/20 shadow-2xl">
            <Store className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-5xl font-black text-white mb-6 leading-tight">Manage your restaurant <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300">from anywhere.</span></h2>
          <p className="text-xl text-slate-300 font-medium max-w-lg mx-auto">Access real-time analytics, kitchen displays, and digital menus all in one powerful dashboard.</p>
        </motion.div>

        {/* Floating decorative elements */}
        <motion.div 
          animate={{ y: [-20, 20, -20], rotate: [0, 5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/4 w-32 h-32 bg-orange-500/10 rounded-2xl border border-white/10 backdrop-blur-sm transform -rotate-12"
        />
        <motion.div 
          animate={{ y: [20, -20, 20], rotate: [0, -5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-purple-500/10 rounded-[3rem] border border-white/10 backdrop-blur-sm transform rotate-12"
        />
      </div>
    </div>
  );
}
