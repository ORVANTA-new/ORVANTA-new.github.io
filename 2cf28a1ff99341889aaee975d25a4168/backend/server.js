// NEXORA backend: run with `npm install && npm start`. In-memory data, no database needed.
const express = require('express'), cors = require('cors'), jwt = require('jsonwebtoken');
const crypto = require('crypto'), http = require('http'), { Server } = require('socket.io');

const app = express(), srv = http.createServer(app);
const io = new Server(srv, { cors: { origin: '*' } });
app.use(cors(), express.json());
app.use(express.static(require('path').join(__dirname, '..', 'frontend')));

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const hash = s => crypto.createHash('sha256').update(s).digest('hex');
const FLOW = ['Pending', 'Processing', 'Packed', 'Shipped', 'Delivered'];
const CAN = { seller: ['Processing', 'Packed'], rider: ['Shipped', 'Delivered'], admin: FLOW };

// Seed data. All demo accounts use the password: nexora123
const users = [['customer', 'Ayesha'], ['seller', 'Vendor One'], ['rider', 'Rider Ali'], ['admin', 'Admin']]
  .map(([role, name], i) => ({ id: i + 1, role, name, email: role + '@nexora.dev', pw: hash('nexora123'),
    wallet: role === 'customer' ? 120 : 0, points: role === 'customer' ? 1240 : 0 }));
const products = [
  ['Aura Headset X', 'Gaming', 249, 30], ['Orbit Smartwatch', 'Electronics', 399, 12],
  ['Lumen Smart Lamp', 'Smart Home', 89, 4], ['Vanta Leather Jacket', 'Fashion', 320, 9],
  ['Zenith Chronograph', 'Luxury', 1450, 3]
].map(([name, category, price, stock], i) => ({ id: i + 1, name, category, price, stock, vendorId: 2 }));
const orders = [];

const auth = (...roles) => (req, res, next) => {
  try {
    req.user = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SECRET);
    if (roles.length && !roles.includes(req.user.role)) return res.status(403).json({ error: 'Your role cannot do this' });
    next();
  } catch { res.status(401).json({ error: 'Sign in first' }); }
};
const me = req => users.find(u => u.id === req.user.id);

app.post('/api/auth/login', (req, res) => {
  const u = users.find(x => x.email === req.body.email && x.pw === hash(req.body.password || ''));
  if (!u) return res.status(401).json({ error: 'Email or password is wrong' });
  res.json({ token: jwt.sign({ id: u.id, role: u.role }, SECRET, { expiresIn: '8h' }), role: u.role, name: u.name });
});

app.get('/api/products', (req, res) => {
  const { q = '', cat, max } = req.query;
  res.json(products.filter(p => p.name.toLowerCase().includes(q.toLowerCase())
    && (!cat || p.category === cat) && (!max || p.price <= +max)));
});
app.post('/api/products', auth('seller', 'admin'), (req, res) => {
  const { name, category, price, stock } = req.body;
  if (!name || !(price > 0)) return res.status(400).json({ error: 'Name and a positive price are required' });
  const p = { id: products.length + 1, name, category, price, stock: stock || 0, vendorId: req.user.id };
  products.push(p); res.status(201).json(p);
});

app.post('/api/orders', auth('customer'), (req, res) => {
  const { items = [], address, payment = 'Card' } = req.body;
  if (!items.length || !address) return res.status(400).json({ error: 'Items and address are required' });
  let sub = 0;
  for (const it of items) {
    const p = products.find(x => x.id === it.id);
    if (!p || p.stock < it.qty) return res.status(409).json({ error: `Not enough stock for item ${it.id}` });
    sub += p.price * it.qty;
  }
  const shipping = sub >= 150 ? 0 : 9, total = +(sub + shipping).toFixed(2), u = me(req);
  if (payment === 'Wallet') {
    if (u.wallet < total) return res.status(402).json({ error: 'Wallet balance is too low' });
    u.wallet = +(u.wallet - total).toFixed(2);
  }
  items.forEach(it => {
    const p = products.find(x => x.id === it.id); p.stock -= it.qty;
    if (p.stock <= 5) io.emit('stock:low', { id: p.id, name: p.name, stock: p.stock });
  });
  u.points += Math.floor(total);
  const order = { id: 'NX-' + (1042 + orders.length), userId: u.id, items, address, payment, shipping, total,
    commission: +(total * 0.1).toFixed(2), status: 'Pending', createdAt: new Date().toISOString() };
  orders.unshift(order); io.emit('order:update', order); res.status(201).json(order);
});

app.get('/api/orders', auth(), (req, res) =>
  res.json(req.user.role === 'customer' ? orders.filter(o => o.userId === req.user.id) : orders));

app.patch('/api/orders/:id/status', auth('seller', 'rider', 'admin'), (req, res) => {
  const o = orders.find(x => x.id === req.params.id), next = req.body.status;
  if (!o) return res.status(404).json({ error: 'Order not found' });
  if (FLOW.indexOf(next) !== FLOW.indexOf(o.status) + 1) return res.status(400).json({ error: `Next status must be ${FLOW[FLOW.indexOf(o.status) + 1] || 'none'}` });
  if (!CAN[req.user.role].includes(next)) return res.status(403).json({ error: 'Your role cannot set this status' });
  o.status = next; io.emit('order:update', o); res.json(o);
});

app.post('/api/orders/:id/return', auth('customer'), (req, res) => {
  const o = orders.find(x => x.id === req.params.id && x.userId === req.user.id);
  if (!o) return res.status(404).json({ error: 'Order not found' });
  if (o.status !== 'Delivered') return res.status(400).json({ error: 'Only delivered orders can be returned' });
  o.status = 'Returned'; me(req).wallet = +(me(req).wallet + o.total).toFixed(2);
  io.emit('order:update', o); res.json(o);
});

app.get('/api/wallet', auth('customer'), (req, res) => res.json({ balance: me(req).wallet, points: me(req).points }));

app.get('/api/admin/kpis', auth('admin', 'seller'), (_req, res) => {
  const gmv = orders.reduce((s, o) => s + o.total, 0);
  res.json({ gmv, orders: orders.length, aov: orders.length ? +(gmv / orders.length).toFixed(2) : 0,
    platformRevenue: +orders.reduce((s, o) => s + o.commission, 0).toFixed(2) });
});

require('./admin')(app, auth, orders, products, users, io);

io.on('connection', s => s.on('chat', m => io.emit('chat', { text: String(m.text || '').slice(0, 500), at: Date.now() })));

srv.listen(process.env.PORT || 4000, () => console.log('NEXORA API on http://localhost:' + (process.env.PORT || 4000)));
