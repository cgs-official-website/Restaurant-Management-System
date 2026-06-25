import React, { useState, useEffect } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import useStore from '../../store/useStore';
import { Save, Link as LinkIcon, ExternalLink, Store, Upload } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';

export default function Settings() {
  const user = useStore(state => state.user);
  const restaurantProfile = useStore(state => state.restaurantProfile);
  const setRestaurantProfile = useStore(state => state.setRestaurantProfile);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    themeColor: '#f59e0b',
    brandLogo: '',
    slug: ''
  });

  useEffect(() => {
    if (!user?.uid) return;
    
    const fetchSettings = async () => {
      try {
        const docRef = doc(db, 'restaurants', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setSettings({
            themeColor: data.themeColor || '#f59e0b',
            brandLogo: data.brandLogo || '',
            slug: data.slug || ''
          });
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchSettings();
  }, [user?.uid]);

  const handleChange = (e) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image too large. Please select a file smaller than 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setSettings(prev => ({ ...prev, brandLogo: event.target.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const docRef = doc(db, 'restaurants', user.uid);
      await updateDoc(docRef, {
        themeColor: settings.themeColor,
        brandLogo: settings.brandLogo
      });
      setRestaurantProfile({
        ...restaurantProfile,
        themeColor: settings.themeColor,
        brandLogo: settings.brandLogo
      });
      toast.success("Environment settings updated!", {
        style: { background: '#111', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }
      });
    } catch (err) {
      toast.error("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-slate-500">Loading settings...</div>;

  const publicUrl = `${window.location.origin}/${settings.slug}`;

  return (
    <div className="space-y-8 max-w-4xl">
      <Toaster />
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Environment Settings</h1>
        <p className="text-slate-500 mt-1">Customize your restaurant's digital storefront.</p>
      </div>

      {/* Your Public Link */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px]"></div>
        <div className="relative z-10">
          <h3 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
            <LinkIcon className="w-5 h-5 text-primary" /> Your Dedicated Zuna URL
          </h3>
          <p className="text-slate-500 mb-6 font-light">Share this link with customers so they can view your customized digital menu and place orders.</p>
          
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-1 w-full bg-slate-100 border border-slate-200 rounded-2xl p-4 font-mono text-primary truncate">
              {publicUrl}
            </div>
            <a 
              href={publicUrl} 
              target="_blank" 
              rel="noreferrer"
              className="px-6 py-4 bg-primary hover:bg-primary-hover text-white font-bold rounded-2xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap w-full sm:w-auto shadow-lg shadow-primary/20"
            >
              Visit Store <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Customization Form */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 space-y-6">
        <h3 className="text-xl font-bold text-slate-900 border-b border-slate-200 pb-4">Brand Customization</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className="block text-sm font-medium text-slate-500 mb-2">Theme Primary Color</label>
            <div className="flex items-center gap-4">
              <input 
                type="color" 
                name="themeColor" 
                value={settings.themeColor} 
                onChange={handleChange}
                className="w-16 h-16 rounded cursor-pointer bg-transparent border-0 outline-none"
              />
              <input 
                type="text" 
                name="themeColor" 
                value={settings.themeColor} 
                onChange={handleChange}
                className="flex-1 bg-slate-100 border border-slate-200 rounded-xl p-3 text-slate-900 outline-none focus:border-primary font-mono"
              />
            </div>
            <p className="text-xs text-slate-500 mt-2">This color will be used for buttons, highlights, and accents on your customer-facing pages.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-500 mb-2">Brand Logo</label>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shadow-inner shrink-0 p-1.5">
                <img src={settings.brandLogo || "/logo.png"} alt="Logo" className="w-full h-full object-contain" />
              </div>
              <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 hover:border-primary/50 rounded-2xl p-4 bg-slate-50 hover:bg-slate-100/50 cursor-pointer transition-all">
                <Upload className="w-5 h-5 text-slate-400 mb-1" />
                <span className="text-slate-600 font-bold text-xs sm:text-sm">Upload new logo</span>
                <span className="text-slate-400 text-[10px] sm:text-xs mt-0.5">PNG, JPG or WEBP (converted to Base64)</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleLogoUpload}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Live Preview snippet */}
        <div className="mt-8 p-6 border border-slate-200 rounded-2xl bg-black/30">
          <p className="text-sm text-slate-500 mb-4 font-medium uppercase tracking-widest">Button Preview</p>
          <button 
            style={{ backgroundColor: settings.themeColor }}
            className="px-8 py-3 rounded-xl text-white font-bold shadow-lg transition-transform hover:scale-105"
          >
            Order Now
          </button>
        </div>

        <div className="pt-6 border-t border-slate-200 flex justify-end">
          <button 
            onClick={handleSave}
            disabled={saving}
            className="px-8 py-4 bg-white hover:bg-slate-200 text-black font-bold rounded-2xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
