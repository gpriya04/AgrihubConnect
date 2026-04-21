import { Product } from '@/lib/types';
import { categoryEmojis } from '@/lib/mock-data';
import { ShoppingCart, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  showFarmer?: boolean;
  compact?: boolean;
}

export default function ProductCard({
  product,
  onAddToCart,
  showFarmer = true,
  compact = false,
}: ProductCardProps) {
  const emoji = categoryEmojis[product.category] || '🌱';

  return (
    <div className="bg-card rounded-xl shadow-card overflow-hidden border border-border/50 group">
      {/* Image/Emoji Section */}
      <div className="relative h-36 bg-leaf-light flex items-center justify-center overflow-hidden">
        <span className="text-6xl">{emoji}</span>

        {/* Category badge */}
        <Badge className="absolute top-3 left-3 bg-card/90 text-foreground text-xs backdrop-blur-sm border-0">
          {product.category}
        </Badge>

        {/* Status */}
        {product.status === 'out_of_stock' && (
          <div className="absolute inset-0 bg-foreground/50 flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm bg-destructive px-3 py-1 rounded-full">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Details */}
      <div className={`p-4 ${compact ? 'p-3' : 'p-4'}`}>
        <h3 className="font-display font-semibold text-foreground text-sm leading-tight">
          {product.name}
        </h3>

        {product.variety && (
          <p className="text-xs text-muted-foreground mt-0.5">
            {product.variety}
          </p>
        )}

        {showFarmer && (
          <p className="text-xs text-muted-foreground mt-1">
            by {product.farmerName}
          </p>
        )}

        <div className="flex items-end justify-between mt-3">
          <div>
            <span className="text-lg font-bold text-primary font-display">
              ₹{product.pricePerUnit}
            </span>
            <span className="text-xs text-muted-foreground ml-1">
              /{product.unit}
            </span>
            {product.clusterPrice && product.clusterPrice < product.pricePerUnit && (
              <p className="text-[10px] text-accent font-medium">
                Cluster: ₹{product.clusterPrice}/{product.unit}
              </p>
            )}
            {product.wholesalePrice && (
              <p className="text-[10px] text-green-600 font-bold mt-0.5">
                Wholesale: ₹{product.wholesalePrice}/{product.unit} (Min {product.minWholesaleQty || 10}{product.unit})
              </p>
            )}
          </div>

          {onAddToCart && product.status === 'active' && (
            <Button
              size="sm"
              className="h-8 px-3 bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={() => onAddToCart(product)}
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Add
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
          <span>{product.quantity} {product.unit} available</span>
          {product.minOrder > 0 && (
            <>
              <span>·</span>
              <span>Min: {product.minOrder} {product.unit}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
