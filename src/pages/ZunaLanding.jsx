import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Store, QrCode, Smartphone, BarChart3, ChevronRight, CheckCircle2, Check, Sun, Moon, ArrowRight, Zap, Shield, Users } from 'lucide-react';

export default function ZunaLanding() {
  const navigate = useNavigate();
  useEffect(() => {
    document.title = "Zuna | RMS";
  }, []);

  const [isDark, setIsDark] = useState(false);
  const { scrollYProgress } = useScroll();
  const yBg = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

  // Floating animation variants
  const floatingAnimation = {
    initial: { y: 0 },
    animate: {
      y: [-10, 10, -10],
      transition: {
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariant = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  // Toggle theme handler
  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  const features = [
    { title: "Digital Menus", desc: "Create stunning QR-code menus that update instantly. No more printing costs.", icon: QrCode, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "Table Ordering", desc: "Customers order and pay directly from their phones, reducing wait times.", icon: Smartphone, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { title: "Kitchen Display", desc: "Real-time order syncing to your kitchen. Keep your chefs organized and efficient.", icon: Store, color: "text-orange-500", bg: "bg-orange-500/10" },
    { title: "Analytics", desc: "Track sales, popular items, and customer trends with powerful insights.", icon: BarChart3, color: "text-purple-500", bg: "bg-purple-500/10" }
  ];

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="bg-slate-50 dark:bg-[#050505] min-h-screen text-slate-900 dark:text-white selection:bg-orange-500/30 overflow-x-hidden font-sans transition-colors duration-500">
        
        {/* Header */}
        <motion.header 
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed top-0 left-0 right-0 z-50 bg-slate-50/80 dark:bg-[#050505]/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/5 transition-colors duration-500"
        >
          <div className="container mx-auto px-6 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3 group cursor-pointer" onClick={() => window.scrollTo(0,0)}>
              <div className="w-10 h-10 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl flex items-center justify-center overflow-hidden p-1 shadow-sm">
                <img src="/logo.png" alt="Zuna Logo" className="w-full h-full object-contain transition-transform group-hover:scale-105" />
              </div>
              <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Zuna</span>
            </div>
            <div className="flex items-center gap-6">
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleTheme}
                className="relative p-2 text-slate-600 dark:text-slate-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors rounded-full bg-slate-200/50 dark:bg-white/5"
                aria-label="Toggle Theme"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isDark ? (
                    <motion.div key="sun" initial={{ opacity: 0, rotate: -90 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 90 }} transition={{ duration: 0.2 }}>
                      <Sun className="w-5 h-5" />
                    </motion.div>
                  ) : (
                    <motion.div key="moon" initial={{ opacity: 0, rotate: 90 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: -90 }} transition={{ duration: 0.2 }}>
                      <Moon className="w-5 h-5" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
              <Link to="/login" className="text-slate-600 dark:text-slate-300 hover:text-orange-500 dark:hover:text-orange-400 font-bold transition-colors hidden sm:block">Log In</Link>
              <Link to="/register">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-slate-900 dark:bg-white text-white dark:text-black px-6 py-2.5 rounded-full font-bold hover:bg-orange-500 dark:hover:bg-orange-500 dark:hover:text-white transition-all shadow-lg hover:shadow-orange-500/25"
                >
                  Get Started
                </motion.button>
              </Link>
            </div>
          </div>
        </motion.header>

        {/* Hero Section */}
        <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden min-h-[90vh] flex items-center">
          <motion.div 
            style={{ y: yBg }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-orange-500/10 dark:bg-orange-600/10 rounded-full blur-[120px] -z-10" 
          />
          
          <div className="container mx-auto px-6 relative z-10">
            <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-8">
              
              {/* Hero Text */}
              <motion.div 
                variants={staggerContainer}
                initial="hidden"
                animate="show"
                className="flex-1 text-center lg:text-left pt-10 lg:pt-0"
              >
                <motion.div variants={itemVariant} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-600 dark:text-orange-400 text-sm font-bold mb-8 shadow-sm">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                  </span>
                  Version 2.0 is now live
                </motion.div>
                
                <motion.h1 variants={itemVariant} className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.05] mb-8 text-slate-900 dark:text-white">
                  Run your <br className="hidden md:block"/>
                  restaurant <br className="hidden md:block"/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500">
                    on autopilot.
                  </span>
                </motion.h1>
                
                <motion.p variants={itemVariant} className="text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-xl mx-auto lg:mx-0 font-medium dark:font-light leading-relaxed">
                  Zuna gives you everything you need to manage orders, digital menus, and your kitchen seamlessly in one incredibly fast platform.
                </motion.p>
                
                <motion.div variants={itemVariant} className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                  <Link to="/register" className="w-full sm:w-auto">
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-full transition-all flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(249,115,22,0.4)] hover:shadow-[0_0_40px_rgba(249,115,22,0.6)] group"
                    >
                      Start Free Trial 
                      <motion.span className="group-hover:translate-x-1 transition-transform">
                        <ArrowRight className="w-5 h-5" />
                      </motion.span>
                    </motion.button>
                  </Link>
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                    <Shield className="w-4 h-4 text-emerald-500" /> No credit card required
                  </div>
                </motion.div>
              </motion.div>

              {/* Floating UI Elements Right Side */}
              <div className="flex-1 relative w-full h-[500px] hidden lg:block perspective-1000">
                {/* Main Dashboard Card */}
                <motion.div 
                  variants={floatingAnimation}
                  initial="initial"
                  animate="animate"
                  className="absolute top-10 right-10 w-80 bg-white dark:bg-[#111] rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-white/10 z-20"
                >
                  <div className="flex justify-between items-center mb-6">
                    <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-orange-500" />
                    </div>
                    <span className="text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full text-xs font-bold">+24% Today</span>
                  </div>
                  <div className="space-y-4">
                    <div className="h-4 w-1/2 bg-slate-100 dark:bg-white/5 rounded-full"></div>
                    <div className="h-8 w-3/4 bg-slate-200 dark:bg-white/10 rounded-full"></div>
                    <div className="flex items-end gap-2 h-20 pt-4">
                      {[40, 70, 45, 90, 65, 100, 80].map((h, i) => (
                        <motion.div 
                          key={i} 
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{ duration: 1, delay: 0.5 + (i * 0.1) }}
                          className="flex-1 bg-gradient-to-t from-orange-500 to-amber-400 rounded-t-sm"
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>

                {/* Floating Notification */}
                <motion.div 
                  animate={{ y: [-15, 15, -15] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute bottom-20 right-4 w-64 bg-white dark:bg-[#1a1a1a] rounded-2xl p-4 shadow-xl border border-slate-200 dark:border-white/10 z-30 flex items-center gap-4"
                >
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-slate-900 dark:text-white font-bold text-sm">New Order #402</p>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">Table 4 • ₹1,250</p>
                  </div>
                </motion.div>

                {/* Floating QR Card */}
                <motion.div 
                  animate={{ y: [10, -10, 10] }}
                  transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  className="absolute top-40 -left-10 w-48 bg-white dark:bg-[#111] rounded-3xl p-5 shadow-2xl border border-slate-200 dark:border-white/10 z-10 text-center"
                >
                  <div className="w-full aspect-square bg-slate-100 dark:bg-white/5 rounded-2xl mb-4 p-3 border border-slate-200 dark:border-white/5 flex items-center justify-center">
                    <QrCode className="w-full h-full text-slate-800 dark:text-white" />
                  </div>
                  <p className="font-bold text-slate-900 dark:text-white text-sm">Scan to Order</p>
                  <p className="text-xs text-orange-500 font-medium mt-1">zuna.com/your-cafe</p>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-32 bg-white dark:bg-[#0a0a0a] border-y border-slate-200 dark:border-white/5 relative z-10 transition-colors duration-500">
          <div className="container mx-auto px-6">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              className="text-center mb-20"
            >
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white mb-6">Built for modern dining</h2>
              <p className="text-slate-600 dark:text-slate-400 text-xl font-medium dark:font-light max-w-2xl mx-auto">Increase your revenue, streamline your kitchen, and delight your customers with powerful tools.</p>
            </motion.div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: idx * 0.15, type: "spring", stiffness: 100 }}
                  whileHover={{ y: -10, scale: 1.02 }}
                  className="bg-slate-50 dark:bg-[#111] border border-slate-200 dark:border-white/5 rounded-[2rem] p-8 hover:border-orange-500/50 dark:hover:border-orange-500/30 hover:shadow-2xl hover:shadow-orange-500/10 dark:hover:shadow-orange-500/5 transition-all group"
                >
                  <div className={`w-16 h-16 ${feature.bg} rounded-2xl flex items-center justify-center mb-8 shadow-inner dark:shadow-none group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className={`w-8 h-8 ${feature.color}`} />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">{feature.title}</h3>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-normal dark:font-light text-lg">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Customization Preview */}
        <section className="py-32 relative overflow-hidden bg-slate-50 dark:bg-[#050505] transition-colors duration-500">
          <div className="container mx-auto px-6">
            <div className="flex flex-col lg:flex-row items-center gap-20">
              <motion.div 
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex-1 lg:pr-10"
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-sm font-bold mb-6">
                  <Zap className="w-4 h-4" /> Instant Setup
                </div>
                <h2 className="text-5xl md:text-6xl font-black text-slate-900 dark:text-white mb-8 tracking-tight">Your brand, <br/>your colors.</h2>
                <p className="text-xl text-slate-600 dark:text-slate-400 mb-10 font-medium dark:font-light leading-relaxed">
                  Zuna isn't just a platform; it's an extension of your restaurant. Customize your digital menu's environment to match your unique brand identity perfectly.
                </p>
                
                <ul className="space-y-6">
                  {[
                    "Unique dedicated URL (zuna.com/your-brand)",
                    "Custom brand colors, logos, and themes",
                    "Secure, isolated multi-vendor architecture",
                    "Instant deployment with zero coding"
                  ].map((item, i) => (
                    <motion.li 
                      key={i} 
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.2 + (i * 0.1) }}
                      className="flex items-center gap-4 text-slate-700 dark:text-slate-300 font-bold dark:font-medium text-lg"
                    >
                      <div className="bg-orange-500/20 p-1 rounded-full">
                        <CheckCircle2 className="w-6 h-6 text-orange-500 flex-shrink-0" />
                      </div>
                      {item}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className="flex-1 relative w-full max-w-lg mx-auto perspective-1000"
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-orange-400 to-yellow-400 dark:from-orange-500 dark:to-purple-500 rounded-[3rem] blur-3xl opacity-20 animate-pulse"></div>
                <motion.div 
                  whileHover={{ rotateY: 5, rotateX: 5 }}
                  className="bg-white dark:bg-[#111] border-[8px] border-slate-200 dark:border-white/10 rounded-[3rem] p-6 shadow-2xl relative z-10 aspect-[9/18] overflow-hidden flex flex-col transition-colors duration-500"
                >
                  <div className="absolute top-0 w-full h-40 bg-gradient-to-b from-orange-500/20 dark:from-orange-500/30 to-transparent"></div>
                  
                  {/* Mock Phone Notch */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-200 dark:bg-white/10 rounded-b-2xl"></div>

                  <div className="mt-8 flex items-center justify-between mb-8 relative z-10">
                    <div className="w-12 h-12 bg-orange-500 dark:bg-orange-600 rounded-full shadow-lg shadow-orange-500/40"></div>
                    <div className="w-8 h-8 bg-slate-100 dark:bg-white/10 rounded-full flex items-center justify-center">
                      <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
                    </div>
                  </div>
                  
                  <div className="w-2/3 h-6 bg-slate-100 dark:bg-white/10 rounded-full mb-2"></div>
                  <div className="w-1/3 h-4 bg-slate-50 dark:bg-white/5 rounded-full mb-10"></div>
                  
                  <div className="w-full space-y-4 flex-grow relative z-10">
                    <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity }} className="w-full h-32 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5"></motion.div>
                    <div className="w-full h-32 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5"></div>
                  </div>

                  <div className="w-full h-16 mt-4 bg-orange-500 rounded-2xl flex items-center justify-center text-white font-bold shadow-lg shadow-orange-500/30">
                    Place Order
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-32 bg-white dark:bg-[#050505] relative z-10 border-t border-slate-200 dark:border-white/5 transition-colors duration-500" id="pricing">
          <div className="container mx-auto px-6">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-20"
            >
              <h2 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white mb-6">Simple, transparent pricing</h2>
              <p className="text-slate-600 dark:text-slate-400 text-xl font-medium dark:font-normal max-w-2xl mx-auto">Choose the perfect plan to scale your restaurant's operations.</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto lg:items-center">
              {/* Basic Plan */}
              <motion.div 
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
                className="bg-slate-50 dark:bg-[#111] border border-slate-200 dark:border-white/5 rounded-3xl p-10 flex flex-col hover:border-orange-500/30 hover:shadow-xl dark:hover:shadow-none transition-all"
              >
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Basic</h3>
                <p className="text-slate-500 dark:text-slate-400 mb-8">Perfect for small cafes and startups.</p>
                <div className="mb-8">
                  <span className="text-5xl font-black text-slate-900 dark:text-white">Free</span>
                  <span className="text-slate-500 dark:text-slate-400 font-medium">/trial</span>
                </div>
                <ul className="space-y-5 mb-10 flex-grow">
                  <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium dark:font-normal"><Check className="w-5 h-5 text-orange-500" /> Digital QR Menu</li>
                  <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium dark:font-normal"><Check className="w-5 h-5 text-orange-500" /> Basic Order Management</li>
                  <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium dark:font-normal"><Check className="w-5 h-5 text-orange-500" /> Up to 10 Tables</li>
                </ul>
                <Link to="/register?plan=basic" className="w-full py-4 text-center rounded-2xl font-bold text-slate-900 dark:text-white bg-white dark:bg-white/10 border border-slate-200 dark:border-transparent hover:bg-slate-100 dark:hover:bg-white/20 transition-colors shadow-sm dark:shadow-none">Choose Basic</Link>
              </motion.div>

              {/* Pro Plan */}
              <motion.div 
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
                className="bg-gradient-to-b from-orange-50 to-white dark:from-orange-900/40 dark:to-[#111] border-2 border-orange-500 rounded-[2.5rem] p-10 flex flex-col relative shadow-2xl shadow-orange-500/20 dark:shadow-[0_0_50px_rgba(249,115,22,0.15)] z-10"
              >
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-orange-500 text-white px-6 py-2 rounded-full text-sm font-bold tracking-widest uppercase shadow-lg">Most Popular</div>
                <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Pro</h3>
                <p className="text-orange-700 dark:text-orange-200 mb-8 font-medium dark:font-normal">For growing restaurants needing more power.</p>
                <div className="mb-8">
                  <span className="text-6xl font-black text-slate-900 dark:text-white">₹1,999</span>
                  <span className="text-slate-500 dark:text-orange-200 font-medium">/month</span>
                </div>
                <ul className="space-y-5 mb-10 flex-grow">
                  <li className="flex items-center gap-3 text-slate-800 dark:text-white font-bold dark:font-medium"><Check className="w-6 h-6 text-orange-500" /> Everything in Basic</li>
                  <li className="flex items-center gap-3 text-slate-800 dark:text-white font-medium dark:font-normal"><Check className="w-5 h-5 text-orange-500" /> Unlimited Tables</li>
                  <li className="flex items-center gap-3 text-slate-800 dark:text-white font-medium dark:font-normal"><Check className="w-5 h-5 text-orange-500" /> Kitchen Display System</li>
                  <li className="flex items-center gap-3 text-slate-800 dark:text-white font-medium dark:font-normal"><Check className="w-5 h-5 text-orange-500" /> Custom Branding (Theme/Logo)</li>
                  <li className="flex items-center gap-3 text-slate-800 dark:text-white font-medium dark:font-normal"><Check className="w-5 h-5 text-orange-500" /> Indian Tax Compliant Billing</li>
                </ul>
                <Link to="/register?plan=pro" className="w-full py-4 text-center rounded-2xl font-bold text-white bg-orange-500 hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500/40 text-lg">Choose Pro</Link>
              </motion.div>

              {/* Premium Plan */}
              <motion.div 
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
                className="bg-slate-50 dark:bg-[#111] border border-slate-200 dark:border-white/5 rounded-3xl p-10 flex flex-col hover:border-orange-500/30 hover:shadow-xl dark:hover:shadow-none transition-all"
              >
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Premium</h3>
                <p className="text-slate-500 dark:text-slate-400 mb-8">Advanced features for large operations.</p>
                <div className="mb-8">
                  <span className="text-5xl font-black text-slate-900 dark:text-white">₹4,999</span>
                  <span className="text-slate-500 dark:text-slate-400 font-medium">/month</span>
                </div>
                <ul className="space-y-5 mb-10 flex-grow">
                  <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium dark:font-normal"><Check className="w-5 h-5 text-orange-500" /> Everything in Pro</li>
                  <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium dark:font-normal"><Check className="w-5 h-5 text-orange-500" /> Advanced Analytics</li>
                  <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium dark:font-normal"><Check className="w-5 h-5 text-orange-500" /> Inventory Management</li>
                  <li className="flex items-center gap-3 text-slate-700 dark:text-slate-300 font-medium dark:font-normal"><Check className="w-5 h-5 text-orange-500" /> Priority 24/7 Support</li>
                </ul>
                <Link to="/register?plan=premium" className="w-full py-4 text-center rounded-2xl font-bold text-slate-900 dark:text-white bg-white dark:bg-white/10 border border-slate-200 dark:border-transparent hover:bg-slate-100 dark:hover:bg-white/20 transition-colors shadow-sm dark:shadow-none">Choose Premium</Link>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 relative overflow-hidden bg-orange-600 dark:bg-orange-600">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <div className="container mx-auto px-6 relative z-10 text-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="max-w-3xl mx-auto"
            >
              <h2 className="text-4xl md:text-6xl font-black text-white mb-6">Ready to upgrade your restaurant?</h2>
              <p className="text-xl text-orange-100 mb-10 font-medium">Join hundreds of successful restaurants running on Zuna today. Setup takes less than 5 minutes.</p>
              <Link to="/register">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-10 py-5 bg-white text-orange-600 font-black rounded-full text-lg shadow-2xl hover:shadow-white/20 transition-all"
                >
                  Create Your Free Account
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-200 dark:border-white/5 py-12 bg-slate-50 dark:bg-[#050505] transition-colors duration-500">
          <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg flex items-center justify-center overflow-hidden p-0.5 shadow-sm">
                <img src="/logo.png" alt="Zuna Logo" className="w-full h-full object-contain" />
              </div>
              <span className="font-black text-slate-900 dark:text-white tracking-widest text-xl">Zuna</span>
            </div>
            <div className="flex gap-6 text-sm font-bold text-slate-500 dark:text-slate-400">
              <a href="#" className="hover:text-orange-500 transition-colors">Privacy</a>
              <a href="#" className="hover:text-orange-500 transition-colors">Terms</a>
              <a href="#" className="hover:text-orange-500 transition-colors">Contact</a>
            </div>
            <p className="text-slate-400 text-sm font-medium dark:font-normal">© 2026 Zuna Technologies. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
