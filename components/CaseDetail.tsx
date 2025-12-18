import React, { useState } from 'react';
import { LegalCase, Hearing, CaseNote, Task } from '../types';
import { ArrowLeft, MapPin, User, FileText, Plus, Clock, Pencil, Tag } from 'lucide-react';

interface CaseDetailProps {
  data: LegalCase;
  hearings: Hearing[];
  notes: CaseNote[];
  tasks: Task[];
  onBack: () => void;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onAddHearing: () => void;
  onAddNote: (content: string) => void;
}

type Tab = 'overview' | 'hearings' | 'documents' | 'notes';

const CaseDetail: React.FC<CaseDetailProps> = ({ 
  data, hearings, notes, tasks, onBack, onAddTask, onEditTask, onAddHearing, onAddNote 
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [newNote, setNewNote] = useState('');
  
  const sortedHearings = [...hearings].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleNoteSubmit = () => {
    if (newNote.trim()) {
      onAddNote(newNote);
      setNewNote('');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <button 
        onClick={onBack}
        className="flex items-center text-slate-500 hover:text-navy-900 mb-4 transition-colors"
      >
        <ArrowLeft size={20} className="mr-2" />
        Dava Listesine Dön
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1 flex-wrap">
              <h1 className="text-3xl font-bold text-navy-900">{data.fileNumber}</h1>
              <span className="bg-navy-100 text-navy-800 px-3 py-1 rounded-full text-sm font-semibold">
                {data.status}
              </span>
              {data.jurisdiction && (
                <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-sm font-medium border border-slate-200">
                  {data.jurisdiction} Yargı
                </span>
              )}
            </div>
            
            {/* Tags Display */}
            {data.tags && data.tags.length > 0 && (
              <div className="flex items-center gap-2 mt-2 mb-2 flex-wrap">
                {data.tags.map((tag, idx) => (
                   <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-yellow-50 text-yellow-700 border border-yellow-200">
                     <Tag size={10} className="mr-1" /> {tag}
                   </span>
                ))}
              </div>
            )}

            <p className="text-lg text-slate-600">{data.courtName}</p>
          </div>
          <div className="flex gap-3">
             <button className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors">
               Düzenle
             </button>
             <button 
                onClick={onAddTask}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
             >
               <Plus size={16} />
               Görev Ekle
             </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 pt-6 border-t border-slate-100">
           <div>
             <span className="flex items-center text-sm font-medium text-slate-500 mb-1">
               <User size={16} className="mr-2" /> Davacı
             </span>
             <p className="text-slate-900 font-medium">{data.plaintiff}</p>
           </div>
           <div>
             <span className="flex items-center text-sm font-medium text-slate-500 mb-1">
               <User size={16} className="mr-2" /> Davalı
             </span>
             <p className="text-slate-900 font-medium">{data.defendant}</p>
           </div>
           <div>
             <span className="flex items-center text-sm font-medium text-slate-500 mb-1">
               <FileText size={16} className="mr-2" /> Dava Türü
             </span>
             <p className="text-slate-900 font-medium">{data.type}</p>
           </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-6 overflow-x-auto">
        {[
          { id: 'overview', label: 'Genel Bakış' },
          { id: 'hearings', label: 'Duruşma Geçmişi' },
          { id: 'notes', label: 'Notlar' },
          { id: 'documents', label: 'Belgeler' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className={`px-6 py-3 font-medium text-sm transition-colors relative whitespace-nowrap
              ${activeTab === tab.id ? 'text-navy-900' : 'text-slate-500 hover:text-slate-700'}
            `}
          >
            {tab.label}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 w-full h-0.5 bg-navy-900 rounded-t-full"></div>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="min-h-[300px]">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-semibold text-navy-900 mb-4 flex items-center gap-2">
                <Clock size={20} className="text-slate-400" />
                Dosya Görevleri
              </h3>
              {tasks.length > 0 ? (
                <ul className="space-y-3">
                  {tasks.map(t => (
                    <li key={t.id} className="flex items-start justify-between gap-3 p-3 bg-slate-50 rounded-lg group">
                      <div className="flex items-start gap-3">
                         <input type="checkbox" checked={t.isCompleted} readOnly className="mt-1" />
                         <div>
                           <p className={`text-sm font-medium ${t.isCompleted ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                             {t.title}
                           </p>
                           <p className="text-xs text-slate-500 mt-1">Son Tarih: {new Date(t.dueDate).toLocaleDateString('tr-TR')}</p>
                         </div>
                      </div>
                      <button 
                        onClick={() => onEditTask(t)}
                        className="text-slate-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Düzenle"
                      >
                        <Pencil size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center py-6">
                  <p className="text-slate-500 text-sm mb-3">Bu dosyaya ait görev bulunmuyor.</p>
                  <button onClick={onAddTask} className="text-sm text-blue-600 hover:underline">Görev Ekle</button>
                </div>
              )}
            </div>
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-semibold text-navy-900 mb-4 flex items-center gap-2">
                <FileText size={20} className="text-slate-400" />
                Dava Özeti
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
                {data.subject}
                <br /><br />
                <span className="font-medium text-slate-800">Açılış Tarihi:</span> {new Date(data.startDate).toLocaleDateString('tr-TR')}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'hearings' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="p-4 border-b border-slate-100 flex justify-end">
               <button 
                  onClick={onAddHearing}
                  className="flex items-center gap-2 text-sm bg-navy-800 text-white px-3 py-1.5 rounded-lg hover:bg-navy-700"
               >
                 <Plus size={14} /> Yeni Duruşma
               </button>
             </div>
             <div className="divide-y divide-slate-100">
                {sortedHearings.map(h => (
                  <div key={h.id} className="p-4 hover:bg-slate-50 flex flex-col sm:flex-row gap-4">
                    <div className="w-32 flex-shrink-0">
                      <div className="font-bold text-navy-900">{new Date(h.date).toLocaleDateString('tr-TR')}</div>
                      <div className="text-sm text-slate-500">{new Date(h.date).toLocaleTimeString('tr-TR', {hour:'2-digit', minute:'2-digit'})}</div>
                    </div>
                    <div className="flex-1">
                      <p className="text-slate-800 font-medium">{h.description}</p>
                      {h.location && <p className="text-xs text-slate-500 mt-1 flex items-center gap-1"><MapPin size={12}/> {h.location}</p>}
                    </div>
                    <div className="flex-shrink-0">
                      <span className={`px-2 py-1 text-xs rounded-full ${h.isCompleted ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                        {h.isCompleted ? 'Tamamlandı' : 'Bekliyor'}
                      </span>
                    </div>
                  </div>
                ))}
                {sortedHearings.length === 0 && <div className="p-8 text-center text-slate-500">Kayıtlı duruşma yok.</div>}
             </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="mb-6">
              <textarea 
                className="w-full border border-slate-300 rounded-lg p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="Bu dava ile ilgili notunuzu buraya yazın..."
                rows={3}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
              />
              <div className="flex justify-end mt-2">
                <button 
                  onClick={handleNoteSubmit}
                  disabled={!newNote.trim()}
                  className="bg-navy-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-navy-700 disabled:opacity-50"
                >
                  Not Ekle
                </button>
              </div>
            </div>
            <div className="space-y-4">
              {notes.map(note => (
                <div key={note.id} className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <p className="text-slate-800 whitespace-pre-wrap">{note.content}</p>
                  <p className="text-xs text-slate-400 mt-2 text-right">
                    {new Date(note.createdAt).toLocaleDateString('tr-TR')} {new Date(note.createdAt).toLocaleTimeString('tr-TR', {hour:'2-digit', minute:'2-digit'})}
                  </p>
                </div>
              ))}
              {notes.length === 0 && <p className="text-center text-slate-400 italic">Henüz not eklenmemiş.</p>}
            </div>
          </div>
        )}

        {activeTab === 'documents' && (
           <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center">
             <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 rounded-full mb-4">
               <FileText size={32} className="text-slate-400" />
             </div>
             <h3 className="text-lg font-medium text-navy-900 mb-2">Belgeler</h3>
             <p className="text-slate-500 mb-6">Dava dosyasına ait UYAP evraklarını veya taranmış belgeleri buraya yükleyebilirsiniz.</p>
             <button className="bg-white border border-dashed border-slate-400 text-slate-600 px-6 py-3 rounded-lg hover:bg-slate-50 hover:border-navy-500 transition-colors">
               Dosya Yüklemek için Tıklayın
             </button>
           </div>
        )}
      </div>
    </div>
  );
};

export default CaseDetail;