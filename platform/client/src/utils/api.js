const BASE = '';

async function request(url, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json; charset=UTF-8', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${url}`, { ...options, headers });

  if (res.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    return null;
  }

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || '请求失败');
  return data;
}

export const api = {
  get: (url) => request(url),
  post: (url, body) => request(url, { method: 'POST', body: JSON.stringify(body) }),
  put: (url, body) => request(url, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (url) => request(url, { method: 'DELETE' }),
  upload: async (url, formData) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${BASE}${url}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData
    });
    if (res.status === 401) { localStorage.clear(); window.location.href = '/login'; return null; }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '上传失败');
    return data;
  }
};

export const CATEGORIES = [
  { key: 'all', label: '全部' },
  { key: 'rent_out', label: '闲置出租' },
  { key: 'sell', label: '车辆出售' },
  { key: 'buy', label: '求购车辆' },
  { key: 'mortgage', label: '抵押经验' },
  { key: 'operation', label: '私域运营' },
  { key: 'other', label: '其他' }
];
