import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Store, Palette, Rocket, ArrowRight, Check } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Wizard() {
  const [step, setStep] = useState(1);
  const { token, user, login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    store_name: '',
    niche: 'general',
    theme_color: '#4f46e5',
    store_description: ''
  });

  const handleComplete = async () => {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        toast.success('Store created successfully!');
        if (user) {
          login(token!, { ...user, store_name: formData.store_name });
        }
        navigate('/');
      }
    } catch (e) {
      toast.error('Something went wrong');
    }
  };

  const steps = [
    { id: 1, title: 'Basics', icon: Store },
    { id: 2, title: 'Style', icon: Palette },
    { id: 3, title: 'Launch', icon: Rocket },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        {/* Progress Bar */}
        <div className="flex items-center justify-between mb-12 relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-zinc-200 dark:bg-zinc-800 -translate-y-1/2 z-0" />
          {steps.map((s) => (
            <div key={s.id} className="relative z-10 flex flex-col items-center gap-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                step >= s.id 
                  ? 'bg-indigo-600 border-indigo-600 text-white' 
                  : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-400'
              }`}>
                {step > s.id ? <Check className="w-5 h-5" /> : <s.icon className="w-5 h-5" />}
              </div>
              <span className={`text-xs font-bold uppercase tracking-wider ${
                step >= s.id ? 'text-indigo-600' : 'text-zinc-400'
              }`}>{s.title}</span>
            </div>
          ))}
        </div>

        {/* Form Content */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-10 border border-zinc-200 dark:border-zinc-800 shadow-xl">
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold dark:text-white mb-2">Let's name your store</h1>
                <p className="text-zinc-500">Pick something memorable and unique.</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Store Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Blue Bottle Coffee"
                    value={formData.store_name}
                    onChange={e => setFormData({...formData, store_name: e.target.value})}
                    className="w-full px-6 py-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Niche</label>
                  <select 
                    value={formData.niche}
                    onChange={e => setFormData({...formData, niche: e.target.value})}
                    className="w-full px-6 py-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="general">General Store</option>
                    <option value="fashion">Fashion & Apparel</option>
                    <option value="electronics">Electronics</option>
                    <option value="home">Home & Decor</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold dark:text-white mb-2">Define your brand</h1>
                <p className="text-zinc-500">Choose a color that represents your store.</p>
              </div>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">Primary Color</label>
                  <div className="flex flex-wrap gap-4 justify-center">
                    {['#4f46e5', '#e11d48', '#059669', '#d97706', '#2563eb', '#7c3aed'].map(color => (
                      <button
                        key={color}
                        onClick={() => setFormData({...formData, theme_color: color})}
                        className={`w-16 h-16 rounded-2xl border-4 transition-all ${
                          formData.theme_color === color ? 'border-indigo-600 scale-110' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Store Description</label>
                  <textarea 
                    placeholder="A short tagline for your store..."
                    value={formData.store_description}
                    onChange={e => setFormData({...formData, store_description: e.target.value})}
                    className="w-full px-6 py-4 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 h-32"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center space-y-8 animate-in zoom-in duration-500">
              <div className="w-24 h-24 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto">
                <Rocket className="w-12 h-12 text-emerald-600" />
              </div>
              <div>
                <h1 className="text-4xl font-black dark:text-white mb-4">Ready for takeoff!</h1>
                <p className="text-zinc-500 text-lg max-w-md mx-auto">
                  Your store <span className="font-bold text-zinc-900 dark:text-white">"{formData.store_name}"</span> is ready to be generated.
                </p>
              </div>
              <div className="p-6 bg-zinc-50 dark:bg-zinc-800 rounded-2xl text-left space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Store Name:</span>
                  <span className="font-bold dark:text-white">{formData.store_name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Niche:</span>
                  <span className="font-bold dark:text-white capitalize">{formData.niche}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Theme:</span>
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: formData.theme_color }} />
                </div>
              </div>
            </div>
          )}

          <div className="mt-10 flex gap-4">
            {step > 1 && (
              <button 
                onClick={() => setStep(step - 1)}
                className="flex-1 px-6 py-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-2xl font-bold"
              >
                Back
              </button>
            )}
            <button 
              onClick={() => step === 3 ? handleComplete() : setStep(step + 1)}
              disabled={step === 1 && !formData.store_name}
              className="flex-1 px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {step === 3 ? 'Launch Store' : 'Continue'}
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
