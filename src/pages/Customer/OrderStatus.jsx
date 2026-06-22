import { useParams, useNavigate } from 'react-router-dom';
import useStore from '../../store/useStore';
import { useEffect, useState } from 'react';
import { Clock, ChefHat, CheckCircle2 } from 'lucide-react';

export default function OrderStatus() {
  const { id } = useParams();
  const currentOrder = useStore(state => state.currentOrder);
  const navigate = useNavigate();
  const [status, setStatus] = useState('pending');

  useEffect(() => {
    if (!currentOrder || currentOrder.id !== id) {
      // In a real app, we'd fetch the order from Firebase here
      // For now, if no order in state, redirect home
      // navigate('/');
    } else {
      setStatus(currentOrder.status);
    }

    // Mock real-time updates for demonstration
    const timer1 = setTimeout(() => setStatus('preparing'), 5000);
    const timer2 = setTimeout(() => setStatus('ready'), 15000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [id, currentOrder, navigate]);

  const steps = [
    { id: 'pending', title: 'Order Received', icon: Clock, desc: 'We have received your order.' },
    { id: 'preparing', title: 'Preparing', icon: ChefHat, desc: 'Your food is being prepared.' },
    { id: 'ready', title: 'Ready to Serve', icon: CheckCircle2, desc: 'Your order is ready!' },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === status);

  return (
    <div className="max-w-xl mx-auto mt-10">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Order Status</h2>
        <p className="text-slate-500 mb-8">Order ID: <span className="font-mono bg-slate-100 px-2 py-1 rounded text-slate-700">{id}</span></p>

        <div className="relative">
          {/* Progress Line */}
          <div className="absolute left-[28px] top-0 bottom-0 w-0.5 bg-slate-100 z-0"></div>
          <div 
            className="absolute left-[28px] top-0 w-0.5 bg-primary z-0 transition-all duration-1000 ease-in-out"
            style={{ height: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
          ></div>

          <div className="space-y-8 relative z-10">
            {steps.map((step, index) => {
              const isActive = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;
              
              return (
                <div key={step.id} className="flex gap-6 items-start text-left">
                  <div className={`w-14 h-14 shrink-0 rounded-full flex items-center justify-center border-4 transition-colors duration-500 ${
                    isActive 
                      ? 'bg-primary border-primary-hover text-white' 
                      : 'bg-white border-slate-200 text-slate-300'
                  } ${isCurrent ? 'animate-pulse shadow-lg shadow-primary/30' : ''}`}>
                    <step.icon className="w-6 h-6" />
                  </div>
                  <div className={`pt-3 transition-colors duration-500 ${isActive ? 'text-slate-800' : 'text-slate-400'}`}>
                    <h3 className="font-bold text-lg">{step.title}</h3>
                    <p className={`text-sm ${isActive ? 'text-slate-500' : 'text-slate-400'}`}>{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {status === 'ready' && (
          <button 
            onClick={() => navigate('/')}
            className="mt-12 px-8 py-3 bg-slate-900 text-white font-medium rounded-xl hover:bg-slate-800 transition-colors"
          >
            Order More
          </button>
        )}
      </div>
    </div>
  );
}
