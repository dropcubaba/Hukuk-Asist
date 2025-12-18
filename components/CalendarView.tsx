import React from 'react';
import { Hearing, Task } from '../types';
import { ChevronLeft, ChevronRight, CheckSquare } from 'lucide-react';

interface CalendarViewProps {
  hearings: Hearing[];
  tasks: Task[]; // Receive tasks
  onSelectHearing: (hearing: Hearing) => void;
  onDayClick: (date: Date) => void; // New prop for clicking a day
}

const CalendarView: React.FC<CalendarViewProps> = ({ hearings, tasks, onSelectHearing, onDayClick }) => {
  const today = new Date();
  const currentMonth = today.toLocaleString('tr-TR', { month: 'long', year: 'numeric' });
  
  const days = Array.from({length: 35}, (_, i) => {
    const d = new Date();
    d.setDate(today.getDate() - today.getDay() + i);
    return d;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto h-full flex flex-col">
       <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Takvim</h2>
        <div className="flex items-center gap-4 bg-white dark:bg-navy-800 p-1 rounded-lg border border-slate-200 dark:border-navy-700">
          <button className="p-2 hover:bg-slate-100 dark:hover:bg-navy-700 rounded-md dark:text-white"><ChevronLeft size={20}/></button>
          <span className="font-medium min-w-[150px] text-center dark:text-white">{currentMonth}</span>
          <button className="p-2 hover:bg-slate-100 dark:hover:bg-navy-700 rounded-md dark:text-white"><ChevronRight size={20}/></button>
        </div>
      </div>

      <div className="flex-1 bg-white dark:bg-navy-800 rounded-xl shadow-sm border border-slate-200 dark:border-navy-700 overflow-hidden flex flex-col">
        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-900">
          {['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'].map(day => (
            <div key={day} className="py-3 text-center text-sm font-semibold text-slate-500 dark:text-slate-400">
              {day}
            </div>
          ))}
        </div>
        
        {/* Grid */}
        <div className="grid grid-cols-7 flex-1 auto-rows-fr">
          {days.map((day, idx) => {
            const isToday = day.getDate() === today.getDate() && day.getMonth() === today.getMonth();
            
            // Filter Hearings
            const dayHearings = hearings.filter(h => {
              const hDate = new Date(h.date);
              return hDate.getDate() === day.getDate() && hDate.getMonth() === day.getMonth() && hDate.getFullYear() === day.getFullYear();
            });

            // Filter Tasks
            const dayTasks = tasks.filter(t => {
               const tDate = new Date(t.dueDate);
               return tDate.getDate() === day.getDate() && tDate.getMonth() === day.getMonth() && tDate.getFullYear() === day.getFullYear();
            });

            return (
              <div 
                key={idx} 
                onClick={() => onDayClick(day)} // Handle Click
                className={`border-b border-r border-slate-100 dark:border-navy-700 p-2 min-h-[100px] hover:bg-slate-50 dark:hover:bg-navy-700 transition-colors cursor-pointer group relative ${day.getMonth() !== today.getMonth() ? 'bg-slate-50/50 dark:bg-navy-900/30' : ''}`}
              >
                <div className={`text-right text-sm font-medium mb-2 ${isToday ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}>
                  {isToday ? <span className="bg-blue-100 dark:bg-blue-900/50 px-2 py-0.5 rounded-full">{day.getDate()}</span> : day.getDate()}
                </div>
                
                <div className="space-y-1 overflow-y-auto max-h-[100px]">
                  {/* Hearings */}
                  {dayHearings.map(h => (
                    <div 
                      key={h.id} 
                      className="text-xs p-1 bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 rounded truncate cursor-pointer hover:opacity-80 border-l-2 border-blue-500"
                      onClick={(e) => { e.stopPropagation(); onSelectHearing(h); }}
                      title={`Duruşma: ${h.description}`}
                    >
                      {new Date(h.date).toLocaleTimeString('tr-TR', {hour: '2-digit', minute:'2-digit'})} - {h.description}
                    </div>
                  ))}

                  {/* Tasks */}
                  {dayTasks.map(t => (
                    <div 
                      key={t.id}
                      className="text-xs p-1 bg-amber-50 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 rounded truncate flex items-center gap-1 border-l-2 border-amber-500"
                      title={`Görev: ${t.title}\n${t.description}`}
                    >
                      <CheckSquare size={10} />
                      {t.title}
                    </div>
                  ))}
                </div>
                
                {/* Hover Add Indicator */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-10 pointer-events-none">
                  <span className="text-4xl text-navy-300">+</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CalendarView;