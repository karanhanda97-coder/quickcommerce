import express from 'express';
import { createServer as createViteServer } from 'vite';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import db from './src/db';
import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
const JWT_SECRET = process.env.JWT_SECRET || 'quickstore_secret';

async function startServer() {
  const app = express();
  app.use(express.json());

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  };

  // --- Auth Routes ---
  app.post('/api/auth/register', async (req, res) => {
    const { email, password } = req.body;
    const hash = await bcrypt.hash(password, 10);
    try {
      const result = db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)').run(email, hash);
      const userId = result.lastInsertRowid;
      db.prepare('INSERT INTO settings (user_id) VALUES (?)').run(userId);
      const token = jwt.sign({ id: userId, email }, JWT_SECRET);
      res.json({ token, user: { id: userId, email } });
    } catch (e) {
      res.status(400).json({ error: 'Email already exists' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user: any = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (user && await bcrypt.compare(password, user.password_hash)) {
      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
      res.json({ token, user: { id: user.id, email: user.email, store_name: user.store_name } });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });

  // --- Store Settings ---
  app.get('/api/settings', authenticateToken, (req: any, res) => {
    const settings = db.prepare('SELECT * FROM settings WHERE user_id = ?').get(req.user.id);
    res.json(settings);
  });

  app.put('/api/settings', authenticateToken, (req: any, res) => {
    const { theme_color, store_description, store_name, niche } = req.body;
    db.prepare('UPDATE settings SET theme_color = ?, store_description = ?, niche = ? WHERE user_id = ?')
      .run(theme_color, store_description, niche, req.user.id);
    if (store_name) {
      db.prepare('UPDATE users SET store_name = ? WHERE id = ?').run(store_name, req.user.id);
    }
    res.json({ success: true });
  });

  // --- Products ---
  app.get('/api/products', authenticateToken, (req: any, res) => {
    const products = db.prepare('SELECT * FROM products WHERE user_id = ?').all(req.user.id);
    res.json(products);
  });

  app.post('/api/products', authenticateToken, (req: any, res) => {
    const { name, description, price, inventory, category, images, variants_json } = req.body;
    const result = db.prepare(`
      INSERT INTO products (user_id, name, description, price, inventory, category, images, variants_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(req.user.id, name, description, price, inventory, category, JSON.stringify(images || []), JSON.stringify(variants_json || {}));
    res.json({ id: result.lastInsertRowid });
  });

  // --- Orders ---
  app.get('/api/orders', authenticateToken, (req: any, res) => {
    const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
    res.json(orders);
  });

  app.put('/api/orders/:id', authenticateToken, (req: any, res) => {
    const { status } = req.body;
    db.prepare('UPDATE orders SET status = ? WHERE id = ? AND user_id = ?').run(status, req.params.id, req.user.id);
    res.json({ success: true });
  });

  // --- Public Storefront API ---
  app.get('/api/store/:storeName', (req, res) => {
    const user: any = db.prepare('SELECT id, store_name FROM users WHERE store_name = ?').get(req.params.storeName);
    if (!user) return res.status(404).json({ error: 'Store not found' });
    
    const settings = db.prepare('SELECT * FROM settings WHERE user_id = ?').get(user.id);
    const products = db.prepare('SELECT * FROM products WHERE user_id = ?').all(user.id);
    
    res.json({ user, settings, products });
  });

  // --- Stripe Checkout ---
  app.post('/api/checkout', async (req, res) => {
    const { items, storeId, customerEmail } = req.body;
    // In a real app, we'd verify prices from DB
    // For this demo, we'll just record the order if stripe is missing
    const total = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
    
    const orderResult = db.prepare(`
      INSERT INTO orders (user_id, customer_email, total, items_json, status)
      VALUES (?, ?, ?, ?, ?)
    `).run(storeId, customerEmail, total, JSON.stringify(items), 'paid');

    res.json({ success: true, orderId: orderResult.lastInsertRowid });
  });

  // --- Analytics ---
  app.get('/api/analytics', authenticateToken, (req: any, res) => {
    const sales: any = db.prepare('SELECT SUM(total) as totalSales, COUNT(*) as orderCount FROM orders WHERE user_id = ?').get(req.user.id);
    const recentOrders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 5').all(req.user.id);
    const inventoryAlerts = db.prepare('SELECT name, inventory FROM products WHERE user_id = ? AND inventory < 10').all(req.user.id);
    
    res.json({
      totalSales: sales?.totalSales || 0,
      orderCount: sales?.orderCount || 0,
      recentOrders,
      inventoryAlerts
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(3000, '0.0.0.0', () => {
    console.log('Server running on http://localhost:3000');
  });
}

startServer();
