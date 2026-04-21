import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { mockFarmers } from '@/lib/mock-data'; // Fallback for types if needed
import { IndianRupee, TrendingUp, ShoppingCart, Star } from 'lucide-react';
import StatsCard from '@/components/StatsCard';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['hsl(145, 45%, 28%)', 'hsl(38, 85%, 52%)', 'hsl(85, 55%, 42%)', 'hsl(200, 65%, 55%)', 'hsl(25, 45%, 35%)'];

export default function FarmerAnalytics() {
  const { user } = useAuth();
  const { earnings, orders, farmers, products } = useStore();

  const farmer = farmers.find((f) => f.userId === user?.id) || farmers[0];
  const farmerEarnings = earnings.filter((e) => e.farmerId === farmer.id);
  const farmerOrders = orders.filter((o) => o.items.some((i) => i.farmerId === farmer.id));
  const farmerProducts = products.filter((p) => p.farmerId === farmer.id);

  const totalEarnings = farmerEarnings.reduce((sum, e) => sum + e.netAmount, 0);
  const totalOrders = farmerOrders.length;
  const avgOrderValue = totalOrders > 0 ? totalEarnings / totalOrders : 0;

  // Earnings over time data
  const earningsData = farmerEarnings.map((e) => ({
    date: e.paidAt,
    earnings: e.netAmount,
    amount: e.amount,
  }));

  // Sales by product
  const productSales: Record<string, number> = {};
  farmerOrders.forEach((o) => {
    o.items.filter((i) => i.farmerId === farmer.id).forEach((item) => {
      productSales[item.productName] = (productSales[item.productName] || 0) + item.totalPrice;
    });
  });
  const productData = Object.entries(productSales)
    .map(([name, value]) => ({ name: name.length > 15 ? name.slice(0, 15) + '…' : name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Category distribution
  const categoryData: Record<string, number> = {};
  farmerProducts.forEach((p) => {
    categoryData[p.category] = (categoryData[p.category] || 0) + 1;
  });
  const pieData = Object.entries(categoryData).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold">Analytics 📊</h1>
        <p className="text-muted-foreground text-sm mt-1">Track your farm performance and earnings</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Earnings" value={`₹${totalEarnings.toFixed(0)}`} icon={IndianRupee} variant="primary" trend="up" trendValue="+12% this month" />
        <StatsCard title="Total Orders" value={totalOrders} icon={ShoppingCart} />
        <StatsCard title="Avg Order Value" value={`₹${avgOrderValue.toFixed(0)}`} icon={TrendingUp} variant="secondary" />
        <StatsCard title="Products Listed" value={farmerProducts.length} icon={Star} />
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Earnings Line Chart */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">Earnings Over Time</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={earningsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(140, 15%, 88%)" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid hsl(140, 15%, 88%)', fontSize: 12 }}
                formatter={(value: number) => [`₹${value}`, 'Earnings']}
              />
              <Line type="monotone" dataKey="earnings" stroke="hsl(145, 45%, 28%)" strokeWidth={2} dot={{ fill: 'hsl(145, 45%, 28%)', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Products Bar Chart */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">Top Selling Products</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={productData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(140, 15%, 88%)" />
              <XAxis type="number" tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={100} stroke="hsl(150, 10%, 45%)" />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid hsl(140, 15%, 88%)', fontSize: 12 }}
                formatter={(value: number) => [`₹${value}`, 'Sales']}
              />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {productData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Pie Chart */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">Products by Category</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => [value, 'Products']} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Metrics */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">Monthly Performance</h3>
          <div className="space-y-4">
            {[
              { label: 'Revenue', value: `₹${totalEarnings.toFixed(0)}`, change: '+12%', positive: true },
              { label: 'Orders Fulfilled', value: `${farmerOrders.filter((o) => o.status === 'delivered').length}`, change: '+8%', positive: true },
              { label: 'Avg. Rating', value: '4.7 / 5.0', change: '+0.2', positive: true },
              { label: 'Return Rate', value: '2.1%', change: '-0.5%', positive: true },
              { label: 'New Customers', value: '12', change: '+33%', positive: true },
            ].map((metric) => (
              <div key={metric.label} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                <span className="text-sm text-muted-foreground">{metric.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{metric.value}</span>
                  <span className={`text-xs ${metric.positive ? 'text-primary' : 'text-destructive'}`}>{metric.change}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
