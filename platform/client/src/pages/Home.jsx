import { useState, useEffect, useCallback } from 'react';
import { api, CATEGORIES } from '../utils/api';
import PostCard from '../components/PostCard';

export default function Home() {
  const [category, setCategory] = useState('all');
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchPosts = useCallback(async (cat, pg) => {
    setLoading(true);
    try {
      const data = await api.get(`/api/posts?category=${cat}&page=${pg}`);
      if (data) {
        if (pg === 1) setPosts(data.posts);
        else setPosts(prev => [...prev, ...data.posts]);
        setTotalPages(data.totalPages);
      }
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { setPage(1); fetchPosts(category, 1); }, [category, fetchPosts]);

  const loadMore = () => {
    if (page < totalPages && !loading) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchPosts(category, nextPage);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-2">
      <div className="bg-white px-4 py-3 mb-2">
        <h1 className="text-lg font-medium text-gray-900">互助广场</h1>
      </div>

      <div className="px-3 mb-3 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {CATEGORIES.map(cat => (
          <button
            key={cat.key}
            onClick={() => setCategory(cat.key)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-[13px] transition-colors ${
              category === cat.key
                ? 'bg-brand-500 text-white'
                : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {loading && posts.length === 0 ? (
        <div className="text-center py-20 text-gray-400 text-sm">加载中...</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="1" strokeLinecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
          </div>
          <p className="text-gray-400 text-sm">暂无帖子，快来发布第一条吧</p>
        </div>
      ) : (
        posts.map(post => <PostCard key={post.id} post={post} />)
      )}

      {page < totalPages && (
        <div className="text-center py-4">
          <button onClick={loadMore} className="text-brand-500 text-sm" disabled={loading}>
            {loading ? '加载中...' : '加载更多'}
          </button>
        </div>
      )}

      <div className="h-4" />
    </div>
  );
}
