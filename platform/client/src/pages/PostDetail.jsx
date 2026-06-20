import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, CATEGORIES } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [replies, setReplies] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [fav, setFav] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const adminId = 1; // default admin id

  const fetchData = async () => {
    try {
      const [p, r] = await Promise.all([api.get(`/api/posts/${id}`), api.get(`/api/posts/${id}/replies`)]);
      if (p) { setPost(p); setFav(p.is_favorited); }
      if (r) setReplies(r);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleReply = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/api/posts/${id}/replies`, { content });
      setContent('');
      fetchData();
    } catch (err) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  const toggleFav = async () => {
    try {
      if (fav) { await api.delete(`/api/favorites/${id}`); setFav(false); }
      else { await api.post(`/api/favorites/${id}`); setFav(true); }
    } catch {}
  };

  const changeStatus = async (status) => {
    if (!confirm(status === 'closed' ? '确认关闭帖子？' : '确认开启帖子？')) return;
    await api.put(`/api/posts/${id}/status`, { status });
    fetchData();
  };

  const toggleReply = async () => {
    await api.put(`/api/posts/${id}/reply-toggle`);
    fetchData();
  };

  const deletePost = async () => {
    if (!confirm('确认删除帖子？此操作不可撤销。')) return;
    await api.delete(`/api/posts/${id}`);
    navigate('/', { replace: true });
  };

  const canManage = user && (user.id === post?.user_id || user.role === 'admin' || user.id === adminId);

  if (loading) return <div className="text-center py-20 text-gray-400">加载中...</div>;
  if (!post) return <div className="text-center py-20 text-gray-400">帖子不存在</div>;

  const catLabels = { rent_out: '闲置出租', sell: '车辆出售', buy: '求购车辆', mortgage: '抵押经验', operation: '私域运营', other: '其他' };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white px-4 py-3 flex items-center gap-3 border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="text-gray-500">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <span className="text-sm font-medium text-gray-900">帖子详情</span>
      </div>

      <div className="bg-white px-4 py-4">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 text-xs font-medium shrink-0">
            {post.avatar ? <img src={post.avatar} alt="" className="w-9 h-9 rounded-full object-cover" /> : (post.nickname || 'U').charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-medium text-gray-800">{post.nickname}</span>
              {post.is_official ? <span className="text-[10px] bg-brand-500 text-white px-1.5 py-0.5 rounded">平台</span> : null}
              {post.user_role === 'admin' && !post.is_official ? <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">管理员</span> : null}
              <span className={`text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-500`}>{catLabels[post.category] || '其他'}</span>
            </div>
            <span className="text-[11px] text-gray-400">{post.created_at?.slice(0, 16)}</span>
          </div>
        </div>

        <h1 className="text-[17px] font-medium text-gray-900 mb-3">{post.title}</h1>
        {post.content && <p className="text-[14px] text-gray-600 leading-relaxed whitespace-pre-wrap">{post.content}</p>}

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
          <div className="flex items-center gap-4 text-[13px] text-gray-400">
            <span>{replies.length} 条回复</span>
            <span>{post.fav_count || 0} 收藏</span>
            {post.status === 'closed' && <span className="text-red-400">已关闭</span>}
          </div>
          <div className="flex gap-3">
            <button onClick={toggleFav} className={`text-sm ${fav ? 'text-brand-500' : 'text-gray-400'}`}>
              {fav ? '已收藏' : '收藏'}
            </button>
            {canManage && (
              <div className="flex gap-2">
                {post.status === 'open'
                  ? <button onClick={() => changeStatus('closed')} className="text-xs text-gray-500">关闭</button>
                  : <button onClick={() => changeStatus('open')} className="text-xs text-gray-500">开启</button>
                }
                <button onClick={toggleReply} className="text-xs text-gray-500">
                  {post.reply_enabled ? '禁回复' : '开回复'}
                </button>
                <button onClick={deletePost} className="text-xs text-red-400">删除</button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white mt-2 px-4 py-3">
        <h2 className="text-sm font-medium text-gray-700 mb-3">全部回复</h2>
        {replies.length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-8">暂无回复</p>
        ) : (
          replies.map(reply => (
            <div key={reply.id} className="py-3 border-b border-gray-50 last:border-0">
              <div className="flex items-start gap-2">
                <div className="w-7 h-7 rounded-full bg-brand-50 flex items-center justify-center text-brand-500 text-[10px] font-medium shrink-0">
                  {reply.avatar ? <img src={reply.avatar} alt="" className="w-7 h-7 rounded-full object-cover" /> : (reply.nickname || 'U').charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-xs font-medium text-gray-700">{reply.nickname}</span>
                    {reply.user_role === 'admin' && <span className="text-[9px] bg-amber-100 text-amber-600 px-1 rounded">管理员</span>}
                    <span className="text-[10px] text-gray-400">{reply.created_at?.slice(5, 16)}</span>
                  </div>
                  <p className="text-[13px] text-gray-600 leading-relaxed">{reply.content}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {post.status === 'open' && post.reply_enabled ? (
        <form onSubmit={handleReply} className="fixed bottom-0 left-0 right-0 mx-auto max-w-[480px] bg-white border-t border-gray-200 px-4 py-3 flex items-center gap-3 z-30">
          <input
            type="text" value={content} onChange={e => setContent(e.target.value)}
            placeholder="输入回复..." className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-full text-sm outline-none focus:border-brand-500"
          />
          <button type="submit" disabled={submitting || !content.trim()} className="shrink-0 px-5 py-2.5 bg-brand-500 text-white text-sm rounded-full disabled:opacity-50">
            发送
          </button>
        </form>
      ) : (
        <div className="fixed bottom-0 left-0 right-0 mx-auto max-w-[480px] bg-gray-50 border-t border-gray-200 px-4 py-4 text-center text-sm text-gray-400 z-30">
          {post.status === 'closed' ? '帖子已关闭，无法回复' : '回复功能已关闭'}
        </div>
      )}

      <div className="h-16" />
    </div>
  );
}
