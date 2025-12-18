// Enum for Case Status
export enum CaseStatus {
  DERDEST = 'Derdest', // Ongoing
  KARAR_ASAMASI = 'Karar Aşamasında', // Decision Phase
  ISTINAF = 'İstinaf', // Appeal
  DANISTAY = 'Danıştay', // Council of State
  YARGITAY = 'Yargıtay', // Supreme Court
  KESINLESTI = 'Kesinleşti', // Finalized
  ARSIV = 'Arşiv', // Archived
}

// Enum for Task Priority
export enum TaskPriority {
  LOW = 'Düşük',
  MEDIUM = 'Orta',
  HIGH = 'Yüksek',
  URGENT = 'Acil'
}

export interface User {
  id: string;
  name: string;
  // email alanı opsiyonel veya kaldırılabilir, ancak tip güvenliği için tutuyorum, boş string geçeceğiz.
  email: string; 
  password?: string; // Added password for auth validation
  role: 'admin' | 'lawyer';
}

// Table: cases
export interface LegalCase {
  id: string;
  ownerId: string;
  fileNumber: string; // Esas No (e.g., 2024/123)
  courtName: string; // Mahkeme (e.g., Ankara 1. Asliye)
  plaintiff: string; // Davacı
  defendant: string; // Davalı
  clientSide: 'Plaintiff' | 'Defendant'; // Müvekkil Tarafı
  subject: string; // Dava Konusu
  type: string; // Dava Türü (e.g., Tazminat, Boşanma)
  status: CaseStatus;
  startDate: string;
  jurisdiction?: 'Adli' | 'İdari'; // New field for Adli/İdari distinction
  tags?: string[]; // New field for multiple secondary statuses (e.g. ["Bilirkişide", "Tedbirli"])
}

// Table: hearings
export interface Hearing {
  id: string;
  caseId: string;
  date: string; // ISO String
  description: string;
  isCompleted: boolean;
  location?: string;
}

// Table: tasks
export interface Task {
  id: string;
  ownerId: string;
  caseId?: string; // Optional
  title: string;
  description?: string; // Added description field
  dueDate: string; // ISO String
  isCompleted: boolean;
  priority: TaskPriority;
}

// Table: notes
export interface CaseNote {
  id: string;
  caseId: string;
  content: string;
  createdAt: string;
}

// Shared Workspace Post
export interface SharedPost {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
  type: 'announcement' | 'general';
}

// Navigation View State
export enum ViewState {
  DASHBOARD = 'dashboard',
  CASES = 'cases',
  CASE_DETAIL = 'case_detail',
  CALENDAR = 'calendar',
  TASKS = 'tasks',
  SHARED = 'shared_workspace',
  SETTINGS = 'settings'
}