import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, CATEGORIES } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function CreatePost() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('other');
  const [isOfficial, setIsOfficial] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await api.post('/api/posts', { title, content, category, is_official: isOfficial });
      navigate('/', { replace: true });
    } catch (err) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  const cats = CATEGORIES.filter(c => c.key !== 'all');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white px-4 py-3 flex items-center gap-3 border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="text-gray-500">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
        <span className="text-sm font-medium text-gray-900">发布帖子</span>
        <button onClick={handleSubmit} disabled={submitting || !title.trim()} className="ml-auto text-sm text-brand-500 font-medium disabled:opacity-50">发布</button>
      </div>

      <div className="bg-white px-4 py-4 space-y-4">
        <input
          type="text" value={title} onChange={e => setTitle(e.target.value)}
          placeholder="标题（必填）" className="w-full text-[15px] font-medium outline-none placeholder:text-gray-300"
        />

        <div className="flex flex-wrap gap-2">
          {cats.map(cat => (
            <button
              key={cat.key} type="button"
              onClick={() => setCategory(cat.key)}
              className={`px-3 py-1 rounded-full text-xs transition-colors ${
                category === cat.key ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {user?.role === 'admin' && (
          <label className="flex items-center gap-2 text-sm text-gray-500">
            <input type="checkbox" checked={isOfficial} onChange={e => setIsOfficial(e.target.checked)} className="rounded accent-brand-500" />
            以平台名义发布
          </label>
        )}

        <textarea
          value={content} onChange={e => setContent(e.target.value)}
          placeholder="详细描述（选填）..." rows="8"
          className="w-full text-sm outline-none resize-none placeholder:text-gray-300 leading-relaxed"
        />
      </div>
    </div>
  );
}
