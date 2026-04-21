import { motion } from 'framer-motion';
import { mockBuyers, mockOrders, mockHubs } from '@/lib/mock-data';
import { Users, ShoppingCart, IndianRupee, Phone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function CoordBuyers() {
  const hub = mockHubs[0];
  const hubBuyers = mockBuyers.filter((b) => b.nearestHubId === hub.id);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold">Buyers in Area 🛒</h1>
        <p className="text-muted-foreground text-sm mt-1">{hubBuyers.length} buyers matched to {hub.name}</p>
      </motion.div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {hubBuyers.map((buyer) => {
          const buyerOrders = mockOrders.filter((o) => o.buyerId === buyer.id);
          const totalSpent = buyerOrders.reduce((sum, o) => sum + o.totalAmount, 0);
          const favoriteProducts = [...new Set(buyerOrders.flatMap((o) => o.items.map((i) => i.productName)))].slice(0, 3);

          return (
            <motion.div key={buyer.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-full bg-gradient-harvest flex items-center justify-center text-sm font-bold text-secondary-foreground">
                  {buyer.name.charAt(0)}
                </div>
                <div>
                  <p className="font-display font-semibold">{buyer.name}</p>
                  <p className="text-xs text-muted-foreground">{buyer.city}, {buyer.state}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="text-center p-2 rounded-lg bg-muted/50">
                  <div className="flex items-center justify-center gap-1 text-sm font-bold"><ShoppingCart className="h-3.5 w-3.5" /> {buyerOrders.length}</div>
                  <p className="text-[10px] text-muted-foreground">Orders</p>
                </div>
                <div className="text-center p-2 rounded-lg bg-muted/50">
                  <div className="flex items-center justify-center gap-1 text-sm font-bold"><IndianRupee className="h-3.5 w-3.5" /> {totalSpent}</div>
                  <p className="text-[10px] text-muted-foreground">Total Spent</p>
                </div>
              </div>

              {favoriteProducts.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs text-muted-foreground mb-1">Favorite Products</p>
                  <div className="flex flex-wrap gap-1">
                    {favoriteProducts.map((p) => (
                      <Badge key={p} className="text-[10px] bg-primary/10 text-primary">{p}</Badge>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-xs text-muted-foreground mb-3">{buyer.address}</p>

              <Button size="sm" variant="outline" className="w-full gap-1 text-xs">
                <Phone className="h-3 w-3" /> Contact for Feedback
              </Button>
            </motion.div>
          );
        })}
      </div>

      {hubBuyers.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Users className="h-10 w-10 mx-auto mb-2 opacity-50" />
          <p>No buyers in this area yet</p>
        </div>
      )}
    </div>
  );
}
