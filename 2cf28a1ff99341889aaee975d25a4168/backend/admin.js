// Admin APIs: analytics, vendor approvals, coupons, flash sales, fraud flags. Admin role only.
module.exports = (app, auth, orders, products, users, io) => {
  const A = auth('admin');
  const vendors = [
    { id: 2, name: 'Vendor One', status: 'approved', sales: 48200 },
    { id: 7, name: 'Pixel Forge', status: 'approved', sales: 31900 },
    { id: 8, name: 'Urban Thread', status: 'approved', sales: 22750 },
    { id: 5, name: 'Nova Labs', status: 'pending', sales: 0 },
    { id: 6, name: 'Orbit Home', status: 'pending', sales: 0 }];
  const coupons = [{ code: 'NEXORA10', percent: 10, active: true }];
  const flashSales = [];

  const series = (r) => {
    const n = { d: 12, w: 8, m: 12 }[r] || 12;
    return Array.from({ length: n }, (_, i) => Math.round(30 + i * 6 + ((i * 37) % 11) * 4 + (r === 'm' ? i * 25 : 0)));
  };

  app.get('/api/admin/analytics', A, (req, res) => {
    const r = ['d', 'w', 'm'].includes(req.query.range) ? req.query.range : 'd';
    const live = orders.reduce((s, o) => s + o.total, 0);
    const s = series(r); s[s.length - 1] += Math.round(live / 10);
    const gmv = 1840000 + live;
    res.json({
      kpis: { gmv, revenue: Math.round(gmv * 0.224), profit: Math.round(gmv * 0.071), conversion: 3.9, aov: 96.4, abandonment: 61 },
      series: s,
      categories: [['Electronics', 34], ['Gaming', 22], ['Fashion', 18], ['Smart Home', 14], ['Luxury', 8], ['Digital', 4]],
      vendors: vendors.filter(v => v.status === 'approved').map(v => ({ name: v.name, sales: v.sales })).sort((a, b) => b.sales - a.sales),
      traffic: [['Organic', 42], ['Social', 23], ['Paid ads', 21], ['Direct', 14]],
      funnel: [['Visits', 100], ['Product views', 61], ['Added to cart', 38], ['Checkout started', 19], ['Paid', 3.9]],
      cohorts: [[100, 42, 31, 26, 22], [100, 45, 34, 28], [100, 44, 33], [100, 47], [100]],
      regions: [['South Asia', 91], ['North America', 82], ['Europe', 74], ['East Asia', 68], ['Middle East', 57], ['LATAM', 45], ['Africa', 33], ['Oceania', 28]]
    });
  });

  app.get('/api/admin/vendors', A, (_q, res) => res.json(vendors));
  app.patch('/api/admin/vendors/:id', A, (req, res) => {
    const v = vendors.find(x => x.id === +req.params.id);
    if (!v) return res.status(404).json({ error: 'Vendor not found' });
    if (!['approved', 'rejected'].includes(req.body.status)) return res.status(400).json({ error: 'Status must be approved or rejected' });
    v.status = req.body.status; res.json(v);
  });

  app.get('/api/admin/coupons', A, (_q, res) => res.json(coupons));
  app.post('/api/admin/coupons', A, (req, res) => {
    const code = String(req.body.code || '').trim().toUpperCase(), percent = +req.body.percent;
    if (!code || !(percent > 0 && percent <= 90)) return res.status(400).json({ error: 'Give a code and a percent between 1 and 90' });
    if (coupons.some(c => c.code === code)) return res.status(409).json({ error: 'That code already exists' });
    const c = { code, percent, active: true }; coupons.push(c); res.status(201).json(c);
  });

  app.get('/api/admin/flash-sales', A, (_q, res) => res.json(flashSales));
  app.post('/api/admin/flash-sales', A, (req, res) => {
    const { name, percent, start, end } = req.body;
    if (!name || !(percent > 0) || !start || !end || new Date(end) <= new Date(start)) return res.status(400).json({ error: 'Name, percent and a valid start and end time are required' });
    const f = { id: flashSales.length + 1, name, percent: +percent, start, end };
    flashSales.push(f); io.emit('flash:scheduled', f); res.status(201).json(f);
  });

  app.get('/api/admin/fraud', A, (_q, res) => {
    const flags = orders.filter(o => o.total > 1000 || (o.payment === 'Cash on delivery' && o.total > 500))
      .map(o => ({ id: o.id, total: o.total, reason: o.total > 1000 ? 'High-value order' : 'Large cash-on-delivery order' }));
    res.json(flags.length ? flags : [{ id: 'NX-1039', total: 1840, reason: 'High-value order from a new account' }, { id: 'NX-1033', total: 640, reason: 'Three failed card attempts' }]);
  });
};
