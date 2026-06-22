import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import CustomerLayout from './pages/Customer/CustomerLayout';
import KitchenLayout from './pages/Kitchen/KitchenLayout';
import AdminLayout from './pages/Admin/AdminLayout';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <Routes>
          {/* Customer Routes */}
          <Route path="/*" element={<CustomerLayout />} />
          
          {/* Kitchen Routes */}
          <Route path="/kitchen/*" element={<KitchenLayout />} />
          
          {/* Admin Routes */}
          <Route path="/admin/*" element={<AdminLayout />} />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
