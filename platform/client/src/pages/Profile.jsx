import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const navigate = useNavigate();
  const { user, logout, updateProfile } = useAuth();
  const [tab, setTab] = useState('info');
  const [notifications, setNotifications] = useState([]);
  const [nickname, setNickname] = useState(user?.nickname || '');
  const [editing, setEditing] = useState(false);
  const [unread, setUnread] = useState(0);
  const fileRef = useRef(null);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t) setTab(t);
  }, [searchParams]);

  useEffect(() => {
    if (tab === 'notifications') {
      api.get('/api/notifications').then(d => { if (d) setNotifications(d); });
    }
  }, [tab]);

  useEffect(() => {
    api.get('/api/notifications/unread-count').then(d => { if (d) setUnread(d.count); });
  }, []);

  const handleAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append('avatar', file);
    try {
      const data = await api.upload('/api/user/avatar', form);
      updateProfile({ avatar: data.avatar });
    } catch (err) { alert(err.message); }
  };

  const saveNickname = async () => {
    if (!nickname.trim()) return;
    try {
      await api.put('/api/user/profile', { nickname });
      updateProfile({ nickname: nickname.trim() });
      setEditing(false);
    } catch (err) { alert(err.message); }
  };

  const markRead = async (id) => {
    await api.put(`/api/notifications/${id}/read`);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
  };

  if (!user) return null;

  const tabs = [
    { key: 'info', label: '资料' },
    { key: 'notifications', label: `通知${unread ? `(${unread})` : ''}` }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-b from-brand-500 to-brand-600 px-4 pt-8 pb-10">
        <div className="flex items-center gap-4">
          <div className="relative cursor-pointer" onClick={() => fileRef.current?.click()}>
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-white text-xl font-medium overflow-hidden">
              {user.avatar ? <img src={user.avatar} alt="" className="w-16 h-16 object-cover" /> : user.nickname?.charAt(0) || 'U'}
            </div>
            <div className="absolute bottom-0 right-0 w-5 h-5 bg-white rounded-full flex items-center justify-center">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2" strokeLinecap="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
          </div>
          <div className="text-white flex-1">
            {editing ? (
              <div className="flex items-center gap-2">
                <input value={nickname} onChange={e => setNickname(e.target.value)} className="px-2 py-1 rounded text-sm text-gray-900 w-32" />
                <button onClick={saveNickname} className="text-xs bg-white text-brand-500 px-2 py-1 rounded">保存</button>
                <button onClick={() => { setNickname(user.nickname); setEditing(false); }} className="text-xs text-white/70">取消</button>
              </div>
            ) : (
              <h2 className="text-lg font-medium" onClick={() => setEditing(true)}>{user.nickname}</h2>
            )}
            <p className="text-sm text-white/70 mt-0.5">
              {user.role === 'admin' ? '管理员' : '普通用户'}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white flex border-b border-gray-100">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-3 text-sm ${tab === t.key ? 'text-brand-500 font-medium border-b-2 border-brand-500' : 'text-gray-500'}`}
          >
            {t.key === 'notifications' && unread > 0 ? (
              <span className="relative">
                通知
                <span className="absolute -top-1 -right-3 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center">{unread}</span>
              </span>
            ) : t.label}
          </button>
        ))}
      </div>

      {tab === 'info' && (
        <div className="mt-3">
          <button onClick={() => navigate('/mine')} className="w-full bg-white px-4 py-4 border-b border-gray-50 flex items-center justify-between">
            <span className="text-sm text-gray-700">我的帖子</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
          <button onClick={() => navigate('/favorites')} className="w-full bg-white px-4 py-4 border-b border-gray-50 flex items-center justify-between">
            <span className="text-sm text-gray-700">我的收藏</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="2" strokeLinecap="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
          <div className="w-full bg-white px-4 py-4 flex items-center justify-between border-b border-gray-50">
            <span className="text-sm text-gray-700">修改昵称</span>
            <span className="text-sm text-gray-400 cursor-pointer" onClick={() => setEditing(true)}>{user.nickname}</span>
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="mt-3">
          {notifications.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="1" strokeLinecap="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>
              </div>
              <p className="text-gray-400 text-sm">暂无通知</p>
            </div>
          ) : (
            notifications.map(n => (
              <div key={n.id} onClick={() => { if (!n.is_read) markRead(n.id); navigate(`/post/${n.post_id}`); }}
                className={`bg-white px-4 py-3 border-b border-gray-50 cursor-pointer ${n.is_read ? '' : 'bg-brand-50 border-l-2 border-l-brand-500'}`}
              >
                <div className="flex items-start gap-2">
                  <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.is_read ? 'bg-gray-300' : 'bg-brand-500'}`} />
                  <div>
                    <p className="text-sm text-gray-700">{n.reply_user || '有人'} 回复了你的帖子 "{n.post_title}"</p>
                    <p className="text-xs text-gray-400 mt-0.5 truncate max-w-[240px]">{n.reply_preview}</p>
                    <p className="text-[10px] text-gray-300 mt-1">{n.created_at?.slice(5, 16)}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <div className="mt-6 px-4">
        <button onClick={() => { logout(); navigate('/login'); }} className="w-full py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-500">
          退出登录
        </button>
      </div>
    </div>
  );
}
