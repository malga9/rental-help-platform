import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'login') {
        await login(username, password);
      } else {
        await register(username, password);
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 flex flex-col justify-center px-6 max-w-sm mx-auto w-full">
        <div className="mb-10 text-center">
          <div className="w-20 h-20 bg-brand-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="3" width="15" height="13"/>
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
              <circle cx="5.5" cy="18.5" r="2.5"/>
              <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
          </div>
          <h1 className="text-[22px] font-medium text-gray-900">租赁互助平台</h1>
          <p className="text-[13px] text-gray-500 mt-1">同行资源共享 · 经验交流 · 抱团取暖</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
            <button type="button" onClick={() => { setMode('login'); setError(''); }} className={`flex-1 py-2 text-sm rounded-md ${mode === 'login' ? 'bg-white text-gray-900 font-medium shadow-sm' : 'text-gray-500'}`}>登录</button>
            <button type="button" onClick={() => { setMode('register'); setError(''); }} className={`flex-1 py-2 text-sm rounded-md ${mode === 'register' ? 'bg-white text-gray-900 font-medium shadow-sm' : 'text-gray-500'}`}>注册</button>
          </div>

          <div className="space-y-4">
            <input
              type="text" value={username} onChange={e => setUsername(e.target.value)}
              placeholder="用户名" required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-brand-500 focus:bg-white transition-colors"
            />
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="密码" required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-brand-500 focus:bg-white transition-colors"
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button type="submit" className="w-full py-3 bg-brand-500 text-white rounded-xl text-sm font-medium hover:bg-brand-600 transition-colors">
              {mode === 'login' ? '登录' : '注册'}
            </button>
          </div>
        </form>
      </div>

      <p className="text-center text-[11px] text-gray-400 pb-8">
        {mode === 'login' ? '还没有账号？' : '已有账号？'}
        <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} className="text-brand-500 ml-1">
          {mode === 'login' ? '立即注册' : '去登录'}
        </button>
      </p>
    </div>
  );
}
