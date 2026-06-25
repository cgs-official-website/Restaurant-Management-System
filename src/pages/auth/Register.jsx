import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { Store, ArrowRight, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialPlan = searchParams.get('plan') || 'basic';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    restaurantName: '',
    address: '',
    fssaiNumber: '',
    gstin: '',
    pan: '',
    plan: initialPlan
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = (e) => {
    e.preventDefault();
    setStep(2);
  };
  const handleBack = () => setStep(1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Create User Auth
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      // 2. Add to Users collection
      await setDoc(doc(db, 'users', user.uid), {
        email: formData.email,
        name: formData.name,
        role: 'admin',
        status: 'pending_approval',
        createdAt: serverTimestamp()
      });

      // 3. Add to Restaurants collection
      const generatedSlug = formData.restaurantName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      
      await setDoc(doc(db, 'restaurants', user.uid), {
        ownerUid: user.uid,
        name: formData.restaurantName,
        address: formData.address,
        fssaiNumber: formData.fssaiNumber,
        gstin: formData.gstin,
        pan: formData.pan,
        plan: formData.plan,
        slug: generatedSlug,
        themeColor: '#f97316', // Default orange-500
        brandLogo: '',
        status: 'pending_approval',
        createdAt: serverTimestamp()
      });

      navigate('/pending-approval');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans selection:bg-orange-500/30">
      
      {/* Left Graphic Section */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-slate-900 items-center justify-center">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-orange-500/20 rounded-full blur-[120px] -z-0 -translate-x-1/3 -translate-y-1/3"></div>
        
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10 text-center px-12"
        >
          <div className="w-24 h-24 bg-white/10 backdrop-blur-xl rounded-3xl mx-auto flex items-center justify-center mb-8 border border-white/20 shadow-2xl p-3.5">
            <img src="/logo.png" alt="Zuna Logo" className="w-full h-full object-contain" />
          </div>
          <h2 className="text-5xl font-black text-white mb-6 leading-tight">Join <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300">Zuna</span> today.</h2>
          <p className="text-xl text-slate-300 font-medium max-w-md mx-auto">Transform your restaurant operations in less than 5 minutes. No credit card required.</p>
          
          <div className="mt-12 space-y-6 max-w-sm mx-auto text-left">
            {[
              "Digital Menus & QR Ordering",
              "Kitchen Display System included",
              "Real-time powerful analytics",
              "100% Indian Tax Compliant"
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + (i * 0.1) }}
                className="flex items-center gap-4 text-slate-200 font-medium text-lg"
              >
                <div className="bg-orange-500/20 p-1.5 rounded-full border border-orange-500/30">
                  <CheckCircle2 className="w-5 h-5 text-orange-400" />
                </div>
                {feature}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right Form Section */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-24 xl:px-32 bg-white relative z-10 shadow-2xl overflow-y-auto py-12">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md mx-auto"
        >
          <Link to="/" className="inline-flex lg:hidden items-center gap-3 mb-12 group">
            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center overflow-hidden p-1 shadow-sm group-hover:scale-105 transition-transform border border-slate-200">
              <img src="/logo.png" alt="Zuna Logo" className="w-full h-full object-contain" />
            </div>
            <span className="text-2xl font-black tracking-tight text-slate-900">Zuna</span>
          </Link>

          {/* Progress Indicators */}
          <div className="flex items-center gap-3 mb-10">
            <div className={`h-2 rounded-full flex-1 transition-colors duration-300 ${step >= 1 ? 'bg-orange-500' : 'bg-slate-200'}`}></div>
            <div className={`h-2 rounded-full flex-1 transition-colors duration-300 ${step >= 2 ? 'bg-orange-500' : 'bg-slate-200'}`}></div>
          </div>

          <h2 className="text-4xl font-black text-slate-900 mb-2">Create Account</h2>
          <p className="text-slate-500 mb-8 font-medium">Step {step} of 2: {step === 1 ? 'Personal details' : 'Restaurant info'}</p>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm font-medium border border-red-100"
            >
              {error}
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.form 
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleNext}
                className="space-y-5"
              >
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
                  <input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all font-medium text-slate-900" placeholder="John Doe" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
                  <input type="email" name="email" required value={formData.email} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all font-medium text-slate-900" placeholder="you@restaurant.com" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
                  <input type="password" name="password" required minLength={6} value={formData.password} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all font-medium text-slate-900" placeholder="••••••••" />
                </div>
                
                <button type="submit" className="w-full bg-slate-900 text-white p-4 rounded-xl font-bold hover:bg-slate-800 transition-all mt-6 flex justify-center items-center gap-2 shadow-lg hover:-translate-y-0.5">
                  Continue to Restaurant Info <ArrowRight className="w-5 h-5" />
                </button>
              </motion.form>
            )}

            {step === 2 && (
              <motion.form 
                key="step2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Restaurant Name</label>
                  <input type="text" name="restaurantName" required value={formData.restaurantName} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all font-medium text-slate-900" placeholder="The Great Cafe" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Full Address</label>
                  <textarea name="address" required value={formData.address} onChange={handleChange} rows="2" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all font-medium text-slate-900" placeholder="123 Food Street, City, State, PIN" />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">FSSAI License No.</label>
                    <input type="text" name="fssaiNumber" required value={formData.fssaiNumber} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all font-medium text-slate-900" placeholder="14-digit number" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">PAN</label>
                    <input type="text" name="pan" required value={formData.pan} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all font-medium text-slate-900" placeholder="ABCDE1234F" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">GSTIN (Optional)</label>
                    <input type="text" name="gstin" value={formData.gstin} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all font-medium text-slate-900" placeholder="22AAAAA0000A1Z5" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Subscription Plan</label>
                  <select name="plan" value={formData.plan} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all font-bold text-slate-900 cursor-pointer">
                    <option value="basic">Basic Plan (Free Trial)</option>
                    <option value="pro">Pro Plan (₹1,999/mo)</option>
                    <option value="premium">Premium Plan (₹4,999/mo)</option>
                  </select>
                </div>
                
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={handleBack} className="w-1/3 bg-slate-100 text-slate-700 p-4 rounded-xl font-bold hover:bg-slate-200 transition-all flex justify-center items-center">
                    <ArrowLeft className="w-5 h-5 mr-1" /> Back
                  </button>
                  <button type="submit" disabled={loading} className="w-2/3 bg-orange-500 text-white p-4 rounded-xl font-bold hover:bg-orange-600 transition-all disabled:opacity-50 flex justify-center items-center gap-2 shadow-lg shadow-orange-500/30 hover:-translate-y-0.5">
                    {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Registering...</> : 'Complete Registration'}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="mt-10 text-center text-slate-600 font-medium">
            Already have an account? <Link to="/login" className="text-orange-600 font-bold hover:underline">Sign in instead</Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
