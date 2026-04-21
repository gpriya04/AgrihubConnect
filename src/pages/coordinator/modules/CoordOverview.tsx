import { useState } from 'react';
import { motion } from 'framer-motion';
import StatsCard from '@/components/StatsCard';
import { useStore } from '@/contexts/StoreContext';
import { mockHubs, mockForecasts, mockInventory, mockEarnings } from '@/lib/mock-data';
import {
  Users, Package, ShoppingCart, TrendingUp,
  Truck, Clock, CheckCircle, Zap, Trophy, Recycle, Target, AlertTriangle, AlertCircle
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';

export default function CoordOverview() {
  const { toast } = useToast();
  const { products, orders, users } = useStore(); // Get from store

  const hub = mockHubs[0]; // In a real app, this would come from the logged-in coordinator's profile

  const hubFarmers = users.filter((u) => u.role === 'farmer' && u.hubId === hub.id);
  const hubProducts = products.filter((p) => p.hubId === hub.id);
  const hubOrders = orders.filter((o) => o.hubId === hub.id);

  // Mock forecasts/inventory for now if not in store, or mapped from store
  const hubForecasts = mockForecasts.filter((f) => f.hubId === hub.id);

  const pendingFarmers = hubFarmers.filter((f) => !f.isApproved);
  const pendingOrders = hubOrders.filter((o) => o.status === 'pending' || o.status === 'accepted');
  const deliveredOrders = hubOrders.filter((o) => o.status === 'delivered');
  const totalRevenue = deliveredOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const inTransitOrders = hubOrders.filter((o) => o.status === 'in_transit');

  // Farmer leaderboard logic (simplified for now)
  const farmerSales = hubFarmers.map((farmer) => {
    // Mock earnings aggregation if not available in store yet
    const sales = mockEarnings.filter((e) => e.farmerId === farmer.id).reduce((sum, e) => sum + e.amount, 0);
    return { ...farmer, sales, rating: 4.5, onTime: 90 };
  }).sort((a, b) => b.sales - a.sales).slice(0, 5);

  // Inventory logic
  const lowStock = hubProducts.filter((p) => p.quantity < 30);

  // Delivery metrics
  const avgDeliveryTime = 2.3; // hours (mock)
  const onTimeRate = 92; // % (mock)
  const routeSavings = 15; // km (mock)

  // Automation toggles
  const [automations, setAutomations] = useState({
    autoApprove: false,
    autoAssign: true,
    autoRoutes: true,
    lowStockAlerts: true,
  });

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl lg:text-3xl font-bold">{hub.name} 📋</h1>
        <p className="text-muted-foreground text-sm mt-1">{hub.village}, {hub.district} · {hub.maxRadius}km radius</p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Farmers" value={hubFarmers.length} icon={Users} subtitle={`${pendingFarmers.length} pending`} />
        <StatsCard title="Products" value={hubProducts.length} icon={Package} variant="primary" />
        <StatsCard title="Active Orders" value={pendingOrders.length} icon={ShoppingCart} variant="secondary" />
        <StatsCard title="Revenue" value={`₹${totalRevenue}`} icon={TrendingUp} trend="up" trendValue="+18% this week" />
      </div>

      {/* Live Operations Board */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
        <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
          <Zap className="h-4 w-4 text-secondary" /> Live Operations
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Pending', count: hubOrders.filter((o) => o.status === 'pending').length, color: 'bg-secondary/10 border-secondary/30 text-secondary-foreground', icon: <Clock className="h-4 w-4" /> },
            { label: 'Accepted', count: hubOrders.filter((o) => o.status === 'accepted').length, color: 'bg-primary/10 border-primary/30 text-primary', icon: <CheckCircle className="h-4 w-4" /> },
            { label: 'In Transit', count: inTransitOrders.length, color: 'bg-accent/10 border-accent/30 text-accent', icon: <Truck className="h-4 w-4" /> },
            { label: 'Delivered', count: deliveredOrders.length, color: 'bg-sky/10 border-sky/30 text-sky', icon: <Package className="h-4 w-4" /> },
          ].map((status) => (
            <div key={status.label} className={`p-4 rounded-xl border ${status.color} text-center`}>
              <div className="flex items-center justify-center gap-2 mb-1">{status.icon}<span className="text-xs font-medium">{status.label}</span></div>
              <p className="text-2xl font-display font-bold">{status.count}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Farmer Leaderboard */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-secondary" /> Farmer Leaderboard
          </h3>
          <div className="space-y-3">
            {farmerSales.length > 0 ? farmerSales.map((farmer, i) => (
              <div key={farmer.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/20">
                <span className={`text-lg font-bold ${i === 0 ? 'text-secondary' : i === 1 ? 'text-muted-foreground' : 'text-muted-foreground/60'}`}>
                  #{i + 1}
                </span>
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                  {farmer.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{farmer.name}</p>
                  <p className="text-xs text-muted-foreground">{farmer.farmName || 'Farm'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-primary">₹{farmer.sales.toFixed(0)}</p>
                  <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <span className="text-secondary">★ {farmer.rating.toFixed(1)}</span>
                  </div>
                </div>
              </div>
            )) : <p className="text-sm text-muted-foreground">No data yet</p>}
          </div>
        </div>

        {/* Inventory Heatmap */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
            <Package className="h-4 w-4 text-primary" /> Inventory Health
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {hubProducts.slice(0, 9).map((product) => {
              const qty = product.quantity;
              const color = qty > 50 ? 'bg-primary/10 border-primary/30' : qty > 10 ? 'bg-secondary/10 border-secondary/30' : 'bg-destructive/10 border-destructive/30';
              const textColor = qty > 50 ? 'text-primary' : qty > 10 ? 'text-secondary-foreground' : 'text-destructive';
              return (
                <div key={product.id} className={`p-3 rounded-lg border ${color} text-center`}>
                  <p className="text-xs font-medium truncate">{product.name}</p>
                  <p className={`text-lg font-bold ${textColor}`}>{qty}</p>
                  <p className="text-[10px] text-muted-foreground">{product.unit}</p>
                  {qty < 10 && (
                    <Button size="sm" variant="outline" className="mt-1 text-[10px] h-6 px-2"
                      onClick={() => toast({ title: 'Restock requested', description: `Alert sent to ${product.farmerName}` })}>
                      Restock
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Delivery Efficiency + Waste Prevention */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Delivery Efficiency */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
            <Truck className="h-4 w-4 text-accent" /> Delivery Efficiency
          </h3>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-lg bg-muted/30">
              <p className="text-2xl font-display font-bold text-primary">{avgDeliveryTime}h</p>
              <p className="text-[10px] text-muted-foreground">Avg Delivery</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/30">
              <p className="text-2xl font-display font-bold text-accent">{onTimeRate}%</p>
              <p className="text-[10px] text-muted-foreground">On-Time Rate</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/30">
              <p className="text-2xl font-display font-bold text-secondary">{routeSavings}km</p>
              <p className="text-[10px] text-muted-foreground">Route Savings</p>
            </div>
          </div>
          <Progress value={onTimeRate} className="h-2 mt-3" />
          <p className="text-[10px] text-muted-foreground mt-1">Target: 95% on-time delivery</p>
        </div>

        {/* Waste Prevention */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
            <Recycle className="h-4 w-4 text-primary" /> Waste Prevention
          </h3>
          <div className="space-y-2">
            {[
              { product: 'Green Chili', daysLeft: 2, qty: '5 kg', suggestedDiscount: 30 },
              { product: 'Curry Leaves', daysLeft: 1, qty: '8 bunches', suggestedDiscount: 50 },
            ].map((item) => (
              <div key={item.product} className="flex items-center justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                <div>
                  <p className="text-sm font-medium">{item.product}</p>
                  <p className="text-[10px] text-muted-foreground">{item.qty} · Expires in {item.daysLeft} day(s)</p>
                </div>
                <Button size="sm" variant="outline" className="text-xs h-7 border-destructive/30 text-destructive hover:bg-destructive/10"
                  onClick={() => toast({ title: 'Discount applied', description: `${item.suggestedDiscount}% discount applied to ${item.product}` })}>
                  -{item.suggestedDiscount}%
                </Button>
              </div>
            ))}
            <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-center">
              <p className="text-xs text-muted-foreground">This month: <strong className="text-primary">2.3 kg</strong> waste prevented</p>
              <p className="text-[10px] text-muted-foreground">₹180 saved through discounts</p>
            </div>
          </div>
        </div>
      </div>

      {/* Automation + Communication */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Automations */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
            <Zap className="h-4 w-4 text-secondary" /> Automated Workflows
          </h3>
          <div className="space-y-3">
            {[
              { key: 'autoApprove' as const, label: 'Auto-approve farmers', desc: 'Approve verified farmers automatically' },
              { key: 'autoAssign' as const, label: 'Auto-assign orders', desc: 'Assign orders to nearest driver' },
              { key: 'autoRoutes' as const, label: 'Daily route generation', desc: 'Generate optimized routes at 6 AM' },
              { key: 'lowStockAlerts' as const, label: 'Low stock alerts', desc: 'Notify farmers when stock is low' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between p-3 rounded-lg bg-muted/20">
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                </div>
                <Switch checked={automations[item.key]} onCheckedChange={(checked) => setAutomations((prev) => ({ ...prev, [item.key]: checked }))} />
              </div>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" /> Quick Actions
          </h3>
          <div className="space-y-3">
            {pendingFarmers.length > 0 && (
              <Link to="/coordinator/farmers" className="flex items-center gap-3 p-3 rounded-lg bg-secondary/10 hover:bg-secondary/20 transition-colors">
                <AlertTriangle className="h-4 w-4 text-secondary" />
                <span className="text-sm">{pendingFarmers.length} farmer application(s) awaiting approval</span>
              </Link>
            )}
            {pendingOrders.length > 0 && (
              <Link to="/coordinator/orders" className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 hover:bg-primary/10 transition-colors">
                <ShoppingCart className="h-4 w-4 text-primary" />
                <span className="text-sm">{pendingOrders.length} orders need attention</span>
              </Link>
            )}
            {lowStock.length > 0 && (
              <Link to="/coordinator/inventory" className="flex items-center gap-3 p-3 rounded-lg bg-destructive/5 hover:bg-destructive/10 transition-colors">
                <AlertCircle className="h-4 w-4 text-destructive" />
                <span className="text-sm">{lowStock.length} products with low stock</span>
              </Link>
            )}
            <Link to="/coordinator/routes" className="flex items-center gap-3 p-3 rounded-lg bg-accent/5 hover:bg-accent/10 transition-colors">
              <Truck className="h-4 w-4 text-accent" />
              <span className="text-sm">Optimize delivery routes</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Demand Forecast */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-semibold">Demand Forecast</h3>
          <Link to="/coordinator/forecasts" className="text-xs text-primary hover:underline">View All →</Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {hubForecasts.map((f) => (
            <div key={f.id} className="bg-card rounded-lg border border-border/50 p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{f.productName}</p>
                <p className="text-xs text-muted-foreground">{f.category}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold">{f.predictedDemand} units/day</p>
                <Badge className={`text-[10px] ${f.trend === 'increasing' ? 'bg-accent/20 text-accent' :
                    f.trend === 'decreasing' ? 'bg-destructive/20 text-destructive' :
                      'bg-muted text-muted-foreground'
                  }`}>
                  {f.trend === 'increasing' ? '↑' : f.trend === 'decreasing' ? '↓' : '→'} {f.trend} · {Math.round(f.confidence * 100)}%
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
