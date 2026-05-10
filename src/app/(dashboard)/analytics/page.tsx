"use client";

import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  Users,
  Download,
  Calendar
} from 'lucide-react';

const approvalSpeedData = [
  { name: 'Week 1', speed: 4.2 },
  { name: 'Week 2', speed: 3.8 },
  { name: 'Week 3', speed: 4.5 },
  { name: 'Week 4', speed: 3.2 },
  { name: 'Week 5', speed: 2.8 },
  { name: 'Week 6', speed: 2.4 },
];

const sampleVolumeData = [
  { month: 'May', volume: 45 },
  { month: 'Jun', volume: 52 },
  { month: 'Jul', volume: 48 },
  { month: 'Aug', volume: 61 },
  { month: 'Sep', volume: 55 },
  { month: 'Oct', volume: 72 },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-8 pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Operational Analytics</h1>
          <p className="text-text-muted">Monitor your production efficiency and client engagement metrics.</p>
        </div>
        <button className="bg-navy-800 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-white/5 border border-white/10 transition-all">
          <Download className="w-5 h-5" />
          Export Report
        </button>
      </div>

      {/* Analytics Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Avg. Approval Time', value: '2.4 days', trend: '-18%', icon: Clock, color: 'text-brand-teal' },
          { label: 'Approval Rate', value: '94.2%', trend: '+2.4%', icon: TrendingUp, color: 'text-green-400' },
          { label: 'Active Clients', value: '128', trend: '+12 this month', icon: Users, color: 'text-blue-400' },
          { label: 'Drafted Specs', value: '342', trend: '84% completed', icon: BarChart3, color: 'text-purple-400' },
        ].map((stat, i) => (
          <div key={i} className="bg-navy-800 p-6 rounded-2xl border border-white/5">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2 rounded-lg bg-white/5 ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <span className={`text-[10px] font-bold ${stat.trend.startsWith('+') ? 'text-green-400' : 'text-brand-teal'}`}>
                {stat.trend}
              </span>
            </div>
            <p className="text-sm font-medium text-text-muted">{stat.label}</p>
            <p className="text-2xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Approval Speed Chart */}
        <div className="bg-navy-800 p-8 rounded-2xl border border-white/5">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-xl font-bold">Approval Turnaround</h3>
              <p className="text-sm text-text-muted">Average days to reach final approval</p>
            </div>
            <div className="bg-navy-900 border border-white/10 p-1 rounded-lg flex">
              <button className="px-3 py-1.5 text-xs font-bold bg-brand-teal text-navy-900 rounded-md">7D</button>
              <button className="px-3 py-1.5 text-xs font-bold text-text-muted hover:text-white">30D</button>
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={approvalSpeedData}>
                <defs>
                  <linearGradient id="colorSpeed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00D1C1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00D1C1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="name" stroke="#6B7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6B7280" fontSize={12} tickLine={false} axisLine={false} unit="d" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0A0F1A', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ color: '#00D1C1', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="speed" stroke="#00D1C1" strokeWidth={3} fillOpacity={1} fill="url(#colorSpeed)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sample Volume Chart */}
        <div className="bg-navy-800 p-8 rounded-2xl border border-white/5">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-xl font-bold">Sample Requests</h3>
              <p className="text-sm text-text-muted">Monthly intake volume trends</p>
            </div>
            <button className="text-text-muted hover:text-white p-2">
              <Calendar className="w-5 h-5" />
            </button>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sampleVolumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="month" stroke="#6B7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6B7280" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#ffffff05' }}
                  contentStyle={{ backgroundColor: '#0A0F1A', border: '1px solid #ffffff10', borderRadius: '12px' }}
                />
                <Bar dataKey="volume" fill="#00D1C1" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Insights Table */}
      <div className="bg-navy-800 rounded-2xl border border-white/5 overflow-hidden">
        <div className="p-8 border-b border-white/5">
          <h3 className="text-xl font-bold">Performance Leaders</h3>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="bg-white/[0.02] border-b border-white/5">
              <th className="px-8 py-4 text-xs font-bold uppercase text-text-muted">Coordinator</th>
              <th className="px-8 py-4 text-xs font-bold uppercase text-text-muted">Avg. Turnaround</th>
              <th className="px-8 py-4 text-xs font-bold uppercase text-text-muted">Active Pipeline</th>
              <th className="px-8 py-4 text-xs font-bold uppercase text-text-muted">Rating</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {[
              { name: 'Elena Rodriguez', speed: '1.8 days', volume: 42, rating: '98%' },
              { name: 'Marcus Chen', speed: '2.1 days', volume: 38, rating: '96%' },
              { name: 'Anders Holm', speed: '2.5 days', volume: 31, rating: '94%' },
            ].map((user, i) => (
              <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-8 py-6 font-bold">{user.name}</td>
                <td className="px-8 py-6 text-brand-teal font-medium">{user.speed}</td>
                <td className="px-8 py-6 text-text-secondary">{user.volume} units</td>
                <td className="px-8 py-6 text-text-secondary">{user.rating}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
