import React, { useState } from 'react';
import { Scale, Lock, User as UserIcon, ArrowRight, CheckCircle } from 'lucide-react';

interface LoginPageProps {
  onLogin: (username: string, password: string) => boolean;
  onRegister: (username: string, password: string) => boolean;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onRegister }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const resetForm = () => {
    setUsername('');
    setPassword('');
    setError('');
    setSuccessMsg('');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!username.trim() || !password.trim()) {
      setError('Lütfen kullanıcı adı ve şifre giriniz.');
      return;
    }

    const success = onLogin(username, password);
    if (!success) {
      setError('Kullanıcı adı veya şifre hatalı.');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!username.trim() || !password.trim()) {
      setError('Lütfen tüm alanları doldurunuz.');
      return;
    }
    
    if (password.length < 4) {
      setError('Şifre en az 4 karakter olmalıdır.');
      return;
    }

    const success = onRegister(username, password);
    if (success) {
      setSuccessMsg('Kayıt başarılı! Şimdi giriş yapabilirsiniz.');
      setIsRegistering(false);
      setUsername('');
      setPassword('');
    } else {
      setError('Bu kullanıcı adı zaten alınmış.');
    }
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    resetForm();
  };

  const inputClass = "w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent transition-all";

  return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in fade-in zoom-in duration-500">
        
        {/* Header */}
        <div className="bg-slate-50 p-8 text-center border-b border-slate-100">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-navy-900 rounded-2xl mb-4 shadow-lg">
            <Scale size={32} className="text-gold-500" />
          </div>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">HukukAsist</h1>
          <p className="text-slate-500 mt-2 text-sm">
            {isRegistering ? 'Yeni Hesap Oluştur' : 'Dava Takip Sistemi'}
          </p>
        </div>

        {/* Success Message Banner */}
        {successMsg && (
          <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 text-sm flex items-center">
            <CheckCircle size={16} className="mr-2" />
            {successMsg}
          </div>
        )}

        {/* Form */}
        <div className="p-8">
          <form className="space-y-5" onSubmit={isRegistering ? handleRegisterSubmit : handleLoginSubmit}>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input 
                type="text" 
                placeholder="Kullanıcı Adı"
                required 
                className={`${inputClass} ${error ? 'border-red-300 focus:ring-red-500' : ''}`}
                value={username}
                onChange={e => setUsername(e.target.value)}
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input 
                type="password" 
                placeholder="Şifre"
                required 
                className={`${inputClass} ${error ? 'border-red-300 focus:ring-red-500' : ''}`}
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
            
            {error && (
              <p className="text-red-500 text-sm text-center font-medium animate-pulse">{error}</p>
            )}

            <div className="pt-2 flex flex-col gap-4">
              <button 
                type="submit"
                className="w-full bg-navy-800 text-white py-3.5 rounded-lg font-semibold hover:bg-navy-700 transition-colors flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-[0.98] transform duration-100"
              >
                {isRegistering ? 'Kayıt Ol' : 'Giriş Yap'}
                {!isRegistering && <ArrowRight size={18} />}
              </button>
              
              <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-slate-200"></div>
                  <span className="flex-shrink-0 mx-4 text-slate-400 text-xs">veya</span>
                  <div className="flex-grow border-t border-slate-200"></div>
              </div>

              <button 
                type="button"
                onClick={toggleMode}
                className="w-full bg-white border border-slate-300 text-slate-600 py-2.5 rounded-lg font-medium hover:bg-slate-50 transition-colors text-sm"
              >
                {isRegistering ? 'Zaten hesabınız var mı? Giriş Yapın' : 'Hesabınız yok mu? Kayıt Olun'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;