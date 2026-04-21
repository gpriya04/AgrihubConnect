import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/contexts/StoreContext';
import { mockHubs } from '@/lib/mock-data';
import { Order, OrderStatus } from '@/lib/types';
import { ClipboardList, Eye, Truck, Phone, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

const statusTabs = [
  { key: 'all', label: 'All' },
  { key: 'pending_hub_confirmation', label: 'Pending' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'in_transit', label: 'In Transit' },
  { key: 'delivered', label: 'Delivered' },
];

const statusColors: Record<string, string> = {
  pending: 'bg-secondary/20 text-secondary-foreground',
  pending_hub_confirmation: 'bg-amber-500/10 text-amber-600 border-amber-200',
  accepted: 'bg-primary/20 text-primary',
  in_transit: 'bg-accent/20 text-accent',
  delivered: 'bg-primary/20 text-primary',
  rejected: 'bg-destructive/20 text-destructive',
  cancelled: 'bg-muted text-muted-foreground',
  ready_for_pickup: 'bg-blue-500/20 text-blue-500',
};

export default function CoordOrders() {
  const hub = mockHubs[0];
  const { toast } = useToast();
  const { orders, updateOrderStatus, users, assignDelivery, acceptOrder, rejectOrder } = useStore();

  const hubOrders = orders.filter((o) => o.hubId === hub.id);
  const deliveryAgents = users.filter(u => u.role === 'delivery');

  const [activeTab, setActiveTab] = useState('all');
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);

  const filtered = activeTab === 'all'
    ? hubOrders
    : hubOrders.filter((o) => o.status === activeTab);

  const handleUpdateStatus = (orderId: string, status: OrderStatus) => {
    updateOrderStatus(orderId, status);
    toast({ title: 'Order Updated', description: `Order status changed to ${status.replace('_', ' ')}` });
  };

  const handleAccept = (orderId: string) => {
    acceptOrder(orderId);
    toast({ title: 'Order Accepted', description: 'Inventory has been reserved and order is ready for delivery assignment.' });
  };

  const handleReject = (orderId: string) => {
    rejectOrder(orderId);
    toast({ title: 'Order Rejected', description: 'Order has been rejected and inventory released.' });
  };

  const handleAssignAgent = (orderId: string, agentId: string) => {
    const assignment = {
      id: `da-${Date.now()}`,
      orderId,
      deliveryPartnerId: agentId,
      assignedAt: new Date().toISOString(),
      status: 'assigned' as const,
    };
    assignDelivery(assignment);
    handleUpdateStatus(orderId, 'in_transit');
    toast({ title: 'Agent Assigned', description: 'Delivery agent has been notified and status updated to In Transit.' });
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold">Order Management 📋</h1>
        <p className="text-muted-foreground text-sm mt-1">{hubOrders.length} total orders · {hubOrders.filter((o) => o.status === 'pending_hub_confirmation').length} pending confirmation</p>
      </motion.div>

      {/* Status Tabs */}
      <div className="flex gap-2 flex-wrap">
        {statusTabs.map((tab) => {
          const count = tab.key === 'all' ? hubOrders.length : hubOrders.filter((o) => o.status === tab.key).length;
          return (
            <Badge key={tab.key} className={`cursor-pointer px-3 py-1.5 text-xs ${activeTab === tab.key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`} onClick={() => setActiveTab(tab.key)}>
              {tab.label} ({count})
            </Badge>
          );
        })}
      </div>

      {/* Orders */}
      <div className="space-y-4">
        {filtered.map((order) => (
          <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-display font-semibold">{order.orderNumber}</p>
                  <Badge className={`text-[10px] ${statusColors[order.status] || 'bg-muted'}`}>{order.status.replace(/_/g, ' ')}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {order.buyerName} · {order.deliveryAddress}
                </p>
              </div>
              <div className="text-right">
                <p className="font-display font-bold text-primary text-lg">₹{order.totalAmount}</p>
                <p className="text-[10px] text-muted-foreground">{order.items.length} items</p>
              </div>
            </div>

            <div className="space-y-1.5 mb-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm bg-muted/30 rounded-lg px-3 py-1.5">
                  <span>{item.productName} × {item.quantity} ({item.farmerName})</span>
                  <span className="font-medium">₹{item.totalPrice}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => setDetailOrder(order)}>
                <Eye className="h-3.5 w-3.5" /> Details
              </Button>

              {/* Actions for Pending Confirmation */}
              {order.status === 'pending_hub_confirmation' && (
                <>
                  <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs gap-1" onClick={() => handleAccept(order.id)}>
                    <CheckCircle className="h-3.5 w-3.5" /> Accept
                  </Button>
                  <Button size="sm" variant="destructive" className="text-xs gap-1" onClick={() => handleReject(order.id)}>
                    <AlertCircle className="h-3.5 w-3.5" /> Reject
                  </Button>
                </>
              )}

              {/* Actions for Accepted Orders */}
              {order.status === 'accepted' && (
                <>
                  <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90 gap-1 text-xs" onClick={() => handleUpdateStatus(order.id, 'ready_for_pickup')}>
                    Mark Ready
                  </Button>
                  <Select onValueChange={(val) => handleAssignAgent(order.id, val)}>
                    <SelectTrigger className="h-8 w-36 text-xs"><SelectValue placeholder="Assign Agent" /></SelectTrigger>
                    <SelectContent>
                      {deliveryAgents.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </>
              )}

              {/* Actions for Ready Orders */}
              {order.status === 'ready_for_pickup' && (
                <Select onValueChange={(val) => handleAssignAgent(order.id, val)}>
                  <SelectTrigger className="h-8 w-36 text-xs"><SelectValue placeholder="Assign Agent" /></SelectTrigger>
                  <SelectContent>
                    {deliveryAgents.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}

              {/* Actions for In Transit */}
              {order.status === 'in_transit' && (
                <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 gap-1 text-xs" onClick={() => handleUpdateStatus(order.id, 'delivered')}>
                  <CheckCircle className="h-3.5 w-3.5" /> Mark Delivered
                </Button>
              )}

              <Button size="sm" variant="ghost" className="text-xs gap-1">
                <Phone className="h-3.5 w-3.5" /> Contact Buyer
              </Button>
            </div>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <ClipboardList className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p>No orders found with status "{activeTab.replace(/_/g, ' ')}"</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <Dialog open={!!detailOrder} onOpenChange={() => setDetailOrder(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Order Details</DialogTitle></DialogHeader>
          {detailOrder && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-muted-foreground">Order Number</p><p className="font-semibold">{detailOrder.orderNumber}</p></div>
                <div><p className="text-muted-foreground">Status</p><Badge className={statusColors[detailOrder.status]}>{detailOrder.status.replace(/_/g, ' ')}</Badge></div>
                <div><p className="text-muted-foreground">Buyer</p><p className="font-semibold">{detailOrder.buyerName}</p></div>
                <div><p className="text-muted-foreground">Total</p><p className="font-semibold text-primary">₹{detailOrder.totalAmount}</p></div>
                <div><p className="text-muted-foreground">Payment</p><p className="font-semibold">{detailOrder.paymentMethod.toUpperCase()} · {detailOrder.paymentStatus}</p></div>
                <div><p className="text-muted-foreground">Created</p><p className="font-semibold">{detailOrder.createdAt}</p></div>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">Delivery Address</p>
                <p className="bg-muted/50 rounded-lg p-3">{detailOrder.deliveryAddress}</p>
              </div>
              <div>
                <p className="text-muted-foreground mb-2">Order Timeline</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-primary" /><span>Order placed — {detailOrder.createdAt}</span></div>
                  {detailOrder.status !== 'pending_hub_confirmation' && detailOrder.status !== 'pending' && <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-primary" /><span>Accepted</span></div>}
                  {detailOrder.status === 'ready_for_pickup' && <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-secondary" /><span>Ready for Pickup</span></div>}
                  {(detailOrder.status === 'in_transit' || detailOrder.status === 'delivered') && <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-accent" /><span>In transit</span></div>}
                  {detailOrder.status === 'delivered' && <div className="flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-primary" /><span>Delivered — {detailOrder.deliveredAt || 'Today'}</span></div>}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
