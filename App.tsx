
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { ServiceManager } from './components/ServiceManager';
import { Reports } from './components/Reports';
import { TeamManager } from './components/TeamManager';
import { ServiceTypeManager } from './components/ServiceTypeManager';
import { ServiceType, ServiceRecord, ViewState } from './types';
import { getServiceTypes, getServiceRecords, seedInitialData } from './services/storageService';
import { Menu } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [currentServiceId, setCurrentServiceId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Data State
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [records, setRecords] = useState<ServiceRecord[]>([]);

  useEffect(() => {
    // Initial Load
    seedInitialData();
    setServiceTypes(getServiceTypes());
    setRecords(getServiceRecords());
  }, []);

  const refreshRecords = () => {
    // Re-fetch from storage to ensure we have latest data after any update
    setRecords(getServiceRecords());
  };

  const refreshServiceTypes = () => {
    setServiceTypes(getServiceTypes());
  };

  const handleNavigate = (view: ViewState, serviceId?: string) => {
    setCurrentView(view);
    if (serviceId) setCurrentServiceId(serviceId);
    else setCurrentServiceId(null);
    setIsSidebarOpen(false); // Close mobile sidebar on nav
    refreshRecords(); // Ensure data is fresh when navigating
  };

  const renderContent = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return <Dashboard records={records} types={serviceTypes} />;
      
      case ViewState.SERVICE_LIST:
        const activeType = serviceTypes.find(t => t.id === currentServiceId);
        if (!activeType) return <div className="p-10 text-center text-slate-600 bg-white/80 backdrop-blur rounded-xl">Selecione um serviço</div>;
        return <ServiceManager serviceType={activeType} records={records} onRecordChange={refreshRecords} />;
      
      case ViewState.REPORTS:
        return <Reports records={records} types={serviceTypes} />;

      case ViewState.TEAMS:
        return <TeamManager />;

      case ViewState.SERVICE_TYPES_MANAGE:
        return <ServiceTypeManager onUpdate={refreshServiceTypes} />;
        
      default:
        return <Dashboard records={records} types={serviceTypes} />;
    }
  };

  return (
    <div 
      className="min-h-screen flex relative font-sans text-slate-800"
      style={{
        backgroundImage: 'url("https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?q=80&w=2070&auto=format&fit=crop")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Overlay para dar leitura no texto (Efeito Vidro Fosco) */}
      <div className="absolute inset-0 bg-slate-100/90 backdrop-blur-sm z-0"></div>

      {/* Sidebar (Desktop) */}
      <div className="relative z-20 hidden md:block">
        <Sidebar 
          currentView={currentView}
          currentServiceId={currentServiceId}
          serviceTypes={serviceTypes}
          onNavigate={handleNavigate}
        />
      </div>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
            <div className="absolute left-0 top-0 h-full w-72 z-50 overflow-y-auto shadow-2xl animate-fade-in-right">
               <Sidebar 
                  currentView={currentView}
                  currentServiceId={currentServiceId}
                  serviceTypes={serviceTypes}
                  onNavigate={handleNavigate}
                />
            </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 md:ml-72 flex flex-col min-h-screen relative z-10">
        
        {/* Mobile Header */}
        <div className="md:hidden bg-slate-900/95 text-white backdrop-blur-md border-b border-slate-700 p-4 flex items-center justify-between sticky top-0 z-30 shadow-lg">
           <div className="flex items-center gap-3">
             <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-300 hover:bg-white/10 rounded-lg transition-colors">
                <Menu size={24} />
             </button>
             <h1 className="font-bold text-lg tracking-wide">Gestão Urbana</h1>
           </div>
           <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-blue-500/50">
             ADM
           </div>
        </div>

        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
