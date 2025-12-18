import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { CaseStatus, TaskPriority, LegalCase, Task } from '../types';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const BaseModal: React.FC<ModalProps> = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
      <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50">
        <h3 className="font-bold text-navy-900">{title}</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-red-500 transition-colors">
          <X size={20} />
        </button>
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  </div>
);

const inputClass = "p-2 border border-slate-300 rounded w-full bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none";

export const NewCaseModal = ({ onClose, onSave }: { onClose: () => void, onSave: (data: any) => void }) => {
  const [formData, setFormData] = useState({
    fileNumber: '', 
    courtName: '', 
    plaintiff: '', 
    defendant: '',
    clientSide: 'Plaintiff', 
    subject: '', 
    type: '', 
    status: CaseStatus.DERDEST, 
    startDate: new Date().toISOString().split('T')[0],
    jurisdiction: 'Adli', // Default value
    tagsInput: '' // Temporary string for tags
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Convert comma-separated string to array
    const tags = formData.tagsInput.split(',').map(t => t.trim()).filter(t => t.length > 0);
    
    onSave({
      ...formData,
      tags: tags
    });
    onClose();
  };

  return (
    <BaseModal title="Yeni Dava Ekle" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <input required placeholder="Dosya No (2024/123)" className={inputClass} value={formData.fileNumber} onChange={e => setFormData({...formData, fileNumber: e.target.value})} />
          <input required placeholder="Mahkeme Adı" className={inputClass} value={formData.courtName} onChange={e => setFormData({...formData, courtName: e.target.value})} />
        </div>
        
        {/* Jurisdiction and Client Side Row */}
        <div className="grid grid-cols-2 gap-4">
           <select className={inputClass} value={formData.jurisdiction} onChange={e => setFormData({...formData, jurisdiction: e.target.value})}>
             <option value="Adli">Adli Yargı</option>
             <option value="İdari">İdari Yargı</option>
           </select>
           <select className={inputClass} value={formData.clientSide} onChange={e => setFormData({...formData, clientSide: e.target.value as any})}>
             <option value="Plaintiff">Müvekkil: Davacı</option>
             <option value="Defendant">Müvekkil: Davalı</option>
           </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <input required placeholder="Davacı" className={inputClass} value={formData.plaintiff} onChange={e => setFormData({...formData, plaintiff: e.target.value})} />
          <input required placeholder="Davalı" className={inputClass} value={formData.defendant} onChange={e => setFormData({...formData, defendant: e.target.value})} />
        </div>
        
        <input required placeholder="Dava Türü (Örn: Boşanma, İş, İptal Davası)" className={inputClass} value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} />
        
        {/* Tags Input */}
        <div>
          <label className="text-xs text-slate-500 block mb-1">Ek Durumlar / Etiketler (Virgül ile ayırın)</label>
          <input 
            placeholder="Örn: Bilirkişide, Tedbirli, Duruşma Bekleniyor" 
            className={inputClass} 
            value={formData.tagsInput} 
            onChange={e => setFormData({...formData, tagsInput: e.target.value})} 
          />
        </div>

        <textarea required placeholder="Dava Konusu / Özeti" className={inputClass} rows={2} value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} />
        <button type="submit" className="w-full bg-navy-800 text-white py-2.5 rounded-lg hover:bg-navy-700 font-medium">Kaydet</button>
      </form>
    </BaseModal>
  );
};

interface NewTaskModalProps {
  onClose: () => void;
  onSave: (data: any) => void;
  cases: LegalCase[];
  initialCaseId?: string | null;
  taskToEdit?: Task | null;
}

export const NewTaskModal = ({ onClose, onSave, cases, initialCaseId, taskToEdit }: NewTaskModalProps) => {
  const [formData, setFormData] = useState({
    title: '', 
    description: '',
    dueDate: new Date().toISOString().split('T')[0], 
    priority: TaskPriority.MEDIUM,
    caseId: initialCaseId || ''
  });

  useEffect(() => {
    if (taskToEdit) {
      setFormData({
        title: taskToEdit.title,
        description: taskToEdit.description || '',
        dueDate: taskToEdit.dueDate.split('T')[0],
        priority: taskToEdit.priority,
        caseId: taskToEdit.caseId || ''
      });
    }
  }, [taskToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <BaseModal title={taskToEdit ? "Görevi Düzenle" : "Yeni Görev Ekle"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input required placeholder="Görev Başlığı" className={inputClass} value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
        
        {/* Görev Ayrıntıları (Not Defteri) */}
        <div>
          <label className="text-xs text-slate-500 block mb-1">Görev Ayrıntıları</label>
          <textarea 
            className={inputClass} 
            rows={4}
            placeholder="Görevle ilgili detayları buraya yazın..."
            value={formData.description} 
            onChange={e => setFormData({...formData, description: e.target.value})}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-slate-500 block mb-1">Son Tarih</label>
            <input type="date" required className={inputClass} value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} />
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Öncelik</label>
            <select className={inputClass} value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value as any})}>
              {Object.values(TaskPriority).map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
        
        {/* Optional Case Link hidden or small if needed */}
        {initialCaseId && !taskToEdit && <input type="hidden" value={initialCaseId} />}
        {(!initialCaseId || taskToEdit) && (
           <div className="pt-2 border-t border-slate-100">
             <label className="text-xs text-slate-400 block mb-1">İlgili Dosya (Opsiyonel)</label>
             <select className={`text-xs ${inputClass}`} value={formData.caseId} onChange={e => setFormData({...formData, caseId: e.target.value})}>
               <option value="">Dosya Seçilmedi</option>
               {cases.map(c => <option key={c.id} value={c.id}>{c.fileNumber}</option>)}
             </select>
           </div>
        )}

        <button type="submit" className="w-full bg-navy-800 text-white py-2.5 rounded-lg hover:bg-navy-700 font-medium">
          {taskToEdit ? 'Güncelle' : 'Kaydet'}
        </button>
      </form>
    </BaseModal>
  );
};

export const NewHearingModal = ({ onClose, onSave, initialDate }: { onClose: () => void, onSave: (data: any) => void, initialDate?: Date }) => {
  const [formData, setFormData] = useState({
    date: initialDate ? initialDate.toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16), 
    description: '', 
    location: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <BaseModal title="Yeni Duruşma Ekle" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs text-slate-500 block mb-1">Tarih ve Saat</label>
          <input type="datetime-local" required className={inputClass} value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
        </div>
        <input required placeholder="Duruşma Açıklaması (Örn: Tanıklar dinlenecek)" className={inputClass} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
        <input placeholder="Konum / Salon (Opsiyonel)" className={inputClass} value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
        <button type="submit" className="w-full bg-navy-800 text-white py-2.5 rounded-lg hover:bg-navy-700 font-medium">Kaydet</button>
      </form>
    </BaseModal>
  );
};