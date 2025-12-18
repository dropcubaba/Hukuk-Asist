import React, { useState } from 'react';
import { LegalCase, CaseStatus } from '../types';
import { Plus, Filter, FolderOpen, Tag } from 'lucide-react';
import SearchInput from './SearchInput';

interface CasesListProps {
  cases: LegalCase[];
  onSelectCase: (caseId: string) => void;
  onNewCase: () => void;
}

const CasesList: React.FC<CasesListProps> = ({ cases, onSelectCase, onNewCase }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const filteredCases = cases.filter(c => {
    const matchesSearch = 
      c.fileNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.plaintiff.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.defendant.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'ALL' || c.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: CaseStatus) => {
    switch (status) {
      case CaseStatus.DERDEST: return 'bg-amber-100 text-amber-800';
      case CaseStatus.KARAR_ASAMASI: return 'bg-purple-100 text-purple-800';
      case CaseStatus.KESINLESTI: return 'bg-green-100 text-green-800';
      case CaseStatus.ISTINAF: return 'bg-blue-100 text-blue-800';
      case CaseStatus.DANISTAY: return 'bg-red-100 text-red-800';
      case CaseStatus.YARGITAY: return 'bg-orange-100 text-orange-800';
      case CaseStatus.ARSIV: return 'bg-slate-200 text-slate-600';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-navy-900">Davalar</h2>
          <p className="text-slate-500">Tüm dosyalarınızı buradan yönetin.</p>
        </div>
        <button 
          onClick={onNewCase}
          className="flex items-center gap-2 bg-navy-800 text-white px-4 py-2 rounded-lg hover:bg-navy-700 transition-colors shadow-sm"
        >
          <Plus size={18} />
          Yeni Dava Ekle
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <SearchInput 
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Dosya No, Davacı veya Davalı ara..."
          />
        </div>
        <div className="flex items-center gap-2 min-w-[200px]">
          <Filter size={20} className="text-slate-400" />
          <select 
            className="w-full p-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="ALL">Tüm Durumlar</option>
            {Object.values(CaseStatus).map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table - Responsive Wrapper */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1">
        {filteredCases.length === 0 ? (
           <div className="flex flex-col items-center justify-center h-64 text-slate-400">
             <FolderOpen size={48} className="mb-4 opacity-50" />
             <p className="text-lg font-medium">Henüz kayıtlı dava yok veya arama sonucu bulunamadı.</p>
             {cases.length === 0 && <p className="text-sm">Yeni bir dava ekleyerek başlayın.</p>}
           </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                <th className="px-6 py-4 font-semibold">Dosya No</th>
                <th className="px-6 py-4 font-semibold">Mahkeme</th>
                <th className="px-6 py-4 font-semibold">Taraflar</th>
                <th className="px-6 py-4 font-semibold">Konu</th>
                <th className="px-6 py-4 font-semibold">Durum</th>
                <th className="px-6 py-4 font-semibold text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCases.map((c) => (
                <tr 
                  key={c.id} 
                  className="hover:bg-blue-50/50 cursor-pointer transition-colors"
                  onClick={() => onSelectCase(c.id)}
                >
                  <td className="px-6 py-4 font-medium text-navy-900">{c.fileNumber}</td>
                  <td className="px-6 py-4 text-slate-600">{c.courtName}</td>
                  <td className="px-6 py-4">
                    <div className="text-sm">
                      <p className="font-medium text-slate-700"><span className="text-xs text-slate-400">D:</span> {c.plaintiff}</p>
                      <p className="font-medium text-slate-700"><span className="text-xs text-slate-400">K:</span> {c.defendant}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600 text-sm">{c.type}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1 items-start">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(c.status)}`}>
                        {c.status}
                      </span>
                      {c.tags && c.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {c.tags.slice(0, 2).map((tag, i) => (
                            <span key={i} className="inline-flex items-center px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-600 border border-slate-200">
                              <Tag size={8} className="mr-1" /> {tag}
                            </span>
                          ))}
                          {c.tags.length > 2 && <span className="text-[10px] text-slate-400">+{c.tags.length - 2}</span>}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-blue-600 font-medium text-sm">
                    Detay
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </div>
    </div>
  );
};

export default CasesList;