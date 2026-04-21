import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { mockFarmers } from '@/lib/mock-data';
import { Order, OrderStatus } from '@/lib/types';
import { ClipboardList, Check, X, Eye, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

const statusTabs: { key: string; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'in_transit', label: 'In Transit' },
  { key: 'delivered', label: 'Delivered' },
];

const statusColors: Record<string, string> = {
  pending: 'bg-secondary/20 text-secondary-foreground',
  accepted: 'bg-primary/20 text-primary',
  in_transit: 'bg-accent/20 text-accent',
  delivered: 'bg-primary/20 text-primary',
  rejected: 'bg-destructive/20 text-destructive',
  cancelled: 'bg-muted text-muted-foreground',
};

export default function FarmerOrders() {
  const { user } = useAuth();
  const { orders, updateOrderStatus, farmers } = useStore();
  const { toast } = useToast();
  // In a real app we would get the farmer profile from auth
  const farmer = farmers.find((f) => f.userId === user?.id) || farmers[0];

  const myOrders = orders.filter((o) =>
    o.items.some((item) => item.farmerId === farmer.id)
  );

  const [activeTab, setActiveTab] = useState('all');
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);

  const filtered = activeTab === 'all'
    ? myOrders
    : myOrders.filter((o) => o.status === activeTab);

  const handleAccept = (orderId: string) => {
    updateOrderStatus(orderId, 'accepted');
    toast({ title: 'Order Accepted ✅', description: 'The buyer has been notified.' });
  };

  const handleReject = (orderId: string) => {
    updateOrderStatus(orderId, 'rejected');
    toast({ title: 'Order Rejected', description: 'The order has been declined.' });
  };

  const handleMarkReady = (orderId: string) => {
    updateOrderStatus(orderId, 'in_transit');
    toast({ title: 'Marked Ready 🚛', description: 'Order is ready for pickup.' });
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold">Orders 📋</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {myOrders.length} total · {myOrders.filter((o) => o.status === 'pending').length} pending
        </p>
      </motion.div>

      {/* Status Tabs */}
      <div className="flex gap-2 flex-wrap">
        {statusTabs.map((tab) => {
          const count = tab.key === 'all' ? myOrders.length : myOrders.filter((o) => o.status === tab.key).length;
          return (
            <Badge
              key={tab.key}
              className={`cursor-pointer px-3 py-1.5 text-xs ${activeTab === tab.key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label} ({count})
            </Badge>
          );
        })}
      </div>

      {/* Order Cards */}
      <div className="space-y-4">
        {filtered.map((order) => {
          const myItems = order.items.filter((item) => item.farmerId === farmer.id);
          const myTotal = myItems.reduce((sum, i) => sum + i.totalPrice, 0);

          return (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-xl border border-border/50 shadow-soft p-5"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-display font-semibold">{order.orderNumber}</p>
                    <Badge className={`text-[10px] ${statusColors[order.status] || 'bg-muted text-muted-foreground'}`}>
                      {order.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Buyer: {order.buyerName} · {order.createdAt}
                  </p>
                </div>
                <p className="font-display font-bold text-primary text-lg">₹{myTotal}</p>
              </div>

              {/* Items */}
              <div className="space-y-2 mb-4">
                {myItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between bg-muted/30 rounded-lg px-3 py-2">
                    <div>
                      <p className="text-sm font-medium">{item.productName}</p>
                      <p className="text-xs text-muted-foreground">{item.quantity} × ₹{item.pricePerUnit}</p>
                    </div>
                    <p className="text-sm font-semibold">₹{item.totalPrice}</p>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="gap-1" onClick={() => setDetailOrder(order)}>
                  <Eye className="h-3.5 w-3.5" /> Details
                </Button>
                {order.status === 'pending' && (
                  <>
                    <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1" onClick={() => handleAccept(order.id)}>
                      <Check className="h-3.5 w-3.5" /> Accept
                    </Button>
                    <Button size="sm" variant="destructive" className="gap-1" onClick={() => handleReject(order.id)}>
                      <X className="h-3.5 w-3.5" /> Reject
                    </Button>
                  </>
                )}
                {order.status === 'accepted' && (
                  <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90 gap-1" onClick={() => handleMarkReady(order.id)}>
                    <Package className="h-3.5 w-3.5" /> Mark Ready
                  </Button>
                )}
              </div>
            </motion.div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <ClipboardList className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p>No orders found</p>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      <Dialog open={!!detailOrder} onOpenChange={() => setDetailOrder(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Order Details</DialogTitle></DialogHeader>
          {detailOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-muted-foreground">Order Number</p><p className="font-semibold">{detailOrder.orderNumber}</p></div>
                <div><p className="text-muted-foreground">Status</p><Badge className={statusColors[detailOrder.status]}>{detailOrder.status.replace('_', ' ')}</Badge></div>
                <div><p className="text-muted-foreground">Buyer</p><p className="font-semibold">{detailOrder.buyerName}</p></div>
                <div><p className="text-muted-foreground">Total Amount</p><p className="font-semibold text-primary">₹{detailOrder.totalAmount}</p></div>
                <div><p className="text-muted-foreground">Payment</p><p className="font-semibold">{detailOrder.paymentMethod.toUpperCase()} · {detailOrder.paymentStatus}</p></div>
                <div><p className="text-muted-foreground">Est. Delivery</p><p className="font-semibold">{detailOrder.estimatedDelivery}</p></div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Delivery Address</p>
                <p className="text-sm bg-muted/50 rounded-lg p-3">{detailOrder.deliveryAddress}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Items</p>
                {detailOrder.items.map((item) => (
                  <div key={item.id} className="flex justify-between py-2 border-b border-border/30 last:border-0 text-sm">
                    <span>{item.productName} × {item.quantity}</span>
                    <span className="font-semibold">₹{item.totalPrice}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
