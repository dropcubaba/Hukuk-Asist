
import React, { useState } from 'react';
import { LegalCase, Hearing, Task, TaskPriority, CaseStatus, ViewState } from '../types';
import { CalendarDays, AlertCircle, FileText, CheckCircle2, ChevronRight, X, Plus, Scale, Archive, Gavel, FileCheck, Calendar, Download, Activity, Hourglass, Landmark } from 'lucide-react';

interface DashboardProps {
  userName: string;
  cases: LegalCase[];
  hearings: Hearing[];
  tasks: Task[];
  onNavigate: (view: any, id?: string) => void;
  onQuickAddTask: () => void;
  onUpdateCaseStatus: (id: string, status: CaseStatus) => void;
  onNewCase: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ userName, cases, hearings, tasks, onNavigate, onQuickAddTask, onUpdateCaseStatus, onNewCase }) => {
  // Local state for expanded views within dashboard
  // Added 'urgentTasks' to the type union to fix line 244 and other type errors
  const [activeSection, setActiveSection] = useState<'allCases' | 'activeCases' | 'calendar' | 'urgentTasks' | null>(null);
  
  // Confirmation Modal State
  const [confirmStatusModal, setConfirmStatusModal] = useState<{ isOpen: boolean, caseId: string, newStatus: CaseStatus } | null>(null);

  // Stats
  const activeCasesList = cases.filter(c => c.status === CaseStatus.DERDEST);
  const activeCasesCount = activeCasesList.length;
  
  const upcomingHearings = hearings
    .filter(h => new Date(h.date) > new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  const urgentTasks = tasks.filter(t => !t.isCompleted && (t.priority === TaskPriority.URGENT || new Date(t.dueDate).getTime() - Date.now() < 86400000 * 2));

  // Filter for Right Side Lists
  // Jurisdiction Filters
  const adliCases = cases.filter(c => c.jurisdiction === 'Adli' || !c.jurisdiction); // Default to Adli if undefined
  const idariCases = cases.filter(c => c.jurisdiction === 'İdari');

  const derdestCases = cases.filter(c => c.status === CaseStatus.DERDEST);
  const decisionCases = cases.filter(c => c.status === CaseStatus.KARAR_ASAMASI);
  const istinafCases = cases.filter(c => c.status === CaseStatus.ISTINAF);
  const danistayCases = cases.filter(c => c.status === CaseStatus.DANISTAY || c.status === CaseStatus.YARGITAY);
  const finalizedCases = cases.filter(c => c.status === CaseStatus.KESINLESTI);
  const archivedCases = cases.filter(c => c.status === CaseStatus.ARSIV);

  const handleStatusChangeRequest = (id: string, newStatus: CaseStatus) => {
    setConfirmStatusModal({ isOpen: true, caseId: id, newStatus });
  };

  const confirmStatusChange = () => {
    if (confirmStatusModal) {
      onUpdateCaseStatus(confirmStatusModal.caseId, confirmStatusModal.newStatus);
      setConfirmStatusModal(null);
    }
  };

  /**
   * Excel Export Function (CSV Format)
   * Headers updated to: Mahkeme, Dosya No, Davacı, Davalı, Dava Durumu (İstinafta vs.)
   */
  const handleExportToExcel = () => {
    // 1. Define Headers exactly as requested
    const headers = ["Mahkeme", "Dosya No", "Davacı", "Davalı", "Dava Durumu (İstinafta vs.)"];
    
    // 2. Prepare Separator (Semicolon is best for Turkish Excel)
    const SEP = ';';

    // 3. Map Data to CSV Rows
    const rows = cases.map(c => {
      // Create a rich status description including jurisdiction and tags
      const juris = c.jurisdiction || 'Adli';
      let fullStatus = `${juris} Yargı - ${c.status}`;
      
      // If there are additional tags, append them in parentheses
      if (c.tags && c.tags.length > 0) {
        fullStatus += ` (${c.tags.join(', ')})`;
      }

      return [
        c.courtName,
        c.fileNumber,
        c.plaintiff,
        c.defendant,
        fullStatus
      ];
    });

    // 4. Construct CSV Content with proper escaping
    const csvContent = [
      headers.join(SEP), 
      ...rows.map(row => 
        row.map(item => {
          const val = String(item || ''); 
          // Escape double quotes and remove semi-colons to prevent cell breaking
          return `"${val.replace(/"/g, '""').replace(/;/g, ',')}"`;
        }).join(SEP)
      )
    ].join('\r\n');

    // 5. Create Blob with BOM for Turkish Character Support (UTF-8 with BOM)
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // 6. Trigger Download
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Dava_Listesi_${new Date().toLocaleDateString('tr-TR').replace(/\./g, '-')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const StatCard = ({ title, value, icon: Icon, colorClass, bgClass, onClick, active }: any) => (
    <div 
      onClick={onClick}
      className={`p-5 rounded-xl shadow-sm border transition-all cursor-pointer select-none
        ${active ? 'ring-2 ring-navy-500 border-navy-500' : 'border-slate-200 dark:border-navy-700 hover:border-navy-300 dark:hover:border-navy-500'}
        bg-white dark:bg-navy-800 flex items-start justify-between`}
    >
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
        <h3 className={`text-2xl font-bold mt-1 ${colorClass}`}>{value}</h3>
      </div>
      <div className={`p-2 rounded-lg ${bgClass}`}>
        <Icon size={24} className={colorClass.split(' ')[0]} /> 
      </div>
    </div>
  );

  const StatusList = ({ title, items, icon: Icon, colorClass }: any) => (
    <div className="bg-white dark:bg-navy-800 rounded-xl shadow-sm border border-slate-200 dark:border-navy-700 overflow-hidden flex flex-col h-full max-h-64">
      <div className="p-3 border-b border-slate-100 dark:border-navy-700 flex items-center gap-2 bg-slate-50 dark:bg-navy-900/50">
        <Icon size={16} className={colorClass} />
        <h4 className="font-semibold text-sm text-navy-900 dark:text-white">{title}</h4>
        <span className="ml-auto text-xs bg-white dark:bg-navy-700 px-2 py-0.5 rounded-full border border-slate-200 dark:border-navy-600 text-slate-500">
          {items.length}
        </span>
      </div>
      <div className="overflow-y-auto flex-1 p-2 space-y-1">
        {items.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">Kayıt yok</p>
        ) : (
          items.map((c: LegalCase) => (
            <div 
              key={c.id} 
              className="text-xs p-2 hover:bg-slate-50 dark:hover:bg-navy-700 rounded cursor-pointer border-l-2 border-transparent hover:border-navy-300"
              onClick={() => onNavigate('case_detail', c.id)}
            >
              <div className="font-medium text-navy-900 dark:text-slate-200 truncate">{c.fileNumber}</div>
              <div className="text-slate-500 dark:text-slate-400 truncate">{c.courtName}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto relative">
      {/* Confirmation Modal */}
      {confirmStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 animate-in fade-in duration-200">
           <div className="bg-white dark:bg-navy-800 rounded-lg shadow-xl max-w-sm w-full p-6 border border-slate-200 dark:border-navy-600">
             <h3 className="text-lg font-bold text-navy-900 dark:text-white mb-2">Durum Değişikliği</h3>
             <p className="text-slate-600 dark:text-slate-300 mb-6">
               Davanın durumunu <strong>"{confirmStatusModal.newStatus}"</strong> olarak değiştirmek istediğinize emin misiniz?
             </p>
             <div className="flex justify-end gap-3">
               <button 
                 onClick={() => setConfirmStatusModal(null)}
                 className="px-4 py-2 rounded text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-navy-700"
               >
                 Hayır
               </button>
               <button 
                 onClick={confirmStatusChange}
                 className="px-4 py-2 rounded bg-navy-800 text-white hover:bg-navy-700"
               >
                 Evet, Değiştir
               </button>
             </div>
           </div>
        </div>
      )}

      <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Hoş Geldiniz, {userName}</h2>
          <p className="text-slate-500 dark:text-slate-400">Bugünün özeti ve bekleyen işleriniz.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={handleExportToExcel}
            className="flex items-center gap-2 bg-white dark:bg-navy-800 border border-slate-300 dark:border-navy-600 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-navy-700 transition-colors shadow-sm font-medium"
            title="Tüm davaları Excel listesi olarak indir"
          >
            <Download size={20} />
            Excel İndir
          </button>
          
          <button 
            onClick={onNewCase}
            className="flex items-center gap-2 bg-navy-800 text-white px-4 py-2 rounded-lg hover:bg-navy-700 transition-colors shadow-sm font-medium"
          >
            <Plus size={20} />
            Yeni Dava Ekle
          </button>
        </div>
      </div>

      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Toplam Dava" 
          value={cases.length} 
          icon={FileText} 
          colorClass="text-navy-900 dark:text-white" 
          bgClass="bg-blue-50 dark:bg-navy-700"
          active={activeSection === 'allCases'}
          onClick={() => setActiveSection(activeSection === 'allCases' ? null : 'allCases')}
        />
        
        <StatCard 
          title="Devam Eden" 
          value={activeCasesCount} 
          icon={CheckCircle2} 
          colorClass="text-emerald-700 dark:text-emerald-400" 
          bgClass="bg-emerald-50 dark:bg-emerald-900/30"
          active={activeSection === 'activeCases'}
          onClick={() => setActiveSection(activeSection === 'activeCases' ? null : 'activeCases')}
        />

        <StatCard 
          title="Yaklaşan Duruşma" 
          value={upcomingHearings.length} 
          icon={CalendarDays} 
          colorClass="text-purple-600 dark:text-purple-400" 
          bgClass="bg-purple-50 dark:bg-purple-900/30"
          active={activeSection === 'calendar'}
          onClick={() => setActiveSection(activeSection === 'calendar' ? null : 'calendar')}
        />

        <div 
          onClick={() => activeSection === 'urgentTasks' ? setActiveSection(null) : setActiveSection('urgentTasks')}
          className="bg-white dark:bg-navy-800 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-navy-700 flex items-start justify-between cursor-pointer hover:border-red-300 transition-all"
        >
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Acil Görevler</p>
            <h3 className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">{urgentTasks.length}</h3>
             {activeSection === 'urgentTasks' && (
               <button 
                 onClick={(e) => { e.stopPropagation(); onQuickAddTask(); }}
                 className="mt-2 text-xs bg-red-600 text-white px-2 py-1 rounded flex items-center gap-1 hover:bg-red-700 animate-in fade-in zoom-in"
               >
                 <Plus size={12} /> Hızlı Ekle
               </button>
             )}
          </div>
          <div className="p-2 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg">
            <AlertCircle size={24} />
          </div>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {activeSection ? (
            <div className="bg-white dark:bg-navy-800 rounded-xl shadow-lg border border-navy-100 dark:border-navy-600 p-4 animate-in slide-in-from-top-4 duration-300">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100 dark:border-navy-700">
                <h3 className="font-bold text-navy-900 dark:text-white flex items-center gap-2">
                  {activeSection === 'allCases' && 'Tüm Davalar'}
                  {activeSection === 'activeCases' && 'Devam Eden Davalar'}
                  {activeSection === 'calendar' && 'Yaklaşan Duruşma Takvimi'}
                  {activeSection === 'urgentTasks' && 'Acil Görevler Listesi'}
                </h3>
                <button onClick={() => setActiveSection(null)} className="text-slate-400 hover:text-red-500"><X size={20}/></button>
              </div>

              {/* Table List for Active Sections */}
              {(activeSection === 'allCases' || activeSection === 'activeCases') && (
                <div className="overflow-auto max-h-96">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-navy-900 text-slate-500 sticky top-0">
                      <tr>
                        <th className="p-3">No</th>
                        <th className="p-3">Mahkeme</th>
                        <th className="p-3">Durum (Değiştir)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-navy-700">
                      {(activeSection === 'allCases' ? cases : activeCasesList).map(c => (
                        <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-navy-700">
                          <td className="p-3 font-medium text-navy-900 dark:text-slate-200">{c.fileNumber}</td>
                          <td className="p-3 text-slate-700 dark:text-slate-300">{c.courtName}</td>
                          <td className="p-3">
                            <select
                              value={c.status}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => handleStatusChangeRequest(c.id, e.target.value as CaseStatus)}
                              className="bg-slate-100 text-slate-900 dark:bg-navy-600 dark:text-white rounded-md px-2 py-1 text-xs border border-slate-200 dark:border-navy-500 cursor-pointer focus:ring-2 focus:ring-blue-500 outline-none"
                            >
                              {Object.values(CaseStatus).map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                      {(activeSection === 'allCases' ? cases : activeCasesList).length === 0 && (
                        <tr><td colSpan={3} className="p-4 text-center text-slate-400">Kayıt bulunamadı.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Other Active Section Views (Calendar/Tasks) could be here */}
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-navy-800/50 rounded-xl border border-dashed border-slate-300 dark:border-navy-600 p-8 flex flex-col items-center justify-center text-slate-400 h-64">
              <Scale size={48} className="mb-4 opacity-50" />
              <p>Detayları görmek için yukarıdaki kartlara tıklayın.</p>
            </div>
          )}
        </div>

        {/* Right Column: Status Lists */}
        <div className="space-y-4">
          <h3 className="font-bold text-navy-900 dark:text-white pl-1">Dosya Durumları</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
            <StatusList 
              title="Adli Yargı Dosyaları" 
              items={adliCases} 
              icon={Scale} 
              colorClass="text-slate-800 dark:text-slate-200" 
            />
            <StatusList 
              title="İdari Yargı Dosyaları" 
              items={idariCases} 
              icon={Landmark} 
              colorClass="text-teal-600 dark:text-teal-400" 
            />
            
            <div className="h-px bg-slate-200 dark:bg-navy-700 my-2"></div>

            <StatusList 
              title="Derdest Dosyalar" 
              items={derdestCases} 
              icon={Activity} 
              colorClass="text-indigo-600" 
            />
            <StatusList 
              title="Karar Aşamasında" 
              items={decisionCases} 
              icon={Hourglass} 
              colorClass="text-fuchsia-600" 
            />
            <StatusList 
              title="İstinaftakiler" 
              items={istinafCases} 
              icon={Gavel} 
              colorClass="text-blue-600" 
            />
            <StatusList 
              title="Danıştay / Yargıtay" 
              items={danistayCases} 
              icon={Scale} 
              colorClass="text-orange-600" 
            />
            <StatusList 
              title="Kesinleşenler" 
              items={finalizedCases} 
              icon={FileCheck} 
              colorClass="text-green-600" 
            />
            <StatusList 
              title="Arşivlenenler" 
              items={archivedCases} 
              icon={Archive} 
              colorClass="text-slate-600" 
            />
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
