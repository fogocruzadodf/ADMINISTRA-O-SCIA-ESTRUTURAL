
import React from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Trash2, 
  Droplets, 
  Rat, 
  Trees, 
  Lightbulb, 
  Pickaxe,
  Briefcase,
  Users,
  Settings,
  Map
} from 'lucide-react';
import { ServiceType, ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  currentServiceId: string | null;
  serviceTypes: ServiceType[];
  onNavigate: (view: ViewState, serviceId?: string) => void;
}

const iconMap: Record<string, React.ReactNode> = {
  'Rat': <Rat size={20} />,
  'Truck': <Trash2 size={20} />,
  'Droplets': <Droplets size={20} />,
  'Trees': <Trees size={20} />,
  'Lightbulb': <Lightbulb size={20} />,
  'Pickaxe': <Pickaxe size={20} />,
  'Briefcase': <Briefcase size={20} />,
  'default': <Briefcase size={20} />
};

interface NavItemProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  color?: string;
}

const NavItem: React.FC<NavItemProps> = ({ 
  active, 
  onClick, 
  icon, 
  label,
  color = "blue"
}) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-300 mb-1.5 group relative overflow-hidden ${
      active 
        ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-900/50 font-medium' 
        : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`}
  >
    <span className={`relative z-10 transition-transform duration-300 ${active ? 'scale-110' : 'group-hover:scale-110'}`}>
      {icon}
    </span>
    <span className="relative z-10">{label}</span>
    {active && <div className="absolute right-0 top-0 h-full w-1 bg-white/20"></div>}
  </button>
);

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, 
  currentServiceId, 
  serviceTypes, 
  onNavigate 
}) => {
  
  const getIcon = (name: string) => iconMap[name] || iconMap['default'];

  return (
    <div className="w-72 bg-slate-900/95 backdrop-blur-xl h-screen border-r border-slate-700/50 flex flex-col fixed left-0 top-0 overflow-y-auto z-10 shadow-2xl">
      {/* Header com Imagem/Gradiente */}
      <div className="p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 to-slate-900/0 pointer-events-none"></div>
        <h1 className="text-xl font-bold text-white flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
            <Map size={22} />
          </div>
          <div>
            Gestão Urbana
            <p className="text-[10px] text-slate-400 font-normal uppercase tracking-wider mt-0.5">Painel Administrativo</p>
          </div>
        </h1>
      </div>

      <nav className="flex-1 px-4 py-2 space-y-6">
        <div>
            <div className="mb-3 px-2 text-xs font-bold text-slate-500 uppercase tracking-widest">Principal</div>
            <NavItem 
            active={currentView === ViewState.DASHBOARD} 
            onClick={() => onNavigate(ViewState.DASHBOARD)} 
            icon={<LayoutDashboard size={20} />} 
            label="Visão Geral"
            />
            <NavItem 
            active={currentView === ViewState.REPORTS} 
            onClick={() => onNavigate(ViewState.REPORTS)} 
            icon={<FileText size={20} />} 
            label="Relatórios"
            />
            <NavItem 
            active={currentView === ViewState.TEAMS} 
            onClick={() => onNavigate(ViewState.TEAMS)} 
            icon={<Users size={20} />} 
            label="Equipes"
            />
            <NavItem 
            active={currentView === ViewState.SERVICE_TYPES_MANAGE} 
            onClick={() => onNavigate(ViewState.SERVICE_TYPES_MANAGE)} 
            icon={<Settings size={20} />} 
            label="Configurações"
            />
        </div>

        <div>
            <div className="mb-3 px-2 text-xs font-bold text-slate-500 uppercase tracking-widest flex justify-between items-center">
                <span>Serviços</span>
                <span className="bg-slate-800 text-slate-400 text-[10px] py-0.5 px-1.5 rounded-md">{serviceTypes.length}</span>
            </div>
            <div className="space-y-1">
                {serviceTypes.map((type) => (
                <NavItem 
                    key={type.id}
                    active={currentView === ViewState.SERVICE_LIST && currentServiceId === type.id} 
                    onClick={() => onNavigate(ViewState.SERVICE_LIST, type.id)} 
                    icon={getIcon(type.icon)} 
                    label={type.name}
                    color={type.color}
                />
                ))}
            </div>
        </div>
      </nav>

      <div className="p-4 bg-black/20 backdrop-blur-md">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-bold shadow-lg">
            AD
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-white group-hover:text-blue-200 transition-colors">Administrador</p>
            <p className="text-xs text-slate-400 truncate">admin@regional.gov.br</p>
          </div>
        </div>
      </div>
    </div>
  );
};
