import { motion } from 'framer-motion';
import { mockOrders, mockProducts, mockFarmers, mockHubs, mockEarnings } from '@/lib/mock-data';
import StatsCard from '@/components/StatsCard';
import { IndianRupee, ShoppingCart, TrendingUp, Users } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = ['hsl(145, 45%, 28%)', 'hsl(38, 85%, 52%)', 'hsl(85, 55%, 42%)', 'hsl(200, 65%, 55%)', 'hsl(25, 45%, 35%)'];

export default function CoordAnalytics() {
  const hub = mockHubs[0];
  const hubOrders = mockOrders.filter((o) => o.hubId === hub.id);
  const hubProducts = mockProducts.filter((p) => p.hubId === hub.id);
  const hubFarmers = mockFarmers.filter((f) => f.hubId === hub.id);
  const totalRevenue = hubOrders.filter((o) => o.status === 'delivered').reduce((sum, o) => sum + o.totalAmount, 0);
  const totalCommission = totalRevenue * 0.05;

  // Sales by category
  const categorySales: Record<string, number> = {};
  hubOrders.forEach((o) => o.items.forEach((item) => {
    const product = hubProducts.find((p) => p.id === item.productId);
    if (product) categorySales[product.category] = (categorySales[product.category] || 0) + item.totalPrice;
  }));
  const categoryData = Object.entries(categorySales).map(([name, value]) => ({ name, value }));

  // Farmer performance
  const farmerPerf = hubFarmers.filter((f) => f.isApproved).map((farmer) => {
    const earnings = mockEarnings.filter((e) => e.farmerId === farmer.id);
    return {
      name: farmer.name.split(' ')[0],
      revenue: earnings.reduce((sum, e) => sum + e.amount, 0),
      products: hubProducts.filter((p) => p.farmerId === farmer.id).length,
    };
  });

  // Revenue by order
  const revenueData = hubOrders.filter((o) => o.status === 'delivered').map((o) => ({
    order: o.orderNumber.slice(-3),
    revenue: o.totalAmount,
    fee: o.deliveryFee,
  }));

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold">Hub Analytics 📊</h1>
        <p className="text-muted-foreground text-sm mt-1">Performance metrics for {hub.name}</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Revenue" value={`₹${totalRevenue}`} icon={IndianRupee} variant="primary" trend="up" trendValue="+18%" />
        <StatsCard title="Commission" value={`₹${totalCommission.toFixed(0)}`} icon={TrendingUp} />
        <StatsCard title="Orders" value={hubOrders.length} icon={ShoppingCart} variant="secondary" />
        <StatsCard title="Active Farmers" value={hubFarmers.filter((f) => f.isApproved).length} icon={Users} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue Bar Chart */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">Revenue by Order</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(140, 15%, 88%)" />
              <XAxis dataKey="order" tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} formatter={(v: number) => [`₹${v}`]} />
              <Bar dataKey="revenue" fill="hsl(145, 45%, 28%)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="fee" fill="hsl(38, 85%, 52%)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Pie */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">Sales by Category</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v: number) => [`₹${v}`, 'Sales']} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Farmer Performance */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">Farmer Performance</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={farmerPerf} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(140, 15%, 88%)" />
              <XAxis type="number" tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={80} stroke="hsl(150, 10%, 45%)" />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} formatter={(v: number) => [`₹${v}`]} />
              <Bar dataKey="revenue" radius={[0, 6, 6, 0]}>
                {farmerPerf.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Delivery Efficiency */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">Delivery Metrics</h3>
          <div className="space-y-4">
            {[
              { label: 'On-Time Delivery', value: '94%', bar: 94 },
              { label: 'Avg. Delivery Time', value: '45 min', bar: 75 },
              { label: 'Orders Completed', value: `${hubOrders.filter((o) => o.status === 'delivered').length}/${hubOrders.length}`, bar: (hubOrders.filter((o) => o.status === 'delivered').length / hubOrders.length) * 100 },
              { label: 'Customer Satisfaction', value: '4.6/5.0', bar: 92 },
              { label: 'Waste Rate', value: '2.3%', bar: 97 },
            ].map((m) => (
              <div key={m.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">{m.label}</span>
                  <span className="font-semibold">{m.value}</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${m.bar}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
