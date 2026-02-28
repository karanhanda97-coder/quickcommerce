import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ShoppingCart, ShoppingBag, Search, Menu, X, Plus, Minus, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Storefront() {
  const { storeName } = useParams();
  const [store, setStore] = useState<any>(null);
  const [cart, setCart] = useState<any[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [customerEmail, setCustomerEmail] = useState('');

  useEffect(() => {
    fetch(`/api/store/${storeName}`)
      .then(res => res.json())
      .then(setStore)
      .finally(() => setLoading(false));
  }, [storeName]);

  const addToCart = (product: any) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    toast.success('Added to cart');
  };

  const removeFromCart = (id: number) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleCheckout = async () => {
    if (!customerEmail) {
      toast.error('Please enter your email');
      return;
    }
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          storeId: store.user.id,
          customerEmail
        })
      });
      if (res.ok) {
        toast.success('Order placed successfully!');
        setCart([]);
        setIsCartOpen(false);
      }
    } catch (e) {
      toast.error('Checkout failed');
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center">Loading store...</div>;
  if (!store || store.error) return <div className="flex h-screen items-center justify-center">Store not found</div>;

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="min-h-screen bg-white" style={{ '--primary': store.settings.theme_color } as any}>
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <h1 className="text-2xl font-black tracking-tighter" style={{ color: store.settings.theme_color }}>
            {store.user.store_name}
          </h1>
          
          <div className="flex items-center gap-6">
            <button className="p-2 hover:bg-zinc-50 rounded-full transition-colors">
              <Search className="w-5 h-5 text-zinc-600" />
            </button>
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 hover:bg-zinc-50 rounded-full transition-colors"
            >
              <ShoppingCart className="w-5 h-5 text-zinc-600" />
              {cart.length > 0 && (
                <span className="absolute top-0 right-0 w-5 h-5 bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white" style={{ backgroundColor: store.settings.theme_color }}>
                  {cart.reduce((s, i) => s + i.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header className="py-20 px-6 bg-zinc-50">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-5xl font-black mb-6 tracking-tight">Welcome to {store.user.store_name}</h2>
          <p className="text-xl text-zinc-600 max-w-2xl mx-auto">
            {store.settings.store_description || 'Discover our curated collection of amazing products.'}
          </p>
        </div>
      </header>

      {/* Product Grid */}
      <main className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {store.products.map((product: any) => (
            <div key={product.id} className="group">
              <div className="aspect-square bg-zinc-100 rounded-3xl overflow-hidden mb-4 relative">
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingBag className="w-12 h-12 text-zinc-300" />
                </div>
                <button 
                  onClick={() => addToCart(product)}
                  className="absolute bottom-4 right-4 w-12 h-12 bg-white rounded-2xl shadow-xl flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300 hover:scale-110"
                >
                  <Plus className="w-6 h-6" style={{ color: store.settings.theme_color }} />
                </button>
              </div>
              <h3 className="font-bold text-lg mb-1">{product.name}</h3>
              <p className="text-zinc-500 text-sm mb-2 line-clamp-1">{product.description}</p>
              <p className="font-black text-xl" style={{ color: store.settings.theme_color }}>
                ${product.price.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      </main>

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
          <div className="absolute inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl flex flex-col">
            <div className="p-6 border-b flex items-center justify-between">
              <h2 className="text-xl font-bold">Your Cart</h2>
              <button onClick={() => setIsCartOpen(false)}><X className="w-6 h-6" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cart.length === 0 ? (
                <div className="text-center py-20">
                  <ShoppingBag className="w-16 h-16 text-zinc-200 mx-auto mb-4" />
                  <p className="text-zinc-500">Your cart is empty</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-20 h-20 bg-zinc-100 rounded-2xl flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-8 h-8 text-zinc-300" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <h4 className="font-bold">{item.name}</h4>
                        <button onClick={() => removeFromCart(item.id)} className="text-zinc-400 hover:text-red-500">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-sm text-zinc-500 mb-3">${item.price.toFixed(2)}</p>
                      <div className="flex items-center gap-3">
                        <button onClick={() => updateQuantity(item.id, -1)} className="p-1 border rounded hover:bg-zinc-50"><Minus className="w-3 h-3" /></button>
                        <span className="text-sm font-bold">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} className="p-1 border rounded hover:bg-zinc-50"><Plus className="w-3 h-3" /></button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t bg-zinc-50 space-y-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Your Email</label>
                  <input 
                    type="email" 
                    placeholder="customer@example.com"
                    value={customerEmail}
                    onChange={e => setCustomerEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-white border rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <button 
                  onClick={handleCheckout}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:brightness-110 transition-all"
                  style={{ backgroundColor: store.settings.theme_color }}
                >
                  Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
