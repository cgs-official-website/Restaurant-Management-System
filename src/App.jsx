import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import useStore from './store/useStore';

// Layouts & Pages
import CustomerLayout from './pages/Customer/CustomerLayout';
import KitchenLayout from './pages/Kitchen/KitchenLayout';
import AdminLayout from './pages/Admin/AdminLayout';
import Register from './pages/auth/Register';
import Login from './pages/auth/Login';
import PendingApproval from './pages/auth/PendingApproval';
import SuperadminDashboard from './pages/Superadmin/SuperadminDashboard';
import ZunaLanding from './pages/ZunaLanding';

const AuthGuard = ({ allowedRoles, requireActive }) => {
  const { user } = useStore();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  if (requireActive && user.role === 'admin' && user.status !== 'active') {
    return <Navigate to="/pending-approval" replace />;
  }

  return <Outlet />;
};

function App() {
  const setUser = useStore((state) => state.setUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch user data from Firestore
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setUser({ uid: firebaseUser.uid, ...userDoc.data() });
        } else {
          setUser({ uid: firebaseUser.uid, role: 'unknown' });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50">Loading...</div>;
  }

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <Routes>
          {/* Public / Auth Routes */}
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/pending-approval" element={<PendingApproval />} />

          {/* Zuna SaaS Root */}
          <Route path="/" element={<ZunaLanding />} />

          {/* Customer Routes (Public QR Ordering scoped by Slug) */}
          <Route path="/:restaurantSlug/*" element={<CustomerLayout />} />
          
          {/* Protected Routes */}
          <Route element={<AuthGuard allowedRoles={['admin', 'chef', 'superadmin']} />}>
            {/* Kitchen Routes */}
            <Route path="/kitchen/*" element={<KitchenLayout />} />
          </Route>

          <Route element={<AuthGuard allowedRoles={['admin']} requireActive={true} />}>
            {/* Admin/Owner Routes */}
            <Route path="/admin/*" element={<AdminLayout />} />
          </Route>

          <Route element={<AuthGuard allowedRoles={['superadmin']} />}>
            {/* Superadmin Routes */}
            <Route path="/superadmin/*" element={<SuperadminDashboard />} />
          </Route>
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
