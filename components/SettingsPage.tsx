import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { User as UserIcon, Moon, Sun, Bell, Shield, Save } from 'lucide-react';

interface SettingsPageProps {
  user: User;
  isDarkMode: boolean;
  toggleTheme: () => void;
  onUpdateProfile: (updatedData: Partial<User>) => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ user, isDarkMode, toggleTheme, onUpdateProfile }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
  });
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    setFormData({ name: user.name, email: user.email });
  }, [user]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(formData);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto dark:text-slate-100">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Ayarlar</h2>
        <p className="text-slate-500 dark:text-slate-400">Hesap tercihlerinizi ve görünüm ayarlarınızı yönetin.</p>
      </div>

      <div className="grid gap-6">
        
        {/* Appearance Settings */}
        <div className="bg-white dark:bg-navy-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-navy-700">
          <h3 className="text-lg font-semibold text-navy-900 dark:text-white mb-4 flex items-center gap-2">
            {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
            Görünüm
          </h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-800 dark:text-slate-200">Tema Modu</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {isDarkMode ? 'Koyu mod aktif' : 'Açık mod aktif'}
              </p>
            </div>
            <button
              onClick={toggleTheme}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-navy-500 focus:ring-offset-2 ${
                isDarkMode ? 'bg-navy-600' : 'bg-slate-200'
              }`}
            >
              <span
                className={`${
                  isDarkMode ? 'translate-x-6' : 'translate-x-1'
                } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
              />
            </button>
          </div>
        </div>

        {/* Profile Settings */}
        <div className="bg-white dark:bg-navy-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-navy-700">
           <h3 className="text-lg font-semibold text-navy-900 dark:text-white mb-6 flex items-center gap-2">
            <UserIcon size={20} />
            Profil Bilgileri
          </h3>
          
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Ad Soyad</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full p-2.5 bg-white dark:bg-navy-900 border border-slate-300 dark:border-navy-600 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-navy-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">E-Posta</label>
                <input 
                  type="email" 
                  value={formData.email}
                  disabled
                  className="w-full p-2.5 bg-slate-100 dark:bg-navy-900/50 border border-slate-300 dark:border-navy-600 rounded-lg text-slate-500 dark:text-slate-400 cursor-not-allowed"
                />
              </div>
            </div>
            
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100 dark:border-navy-700">
               {showSuccess && (
                 <span className="text-green-600 text-sm font-medium animate-pulse">Değişiklikler kaydedildi!</span>
               )}
               <button 
                type="submit"
                className="ml-auto bg-navy-800 hover:bg-navy-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
               >
                 <Save size={18} />
                 Kaydet
               </button>
            </div>
          </form>
        </div>

        {/* Mock Notifications */}
        <div className="bg-white dark:bg-navy-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-navy-700 opacity-75">
          <div className="flex items-center justify-between mb-4">
             <h3 className="text-lg font-semibold text-navy-900 dark:text-white flex items-center gap-2">
              <Bell size={20} />
              Bildirimler
            </h3>
            <span className="text-xs bg-gold-500 text-white px-2 py-1 rounded">Yakında</span>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">Duruşma Hatırlatıcıları</span>
              <div className="w-10 h-6 bg-green-500 rounded-full relative cursor-not-allowed">
                 <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">Görev Süresi Uyarıları</span>
              <div className="w-10 h-6 bg-green-500 rounded-full relative cursor-not-allowed">
                 <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SettingsPage;