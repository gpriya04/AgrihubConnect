// import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { Minus, Plus, Trash2, ShoppingCart, ArrowLeft, Loader2, Info, Sprout } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { categoryEmojis, mockBuyers } from '@/lib/mock-data';
import { calculateDeliveryFee, calculateDistance } from '@/lib/algorithms';
import { Order, OrderItem, CartItem } from '@/lib/types';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';

export default function Cart() {
  const { user, cart, updateCartQuantity, removeFromCart, clearCart } = useAuth();
  const { hubs, addOrder } = useStore();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const buyer = mockBuyers.find((b) => b.userId === user?.id) || mockBuyers[0];

  const getPrice = (item: CartItem) => {
    const isWholesale = item.product.wholesalePrice && item.quantity >= (item.product.minWholesaleQty || 10);
    return isWholesale ? (item.product.wholesalePrice || item.product.pricePerUnit) : item.product.pricePerUnit;
  };

  const isWholesaleApplied = (item: CartItem) => {
    return item.product.wholesalePrice && item.quantity >= (item.product.minWholesaleQty || 10);
  };

  const itemsByHub = cart.reduce((acc, item) => {
    const hId = item.product.hubId;
    if (!acc[hId]) acc[hId] = [];
    acc[hId].push(item);
    return acc;
  }, {} as Record<string, CartItem[]>);

  let grandTotal = 0;
  let totalDeliveryFee = 0;

  const hubOrdersPreview = Object.entries(itemsByHub).map(([hubId, items]) => {
    const hub = hubs.find(h => h.id === hubId);
    const dist = hub ? calculateDistance(buyer.latitude, buyer.longitude, hub.latitude, hub.longitude) : 5;
    const fee = calculateDeliveryFee(dist);

    const subTotal = items.reduce((sum, item) => sum + (getPrice(item) * item.quantity), 0);

    grandTotal += subTotal;
    totalDeliveryFee += fee;

    return { hub, items, fee, subTotal };
  });

  const finalTotal = grandTotal + totalDeliveryFee;

  const handleCheckout = async () => {
    if (!user) {
      toast({ title: 'Sign In Required', description: 'Please sign in or register to complete your order.' });
      navigate('/login');
      return;
    }

    setIsCheckingOut(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    for (const [hubId, items] of Object.entries(itemsByHub)) {
      const hub = hubs.find(h => h.id === hubId);
      const dist = hub ? calculateDistance(buyer.latitude, buyer.longitude, hub.latitude, hub.longitude) : 5;
      const fee = calculateDeliveryFee(dist);
      const subTotal = items.reduce((sum, item) => sum + (getPrice(item) * item.quantity), 0);

      const orderId = `ord-${Date.now()}-${hubId.substring(0, 4)}`;

      const newOrder: Order = {
        id: orderId,
        orderNumber: `ORD-${Math.floor(Math.random() * 100000)}`,
        buyerId: buyer.id,
        buyerName: buyer.name,
        hubId: hubId,
        deliveryFee: fee,
        deliveryLat: buyer.latitude,
        deliveryLon: buyer.longitude,
        items: items.map(item => ({
          id: `item-${Date.now()}-${item.product.id}`,
          orderId: orderId,
          productId: item.product.id,
          productName: item.product.name,
          quantity: item.quantity,
          pricePerUnit: getPrice(item),
          totalPrice: getPrice(item) * item.quantity,
          farmerId: item.product.farmerId,
          farmerName: item.product.farmerName,
          status: 'pending' as const,
        })),
        totalAmount: subTotal + fee,
        status: 'pending_hub_confirmation',
        paymentStatus: 'completed',
        paymentMethod: 'upi',
        createdAt: new Date().toISOString().split('T')[0],
        deliveryAddress: buyer.address,
        estimatedDelivery: 'Tomorrow, 10:00 AM'
      };

      addOrder(newOrder);

      // Notify the server about the new order
      try {
        await fetch('http://localhost:5000/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newOrder),
        });
      } catch (err) {
        // Server notification failure should not block the user flow
        console.warn('Could not notify server about order:', err);
      }
    }

    toast({
      title: 'Orders Placed! 🎉',
      description: `Successfully placed ${Object.keys(itemsByHub).length} order(s) across different hubs.`,
    });

    clearCart();
    setIsCheckingOut(false);
    navigate('/buyer/orders');
  };

  const emptyCart = (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <ShoppingCart className="h-16 w-16 text-muted-foreground/30 mb-4" />
      <h2 className="font-display text-xl font-bold mb-2">Your cart is empty</h2>
      <p className="text-muted-foreground mb-6">Browse global produce and add items to your cart</p>
      <Link to="/buyer/marketplace">
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
          Browse Marketplace
        </Button>
      </Link>
    </div>
  );

  const cartContent = (
    <div className="space-y-6">
      <div>
        <Link to="/buyer/marketplace" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2">
          <ArrowLeft className="h-4 w-4" /> Continue Shopping
        </Link>
        <h1 className="font-display text-2xl lg:text-3xl font-bold">Shopping Cart</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Items from multiple hubs will be split into separate orders.
        </p>
      </div>

      {cart.length === 0 ? emptyCart : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {Object.entries(itemsByHub).map(([hubId, items]) => {
              const hub = hubs.find(h => h.id === hubId);
              return (
                <div key={hubId} className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground px-1">
                    <ShoppingCart className="h-4 w-4" />
                    Items from {hub?.name || 'Unknown Hub'}
                  </div>
                  {items.map((item) => {
                    const emoji = categoryEmojis[item.product.category] || '🌱';
                    const price = getPrice(item);
                    const isWholesale = isWholesaleApplied(item);

                    return (
                      <div
                        key={item.product.id}
                        className="bg-card rounded-xl border border-border/50 shadow-soft p-4 flex gap-4"
                      >
                        <div className="h-16 w-16 rounded-lg bg-leaf-light flex items-center justify-center text-3xl shrink-0">
                          {emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <Link to={`/buyer?product=${item.product.id}`} className="hover:underline">
                            <h3 className="font-display font-semibold text-sm">{item.product.name}</h3>
                          </Link>
                          <p className="text-xs text-muted-foreground">
                            by {item.product.farmerName}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="font-bold text-sm">₹{price}/{item.product.unit}</span>
                            {isWholesale && (
                              <Badge variant="secondary" className="text-[10px] h-5 px-1.5 bg-green-100 text-green-700 hover:bg-green-100 border-green-200">
                                Wholesale applied
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-2">
                            <div className="flex items-center gap-1 border border-border rounded-lg">
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateCartQuantity(item.product.id, Math.max(1, item.quantity - 1))}><Minus className="h-3 w-3" /></Button>
                              <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}><Plus className="h-3 w-3" /></Button>
                            </div>
                            <span className="text-xs text-muted-foreground">{item.product.unit}</span>
                          </div>
                        </div>
                        <div className="text-right flex flex-col justify-between">
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => removeFromCart(item.product.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                          <p className="font-display font-bold text-sm text-primary">₹{(price * item.quantity).toFixed(0)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          <div>
            <div className="bg-card rounded-xl border border-border/50 shadow-card p-5 sticky top-20">
              <h3 className="font-display font-semibold mb-4">Order Summary</h3>
              <div className="space-y-4 text-sm">
                <div className="space-y-2">
                  {hubOrdersPreview.map((preview) => (
                    <div key={preview.hub?.id} className="pb-2 border-b border-border/30 last:border-0 last:pb-0">
                      <div className="flex justify-between font-medium text-xs text-muted-foreground mb-1">
                        <span>From: {preview.hub?.name}</span>
                      </div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Items</span><span>₹{preview.subTotal.toFixed(0)}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>₹{preview.fee}</span></div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border/50 pt-2 mt-2">
                  <div className="flex justify-between font-display font-bold text-lg">
                    <span>Total ({hubOrdersPreview.length} Orders)</span>
                    <span className="text-primary">₹{finalTotal.toFixed(0)}</span>
                  </div>
                </div>
              </div>

              <Button
                className="w-full mt-5 bg-primary text-primary-foreground hover:bg-primary/90"
                size="lg"
                onClick={handleCheckout}
                disabled={isCheckingOut}
              >
                {isCheckingOut ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {isCheckingOut ? 'Placing Orders...' : (user ? 'Place All Orders' : 'Sign In to Checkout')}
              </Button>

              <div className="mt-4 p-3 bg-blue-50 text-blue-700 text-xs rounded-lg flex gap-2 items-start">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <p>Your order will be split into {hubOrdersPreview.length} shipment(s) because items are from different hubs.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
          <div className="container mx-auto flex items-center justify-between h-16 px-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-lg bg-gradient-hero flex items-center justify-center">
                <Sprout className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-display text-xl font-bold text-foreground">FarmConnect</span>
            </Link>
            <div className="flex items-center gap-3">
              <Link to="/login"><Button variant="ghost" size="sm">Sign In</Button></Link>
              <Link to="/register"><Button size="sm">Get Started</Button></Link>
            </div>
          </div>
        </header>
        <main className="container mx-auto px-4 py-8">
          {cartContent}
        </main>
      </div>
    );
  }

  return (
    <DashboardLayout>
      {cartContent}
    </DashboardLayout>
  );
}
