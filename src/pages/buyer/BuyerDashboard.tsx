import { useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { mockBuyers } from '@/lib/mock-data';
import {
  Sparkles, PiggyBank,
  Truck, CalendarCheck, ShoppingCart
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

export default function BuyerDashboard() {
  const { user, cart } = useAuth();
  const { products: storeProducts, orders } = useStore();

  const buyer = mockBuyers.find((b) => b.userId === user?.id) || mockBuyers[0];

  const [subFrequency, setSubFrequency] = useState('weekly');
  const [subBoxType, setSubBoxType] = useState('custom');

  const buyerOrders = orders.filter((o) => o.buyerId === buyer.id);
  const totalSpent = buyerOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Recommendations (mock logic)
  const recommended = storeProducts.filter(p => p.status === 'active').slice(0, 4).map((p, i) => ({
    product: p,
    reason: ['Based on your last order', 'Trending in your area', 'Seasonal favorite', 'New from your favorite farmer'][i % 4],
  }));

  // Savings calculation (mock)
  const marketPriceMultiplier = 1.35;
  const savedAmount = totalSpent * (marketPriceMultiplier - 1);
  const loyaltyPoints = Math.floor(totalSpent / 10);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display text-2xl lg:text-3xl font-bold">Welcome back, {user?.name} 👋</h1>
            <p className="text-muted-foreground text-sm mt-1">Here's what's happening with your organic journey.</p>
          </motion.div>
          <div className="flex gap-2">
            {cartCount > 0 && (
              <Link to="/buyer/cart">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                  <ShoppingCart className="h-4 w-4" /> Cart ({cartCount})
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Savings Tracker + Delivery Tracking */}
        <div className="grid sm:grid-cols-2 gap-4">
          {/* Savings */}
          <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-xl border border-primary/20 p-5">
            <h3 className="font-display font-semibold mb-2 flex items-center gap-2">
              <PiggyBank className="h-4 w-4 text-primary" /> Your Savings
            </h3>
            <p className="text-3xl font-display font-bold text-primary">₹{savedAmount.toFixed(0)}</p>
            <p className="text-xs text-muted-foreground">saved vs market prices this month 🎉</p>
            <div className="mt-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Loyalty Points</span>
                <span className="font-semibold text-secondary">{loyaltyPoints} pts</span>
              </div>
              <Progress value={loyaltyPoints % 100} className="h-2" />
              <p className="text-[10px] text-muted-foreground">{100 - (loyaltyPoints % 100)} pts to next reward</p>
            </div>
          </div>

          {/* Active Delivery */}
          {buyerOrders.some((o) => o.status === 'in_transit') && (
            <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
              <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
                <Truck className="h-4 w-4 text-accent" /> Active Delivery
              </h3>
              {buyerOrders.filter((o) => o.status === 'in_transit').slice(0, 1).map((order) => (
                <div key={order.id}>
                  <p className="text-sm font-medium">{order.orderNumber}</p>
                  <div className="flex items-center gap-1 mt-3">
                    {['Confirmed', 'Prepared', 'In Transit', 'Delivered'].map((step, i) => {
                      const activeStep = 2; // in_transit = step 2
                      return (
                        <div key={step} className="flex-1">
                          <div className={`h-2 rounded-full ${i <= activeStep ? 'bg-primary' : 'bg-muted'} ${i === activeStep ? 'animate-pulse' : ''}`} />
                          <p className={`text-[10px] mt-1 ${i <= activeStep ? 'text-primary font-medium' : 'text-muted-foreground'}`}>{step}</p>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">ETA: {order.estimatedDelivery}</p>
                </div>
              ))}
            </div>
          )}

          {/* If no active delivery show subscription CTA */}
          {!buyerOrders.some((o) => o.status === 'in_transit') && (
            <div className="bg-gradient-to-br from-secondary/5 to-secondary/10 rounded-xl border border-secondary/20 p-5">
              <h3 className="font-display font-semibold mb-2 flex items-center gap-2">
                <CalendarCheck className="h-4 w-4 text-secondary" /> Subscription Boxes
              </h3>
              <p className="text-sm text-muted-foreground mb-3">Get fresh produce delivered weekly!</p>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {[
                  { type: 'custom', emoji: '🧺', label: 'Custom Box' },
                  { type: 'seasonal', emoji: '🌿', label: 'Seasonal' },
                  { type: 'surprise', emoji: '🎁', label: 'Surprise' },
                ].map((box) => (
                  <button key={box.type} onClick={() => setSubBoxType(box.type)}
                    className={`p-2 rounded-lg border text-center transition-all ${subBoxType === box.type ? 'border-secondary bg-secondary/10 ring-2 ring-secondary/20' : 'border-border hover:border-secondary/30'}`}>
                    <span className="text-xl block">{box.emoji}</span>
                    <span className="text-[10px] font-medium block">{box.label}</span>
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                {['weekly', 'biweekly', 'monthly'].map((freq) => (
                  <Badge key={freq} onClick={() => setSubFrequency(freq)}
                    className={`cursor-pointer text-[10px] ${subFrequency === freq ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground'}`}>
                    {freq === 'biweekly' ? 'Bi-Weekly' : freq.charAt(0).toUpperCase() + freq.slice(1)}
                  </Badge>
                ))}
              </div>
              <Button size="sm" className="w-full mt-3 bg-secondary text-secondary-foreground hover:bg-secondary/90 text-xs">
                Start Subscription
              </Button>
            </div>
          )}
        </div>

        {/* Smart Recommendations */}
        {storeProducts.length > 0 && (
          <div className="bg-gradient-to-r from-primary/5 via-accent/5 to-secondary/5 rounded-xl border border-primary/20 p-5">
            <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-secondary" /> Recommended for You
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {recommended.map(({ product, reason }) => (
                <div key={product.id} className="bg-card rounded-lg border border-border/50 p-3 hover:shadow-soft transition-shadow">
                  <div className="text-center">
                    <span className="text-3xl block mb-2">{['🌾', '🥬', '🍎', '🌶️'][storeProducts.indexOf(product) % 4]}</span>
                    <p className="text-sm font-semibold truncate">{product.name}</p>
                    <p className="text-xs text-primary font-bold">₹{product.pricePerUnit}/{product.unit}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{reason}</p>
                  </div>
                  <Link to="/buyer/marketplace">
                    <Button size="sm" variant="ghost" className="w-full mt-2 text-xs h-7">View in Market</Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
