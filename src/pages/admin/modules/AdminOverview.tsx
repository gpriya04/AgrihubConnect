import { useState } from 'react';
import { motion } from 'framer-motion';
import StatsCard from '@/components/StatsCard';
import { useStore } from '@/contexts/StoreContext';
import {
  MapPin, Users, Package, IndianRupee, ShoppingCart, TrendingUp, UserPlus,
  Shield, Ticket, Brain, DollarSign
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';

export default function AdminOverview() {
  const { orders, users, hubs } = useStore();

  const totalRevenue = orders.filter((o) => o.status === 'delivered').reduce((sum, o) => sum + o.totalAmount, 0);
  const totalCommission = totalRevenue * 0.05;
  const activeOrders = orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled').length;

  // Mock growth data for now, ideally calculated from orders timestamps
  const growthData = [
    { month: 'Sep', users: 3, orders: 1, revenue: 400 },
    { month: 'Oct', users: 5, orders: 2, revenue: 800 },
    { month: 'Nov', users: 7, orders: 3, revenue: 1200 },
    { month: 'Dec', users: 8, orders: 4, revenue: 1600 },
    { month: 'Jan', users: 9, orders: 4, revenue: 1800 },
    { month: 'Feb', users: 11, orders: 5, revenue: 2260 },
  ];

  const revenueByHub = hubs.map((hub) => ({
    name: hub.name.replace(' Hub', ''),
    revenue: orders.filter((o) => o.hubId === hub.id && o.status === 'delivered').reduce((sum, o) => sum + o.totalAmount, 0),
    orders: orders.filter((o) => o.hubId === hub.id).length,
  }));

  const roleDistribution = [
    { name: 'Farmers', value: users.filter((u) => u.role === 'farmer').length, color: 'hsl(145, 45%, 28%)' },
    { name: 'Buyers', value: users.filter((u) => u.role === 'buyer').length, color: 'hsl(38, 85%, 52%)' },
    { name: 'Coordinators', value: users.filter((u) => u.role === 'coordinator').length, color: 'hsl(85, 55%, 42%)' },
    { name: 'Admins', value: users.filter((u) => u.role === 'admin').length, color: 'hsl(200, 65%, 55%)' },
  ];

  const recentActivity = [
    { text: 'Lakshmi Narayan applied to join Madurai South Hub', time: '2 hours ago', icon: <UserPlus className="h-4 w-4 text-primary" /> },
    { text: 'New order FC-2026-003 placed by Anand Raj', time: '5 hours ago', icon: <ShoppingCart className="h-4 w-4 text-secondary" /> },
    { text: 'Order FC-2026-002 is now in transit', time: '1 day ago', icon: <TrendingUp className="h-4 w-4 text-accent" /> },
    { text: 'Kumar S completed order FC-2026-005', time: '10 days ago', icon: <Package className="h-4 w-4 text-primary" /> },
  ];

  // Fraud alerts
  const fraudAlerts = [
    { severity: 'high', message: 'Unusual order pattern detected from buyer b3', time: '1 hour ago' },
    { severity: 'medium', message: 'Multiple failed login attempts for user u4', time: '3 hours ago' },
    { severity: 'low', message: 'Pricing anomaly: Green Chili ₹80/kg vs average ₹45/kg', time: '6 hours ago' },
  ];

  // Support tickets
  const ticketStats = { open: 3, pending: 2, resolved: 12, avgResolution: '4.2h' };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl lg:text-3xl font-bold">Admin Dashboard 🛡️</h1>
        <p className="text-muted-foreground text-sm mt-1">Platform overview and management</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Revenue" value={`₹${totalRevenue}`} icon={IndianRupee} variant="primary" trend="up" trendValue="+23%" />
        <StatsCard title="Active Hubs" value={hubs.filter((h) => h.isActive).length} icon={MapPin} />
        <StatsCard title="Total Users" value={users.length} icon={Users} variant="secondary" />
        <StatsCard title="Active Orders" value={activeOrders} icon={ShoppingCart} />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Growth Chart */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">Platform Growth</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={growthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(140, 15%, 88%)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Line type="monotone" dataKey="users" stroke="hsl(145, 45%, 28%)" strokeWidth={2} name="Users" />
              <Line type="monotone" dataKey="orders" stroke="hsl(38, 85%, 52%)" strokeWidth={2} name="Orders" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue by Hub */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">Revenue by Hub</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={revenueByHub}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(140, 15%, 88%)" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(150, 10%, 45%)" />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Bar dataKey="revenue" fill="hsl(145, 45%, 28%)" radius={[6, 6, 0, 0]} name="Revenue (₹)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Financial + User Distribution */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Financial Summary */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-primary" /> Financial Summary
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-border/30"><span className="text-sm text-muted-foreground">Gross Revenue</span><span className="text-sm font-semibold">₹{totalRevenue}</span></div>
            <div className="flex justify-between py-2 border-b border-border/30"><span className="text-sm text-muted-foreground">Commission (5%)</span><span className="text-sm font-semibold text-primary">₹{totalCommission.toFixed(0)}</span></div>
            <div className="flex justify-between py-2 border-b border-border/30"><span className="text-sm text-muted-foreground">Delivery Fees</span><span className="text-sm font-semibold">₹{orders.reduce((sum, o) => sum + o.deliveryFee, 0)}</span></div>
            <div className="flex justify-between py-2 border-b border-border/30"><span className="text-sm text-muted-foreground">Pending Payments</span><span className="text-sm font-semibold text-secondary">₹{orders.filter((o) => o.paymentStatus === 'pending').reduce((sum, o) => sum + o.totalAmount, 0)}</span></div>
            <div className="flex justify-between py-2"><span className="text-sm text-muted-foreground">Projected Monthly</span><span className="text-sm font-semibold text-accent">₹{(totalRevenue * 4).toFixed(0)}</span></div>
          </div>
        </div>

        {/* User Distribution */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">User Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={roleDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" nameKey="name">
                {roleDistribution.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Fraud & Security */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
            <Shield className="h-4 w-4 text-destructive" /> Security Alerts
          </h3>
          <div className="space-y-2">
            {fraudAlerts.map((alert, i) => (
              <div key={i} className={`p-3 rounded-lg border text-sm ${alert.severity === 'high' ? 'bg-destructive/5 border-destructive/20' :
                  alert.severity === 'medium' ? 'bg-secondary/5 border-secondary/20' :
                    'bg-muted/30 border-border/30'
                }`}>
                <div className="flex items-center gap-2 mb-1">
                  <Badge className={`text-[10px] ${alert.severity === 'high' ? 'bg-destructive text-destructive-foreground' :
                      alert.severity === 'medium' ? 'bg-secondary text-secondary-foreground' :
                        'bg-muted text-muted-foreground'
                    }`}>{alert.severity}</Badge>
                  <span className="text-[10px] text-muted-foreground">{alert.time}</span>
                </div>
                <p className="text-xs">{alert.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Support Tickets + Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Support Tickets */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
            <Ticket className="h-4 w-4 text-primary" /> Support Tickets
          </h3>
          <div className="grid grid-cols-4 gap-3 text-center mb-3">
            <div className="p-2 rounded-lg bg-destructive/5"><p className="text-lg font-bold text-destructive">{ticketStats.open}</p><p className="text-[10px] text-muted-foreground">Open</p></div>
            <div className="p-2 rounded-lg bg-secondary/5"><p className="text-lg font-bold text-secondary-foreground">{ticketStats.pending}</p><p className="text-[10px] text-muted-foreground">Pending</p></div>
            <div className="p-2 rounded-lg bg-primary/5"><p className="text-lg font-bold text-primary">{ticketStats.resolved}</p><p className="text-[10px] text-muted-foreground">Resolved</p></div>
            <div className="p-2 rounded-lg bg-muted/30"><p className="text-lg font-bold">{ticketStats.avgResolution}</p><p className="text-[10px] text-muted-foreground">Avg Time</p></div>
          </div>
          <Button size="sm" variant="outline" className="w-full text-xs">View All Tickets</Button>
        </div>

        {/* Recent Activity */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {recentActivity.map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-full bg-muted/50 flex items-center justify-center shrink-0">{item.icon}</div>
                <div>
                  <p className="text-sm">{item.text}</p>
                  <p className="text-xs text-muted-foreground">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Predictive Analytics Teaser */}
      <div className="bg-gradient-to-r from-primary/5 via-accent/5 to-secondary/5 rounded-xl border border-primary/20 p-5">
        <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
          <Brain className="h-4 w-4 text-primary" /> Predictive Insights
        </h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-card/80 rounded-lg p-4 text-center">
            <p className="text-2xl font-display font-bold text-primary">+35%</p>
            <p className="text-xs text-muted-foreground">Projected user growth next quarter</p>
          </div>
          <div className="bg-card/80 rounded-lg p-4 text-center">
            <p className="text-2xl font-display font-bold text-secondary">₹12,500</p>
            <p className="text-xs text-muted-foreground">Forecasted revenue next month</p>
          </div>
          <div className="bg-card/80 rounded-lg p-4 text-center">
            <p className="text-2xl font-display font-bold text-accent">3</p>
            <p className="text-xs text-muted-foreground">Market expansion opportunities</p>
          </div>
        </div>
      </div>
    </div>
  );
}
