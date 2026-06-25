import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { QrCode, ShoppingBag, ArrowRight, Star, Leaf, UtensilsCrossed } from 'lucide-react';
import useStore from '../../store/useStore';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';

export default function Landing() {
  const navigate = useNavigate();
  const { restaurantSlug } = useParams();
  const setTableNumber = useStore(state => state.setTableNumber);
  const currentRestaurant = useStore(state => state.currentRestaurant);
  const [featuredItems, setFeaturedItems] = useState([]);
  
  const { scrollYProgress } = useScroll();
  const yHero = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const opacityHero = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  useEffect(() => {
    if (!currentRestaurant?.id) return;
    const fetchFeatured = async () => {
      try {
        const snap = await getDocs(collection(db, 'restaurants', currentRestaurant.id, 'menu'));
        const menuItems = [];
        snap.forEach(doc => {
          menuItems.push({ id: doc.id, ...doc.data() });
        });
        setFeaturedItems(menuItems.slice(0, 3));
      } catch (err) {
        console.error("Error fetching landing page menu items:", err);
      }
    };
    fetchFeatured();
  }, [currentRestaurant?.id]);

  const handleScanClick = () => {
    const table = prompt("Please enter your Table Number (Simulating QR Scan):");
    if (table) {
      setTableNumber(table);
      navigate(`/${restaurantSlug}/menu?table=${table}`);
    }
  };

  const handleTakeawayClick = () => {
    setTableNumber('Takeaway');
    navigate(`/${restaurantSlug}/menu?table=Takeaway`);
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-900 font-sans selection:bg-primary/30 overflow-x-hidden">
      
      {/* --- HERO SECTION --- */}
      <section className="relative h-screen w-full flex items-center justify-center overflow-hidden">
        
        {/* Parallax Background */}
        <motion.div style={{ y: yHero, opacity: opacityHero }} className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/80 to-[#050505]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
        </motion.div>

        <div className="container relative z-10 mx-auto px-4 lg:px-8 h-full flex flex-col justify-center">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Left Content */}
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="max-w-2xl"
            >
              <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-slate-100 border border-slate-200 backdrop-blur-md mb-8">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary/70 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
                </span>
                <span className="text-sm font-medium tracking-wide text-primary uppercase">Experience the extraordinary</span>
              </div>
              
              <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black tracking-tight leading-[1.05] mb-6">
                Culinary <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-white">
                  Perfection.
                </span>
              </h1>
              
              <p className="text-lg sm:text-xl text-slate-500 font-light mb-10 leading-relaxed max-w-lg">
                Immerse yourself in a world of exquisite flavors. From our kitchen to your table, every dish is a masterpiece waiting to be discovered.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-5">
                <button 
                  onClick={handleScanClick}
                  className="group relative px-8 py-4 bg-primary text-black font-bold rounded-full overflow-hidden transition-all hover:scale-105 shadow-[0_0_40px_-10px_var(--color-primary)]"
                >
                  <div className="absolute inset-0 bg-slate-200 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out" />
                  <span className="relative flex items-center justify-center gap-2">
                    <QrCode className="w-5 h-5" />
                    Dine In - Scan QR
                  </span>
                </button>
                
                <button 
                  onClick={handleTakeawayClick}
                  className="group px-8 py-4 bg-transparent text-slate-900 font-bold rounded-full border border-slate-300 hover:border-primary hover:bg-primary/10 transition-all flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-5 h-5 group-hover:text-primary transition-colors" />
                  Order Takeaway
                </button>
              </div>
            </motion.div>
            
            {/* Right Images & Badges */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
              className="hidden lg:block relative h-[600px]"
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[400px] h-[500px] rounded-[40px] overflow-hidden border border-slate-200 shadow-2xl">
                <img src="https://images.unsplash.com/photo-1544025162-811114215b28?q=80&w=1000" alt="Gourmet Dish" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              </div>
              
              {/* Floating Element 1 */}
              <motion.div 
                animate={{ y: [0, -20, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute left-10 top-20 bg-white/80 backdrop-blur-xl p-5 rounded-3xl border border-slate-200 shadow-2xl flex items-center gap-4"
              >
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                  <Star className="w-6 h-6 text-primary fill-primary" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900">4.9</p>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Top Rated</p>
                </div>
              </motion.div>
              
              {/* Floating Element 2 */}
              <motion.div 
                animate={{ y: [0, 20, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute left-0 bottom-32 bg-white/80 backdrop-blur-xl p-5 rounded-3xl border border-slate-200 shadow-2xl flex items-center gap-4"
              >
                <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center">
                  <Leaf className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <p className="text-xl font-bold text-slate-900">Fresh</p>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Ingredients</p>
                </div>
              </motion.div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* --- FEATURES SECTION --- */}
      <section className="py-32 bg-slate-50 relative z-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "Seamless Ordering", desc: "Scan, browse, and order directly from your phone. No waiting for a waiter.", icon: QrCode },
              { title: "Live Updates", desc: "Watch your order progress from the kitchen to your table in real-time.", icon: UtensilsCrossed },
              { title: "Quick Takeaway", desc: "Order ahead and pick up your favorite meals without standing in line.", icon: ShoppingBag },
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: i * 0.2 }}
                className="group p-8 rounded-3xl bg-slate-50 border border-slate-200 hover:bg-white/[0.04] hover:border-primary/30 transition-all duration-500"
              >
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                  <feature.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-500 leading-relaxed font-light">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- MENU PREVIEW SECTION --- */}
      <section className="py-32 relative z-20 overflow-hidden">
        {/* Abstract Background element */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div className="max-w-2xl">
              <h2 className="text-primary font-bold tracking-widest uppercase mb-3 text-sm">Taste The Magic</h2>
              <h3 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight">Discover our curated selection.</h3>
            </div>
            <button 
              onClick={() => navigate(`/${restaurantSlug}/menu`)}
              className="group flex items-center gap-3 text-slate-900 font-bold hover:text-primary transition-colors"
            >
              View Full Menu 
              <span className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <ArrowRight className="w-5 h-5" />
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredItems.length === 0 ? (
              <div className="col-span-full text-center text-slate-500 py-12 font-medium">
                Our chef is currently drafting the menu. Click "View Full Menu" to see if there are any updates!
              </div>
            ) : (
              featuredItems.map((dish) => (
                <motion.div 
                  key={dish.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="group relative rounded-[2rem] overflow-hidden bg-white border border-slate-200 hover:border-slate-200"
                >
                  <div className="h-[300px] w-full overflow-hidden relative">
                    <img src={dish.image} alt={dish.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-transparent to-transparent opacity-80" />
                    <div className="absolute top-6 right-6 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-slate-200 font-bold text-primary">
                      ₹{(Number(dish.price) || 0).toFixed(2)}
                    </div>
                  </div>
                  <div className="p-8 -mt-6 relative z-10">
                    <h4 className="text-2xl font-bold text-slate-900 mb-2">{dish.name}</h4>
                    <p className="text-slate-500 font-light leading-relaxed truncate">{dish.description}</p>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* --- FOOTER CTA --- */}
      <section className="py-32 relative z-20 border-t border-slate-200 bg-slate-50">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-8">Ready to delight your senses?</h2>
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="px-10 py-5 bg-white text-black font-black rounded-full hover:bg-primary hover:text-slate-900 hover:scale-105 transition-all shadow-xl shadow-white/5"
          >
            Start Your Order
          </button>
          
          <div className="mt-24 pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-sm">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 tracking-widest text-lg">RMS</span>
              <span>&copy; 2026 All rights reserved.</span>
            </div>
            <div className="flex gap-8 font-medium">
              <span className="hover:text-primary cursor-pointer transition-colors">Privacy</span>
              <span className="hover:text-primary cursor-pointer transition-colors">Terms</span>
              <span className="hover:text-primary cursor-pointer transition-colors">Contact</span>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
