import React from 'react';
import { LayoutDashboard, Briefcase, Calendar, CheckSquare, Settings, LogOut, Scale, Users } from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, isOpen, setIsOpen, onLogout }) => {
  const menuItems = [
    { id: ViewState.DASHBOARD, label: 'Panel', icon: <LayoutDashboard size={20} /> },
    { id: ViewState.CASES, label: 'Davalar', icon: <Briefcase size={20} /> },
    { id: ViewState.CALENDAR, label: 'Takvim', icon: <Calendar size={20} /> },
    { id: ViewState.TASKS, label: 'Görevler', icon: <CheckSquare size={20} /> },
    { id: ViewState.SHARED, label: 'Ortak Alan', icon: <Users size={20} /> },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 bg-navy-900 text-slate-300 transition-transform duration-300 ease-in-out transform flex flex-col
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo Area */}
        <div className="flex items-center gap-3 h-16 px-6 bg-navy-800 border-b border-navy-700">
          <div className="p-2 bg-gold-500 rounded-lg text-white">
            <Scale size={20} />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">HukukAsist</h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id);
                setIsOpen(false);
              }}
              className={`
                flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors
                ${currentView === item.id 
                  ? 'bg-navy-700 text-white shadow-md' 
                  : 'hover:bg-navy-800 hover:text-white'}
              `}
            >
              <span className="mr-3">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-navy-800">
          <button 
            onClick={() => {
              setView(ViewState.SETTINGS);
              setIsOpen(false);
            }}
            className={`
              flex items-center w-full px-4 py-2 text-sm font-medium rounded-lg transition-colors
              ${currentView === ViewState.SETTINGS ? 'bg-navy-700 text-white' : 'text-slate-400 hover:text-white hover:bg-navy-800'}
            `}
          >
            <Settings size={18} className="mr-3" />
            Ayarlar
          </button>
          <button 
            onClick={onLogout}
            className="flex items-center w-full px-4 py-2 mt-1 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-navy-800 rounded-lg transition-colors"
          >
            <LogOut size={18} className="mr-3" />
            Çıkış Yap
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;