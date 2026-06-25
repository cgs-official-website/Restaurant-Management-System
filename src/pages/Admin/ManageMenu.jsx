import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, X, Loader2, Upload, Image as ImageIcon, UtensilsCrossed } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import useStore from '../../store/useStore';
import toast from 'react-hot-toast';
import EmptyState from '../../components/EmptyState';

export default function ManageMenu() {
  const adminSearchQuery = useStore((state) => state.adminSearchQuery);
  const setAdminSearchQuery = useStore((state) => state.setAdminSearchQuery);
  const refreshTrigger = useStore((state) => state.refreshTrigger);

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const restaurantProfile = useStore((state) => state.restaurantProfile);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    stock: 'In Stock',
    imageUrl: ''
  });

  useEffect(() => {
    if (!restaurantProfile?.id) return;
    
    setLoading(true);
    const menuRef = collection(db, `restaurants/${restaurantProfile.id}/menu`);
    const unsubscribe = onSnapshot(menuRef, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMenuItems(items);
      setTimeout(() => setLoading(false), 600);
    }, (error) => {
      console.error("Error fetching menu:", error);
      toast.error("Failed to load menu items");
      setLoading(false);
    });

    return () => unsubscribe();
  }, [restaurantProfile?.id, refreshTrigger]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const uploadImageToCloudinary = async (file) => {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      throw new Error("Cloudinary credentials are not configured in .env");
    }

    const data = new FormData();
    data.append('file', file);
    data.append('upload_preset', uploadPreset);
    data.append('folder', `${restaurantProfile.name || 'default'}/menu_images`);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: data
    });

    if (!response.ok) {
      throw new Error('Image upload failed');
    }

    const result = await response.json();
    return result.secure_url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.category) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      let finalImageUrl = formData.imageUrl;
      
      if (imageFile) {
        toast.loading('Uploading image...', { id: 'upload' });
        finalImageUrl = await uploadImageToCloudinary(imageFile);
        toast.dismiss('upload');
      }

      const itemData = {
        name: formData.name,
        price: parseFloat(formData.price),
        category: formData.category,
        stock: formData.stock,
        imageUrl: finalImageUrl,
        updatedAt: new Date().toISOString()
      };

      const menuRef = collection(db, `restaurants/${restaurantProfile.id}/menu`);

      if (editingId) {
        await updateDoc(doc(menuRef, editingId), itemData);
        toast.success("Menu item updated successfully!");
      } else {
        await addDoc(menuRef, { ...itemData, createdAt: new Date().toISOString() });
        toast.success("Menu item added successfully!");
      }

      closeModal();
    } catch (error) {
      console.error("Error saving menu item:", error);
      toast.error(error.message || "Failed to save menu item");
    } finally {
      setIsSubmitting(false);
      toast.dismiss('upload');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await deleteDoc(doc(db, `restaurants/${restaurantProfile.id}/menu`, id));
      toast.success("Item deleted");
    } catch (error) {
      console.error("Error deleting item:", error);
      toast.error("Failed to delete item");
    }
  };

  const openModal = (item = null) => {
    if (item) {
      setEditingId(item.id);
      setFormData({
        name: item.name || '',
        price: item.price?.toString() || '',
        category: item.category || '',
        stock: item.stock || 'In Stock',
        imageUrl: item.imageUrl || ''
      });
      setImagePreview(item.imageUrl || null);
    } else {
      setEditingId(null);
      setFormData({ name: '', price: '', category: '', stock: 'In Stock', imageUrl: '' });
      setImagePreview(null);
    }
    setImageFile(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ name: '', price: '', category: '', stock: 'In Stock', imageUrl: '' });
    setImageFile(null);
    setImagePreview(null);
  };

  const filteredItems = menuItems.filter(item => 
    item.name.toLowerCase().includes(adminSearchQuery.toLowerCase()) ||
    item.category.toLowerCase().includes(adminSearchQuery.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Manage Menu</h1>
          <p className="text-slate-500 mt-1">Add, edit, or remove items from your catalog.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-2xl font-bold transition-colors shadow-lg shadow-primary/20"
        >
          <Plus className="w-5 h-5" />
          Add Item
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex gap-4 bg-slate-50">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search items..." 
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-100 border border-slate-200 focus:ring-2 focus:ring-primary/50 focus:border-primary text-slate-900 outline-none transition-all"
              value={adminSearchQuery}
              onChange={(e) => setAdminSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6 space-y-4 animate-pulse">
              {[1, 2, 3, 4, 5].map(n => (
                <div key={n} className="flex items-center justify-between py-4 border-b border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-200 rounded-xl"></div>
                    <div className="space-y-2">
                      <div className="h-4 bg-slate-200 rounded-lg w-32"></div>
                      <div className="h-3 bg-slate-100 rounded-lg w-20"></div>
                    </div>
                  </div>
                  <div className="h-4 bg-slate-200 rounded-lg w-24"></div>
                  <div className="h-4 bg-slate-200 rounded-lg w-16"></div>
                  <div className="h-6 bg-slate-200 rounded-full w-20"></div>
                  <div className="flex gap-2">
                    <div className="w-8 h-8 bg-slate-200 rounded-lg"></div>
                    <div className="w-8 h-8 bg-slate-200 rounded-lg"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-500 text-sm border-b border-slate-200">
                  <th className="p-6 font-bold uppercase tracking-wider">Item</th>
                  <th className="p-6 font-bold uppercase tracking-wider">Category</th>
                  <th className="p-6 font-bold uppercase tracking-wider">Price</th>
                  <th className="p-6 font-bold uppercase tracking-wider">Stock Status</th>
                  <th className="p-6 font-bold uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-0">
                      <EmptyState 
                        icon={UtensilsCrossed} 
                        title="No Menu Items Found" 
                        description={adminSearchQuery ? "We couldn't find any items matching your search." : "Your menu is currently empty. Start adding delicious items to your menu!"}
                        action={!adminSearchQuery && (
                          <button onClick={() => openModal()} className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 flex items-center gap-2 mx-auto cursor-pointer">
                            <Plus className="w-5 h-5" /> Add First Item
                          </button>
                        )}
                      />
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden border border-slate-200 flex items-center justify-center shrink-0">
                            {item.imageUrl ? (
                              <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                            ) : (
                              <ImageIcon className="w-5 h-5 text-slate-500" />
                            )}
                          </div>
                          <span className="font-bold text-slate-900">{item.name}</span>
                        </div>
                      </td>
                      <td className="p-6 text-slate-500 font-medium">{item.category}</td>
                      <td className="p-6 text-primary font-bold">₹{parseFloat(item.price || 0).toFixed(2)}</td>
                      <td className="p-6">
                        <span className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider border ${
                          item.stock === 'In Stock' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          item.stock === 'Low Stock' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                          'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                          {item.stock}
                        </span>
                      </td>
                      <td className="p-6">
                        <div className="flex justify-end gap-3">
                          <button 
                            onClick={() => openModal(item)}
                            className="p-2.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors border border-transparent hover:border-slate-200"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(item.id)}
                            className="p-2.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors border border-transparent hover:border-red-500/20"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={closeModal}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg md:max-w-3xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-200 shrink-0">
                <h3 className="text-xl font-bold text-slate-900">{editingId ? 'Edit Item' : 'Add New Item'}</h3>
                <button 
                  onClick={closeModal}
                  className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
                <div className="p-6 space-y-5 overflow-y-auto flex-1 custom-scrollbar">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Column: Image Upload Area */}
                    <div className="flex flex-col">
                      <label className="block text-sm font-medium text-slate-500 mb-2">Item Image</label>
                      <div className="relative group rounded-2xl border-2 border-dashed border-slate-200 hover:border-primary/50 transition-colors bg-slate-50 overflow-hidden flex flex-col items-center justify-center flex-1 min-h-[220px] cursor-pointer">
                        {imagePreview ? (
                          <>
                            <img src={imagePreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-slate-100 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <p className="text-slate-900 font-medium flex items-center gap-2">
                                <Upload className="w-4 h-4" /> Change Image
                              </p>
                            </div>
                          </>
                        ) : (
                          <div className="text-center p-6">
                            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
                              <ImageIcon className="w-6 h-6 text-slate-500 group-hover:text-primary transition-colors" />
                            </div>
                            <p className="text-slate-600 font-medium mb-1">Click to upload image</p>
                            <p className="text-slate-500 text-xs">JPG, PNG, WEBP (Max 5MB)</p>
                          </div>
                        )}
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          onChange={handleImageChange}
                        />
                      </div>
                    </div>

                    {/* Right Column: Input Fields */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-500 mb-1.5">Item Name *</label>
                        <input 
                          type="text" 
                          required
                          value={formData.name}
                          onChange={e => setFormData({...formData, name: e.target.value})}
                          className="w-full px-4 py-3 rounded-xl bg-slate-100 border border-slate-200 focus:ring-2 focus:ring-primary/50 focus:border-primary text-slate-900 outline-none transition-all"
                          placeholder="e.g. Margherita Pizza"
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-500 mb-1.5">Price (₹) *</label>
                          <input 
                            type="number" 
                            step="0.01"
                            required
                            value={formData.price}
                            onChange={e => setFormData({...formData, price: e.target.value})}
                            className="w-full px-4 py-3 rounded-xl bg-slate-100 border border-slate-200 focus:ring-2 focus:ring-primary/50 focus:border-primary text-slate-900 outline-none transition-all"
                            placeholder="0.00"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-500 mb-1.5">Category *</label>
                          <input 
                            type="text" 
                            required
                            value={formData.category}
                            onChange={e => setFormData({...formData, category: e.target.value})}
                            className="w-full px-4 py-3 rounded-xl bg-slate-100 border border-slate-200 focus:ring-2 focus:ring-primary/50 focus:border-primary text-slate-900 outline-none transition-all"
                            placeholder="e.g. Mains, Drinks"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-500 mb-1.5">Stock Status</label>
                        <select 
                          value={formData.stock}
                          onChange={e => setFormData({...formData, stock: e.target.value})}
                          className="w-full px-4 py-3 rounded-xl bg-slate-100 border border-slate-200 focus:ring-2 focus:ring-primary/50 focus:border-primary text-slate-900 outline-none transition-all"
                        >
                          <option value="In Stock" className="bg-white">In Stock</option>
                          <option value="Low Stock" className="bg-white">Low Stock</option>
                          <option value="Out of Stock" className="bg-white">Out of Stock</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 border-t border-slate-200 flex gap-3 shrink-0 bg-slate-50">
                  <button 
                    type="button"
                    onClick={closeModal}
                    className="flex-1 px-4 py-3 rounded-xl font-bold text-slate-900 bg-slate-100 hover:bg-slate-100 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-primary hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Item'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
