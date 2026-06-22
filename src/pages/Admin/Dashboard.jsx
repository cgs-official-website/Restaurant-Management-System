import { TrendingUp, Users, ShoppingBag, DollarSign } from 'lucide-react';

export default function Dashboard() {
  const stats = [
    { name: 'Total Revenue', value: '$4,289.00', change: '+12.5%', icon: DollarSign, color: 'bg-emerald-500' },
    { name: 'Active Orders', value: '24', change: '+5.2%', icon: ShoppingBag, color: 'bg-blue-500' },
    { name: 'Customers Today', value: '156', change: '+18.1%', icon: Users, color: 'bg-indigo-500' },
    { name: 'Avg. Ticket', value: '$27.50', change: '-2.4%', icon: TrendingUp, color: 'bg-purple-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Dashboard Overview</h1>
        <p className="text-slate-500 mt-1">Here's what's happening in your restaurant today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl ${stat.color} bg-opacity-10 flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 ${stat.color.replace('bg-', 'text-')}`} />
              </div>
              <span className={`text-sm font-semibold ${stat.change.startsWith('+') ? 'text-emerald-500' : 'text-red-500'}`}>
                {stat.change}
              </span>
            </div>
            <h3 className="text-slate-500 text-sm font-medium">{stat.name}</h3>
            <p className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Chart Mockup Area */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-96 flex flex-col">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Revenue Overview</h3>
        <div className="flex-1 border-2 border-dashed border-slate-100 rounded-xl flex items-center justify-center bg-slate-50">
          <p className="text-slate-400">Chart implementation goes here (e.g., Recharts)</p>
        </div>
      </div>
    </div>
  );
}
