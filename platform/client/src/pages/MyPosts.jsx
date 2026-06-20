import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function MyPosts() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const adminId = 1;

  const fetchPosts = async () => {
    try {
      const data = await api.get('/api/posts/mine');
      if (data) setPosts(data);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchPosts(); }, []);

  const changeStatus = async (id, status) => {
    if (!confirm(status === 'closed' ? '关闭帖子？' : '开启帖子？')) return;
    await api.put(`/api/posts/${id}/status`, { status });
    fetchPosts();
  };

  const toggleReply = async (id) => {
    await api.put(`/api/posts/${id}/reply-toggle`);
    fetchPosts();
  };

  const deletePost = async (id) => {
    if (!confirm('确认删除？不可撤销。')) return;
    await api.delete(`/api/posts/${id}`);
    fetchPosts();
  };

  const catLabels = { rent_out: '闲置出租', sell: '车辆出售', buy: '求购车辆', mortgage: '抵押经验', operation: '私域运营', other: '其他' };

  if (loading) return <div className="text-center py-20 text-gray-400">加载中...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white px-4 py-3 flex items-center gap-3 border-b border-gray-100 mb-2">
        <button onClick={() => navigate(-1)} className="text-gray-500">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <span className="text-sm font-medium text-gray-900">我的帖子</span>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20 text-gray-400 text-sm">暂无帖子</div>
      ) : (
        posts.map(post => (
          <div key={post.id} className="bg-white mx-3 mb-2 rounded-xl border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className={`text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-500`}>{catLabels[post.category] || '其他'}</span>
              <span className={`text-[10px] ${post.status === 'closed' ? 'text-red-400' : 'text-green-500'}`}>
                {post.status === 'closed' ? '已关闭' : '进行中'}
              </span>
            </div>
            <h3 className="text-[15px] font-medium text-gray-900 mb-1">{post.title}</h3>
            <p className="text-[12px] text-gray-400 mb-3">回复 {post.reply_count || 0} · {post.created_at?.slice(0, 16)}</p>
            <div className="flex gap-3 text-xs">
              {(user?.id === post.user_id || user?.role === 'admin' || user?.id === adminId) && (
                <>
                  {post.status === 'open'
                    ? <button onClick={() => changeStatus(post.id, 'closed')} className="text-gray-500">关闭帖子</button>
                    : <button onClick={() => changeStatus(post.id, 'open')} className="text-gray-500">开启帖子</button>
                  }
                  <button onClick={() => toggleReply(post.id)} className="text-gray-500">
                    {post.reply_enabled ? '关闭回复' : '开启回复'}
                  </button>
                  <button onClick={() => deletePost(post.id)} className="text-red-400">删除</button>
                </>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
