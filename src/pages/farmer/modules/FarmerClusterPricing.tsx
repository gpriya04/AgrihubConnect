import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { mockFarmers, mockProducts } from '@/lib/mock-data'; // keep for fallback types/constants if needed
import { Lightbulb, Check, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

export default function FarmerClusterPricing() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { products, farmers } = useStore();
  const farmer = farmers.find((f) => f.userId === user?.id) || farmers[0];

  const myProducts = products.filter((p) => p.farmerId === farmer.id);
  const hubProducts = products.filter((p) => p.hubId === farmer.hubId);

  const [prices, setPrices] = useState<Record<string, number>>(
    Object.fromEntries(myProducts.map((p) => [p.id, p.pricePerUnit]))
  );

  // Calculate cluster averages per product category+name
  const getClusterAvg = (product: typeof myProducts[0]) => {
    const similar = hubProducts.filter(
      (p) => p.category === product.category && p.name === product.name && p.id !== product.id
    );
    if (similar.length === 0) {
      // fallback: same category
      const catProducts = hubProducts.filter((p) => p.category === product.category && p.id !== product.id);
      if (catProducts.length === 0) return product.pricePerUnit;
      return Math.round(catProducts.reduce((sum, p) => sum + p.pricePerUnit, 0) / catProducts.length);
    }
    return Math.round(similar.reduce((sum, p) => sum + p.pricePerUnit, 0) / similar.length);
  };

  const handleAcceptClusterPrice = (productId: string, clusterPrice: number) => {
    setPrices({ ...prices, [productId]: clusterPrice });
    toast({ title: 'Price Updated ✅', description: `Price set to cluster average ₹${clusterPrice}` });
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold">Cluster Pricing 💡</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Compare your prices with other farmers in {farmer.hubId === 'hub-1' ? 'Madurai North Hub' : 'Madurai South Hub'}
        </p>
      </motion.div>

      {/* Info Banner */}
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <Lightbulb className="h-5 w-5 text-primary mt-0.5" />
          <div>
            <p className="text-sm font-semibold">What is Cluster Pricing?</p>
            <p className="text-xs text-muted-foreground mt-1">
              Cluster pricing helps maintain fair prices across the hub. The suggested price is the average of what
              other farmers charge for similar products. You can accept the suggestion or set your own price.
            </p>
          </div>
        </div>
      </div>

      {/* Price Comparison Table */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/50 bg-muted/30">
              <th className="text-left py-3 px-4 font-medium text-muted-foreground">Product</th>
              <th className="text-right py-3 px-4 font-medium text-muted-foreground">Your Price</th>
              <th className="text-right py-3 px-4 font-medium text-muted-foreground">Hub Average</th>
              <th className="text-center py-3 px-4 font-medium text-muted-foreground">Difference</th>
              <th className="text-right py-3 px-4 font-medium text-muted-foreground">Action</th>
            </tr>
          </thead>
          <tbody>
            {myProducts.map((product) => {
              const myPrice = prices[product.id] || product.pricePerUnit;
              const clusterAvg = getClusterAvg(product);
              const diff = myPrice - clusterAvg;
              const diffPercent = clusterAvg > 0 ? ((diff / clusterAvg) * 100).toFixed(1) : '0';
              const isAbove = diff > 0;
              const isBelow = diff < 0;
              const isMatch = Math.abs(diff) < 1;

              return (
                <tr key={product.id} className="border-b border-border/30 last:border-0 hover:bg-muted/20">
                  <td className="py-3 px-4">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.category} · per {product.unit}</p>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold">₹{myPrice}</td>
                  <td className="py-3 px-4 text-right font-semibold text-primary">₹{clusterAvg}</td>
                  <td className="py-3 px-4 text-center">
                    {isMatch ? (
                      <Badge className="bg-primary/20 text-primary text-xs gap-1">
                        <Minus className="h-3 w-3" /> Match
                      </Badge>
                    ) : isAbove ? (
                      <Badge className="bg-destructive/10 text-destructive text-xs gap-1">
                        <TrendingUp className="h-3 w-3" /> +{diffPercent}%
                      </Badge>
                    ) : (
                      <Badge className="bg-accent/20 text-accent text-xs gap-1">
                        <TrendingDown className="h-3 w-3" /> {diffPercent}%
                      </Badge>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {!isMatch && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1 text-xs"
                        onClick={() => handleAcceptClusterPrice(product.id, clusterAvg)}
                      >
                        <Check className="h-3 w-3" /> Accept ₹{clusterAvg}
                      </Button>
                    )}
                    {isMatch && (
                      <span className="text-xs text-primary font-medium">✓ Aligned</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Hub Farmers Pricing */}
      <div>
        <h3 className="font-display font-semibold mb-3">Other Farmers in Your Hub</h3>
        <div className="grid md:grid-cols-2 gap-4">
          {mockFarmers
            .filter((f) => f.hubId === farmer.hubId && f.id !== farmer.id)
            .map((otherFarmer) => {
              const theirProducts = mockProducts.filter((p) => p.farmerId === otherFarmer.id);
              return (
                <div key={otherFarmer.id} className="bg-card rounded-xl border border-border/50 p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-8 w-8 rounded-full bg-gradient-hero flex items-center justify-center text-sm font-bold text-primary-foreground">
                      {otherFarmer.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{otherFarmer.name}</p>
                      <p className="text-xs text-muted-foreground">{otherFarmer.farmName}</p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    {theirProducts.map((p) => (
                      <div key={p.id} className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{p.name}</span>
                        <span className="font-medium">₹{p.pricePerUnit}/{p.unit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
