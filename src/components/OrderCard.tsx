import { Order } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Package, Truck, CheckCircle2, Clock, XCircle, AlertCircle, CircleDot } from 'lucide-react';

const statusConfig: Record<string, { color: string; icon: React.ElementType; label: string }> = {
  pending: { color: 'bg-secondary/20 text-secondary-foreground border-secondary/30', icon: Clock, label: 'Pending' },
  pending_hub_confirmation: { color: 'bg-amber-500/10 text-amber-600 border-amber-200', icon: Clock, label: 'Awaiting Hub' },
  accepted: { color: 'bg-sky-500/10 text-sky-600 border-sky-200', icon: Package, label: 'Accepted' },
  ready_for_pickup: { color: 'bg-blue-500/10 text-blue-600 border-blue-200', icon: Package, label: 'Ready for Pickup' },
  rejected: { color: 'bg-destructive/20 text-destructive border-destructive/30', icon: XCircle, label: 'Rejected' },
  in_transit: { color: 'bg-accent/20 text-accent-foreground border-accent/30', icon: Truck, label: 'In Transit' },
  delivered: { color: 'bg-primary/20 text-primary border-primary/30', icon: CheckCircle2, label: 'Delivered' },
  cancelled: { color: 'bg-muted text-muted-foreground border-border', icon: AlertCircle, label: 'Cancelled' },
};

// Tracker steps for buyer view
const TRACKER_STEPS = [
  { key: 'pending_hub_confirmation', label: 'Order Placed' },
  { key: 'accepted', label: 'Confirmed' },
  { key: 'ready_for_pickup', label: 'Ready' },
  { key: 'in_transit', label: 'On the Way' },
  { key: 'delivered', label: 'Delivered' },
];

const statusStepIndex = (status: string) => {
  const idx = TRACKER_STEPS.findIndex(s => s.key === status);
  return idx === -1 ? 0 : idx;
};

interface OrderCardProps {
  order: Order;
  showBuyer?: boolean;
  showTracker?: boolean;
  onStatusChange?: (orderId: string, status: string) => void;
}

export default function OrderCard({ order, showBuyer = false, showTracker = false }: OrderCardProps) {
  const config = statusConfig[order.status] || statusConfig.pending;
  const StatusIcon = config.icon;
  const currentStep = statusStepIndex(order.status);
  const isRejected = order.status === 'rejected' || order.status === 'cancelled';

  return (
    <div className="bg-card rounded-xl border border-border/50 shadow-soft p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-display font-semibold text-sm">{order.orderNumber}</p>
          {showBuyer && (
            <p className="text-xs text-muted-foreground mt-0.5">{order.buyerName}</p>
          )}
          <p className="text-xs text-muted-foreground">{order.createdAt}</p>
        </div>
        <Badge className={`${config.color} border text-xs gap-1`}>
          <StatusIcon className="h-3 w-3" />
          {config.label}
        </Badge>
      </div>

      {/* Order Tracker */}
      {showTracker && !isRejected && (
        <div className="mb-4 px-1">
          <div className="flex items-center justify-between relative">
            {/* Connecting line */}
            <div className="absolute top-3 left-3 right-3 h-0.5 bg-border/60" />
            <div
              className="absolute top-3 left-3 h-0.5 bg-primary transition-all duration-500"
              style={{ width: `${(currentStep / (TRACKER_STEPS.length - 1)) * 100}%` }}
            />
            {TRACKER_STEPS.map((step, i) => {
              const done = i <= currentStep;
              return (
                <div key={step.key} className="flex flex-col items-center gap-1 z-10">
                  <div className={`h-6 w-6 rounded-full flex items-center justify-center border-2 transition-colors ${done ? 'bg-primary border-primary' : 'bg-card border-border'}`}>
                    {done ? <CheckCircle2 className="h-3.5 w-3.5 text-primary-foreground" /> : <CircleDot className="h-3.5 w-3.5 text-muted-foreground" />}
                  </div>
                  <span className={`text-[9px] text-center leading-tight max-w-[48px] ${done ? 'text-primary font-semibold' : 'text-muted-foreground'}`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {isRejected && showTracker && (
        <div className="mb-3 px-3 py-2 bg-destructive/5 border border-destructive/20 rounded-lg text-xs text-destructive flex items-center gap-2">
          <XCircle className="h-3.5 w-3.5 shrink-0" />
          This order was {order.status}. A refund will be processed if applicable.
        </div>
      )}

      <div className="space-y-1.5 mb-3">
        {order.items.map((item) => (
          <div key={item.id} className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {item.productName} × {item.quantity}
            </span>
            <span className="font-medium">₹{item.totalPrice}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <div className="text-xs text-muted-foreground">
          {order.deliveryAddress.split(',').slice(0, 2).join(', ')}
        </div>
        <div className="text-right">
          <p className="text-sm font-bold text-primary font-display">
            ₹{order.totalAmount}
          </p>
          <p className="text-[10px] text-muted-foreground">
            incl. ₹{order.deliveryFee} delivery
          </p>
        </div>
      </div>
    </div>
  );
}
