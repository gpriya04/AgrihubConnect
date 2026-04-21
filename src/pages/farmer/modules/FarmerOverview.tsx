import { useState } from 'react';
import { motion } from 'framer-motion';
import StatsCard from '@/components/StatsCard';
import ProductCard from '@/components/ProductCard';
import OrderCard from '@/components/OrderCard';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { mockFarmers } from '@/lib/mock-data';
import {
  IndianRupee, Package, ShoppingCart, Leaf, Lightbulb, Zap,
  Cloud, Wind, Droplets,
  Calendar, Award, Heart, MessageSquare, Video, AlertTriangle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

// Mock weather data
const weatherData = {
  current: { temp: 32, condition: 'Partly Cloudy', humidity: 65, wind: 12, icon: '⛅' },
  alerts: [
    { type: 'rain', message: 'Heavy rain expected tomorrow — harvest tomatoes early', severity: 'warning' },
    { type: 'heat', message: 'Heat wave alert for next 3 days — ensure irrigation', severity: 'info' },
  ],
  forecast: [
    { day: 'Mon', temp: 33, icon: '☀️' },
    { day: 'Tue', temp: 28, icon: '🌧️' },
    { day: 'Wed', temp: 27, icon: '🌧️' },
    { day: 'Thu', temp: 30, icon: '⛅' },
    { day: 'Fri', temp: 32, icon: '☀️' },
    { day: 'Sat', temp: 34, icon: '☀️' },
    { day: 'Sun', temp: 31, icon: '⛅' },
  ],
};

// Seasonal calendar
const seasonalCalendar: Record<string, { color: string; emoji: string; crops: string[]; harvest: string[]; demand: string[] }> = {
  'Rabi (Winter)': { color: 'bg-sky-500/10 border-sky-500/30', emoji: '❄️', crops: ['Wheat', 'Mustard', 'Peas', 'Gram'], harvest: ['Rice', 'Sugarcane'], demand: ['Onions', 'Tomatoes', 'Potatoes'] },
  'Kharif (Monsoon)': { color: 'bg-primary/10 border-primary/30', emoji: '🌧️', crops: ['Rice', 'Cotton', 'Maize', 'Soybean'], harvest: ['Wheat', 'Mustard'], demand: ['Mangoes', 'Watermelon'] },
  'Zaid (Summer)': { color: 'bg-secondary/10 border-secondary/30', emoji: '☀️', crops: ['Watermelon', 'Cucumber', 'Muskmelon'], harvest: ['Peas', 'Gram'], demand: ['Coconut', 'Sugarcane Juice'] },
};

// Loyalty badges
const allBadges = [
  { id: 'top_seller', name: 'Top Seller', emoji: '🏆', requirement: '1000+ kg sold', earned: true, earnedDate: '2026-01-15', color: 'from-secondary to-secondary/60' },
  { id: 'quality', name: 'Consistent Quality', emoji: '⭐', requirement: '4.5+ rating for 3 months', earned: true, earnedDate: '2026-01-01', color: 'from-primary to-accent' },
  { id: 'fast_delivery', name: 'Fast Delivery', emoji: '🚀', requirement: '95% on-time delivery', earned: true, earnedDate: '2025-12-20', color: 'from-sky-500 to-primary' },
  { id: 'perfect', name: 'Perfect Orders', emoji: '💯', requirement: '100 orders with 5 stars', earned: false, earnedDate: null, color: 'from-muted to-muted' },
  { id: 'eco', name: 'Eco Warrior', emoji: '🌿', requirement: 'Zero waste for 1 month', earned: false, earnedDate: null, color: 'from-muted to-muted' },
  { id: 'premium', name: 'Premium Farmer', emoji: '👑', requirement: '10,000+ kg sold', earned: false, earnedDate: null, color: 'from-muted to-muted' },
];

// Community posts
const communityPosts = [
  { id: 1, farmer: 'Priya Devi', farm: 'Sunrise Organics', text: 'Just harvested 200kg of beautiful tomatoes! This season has been amazing 🍅', time: '2 hours ago', likes: 12, comments: 3, avatar: 'P' },
  { id: 2, farmer: 'Muthu Vel', farm: 'Heritage Fields', text: 'Tip: Apply neem oil spray early morning for best pest control results. Works wonders on chili plants! 🌶️', time: '5 hours ago', likes: 24, comments: 8, avatar: 'M' },
  { id: 3, farmer: 'Lakshmi Narayan', farm: 'Golden Harvest', text: 'Our turmeric is looking golden this year! Can\'t wait to bring it to market 🧡', time: '1 day ago', likes: 18, comments: 5, avatar: 'L' },
];

export default function FarmerOverview() {
  const { user } = useAuth();
  const { products, orders, earnings, farmers } = useStore();
  const { toast } = useToast();

  const farmer = farmers.find((f) => f.userId === user?.id) || farmers[0];

  const farmerProducts = products.filter((p) => p.farmerId === farmer.id);
  const farmerOrders = orders.filter((o) =>
    o.items.some((item) => item.farmerId === farmer.id)
  );
  const farmerEarnings = earnings.filter((e) => e.farmerId === farmer.id);

  const totalEarnings = farmerEarnings.reduce((sum, e) => sum + e.netAmount, 0);
  const pendingOrders = farmerOrders.filter((o) => o.status === 'pending').length;

  const [newPost, setNewPost] = useState('');
  const [likedPosts, setLikedPosts] = useState<number[]>([]);

  const insights = [
    { text: 'Your tomatoes are selling 40% faster than last month', icon: '📈', type: 'success' },
    { text: 'Consider planting onions — demand is increasing in your hub', icon: '🧅', type: 'tip' },
    { text: '3 buyers favorited your products this week', icon: '❤️', type: 'info' },
    { text: 'Your carrot price is below market — you can increase it by ₹5/kg', icon: '💰', type: 'warning' },
  ];

  const insightColors: Record<string, string> = {
    success: 'bg-primary/5 border-l-4 border-l-primary',
    tip: 'bg-accent/5 border-l-4 border-l-accent',
    info: 'bg-sky-500/5 border-l-4 border-l-sky-500',
    warning: 'bg-secondary/5 border-l-4 border-l-secondary',
  };

  const earnedBadges = allBadges.filter((b) => b.earned);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl lg:text-3xl font-bold">
              Welcome, {farmer.name} 👋
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {farmer.farmName} · {farmer.village}, {farmer.district}
            </p>
          </div>
          {/* Earned badges display */}
          <div className="hidden sm:flex items-center gap-2">
            {earnedBadges.slice(0, 3).map((badge) => (
              <div key={badge.id} title={badge.name} className="h-9 w-9 rounded-full bg-gradient-to-br from-secondary/20 to-secondary/5 flex items-center justify-center text-lg border border-secondary/30 cursor-help">
                {badge.emoji}
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Earnings" value={`₹${totalEarnings.toFixed(0)}`} icon={IndianRupee} variant="primary" trend="up" trendValue="+12% this month" />
        <StatsCard title="Active Products" value={farmerProducts.length} icon={Package} subtitle={`${farmerProducts.filter((p) => p.status === 'active').length} listed`} />
        <StatsCard title="Pending Orders" value={pendingOrders} icon={ShoppingCart} variant={pendingOrders > 0 ? 'secondary' : 'default'} />
        <StatsCard title="Crops Grown" value={farmer.cropTypes.length} icon={Leaf} subtitle={farmer.cropTypes.join(', ')} />
      </div>

      {/* Weather Widget */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
        <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
          <Cloud className="h-4 w-4 text-sky-500" /> Weather · {farmer.village}
        </h3>
        <div className="grid lg:grid-cols-3 gap-4">
          {/* Current weather */}
          <div className="flex items-center gap-4 p-4 rounded-lg bg-sky-500/5 border border-sky-500/20">
            <span className="text-5xl">{weatherData.current.icon}</span>
            <div>
              <p className="text-3xl font-display font-bold">{weatherData.current.temp}°C</p>
              <p className="text-sm text-muted-foreground">{weatherData.current.condition}</p>
              <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Droplets className="h-3 w-3" />{weatherData.current.humidity}%</span>
                <span className="flex items-center gap-1"><Wind className="h-3 w-3" />{weatherData.current.wind} km/h</span>
              </div>
            </div>
          </div>
          {/* 7-day forecast */}
          <div className="lg:col-span-2 flex gap-2 overflow-x-auto pb-1">
            {weatherData.forecast.map((day) => (
              <div key={day.day} className="flex-1 min-w-[60px] text-center p-2 rounded-lg bg-muted/30 border border-border/30">
                <p className="text-xs font-medium text-muted-foreground">{day.day}</p>
                <span className="text-2xl block my-1">{day.icon}</span>
                <p className="text-sm font-semibold">{day.temp}°</p>
              </div>
            ))}
          </div>
        </div>
        {/* Weather alerts */}
        {weatherData.alerts.length > 0 && (
          <div className="mt-3 space-y-2">
            {weatherData.alerts.map((alert, i) => (
              <div key={i} className={`flex items-center gap-2 p-2 rounded-lg text-xs ${alert.severity === 'warning' ? 'bg-secondary/10 text-secondary-foreground' : 'bg-sky-500/10 text-foreground'}`}>
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>{alert.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions + Smart Insights side by side */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Quick Actions */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
            <Zap className="h-4 w-4 text-secondary" /> Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/farmer/products">
              <Button size="sm" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                <Package className="h-4 w-4 mr-1.5" /> Add Product
              </Button>
            </Link>
            <Link to="/farmer/orders">
              <Button size="sm" variant="outline" className="w-full relative">
                <ShoppingCart className="h-4 w-4 mr-1.5" /> Orders
                {pendingOrders > 0 && (
                  <Badge className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground text-[10px] h-5 min-w-[20px]">{pendingOrders}</Badge>
                )}
              </Button>
            </Link>
            <Link to="/farmer/analytics">
              <Button size="sm" variant="outline" className="w-full">
                <IndianRupee className="h-4 w-4 mr-1.5" /> Earnings
              </Button>
            </Link>
            <Link to="/farmer/cluster-pricing">
              <Button size="sm" variant="outline" className="w-full">
                <Lightbulb className="h-4 w-4 mr-1.5" /> Pricing
              </Button>
            </Link>
          </div>
        </div>

        {/* Smart Insights */}
        <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
          <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-secondary" /> Smart Insights
          </h3>
          <div className="space-y-2">
            {insights.map((insight, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-lg ${insightColors[insight.type]}`}>
                <span className="text-lg">{insight.icon}</span>
                <p className="text-sm text-foreground">{insight.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Loyalty Badges */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
        <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
          <Award className="h-4 w-4 text-secondary" /> Loyalty Badges
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {allBadges.map((badge) => (
            <div
              key={badge.id}
              className={`relative text-center p-4 rounded-xl border transition-all ${badge.earned
                ? 'bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/30 shadow-sm'
                : 'bg-muted/30 border-border/30 opacity-50 grayscale'
                }`}
            >
              <span className="text-3xl block mb-2">{badge.emoji}</span>
              <p className="text-xs font-semibold">{badge.name}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{badge.requirement}</p>
              {badge.earned && badge.earnedDate && (
                <Badge className="mt-2 bg-primary/10 text-primary text-[10px]">Earned {badge.earnedDate}</Badge>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Seasonal Calendar */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
        <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary" /> Seasonal Planting Calendar
        </h3>
        <div className="grid sm:grid-cols-3 gap-4">
          {Object.entries(seasonalCalendar).map(([season, data]) => (
            <div key={season} className={`rounded-xl border p-4 ${data.color}`}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">{data.emoji}</span>
                <h4 className="font-display font-semibold text-sm">{season}</h4>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase text-muted-foreground tracking-wider">Best to Plant</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {data.crops.map((c) => <Badge key={c} variant="outline" className="text-[10px] bg-card/50">{c}</Badge>)}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-muted-foreground tracking-wider">Ready to Harvest</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {data.harvest.map((c) => <Badge key={c} variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20">{c}</Badge>)}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-muted-foreground tracking-wider">High Demand</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {data.demand.map((c) => <Badge key={c} variant="outline" className="text-[10px] bg-secondary/10 text-secondary-foreground border-secondary/20">{c}</Badge>)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Community Feed */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
        <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-primary" /> Community Hub Feed
        </h3>
        {/* Post composer */}
        <div className="flex gap-3 mb-4 p-3 rounded-lg bg-muted/30 border border-border/30">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary shrink-0">
            {farmer.name.charAt(0)}
          </div>
          <div className="flex-1">
            <Textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="Share an update from your farm..."
              className="min-h-[60px] text-sm resize-none"
            />
            <div className="flex items-center justify-between mt-2">
              <Button variant="ghost" size="sm" className="text-xs text-muted-foreground">
                <Video className="h-3.5 w-3.5 mr-1" /> Add Video
              </Button>
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs"
                onClick={() => { if (newPost.trim()) { toast({ title: 'Posted!', description: 'Your update is live in the community feed.' }); setNewPost(''); } }}>
                Post Update
              </Button>
            </div>
          </div>
        </div>
        {/* Feed */}
        <div className="space-y-3">
          {communityPosts.map((post) => (
            <div key={post.id} className="p-4 rounded-lg border border-border/30 hover:border-border/60 transition-colors">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">{post.avatar}</div>
                <div>
                  <p className="text-sm font-semibold">{post.farmer}</p>
                  <p className="text-[10px] text-muted-foreground">{post.farm} · {post.time}</p>
                </div>
              </div>
              <p className="text-sm text-foreground mb-3">{post.text}</p>
              <div className="flex items-center gap-4">
                <button
                  className={`flex items-center gap-1 text-xs transition-colors ${likedPosts.includes(post.id) ? 'text-destructive' : 'text-muted-foreground hover:text-destructive'}`}
                  onClick={() => setLikedPosts((prev) => prev.includes(post.id) ? prev.filter((id) => id !== post.id) : [...prev, post.id])}
                >
                  <Heart className={`h-3.5 w-3.5 ${likedPosts.includes(post.id) ? 'fill-current' : ''}`} />
                  {post.likes + (likedPosts.includes(post.id) ? 1 : 0)}
                </button>
                <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                  <MessageSquare className="h-3.5 w-3.5" /> {post.comments}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Products and Orders grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold">My Products</h2>
            <Link to="/farmer/products" className="text-xs text-primary hover:underline">View All →</Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {farmerProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} showFarmer={false} compact />
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold">Recent Orders</h2>
            <Link to="/farmer/orders" className="text-xs text-primary hover:underline">View All →</Link>
          </div>
          <div className="space-y-3">
            {farmerOrders.slice(0, 3).map((order) => (
              <OrderCard key={order.id} order={order} showBuyer />
            ))}
            {farmerOrders.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-10 w-10 mx-auto mb-2 opacity-50" />
                <p>No orders yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Earnings Table */}
      <div>
        <h2 className="font-display text-lg font-semibold mb-4">Recent Earnings</h2>
        <div className="bg-card rounded-xl border border-border/50 shadow-soft overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/30">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Order</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Amount</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Commission</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Net</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Date</th>
              </tr>
            </thead>
            <tbody>
              {farmerEarnings.map((earning) => (
                <tr key={earning.id} className="border-b border-border/30 last:border-0">
                  <td className="py-3 px-4 font-medium">{earning.orderId}</td>
                  <td className="py-3 px-4 text-right">₹{earning.amount}</td>
                  <td className="py-3 px-4 text-right text-destructive">-₹{earning.commission}</td>
                  <td className="py-3 px-4 text-right font-semibold text-primary">₹{earning.netAmount}</td>
                  <td className="py-3 px-4 text-right text-muted-foreground">{earning.paidAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
