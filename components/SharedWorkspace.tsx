import React, { useState } from 'react';
import { SharedPost, User } from '../types';
import { Send, Users, UserCircle2, Bell, Circle } from 'lucide-react';

interface SharedWorkspaceProps {
  currentUser: User;
  posts: SharedPost[];
  onAddPost: (content: string) => void;
  users: User[];
}

const SharedWorkspace: React.FC<SharedWorkspaceProps> = ({ currentUser, posts, onAddPost, users }) => {
  const [newPostContent, setNewPostContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPostContent.trim()) {
      onAddPost(newPostContent);
      setNewPostContent('');
    }
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto h-full flex flex-col">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white flex items-center gap-2">
          <Users className="text-navy-600 dark:text-navy-400" />
          Ortak Çalışma Alanı
        </h2>
        <p className="text-slate-500 dark:text-slate-400">Tüm ofis çalışanları ile buradan haberleşebilirsiniz.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 h-full overflow-hidden">
        
        {/* Main Chat/Post Area */}
        <div className="flex-1 flex flex-col gap-6 h-full overflow-hidden">
          {/* Post Input */}
          <div className="bg-white dark:bg-navy-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-navy-700">
            <form onSubmit={handleSubmit} className="flex gap-4">
              <div className="flex-1">
                 <input
                  type="text"
                  placeholder="Ofis duyurusu veya mesaj paylaş..."
                  className="w-full p-3 bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-600 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-navy-500 focus:bg-white dark:focus:bg-navy-900 transition-all"
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                />
              </div>
              <button 
                type="submit" 
                disabled={!newPostContent.trim()}
                className="bg-navy-800 text-white px-6 py-2 rounded-lg font-medium hover:bg-navy-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Send size={18} />
                Paylaş
              </button>
            </form>
          </div>

          {/* Posts Feed */}
          <div className="space-y-4 flex-1 overflow-y-auto pr-2 pb-6">
            {posts.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <Bell size={48} className="mx-auto mb-4 opacity-50" />
                <p>Henüz bir paylaşım yapılmamış.</p>
              </div>
            ) : (
              posts.map((post) => (
                <div key={post.id} className="bg-white dark:bg-navy-800 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-navy-700 hover:border-navy-100 dark:hover:border-navy-600 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      {post.type === 'announcement' ? (
                         <div className="h-10 w-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-400">
                           <Bell size={20} />
                         </div>
                      ) : (
                         <div className="h-10 w-10 rounded-full bg-navy-100 dark:bg-navy-700 flex items-center justify-center text-navy-600 dark:text-navy-300">
                           <UserCircle2 size={24} />
                         </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-navy-900 dark:text-white">{post.authorName}</h4>
                        <span className="text-xs text-slate-400">
                          {new Date(post.createdAt).toLocaleDateString('tr-TR')} {new Date(post.createdAt).toLocaleTimeString('tr-TR', {hour:'2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
                        {post.content}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Active Users Sidebar */}
        <div className="w-full lg:w-72 bg-white dark:bg-navy-800 rounded-xl shadow-sm border border-slate-200 dark:border-navy-700 p-5 h-fit lg:h-full flex flex-col">
           <h3 className="font-bold text-navy-900 dark:text-white mb-4 flex items-center justify-between">
             <span className="flex items-center gap-2"><Users size={18} /> Kayıtlı Kullanıcılar</span>
             <span className="bg-navy-100 dark:bg-navy-700 text-navy-800 dark:text-navy-200 text-xs px-2 py-1 rounded-full">{users.length}</span>
           </h3>
           
           <div className="space-y-3 overflow-y-auto pr-1">
             {users.map(user => (
               <div key={user.id} className="flex items-center gap-3 p-2 hover:bg-slate-50 dark:hover:bg-navy-700/50 rounded-lg transition-colors cursor-default group">
                 <div className="relative">
                   <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-navy-900 flex items-center justify-center text-slate-500 dark:text-slate-400 group-hover:bg-navy-100 dark:group-hover:bg-navy-600 group-hover:text-navy-600 dark:group-hover:text-navy-200 transition-colors">
                     <span className="font-semibold text-sm">{user.name.charAt(0).toUpperCase()}</span>
                   </div>
                   <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 border-2 border-white dark:border-navy-800 rounded-full" title="Çevrimiçi"></div>
                 </div>
                 <div className="flex-1 min-w-0">
                   <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{user.name}</p>
                   <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                 </div>
               </div>
             ))}
           </div>

           <div className="mt-auto pt-4 border-t border-slate-100 dark:border-navy-700 text-xs text-center text-slate-400">
             Ofis içi iletişim paneli
           </div>
        </div>

      </div>
    </div>
  );
};

export default SharedWorkspace;