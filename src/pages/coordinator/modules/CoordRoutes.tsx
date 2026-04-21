import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/contexts/StoreContext';
import { mockHubs } from '@/lib/mock-data';
import { optimizeRoute } from '@/lib/algorithms';
import { Truck, MapPin, Navigation, Printer, Route } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { OptimizedRoute } from '@/lib/types';

export default function CoordRoutes() {
  const hub = mockHubs[0];
  const { toast } = useToast();
  const { orders } = useStore();

  const deliverableOrders = orders.filter(
    (o) => o.hubId === hub.id && (o.status === 'accepted' || o.status === 'in_transit' || o.status === 'ready_for_pickup')
  );

  const [selectedOrderIds, setSelectedOrderIds] = useState<Set<string>>(new Set(deliverableOrders.slice(0, 5).map((o) => o.id))); // Select first 5 by default
  const [optimizedRoute, setOptimizedRoute] = useState<OptimizedRoute | null>(null);

  const toggleOrder = (id: string) => {
    const next = new Set(selectedOrderIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelectedOrderIds(next);
  };

  const handleOptimize = () => {
    const selectedOrders = deliverableOrders.filter((o) => selectedOrderIds.has(o.id));
    if (selectedOrders.length === 0) {
      toast({ title: 'No orders selected', description: 'Please select at least one order.' });
      return;
    }

    const deliveryPoints = selectedOrders.map((o) => ({
      lat: o.deliveryLat,
      lon: o.deliveryLon,
      label: o.buyerName,
      orderId: o.id,
    }));

    const result = optimizeRoute(
      { lat: hub.latitude, lon: hub.longitude, label: hub.name },
      deliveryPoints
    );

    setOptimizedRoute(result);
    toast({
      title: 'Route Optimized! 🚛',
      description: `${result.points.length} stops · ${result.totalDistance} km · ~${result.estimatedTime} min`,
    });
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold">Route Optimization 🗺️</h1>
        <p className="text-muted-foreground text-sm mt-1">Optimize delivery routes for maximum efficiency</p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Order Selection */}
        <div className="space-y-4">
          <h3 className="font-display font-semibold">Select Orders for Delivery</h3>
          {deliverableOrders.length === 0 ? (
            <div className="text-center py-8 bg-card rounded-xl border border-border/50 text-muted-foreground">
              <Truck className="h-10 w-10 mx-auto mb-2 opacity-50" />
              <p>No orders ready for delivery</p>
            </div>
          ) : (
            <div className="space-y-3">
              {deliverableOrders.map((order) => (
                <div key={order.id} className="bg-card rounded-xl border border-border/50 p-4 flex items-start gap-3">
                  <Checkbox
                    checked={selectedOrderIds.has(order.id)}
                    onCheckedChange={() => toggleOrder(order.id)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold">{order.orderNumber}</p>
                      <Badge className={order.status === 'in_transit' ? 'bg-accent/20 text-accent text-[10px]' : 'bg-primary/20 text-primary text-[10px]'}>
                        {order.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{order.buyerName}</p>
                    <p className="text-xs text-muted-foreground">{order.deliveryAddress}</p>
                  </div>
                </div>
              ))}
              <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2" onClick={handleOptimize}>
                <Navigation className="h-4 w-4" /> Optimize Route ({selectedOrderIds.size} orders)
              </Button>
            </div>
          )}
        </div>

        {/* Optimized Route Result */}
        <div className="space-y-4">
          <h3 className="font-display font-semibold">Optimized Route</h3>
          {optimizedRoute ? (
            <div className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
              {/* Route Summary */}
              <div className="grid grid-cols-3 gap-3 mb-5">
                <div className="text-center p-3 rounded-lg bg-primary/5">
                  <p className="text-xl font-display font-bold text-primary">{optimizedRoute.points.length}</p>
                  <p className="text-[10px] text-muted-foreground">Stops</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-accent/5">
                  <p className="text-xl font-display font-bold text-accent">{optimizedRoute.totalDistance} km</p>
                  <p className="text-[10px] text-muted-foreground">Total Distance</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-secondary/5">
                  <p className="text-xl font-display font-bold text-secondary">{optimizedRoute.estimatedTime} min</p>
                  <p className="text-[10px] text-muted-foreground">Est. Time</p>
                </div>
              </div>

              {/* Route Sequence */}
              <div className="space-y-0 relative">
                {/* Vertical line connecting points */}
                <div className="absolute left-[15px] top-6 bottom-6 w-0.5 bg-border z-0" />

                {optimizedRoute.points.map((point, i) => (
                  <div key={i} className="flex items-start gap-3 relative z-10 bg-card">
                    <div className="flex flex-col items-center">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${i === 0 ? 'bg-gradient-hero text-primary-foreground' : 'bg-primary/10 text-primary'
                        }`}>
                        {i === 0 ? <MapPin className="h-4 w-4" /> : i}
                      </div>
                    </div>
                    <div className="pb-4 pt-1">
                      <p className="text-sm font-medium">{point.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {point.lat.toFixed(4)}, {point.lon.toFixed(4)}
                        {point.orderId && ` · Order ${deliverableOrders.find((o) => o.id === point.orderId)?.orderNumber || ''}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 mt-4">
                <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => toast({ title: 'Route Assigned', description: 'Delivery agent notified.' })}>
                  <Truck className="h-3.5 w-3.5" /> Assign to Agent
                </Button>
                <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => toast({ title: 'Route Sheet', description: 'Printing route sheet...' })}>
                  <Printer className="h-3.5 w-3.5" /> Print Route
                </Button>
              </div>
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border/50 p-8 text-center text-muted-foreground">
              <Route className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-display font-semibold">No Route Generated</p>
              <p className="text-sm mt-1">Select orders and click "Optimize Route" to generate</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
