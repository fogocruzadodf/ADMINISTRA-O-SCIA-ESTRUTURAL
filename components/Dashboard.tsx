
import React from 'react';
import { ServiceRecord, ServiceType } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Calendar, CheckCircle2, MapPin, Activity, ArrowUpRight } from 'lucide-react';

interface DashboardProps {
  records: ServiceRecord[];
  types: ServiceType[];
}

export const Dashboard: React.FC<DashboardProps> = ({ records, types }) => {
  // Stats calculation
  const totalServices = records.length;
  const today = new Date().toISOString().split('T')[0];
  const servicesToday = records.filter(r => r.dateTime.startsWith(today)).length;
  const uniqueLocations = new Set(records.map(r => r.location)).size;

  // Chart Data Preparation
  const data = types.map(type => {
    const count = records.filter(r => r.serviceTypeId === type.id).length;
    return {
      name: type.name,
      count: count,
      color: type.color
    };
  }).filter(d => d.count > 0);

  // Helper to map tailwind color names to hex for Recharts
  const getColorHex = (colorName: string) => {
    const colors: Record<string, string> = {
      blue: '#2563eb',
      amber: '#d97706',
      cyan: '#0891b2',
      green: '#16a34a',
      yellow: '#ca8a04',
      stone: '#57534e',
      slate: '#475569',
      indigo: '#4f46e5'
    };
    return colors[colorName] || '#475569';
  };

  const StatCard = ({ icon, label, value, color, delay }: any) => (
    <div className={`bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 animate-fade-in ${delay}`}>
      <div className="flex justify-between items-start">
          <div className={`p-3 rounded-xl bg-${color}-100 text-${color}-600 mb-4 inline-block`}>
            {icon}
          </div>
          <div className={`text-${color}-500 bg-${color}-50 px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1`}>
             +2.5% <ArrowUpRight size={10} />
          </div>
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      
      {/* Hero Header */}
      <div className="relative rounded-3xl overflow-hidden shadow-2xl h-48 md:h-56">
        <img 
            src="https://images.unsplash.com/photo-1449824913929-2b3a6412b1a6?q=80&w=2070&auto=format&fit=crop" 
            alt="City Header" 
            className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/90 via-slate-900/70 to-transparent flex flex-col justify-center px-8 md:px-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">Painel de Controle</h2>
            <p className="text-blue-100 text-lg max-w-xl">Bem-vindo à gestão de serviços urbanos. Acompanhe em tempo real as atividades das equipes de campo.</p>
            <div className="mt-4 flex gap-3">
                 <span className="bg-white/20 backdrop-blur text-white px-3 py-1 rounded-full text-xs font-medium border border-white/30">
                    {new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                 </span>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<Activity size={24} />} 
          label="Total de Serviços" 
          value={totalServices} 
          color="blue"
          delay="delay-75"
        />
        <StatCard 
          icon={<Calendar size={24} />} 
          label="Realizados Hoje" 
          value={servicesToday} 
          color="green"
          delay="delay-100"
        />
        <StatCard 
          icon={<MapPin size={24} />} 
          label="Locais Atendidos" 
          value={uniqueLocations} 
          color="amber"
          delay="delay-150"
        />
        <StatCard 
          icon={<CheckCircle2 size={24} />} 
          label="Taxa de Resolução" 
          value="98%" 
          color="indigo"
          delay="delay-200"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Activity size={18} className="text-blue-500" />
            Serviços por Categoria
          </h3>
          <div className="h-80 w-full">
            {data.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ left: 40, right: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" width={150} tick={{fontSize: 12, fill: '#64748b'}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', backgroundColor: 'rgba(255,255,255,0.95)' }} 
                    cursor={{fill: '#f1f5f9'}}
                  />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={24}>
                     {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getColorHex(entry.color)} />
                      ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                <Activity size={32} className="mb-2 opacity-50" />
                Nenhum dado registrado ainda.
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Calendar size={18} className="text-green-500" />
            Atividade Recente
          </h3>
          <div className="space-y-4 max-h-[340px] overflow-y-auto pr-2 custom-scrollbar">
            {records.slice(0, 5).map((record) => {
              const type = types.find(t => t.id === record.serviceTypeId);
              return (
                <div key={record.id} className="flex items-start gap-3 p-3 rounded-xl bg-white border border-slate-100 hover:shadow-md transition-all">
                  <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 bg-${type?.color || 'slate'}-500 shadow-[0_0_8px_rgba(0,0,0,0.3)]`} style={{boxShadow: `0 0 8px var(--tw-shadow-color)`}} />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{type?.name}</p>
                    <p className="text-xs text-slate-500 truncate max-w-[180px]">{record.location}</p>
                    <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-slate-300 rounded-full"></span>
                      {new Date(record.dateTime).toLocaleDateString('pt-BR')} às {new Date(record.dateTime).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}
                    </p>
                  </div>
                </div>
              );
            })}
            {records.length === 0 && (
              <div className="text-center py-10">
                  <p className="text-sm text-slate-400 italic">Sem atividades recentes.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
