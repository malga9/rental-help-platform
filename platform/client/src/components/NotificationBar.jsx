import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';

export default function NotificationBar() {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    const fetch = () => {
      api.get('/api/notifications/unread-count').then(d => { if (d) setUnread(d.count); }).catch(() => {});
    };
    fetch();
    const timer = setInterval(fetch, 30000);
    return () => clearInterval(timer);
  }, [user]);

  if (!user || unread === 0) return null;

  return (
    <div
      onClick={() => window.location.href = '/profile?tab=notifications'}
      className="fixed top-0 left-0 right-0 z-50 mx-auto max-w-[480px] bg-red-500 text-white text-center text-sm py-2 cursor-pointer animate-pulse"
    >
      您有 {unread} 条新回复
    </div>
  );
}
