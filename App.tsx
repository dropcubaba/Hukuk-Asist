import React, { useState, useMemo, useEffect } from 'react';
import { ViewState, LegalCase, Hearing, Task, CaseNote, TaskPriority, User, SharedPost, CaseStatus } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import CasesList from './components/CasesList';
import CaseDetail from './components/CaseDetail';
import CalendarView from './components/CalendarView';
import LoginPage from './components/LoginPage';
import SharedWorkspace from './components/SharedWorkspace';
import SettingsPage from './components/SettingsPage';
import { NewCaseModal, NewTaskModal, NewHearingModal } from './components/Modals';
import { MOCK_CASES, MOCK_HEARINGS, MOCK_TASKS, MOCK_NOTES, MOCK_SHARED_POSTS, MOCK_USERS } from './services/mockData';
import { Menu, Plus } from 'lucide-react';

const App: React.FC = () => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // App Data State (initially empty from mockData)
  const [allUsers, setAllUsers] = useState<User[]>(MOCK_USERS);

  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(false);

  // App View State
  const [currentView, setView] = useState<ViewState>(ViewState.DASHBOARD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);

  // Data State
  const [cases, setCases] = useState<LegalCase[]>(MOCK_CASES);
  const [hearings, setHearings] = useState<Hearing[]>(MOCK_HEARINGS);
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [notes, setNotes] = useState<CaseNote[]>(MOCK_NOTES);
  const [sharedPosts, setSharedPosts] = useState<SharedPost[]>(MOCK_SHARED_POSTS);

  // Modal State
  const [activeModal, setActiveModal] = useState<'newCase' | 'newTask' | 'newHearing' | null>(null);
  const [selectedDateForHearing, setSelectedDateForHearing] = useState<Date | undefined>(undefined);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);

  // Apply Theme Effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Auth Handlers
  const handleLogin = (username: string, password: string): boolean => {
    const user = allUsers.find(u => u.name === username && u.password === password);
    if (user) {
      setCurrentUser(user);
      setView(ViewState.DASHBOARD);
      return true;
    }
    return false;
  };

  const handleRegister = (username: string, password: string): boolean => {
    // Check if user already exists
    if (allUsers.some(u => u.name === username)) {
      return false;
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: username,
      password: password,
      email: '',
      role: 'lawyer'
    };
    
    setAllUsers([...allUsers, newUser]);
    return true;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView(ViewState.DASHBOARD);
    setSelectedCaseId(null);
  };

  const handleUpdateProfile = (updatedData: Partial<User>) => {
    if (currentUser) {
      const updatedUser = { ...currentUser, ...updatedData };
      setCurrentUser(updatedUser);
      setAllUsers(allUsers.map(u => u.id === currentUser.id ? updatedUser : u));
    }
  };

  // Filter Data based on Current User
  const myCases = useMemo(() => {
    if (!currentUser) return [];
    return cases.filter(c => c.ownerId === currentUser.id);
  }, [cases, currentUser]);

  const myTasks = useMemo(() => {
    if (!currentUser) return [];
    return tasks.filter(t => t.ownerId === currentUser.id);
  }, [tasks, currentUser]);

  const myHearings = useMemo(() => {
    // Hearings associated with my cases
    const myCaseIds = myCases.map(c => c.id);
    return hearings.filter(h => myCaseIds.includes(h.caseId));
  }, [hearings, myCases]);


  const handleNavigate = (view: ViewState, id?: string) => {
    if (id) {
      setSelectedCaseId(id);
    } else if (view !== ViewState.CASE_DETAIL) {
      setSelectedCaseId(null);
    }
    setView(view);
    setIsSidebarOpen(false);
  };

  // Calendar Click Handler
  const handleCalendarDayClick = (date: Date) => {
     if (myCases.length > 0) {
        setSelectedDateForHearing(date);
        if (!selectedCaseId) setSelectedCaseId(myCases[0].id);
        setActiveModal('newHearing');
     } else {
        alert("Duruşma eklemek için önce bir dava oluşturmalısınız.");
     }
  };

  // CRUD Operations
  const handleAddCase = (data: Partial<LegalCase>) => {
    if (!currentUser) return;
    const newCase: LegalCase = {
      id: Math.random().toString(36).substr(2, 9),
      ownerId: currentUser.id,
      ...data as any
    };
    setCases([newCase, ...cases]);
  };

  const handleUpdateCaseStatus = (id: string, status: CaseStatus) => {
    setCases(cases.map(c => c.id === id ? { ...c, status } : c));
  };

  // Handle Add OR Update Task
  const handleSaveTask = (data: Partial<Task>) => {
    if (!currentUser) return;

    if (taskToEdit) {
      // Update existing task
      setTasks(tasks.map(t => t.id === taskToEdit.id ? { ...t, ...data } : t));
      setTaskToEdit(null);
    } else {
      // Create new task
      const targetCaseId = data.caseId || selectedCaseId;
      const newTask: Task = {
        id: Math.random().toString(36).substr(2, 9),
        ownerId: currentUser.id,
        caseId: targetCaseId, // Can be empty string if generic
        isCompleted: false,
        ...data as any
      };
      setTasks([newTask, ...tasks]);
    }
  };

  const handleOpenNewTaskModal = () => {
    setTaskToEdit(null);
    setActiveModal('newTask');
  }

  const handleEditTask = (task: Task) => {
    setTaskToEdit(task);
    setActiveModal('newTask');
  };

  const handleAddHearing = (data: Partial<Hearing>) => {
    if (!selectedCaseId && myCases.length === 0) return;
    
    // Use selectedCaseId or default to first case if adding from global calendar
    const targetId = selectedCaseId || myCases[0].id;

    const newHearing: Hearing = {
      id: Math.random().toString(36).substr(2, 9),
      caseId: targetId,
      isCompleted: false,
      ...data as any
    };
    setHearings([newHearing, ...hearings]);
  };

  const handleAddNote = (content: string) => {
    if (!selectedCaseId) return;
    const newNote: CaseNote = {
      id: Math.random().toString(36).substr(2, 9),
      caseId: selectedCaseId,
      content,
      createdAt: new Date().toISOString()
    };
    setNotes([newNote, ...notes]);
  };

  const handleAddSharedPost = (content: string) => {
    if (!currentUser) return;
    const newPost: SharedPost = {
      id: Math.random().toString(36).substr(2, 9),
      authorId: currentUser.id,
      authorName: currentUser.name,
      content: content,
      createdAt: new Date().toISOString(),
      type: 'general'
    };
    setSharedPosts([newPost, ...sharedPosts]);
  }

  // Render Logic
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} onRegister={handleRegister} />;
  }

  const renderContent = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return (
          <Dashboard 
            userName={currentUser.name}
            cases={myCases} 
            hearings={myHearings} 
            tasks={myTasks} 
            onNavigate={handleNavigate}
            onQuickAddTask={handleOpenNewTaskModal}
            onUpdateCaseStatus={handleUpdateCaseStatus}
            onNewCase={() => setActiveModal('newCase')}
          />
        );
      
      case ViewState.CASES:
        return (
          <CasesList 
            cases={myCases} 
            onSelectCase={(id) => handleNavigate(ViewState.CASE_DETAIL, id)} 
            onNewCase={() => setActiveModal('newCase')}
          />
        );
      
      case ViewState.CASE_DETAIL:
        const selectedCase = myCases.find(c => c.id === selectedCaseId);
        if (!selectedCase) return <div>Dava bulunamadı veya erişim izniniz yok.</div>;
        return (
          <CaseDetail 
            data={selectedCase}
            hearings={hearings.filter(h => h.caseId === selectedCase.id)}
            notes={notes.filter(n => n.caseId === selectedCase.id)}
            tasks={tasks.filter(t => t.caseId === selectedCase.id)}
            onBack={() => handleNavigate(ViewState.CASES)}
            onAddTask={handleOpenNewTaskModal}
            onEditTask={handleEditTask}
            onAddHearing={() => { setSelectedDateForHearing(undefined); setActiveModal('newHearing'); }}
            onAddNote={handleAddNote}
          />
        );

      case ViewState.CALENDAR:
        return (
          <CalendarView 
            hearings={myHearings}
            tasks={myTasks}
            onSelectHearing={(h) => handleNavigate(ViewState.CASE_DETAIL, h.caseId)}
            onDayClick={handleCalendarDayClick}
          />
        );

      case ViewState.TASKS:
        return (
           <div className="p-6 max-w-7xl mx-auto">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Tüm Görevler</h2>
                <button 
                  onClick={handleOpenNewTaskModal}
                  className="flex items-center gap-2 bg-navy-800 text-white px-4 py-2 rounded-lg hover:bg-navy-700 transition-colors shadow-sm"
                >
                  <Plus size={18} />
                  Yeni Görev Ekle
                </button>
             </div>
             
             <div className="bg-white dark:bg-navy-800 rounded-xl shadow-sm border border-slate-200 dark:border-navy-700">
               {myTasks.length === 0 ? (
                 <div className="p-8 text-center text-slate-500 dark:text-slate-400">Henüz bir görev eklenmemiş.</div>
               ) : (
                myTasks.map(task => {
                  const taskCase = cases.find(c => c.id === task.caseId);
                  return (
                   <div key={task.id} className="p-4 border-b border-slate-100 dark:border-navy-700 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-navy-700/50 transition-colors group">
                     <input type="checkbox" checked={task.isCompleted} readOnly className="h-5 w-5 text-navy-900" />
                     <div className="flex-1 cursor-pointer" onClick={() => handleEditTask(task)}>
                       <div className="flex justify-between items-start">
                         <div>
                            <p className={`font-medium ${task.isCompleted ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                              {task.title}
                            </p>
                            {task.description && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">{task.description}</p>}
                            {taskCase && (
                              <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 hover:underline" onClick={(e) => { e.stopPropagation(); handleNavigate(ViewState.CASE_DETAIL, taskCase.id); }}>
                                {taskCase.fileNumber} - {taskCase.courtName}
                              </p>
                            )}
                         </div>
                         <div className="flex flex-col items-end gap-1">
                           <span className={`text-xs px-2 py-1 rounded-full ${task.priority === TaskPriority.URGENT ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
                              {task.priority}
                           </span>
                           <p className="text-xs text-slate-500 dark:text-slate-400">
                             {new Date(task.dueDate).toLocaleDateString('tr-TR')}
                           </p>
                         </div>
                       </div>
                     </div>
                   </div>
                  );
                })
               )}
             </div>
           </div>
        );

      case ViewState.SHARED:
        return (
          <SharedWorkspace 
            currentUser={currentUser}
            posts={sharedPosts}
            onAddPost={handleAddSharedPost}
            users={allUsers}
          />
        );

      case ViewState.SETTINGS:
        return (
          <SettingsPage 
            user={currentUser}
            isDarkMode={isDarkMode}
            toggleTheme={() => setIsDarkMode(!isDarkMode)}
            onUpdateProfile={handleUpdateProfile}
          />
        );

      default:
        return <div className="p-6">Sayfa bulunamadı.</div>;
    }
  };

  return (
    <div className={`flex h-screen font-sans ${isDarkMode ? 'bg-navy-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <Sidebar 
        currentView={currentView} 
        setView={setView} 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden bg-navy-900 text-white p-4 flex items-center justify-between shadow-md z-10">
          <h1 className="text-lg font-bold">HukukAsist</h1>
          <button onClick={() => setIsSidebarOpen(true)}>
            <Menu size={24} />
          </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-auto bg-opacity-90">
          {renderContent()}
        </main>
      </div>

      {/* Modals */}
      {activeModal === 'newCase' && (
        <NewCaseModal onClose={() => setActiveModal(null)} onSave={handleAddCase} />
      )}
      {activeModal === 'newTask' && (
        <NewTaskModal 
          onClose={() => setActiveModal(null)} 
          onSave={handleSaveTask} 
          cases={myCases}
          initialCaseId={selectedCaseId}
          taskToEdit={taskToEdit}
        />
      )}
      {activeModal === 'newHearing' && (
        <NewHearingModal 
          onClose={() => setActiveModal(null)} 
          onSave={handleAddHearing} 
          initialDate={selectedDateForHearing}
        />
      )}
    </div>
  );
};

export default App;