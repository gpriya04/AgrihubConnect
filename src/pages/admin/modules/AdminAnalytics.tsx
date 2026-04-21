import { motion } from 'framer-motion';
import { useStore } from '@/contexts/StoreContext';
import StatsCard from '@/components/StatsCard';
import { IndianRupee, ShoppingCart, Users, TrendingUp } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['hsl(145, 45%, 28%)', 'hsl(38, 85%, 52%)', 'hsl(85, 55%, 42%)', 'hsl(200, 65%, 55%)', 'hsl(25, 45%, 35%)'];

export default function AdminAnalytics() {
  const { orders, hubs, products, users } = useStore();

  const totalRevenue = orders.filter((o) => o.status === 'delivered').reduce((sum, o) => sum + o.totalAmount, 0);
  const totalCommission = totalRevenue * 0.05;

  // Revenue by hub
  const hubRevenue = hubs.map((hub) => {
    const revenue = orders.filter((o) => o.hubId === hub.id && o.status === 'delivered').reduce((sum, o) => sum + o.totalAmount, 0);
    return { name: hub.name.replace(' Hub', ''), revenue, orders: orders.filter((o) => o.hubId === hub.id).length };
  });

  // Category analysis
  const categorySales: Record<string, number> = {};
  orders.forEach((o) => o.items.forEach((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (product) categorySales[product.category] = (categorySales[product.category] || 0) + item.totalPrice;
  }));
  const categoryData = Object.entries(categorySales).map(([name, value]) => ({ name, value }));

  // User growth (mock for now as we don't have historical data in store yet)
  const userGrowth = [
    { month: 'Sep', farmers: 2, buyers: 1 },
    { month: 'Oct', farmers: 3, buyers: 1 },
    { month: 'Nov', farmers: 3, buyers: 2 },
    { month: 'Dec', farmers: 4, buyers: 2 },
    { month: 'Jan', farmers: 4, buyers: 3 },
    { month: 'Feb', farmers: 4, buyers: 3 },
  ];

  // Order volume
  const orderVolume = [
    { month: 'Oct', orders: 1 },
    { month: 'Nov', orders: 2 },
    { month: 'Dec', orders: 2 },
    { month: 'Jan', orders: 3 },
    { month: 'Feb', orders: 5 },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold">Platform Analytics 📊</h1>
        <p className="text-muted-foreground text-sm mt-1">Comprehensive platform performance metrics</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Revenue" value={`₹${totalRevenue}`} icon={IndianRupee} variant="primary" trend="up" trendValue="+23%" />
        <StatsCard title="Commission" value={`₹${totalCommission.toFixed(0)}`} icon={TrendingUp} />
        <StatsCard title="Total Orders" value={orders.length} icon={ShoppingCart} variant="secondary" />
        <StatsCard title="Total Users" value={users.length} icon={Users} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Hub Revenue Comparison */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">Revenue by Hub</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={hubRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(140, 15%, 88%)" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(150, 10%, 45%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} formatter={(v: number) => [`₹${v}`]} />
              <Bar dataKey="revenue" fill="hsl(145, 45%, 28%)" radius={[6, 6, 0, 0]} name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Analysis */}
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

        {/* User Growth */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">User Growth</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={userGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(140, 15%, 88%)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Legend />
              <Line type="monotone" dataKey="farmers" stroke="hsl(145, 45%, 28%)" strokeWidth={2} name="Farmers" />
              <Line type="monotone" dataKey="buyers" stroke="hsl(38, 85%, 52%)" strokeWidth={2} name="Buyers" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Order Volume */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">Order Volume Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={orderVolume}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(140, 15%, 88%)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Bar dataKey="orders" fill="hsl(85, 55%, 42%)" radius={[6, 6, 0, 0]} name="Orders" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
