import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import { Save, Globe, Palette, Info } from 'lucide-react';

export default function Settings() {
  const { token, user, login } = useAuth();
  const [settings, setSettings] = useState({
    store_name: user?.store_name || '',
    theme_color: '#4f46e5',
    store_description: '',
    niche: 'general'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/settings', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      if (data) {
        setSettings({
          ...settings,
          theme_color: data.theme_color || '#4f46e5',
          store_description: data.store_description || '',
          niche: data.niche || 'general'
        });
      }
    })
    .finally(() => setLoading(false));
  }, [token]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        toast.success('Settings saved successfully');
        // Update user context if store name changed
        if (user) {
          login(token!, { ...user, store_name: settings.store_name });
        }
      }
    } catch (e) {
      toast.error('Failed to save settings');
    }
  };

  if (loading) return <div>Loading settings...</div>;

  return (
    <div className="max-w-4xl space-y-8">
      <form onSubmit={handleSave} className="space-y-6">
        {/* General Settings */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <Info className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold dark:text-white">General Information</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Store Name</label>
              <input 
                type="text" 
                value={settings.store_name}
                onChange={e => setSettings({...settings, store_name: e.target.value})}
                className="w-full px-4 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="mt-1 text-xs text-zinc-500">This will be used in your public URL: /store/{settings.store_name || 'your-store'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Niche</label>
              <select 
                value={settings.niche}
                onChange={e => setSettings({...settings, niche: e.target.value})}
                className="w-full px-4 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="general">General</option>
                <option value="fashion">Fashion</option>
                <option value="electronics">Electronics</option>
                <option value="home">Home & Decor</option>
                <option value="beauty">Beauty</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Store Description</label>
              <textarea 
                value={settings.store_description}
                onChange={e => setSettings({...settings, store_description: e.target.value})}
                className="w-full px-4 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 h-24"
                placeholder="Tell your customers what your store is about..."
              />
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <Palette className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold dark:text-white">Appearance</h2>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">Primary Theme Color</label>
            <div className="flex items-center gap-4">
              <input 
                type="color" 
                value={settings.theme_color}
                onChange={e => setSettings({...settings, theme_color: e.target.value})}
                className="w-12 h-12 rounded-lg cursor-pointer border-none bg-transparent"
              />
              <input 
                type="text" 
                value={settings.theme_color}
                onChange={e => setSettings({...settings, theme_color: e.target.value})}
                className="px-4 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg font-mono text-sm"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button 
            type="submit"
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20"
          >
            <Save className="w-5 h-5" />
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
