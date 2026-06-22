import { useNavigate } from 'react-router-dom';
import { QrCode, ShoppingBag, Utensils } from 'lucide-react';
import useStore from '../../store/useStore';

export default function Landing() {
  const navigate = useNavigate();
  const setTableNumber = useStore(state => state.setTableNumber);

  const handleScanClick = () => {
    // In a real application, this could open a camera scanner component.
    // For now, we will simulate scanning a table code by prompting the user.
    const table = prompt("Please enter your Table Number (Simulating QR Scan):");
    if (table) {
      setTableNumber(table);
      navigate('/menu');
    }
  };

  const handleTakeawayClick = () => {
    setTableNumber('Takeaway');
    navigate('/menu');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4 space-y-12">
      <div className="space-y-4">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Utensils className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
          Welcome to <span className="text-primary">RMS</span>
        </h1>
        <p className="text-lg text-slate-500 max-w-md mx-auto">
          Experience seamless dining. Scan your table QR code or order for takeaway directly from your phone.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
        <button 
          onClick={handleScanClick}
          className="flex-1 flex flex-col items-center justify-center gap-3 p-6 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
        >
          <QrCode className="w-8 h-8 text-primary" />
          <span className="font-semibold text-lg">Scan QR & Dine In</span>
        </button>

        <button 
          onClick={handleTakeawayClick}
          className="flex-1 flex flex-col items-center justify-center gap-3 p-6 bg-white border-2 border-slate-200 text-slate-700 rounded-2xl hover:border-primary hover:text-primary transition-all shadow-sm hover:shadow-md hover:-translate-y-1"
        >
          <ShoppingBag className="w-8 h-8" />
          <span className="font-semibold text-lg">Order Takeaway</span>
        </button>
      </div>
    </div>
  );
}
