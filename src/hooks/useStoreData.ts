import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

export function useStoreData() {
  const { token } = useAuth();
  const [settings, setSettings] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!token) return;
    try {
      const [sRes, pRes] = await Promise.all([
        fetch('/api/settings', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/products', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      const sData = await sRes.json();
      const pData = await pRes.json();
      setSettings(sData);
      setProducts(pData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  return { settings, products, loading, refresh: fetchData };
}
