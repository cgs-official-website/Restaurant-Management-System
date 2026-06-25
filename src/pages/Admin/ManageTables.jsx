import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Plus, Download, Printer, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, onSnapshot, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import useStore from '../../store/useStore';

export default function ManageTables() {
  const user = useStore(state => state.user);
  const adminSearchQuery = useStore(state => state.adminSearchQuery);
  const refreshTrigger = useStore(state => state.refreshTrigger);

  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newCapacity, setNewCapacity] = useState('');

  const baseUrl = window.location.origin;

  useEffect(() => {
    if (!user?.uid) return;

    setLoading(true);
    const q = collection(db, 'restaurants', user.uid, 'tables');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedTables = [];
      snapshot.forEach(doc => {
        fetchedTables.push({ id: doc.id, ...doc.data() });
      });
      // Sort tables by table number numerically or alphabetically
      fetchedTables.sort((a, b) => {
        const numA = parseInt(a.number, 10);
        const numB = parseInt(b.number, 10);
        if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
        return String(a.number).localeCompare(String(b.number));
      });
      setTables(fetchedTables);
      setTimeout(() => setLoading(false), 600);
    });

    return () => unsubscribe();
  }, [user?.uid, refreshTrigger]);

  const handleAddTable = async (e) => {
    e.preventDefault();
    if (!newTableNumber || !newCapacity) return;

    try {
      await addDoc(collection(db, 'restaurants', user.uid, 'tables'), {
        number: newTableNumber,
        capacity: Number(newCapacity),
        status: 'Active'
      });
      setNewTableNumber('');
      setNewCapacity('');
      setIsModalOpen(false);
    } catch (err) {
      console.error("Error adding table:", err);
    }
  };

  const downloadQR = (tableNumber) => {
    const svg = document.getElementById(`qr-${tableNumber}`);
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.fillStyle = "white"; // Add white background to PNG for scanning readability
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `Table-${tableNumber}-QR.png`;
      downloadLink.href = `${pngFile}`;
      downloadLink.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  const filteredTables = tables.filter(t => 
    String(t.number).toLowerCase().includes(adminSearchQuery.toLowerCase()) ||
    String(t.capacity).includes(adminSearchQuery)
  );

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <div className="h-8 bg-slate-200 rounded-xl w-48"></div>
            <div className="h-4 bg-slate-100 rounded-xl w-64"></div>
          </div>
          <div className="h-12 bg-slate-200 rounded-2xl w-36"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="bg-white rounded-3xl p-6 shadow-md border border-slate-200 flex flex-col items-center justify-between h-80">
              <div className="h-6 bg-slate-200 rounded-lg w-24"></div>
              <div className="h-4 bg-slate-100 rounded-lg w-32"></div>
              <div className="w-40 h-40 bg-slate-200 rounded-2xl"></div>
              <div className="flex gap-2 w-full mt-4">
                <div className="h-10 bg-slate-100 rounded-xl flex-1"></div>
                <div className="h-10 bg-slate-100 rounded-xl flex-1"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Table & QR Management</h1>
          <p className="text-slate-500 mt-1">Generate and print QR codes for your tables.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-2xl font-bold transition-colors shadow-lg shadow-primary/20"
        >
          <Plus className="w-5 h-5" />
          Add Table
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredTables.map((table) => {
          const tableUrl = `${baseUrl}/menu?table=${table.number}`;
          return (
            <div key={table.id} className="bg-white rounded-3xl p-6 shadow-xl border border-slate-200 flex flex-col items-center text-center relative overflow-hidden group hover:border-slate-300 transition-all">
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-colors"></div>
              
              <h3 className="text-2xl font-black text-slate-900 mb-1 relative z-10">Table {table.number}</h3>
              <p className="text-sm text-slate-500 mb-6 font-medium relative z-10">Capacity: {table.capacity} persons</p>
              
              <div className="bg-white p-4 rounded-2xl shadow-inner border border-slate-200 mb-8 relative z-10">
                <QRCodeSVG 
                  id={`qr-${table.number}`}
                  value={tableUrl} 
                  size={160} 
                  level="H"
                  includeMargin={true}
                  bgColor="#ffffff"
                  fgColor="#000000"
                  imageSettings={{
                    src: "/vite.svg",
                    x: undefined,
                    y: undefined,
                    height: 24,
                    width: 24,
                    excavate: true,
                  }}
                />
              </div>

              <div className="flex gap-3 w-full relative z-10">
                <button 
                  onClick={() => downloadQR(table.number)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-100 hover:bg-slate-100 text-slate-900 rounded-xl font-bold transition-all border border-slate-200"
                >
                  <Download className="w-4 h-4" /> Save
                </button>
                <button 
                  onClick={() => window.print()}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-white text-black hover:bg-slate-200 rounded-xl font-bold transition-all"
                >
                  <Printer className="w-4 h-4" /> Print
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Table Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md w-full shadow-2xl relative"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-6 right-6 text-slate-500 hover:text-slate-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <h3 className="text-2xl font-black text-slate-900 mb-6">Add New Table</h3>
              <form onSubmit={handleAddTable} className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-slate-500 mb-2">Table Number / Label</label>
                  <input 
                    type="text" 
                    required 
                    value={newTableNumber} 
                    onChange={e => setNewTableNumber(e.target.value)} 
                    placeholder="e.g. 5, 12, VIP" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-900 outline-none focus:border-primary transition-all font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-500 mb-2">Seating Capacity (Pax)</label>
                  <input 
                    type="number" 
                    required 
                    min="1" 
                    value={newCapacity} 
                    onChange={e => setNewCapacity(e.target.value)} 
                    placeholder="e.g. 4" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-900 outline-none focus:border-primary transition-all font-medium"
                  />
                </div>
                <button type="submit" className="w-full py-4 bg-primary hover:bg-primary-hover text-white font-bold rounded-2xl transition-all shadow-lg shadow-primary/20">
                  Save Table
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
