import { Link } from 'react-router-dom';

export default function PostCard({ post, showActions }) {
  const catColors = {
    rent_out: 'bg-green-100 text-green-700',
    sell: 'bg-blue-100 text-blue-700',
    buy: 'bg-purple-100 text-purple-700',
    mortgage: 'bg-amber-100 text-amber-700',
    operation: 'bg-cyan-100 text-cyan-700',
    other: 'bg-gray-100 text-gray-600'
  };
  const catLabels = {
    rent_out: '闲置出租', sell: '车辆出售', buy: '求购车辆',
    mortgage: '抵押经验', operation: '私域运营', other: '其他'
  };

  return (
    <Link to={`/post/${post.id}`} className="block">
      <div className="bg-white rounded-xl border border-gray-100 p-4 mx-3 mb-3">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 text-xs font-medium shrink-0">
              {post.avatar
                ? <img src={post.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                : (post.nickname || 'U').charAt(0)
              }
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="text-sm text-gray-800 truncate max-w-[120px]">{post.nickname}</span>
                {post.is_official ? <span className="text-[10px] bg-brand-500 text-white px-1.5 py-0.5 rounded">平台</span> : null}
                {post.user_role === 'admin' && !post.is_official ? <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">管理员</span> : null}
              </div>
              <span className="text-[11px] text-gray-400">{post.created_at?.slice(0, 16)}</span>
            </div>
          </div>
          <span className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ${catColors[post.category] || catColors.other}`}>
            {catLabels[post.category] || '其他'}
          </span>
        </div>
        <h3 className="text-[15px] font-medium text-gray-900 mb-1 leading-snug">{post.title}</h3>
        {post.content && (
          <p className="text-[13px] text-gray-500 leading-relaxed line-clamp-2">{post.content}</p>
        )}
        <div className="flex items-center gap-4 mt-3 text-[12px] text-gray-400">
          <span className="flex items-center gap-1">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
            {post.reply_count || 0}
          </span>
          <span className="flex items-center gap-1">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>
            {post.fav_count || 0}
          </span>
          {post.status === 'closed' && <span className="text-red-400 text-[11px]">已关闭</span>}
        </div>
      </div>
    </Link>
  );
}
