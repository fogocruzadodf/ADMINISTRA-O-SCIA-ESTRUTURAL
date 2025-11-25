
import React, { useState, useRef, useEffect } from 'react';
import { ServiceRecord, ServiceType, Team } from '../types';
import { Camera, MapPin, Plus, Save, Sparkles, X, User as UserIcon, Calendar, Clock, Image as ImageIcon, FileText, Trash2 } from 'lucide-react';
import { analyzeServiceImage } from '../services/geminiService';
import { saveServiceRecord, deleteServiceRecord, getTeams, generateId } from '../services/storageService';

interface ServiceManagerProps {
  serviceType: ServiceType;
  records: ServiceRecord[];
  onRecordChange: () => void;
}

export const ServiceManager: React.FC<ServiceManagerProps> = ({ serviceType, records, onRecordChange }) => {
  const [showForm, setShowForm] = useState(false);
  const [availableTeams, setAvailableTeams] = useState<Team[]>([]);
  
  // Form State
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [team, setTeam] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Initialize Data
  useEffect(() => {
    const teams = getTeams();
    setAvailableTeams(teams);
    if (teams.length > 0) {
        setTeam(teams[0].name);
    }
  }, []);

  // Initialize Date/Time when form opens
  useEffect(() => {
    if (showForm) {
      const now = new Date();
      now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
      setDateTime(now.toISOString().slice(0, 16));
    }
  }, [showForm]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setPhotos(prev => [...prev, base64]);

        if (photos.length === 0) {
            setIsAnalyzing(true);
            const description = await analyzeServiceImage(base64);
            if (notes === '') {
                setNotes(description);
            } else {
                setNotes(prev => prev + `\n[IA]: ${description}`);
            }
            setIsAnalyzing(false);
        }
      };
      
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!location || !dateTime) {
      alert("Por favor, preencha o local e a data.");
      return;
    }

    const newRecord: ServiceRecord = {
      id: generateId(),
      serviceTypeId: serviceType.id,
      dateTime: dateTime,
      location,
      notes,
      team: team || 'Equipe não informada',
      photos,
      createdAt: Date.now()
    };

    saveServiceRecord(newRecord);
    onRecordChange();
    resetForm();
    setShowForm(false);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); 
    e.preventDefault();
    
    // Direct confirmation
    if(window.confirm('Tem certeza que deseja excluir este registro? Esta ação não pode ser desfeita.')) {
        deleteServiceRecord(id);
        onRecordChange();
    }
  };

  const resetForm = () => {
    setLocation('');
    setNotes('');
    setPhotos([]);
    if (availableTeams.length > 0) setTeam(availableTeams[0].name);
  };

  const currentRecords = records.filter(r => r.serviceTypeId === serviceType.id).sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-20">
      
      {/* Header with Add Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end bg-white/90 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50 sticky top-4 z-20">
        <div>
          <h2 className={`text-3xl font-bold text-${serviceType.color}-600 flex items-center gap-2`}>
             {serviceType.name}
          </h2>
          <p className="text-slate-500 text-sm mt-1">Gerencie os registros e fotos deste serviço</p>
        </div>
        {!showForm && (
            <button 
                onClick={() => setShowForm(true)}
                className={`mt-4 sm:mt-0 w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-${serviceType.color}-600 to-${serviceType.color}-500 hover:from-${serviceType.color}-700 hover:to-${serviceType.color}-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-${serviceType.color}-500/30 transition-all active:scale-95`}
            >
                <Plus size={20} />
                Novo Registro
            </button>
        )}
      </div>

      {/* Entry Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden animate-fade-in-up">
          <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <div className={`w-8 h-8 rounded-lg bg-${serviceType.color}-100 flex items-center justify-center text-${serviceType.color}-600`}>
                    <Plus size={18} />
                </div>
                Novo Registro
            </h3>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors">
                <X size={24} />
            </button>
          </div>
          
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Left Column: Details */}
            <div className="space-y-5">
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Data e Hora</label>
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                            <Clock size={18} />
                        </div>
                        <input 
                            type="datetime-local" 
                            className="w-full pl-10 pr-4 py-3 border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-slate-700 transition-all"
                            value={dateTime}
                            onChange={e => setDateTime(e.target.value)}
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Local do Serviço</label>
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                            <MapPin size={18} />
                        </div>
                        <input 
                            type="text" 
                            placeholder="Endereço ou referência..."
                            className="w-full pl-10 pr-4 py-3 border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            value={location}
                            onChange={e => setLocation(e.target.value)}
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Equipe Responsável</label>
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                            <UserIcon size={18} />
                        </div>
                        {availableTeams.length > 0 ? (
                            <select
                                className="w-full pl-10 pr-4 py-3 border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none"
                                value={team}
                                onChange={e => setTeam(e.target.value)}
                            >
                                {availableTeams.map(t => (
                                    <option key={t.id} value={t.name}>{t.name}</option>
                                ))}
                            </select>
                        ) : (
                            <input 
                                type="text" 
                                placeholder="Nome da equipe"
                                className="w-full pl-10 pr-4 py-3 border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                value={team}
                                onChange={e => setTeam(e.target.value)}
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* Right Column: Photos & Notes */}
            <div className="space-y-5">
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2 flex justify-between">
                        <span>Fotos</span>
                        <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{photos.length} imagens</span>
                    </label>
                    
                    <div className="grid grid-cols-4 gap-3">
                        <label className="aspect-square border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 hover:border-blue-400 transition-all group">
                            <Camera className="text-slate-400 group-hover:text-blue-500 mb-1 transition-colors" size={24} />
                            <span className="text-[10px] text-slate-500 font-bold uppercase">Add</span>
                            <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                        </label>
                        
                        {photos.map((photo, idx) => (
                            <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 shadow-sm group">
                                <img src={photo} alt="Preview" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button 
                                        onClick={() => setPhotos(prev => prev.filter((_, i) => i !== idx))}
                                        className="bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative">
                    <label className="block text-sm font-bold text-slate-700 mb-2 flex justify-between items-center">
                        Observações
                        {isAnalyzing && (
                             <span className="text-xs text-blue-600 font-bold flex items-center animate-pulse bg-blue-50 px-2 py-0.5 rounded-full">
                                <Sparkles size={12} className="mr-1" /> IA Analisando...
                             </span>
                        )}
                    </label>
                    <textarea 
                        rows={4}
                        className="w-full p-4 border border-slate-200 bg-slate-50 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all resize-none"
                        placeholder="Descreva os detalhes do serviço..."
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                    />
                </div>
            </div>
          </div>
          
          <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
            <button 
                onClick={() => setShowForm(false)}
                className="px-6 py-2.5 text-slate-600 hover:bg-slate-200 rounded-xl font-medium transition-colors"
            >
                Cancelar
            </button>
            <button 
                onClick={handleSave}
                className={`px-8 py-2.5 bg-${serviceType.color}-600 hover:bg-${serviceType.color}-700 text-white rounded-xl font-bold shadow-lg shadow-${serviceType.color}-500/30 flex items-center gap-2 transition-all active:scale-95`}
            >
                <Save size={18} />
                Salvar
            </button>
          </div>
        </div>
      )}

      {/* Records List */}
      <div className="space-y-6">
        {currentRecords.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white/60 backdrop-blur-sm rounded-2xl border-2 border-dashed border-slate-300">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mb-4 animate-bounce-slow">
                    <FileText size={40} />
                </div>
                <h3 className="text-xl font-bold text-slate-700">Nenhum registro encontrado</h3>
                <p className="text-slate-500 mt-2 max-w-xs text-center">Os serviços cadastrados aparecerão aqui com fotos e detalhes.</p>
            </div>
        ) : (
            currentRecords.map((record) => (
                <div key={record.id} className="bg-white/90 backdrop-blur rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                    <div className="flex flex-col md:flex-row">
                        
                        {/* Record Image - Large on desktop */}
                        <div className="md:w-64 h-48 md:h-auto relative overflow-hidden bg-slate-100">
                            {record.photos.length > 0 ? (
                                <img 
                                    src={record.photos[0]} 
                                    alt="Service" 
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400">
                                    <ImageIcon size={32} />
                                </div>
                            )}
                            <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold uppercase bg-${serviceType.color}-600 text-white shadow-md`}>
                                {serviceType.name}
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 p-6 flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2 text-sm text-slate-500 font-medium">
                                        <Calendar size={14} className="text-slate-400" />
                                        <span>{new Date(record.dateTime).toLocaleDateString('pt-BR')}</span>
                                        <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                                        <Clock size={14} className="text-slate-400" />
                                        <span>{new Date(record.dateTime).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</span>
                                    </div>
                                </div>
                                
                                <h4 className="font-bold text-slate-800 text-xl mb-3 flex items-start gap-2">
                                    <MapPin className="text-slate-400 mt-1 flex-shrink-0" size={18} />
                                    {record.location}
                                </h4>

                                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-slate-600 text-sm leading-relaxed mb-4">
                                    {record.notes || <span className="italic text-slate-400">Sem observações.</span>}
                                </div>
                            </div>

                            <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                                        <UserIcon size={14} />
                                    </div>
                                    <span className="text-sm font-semibold text-slate-700">{record.team}</span>
                                </div>
                                
                                {/* Botão de excluir poste azul solicitado */}
                                <button 
                                    onClick={(e) => handleDelete(e, record.id)}
                                    className="flex items-center gap-2 bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg px-5 py-2.5 rounded-xl transition-all text-sm font-bold shadow-md cursor-pointer active:scale-95"
                                    type="button"
                                >
                                    <Trash2 size={16} /> Excluir
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            ))
        )}
      </div>
    </div>
  );
};
