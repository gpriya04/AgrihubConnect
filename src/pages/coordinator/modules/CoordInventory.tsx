import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/contexts/StoreContext';
import { mockHubs } from '@/lib/mock-data';
import { Package, Search, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

export default function CoordInventory() {
  const hub = mockHubs[0];
  const { toast } = useToast();
  const { products, inventory, users } = useStore();

  const hubProducts = products.filter((p) => p.hubId === hub.id);
  const [search, setSearch] = useState('');
  const [farmerFilter, setFarmerFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');

  const farmers = users.filter((u) => u.role === 'farmer' && u.hubId === hub.id);
  const categories = [...new Set(hubProducts.map((p) => p.category))];

  const filtered = useMemo(() => {
    return hubProducts.filter((p) => {
      const inv = inventory.find((i) => i.productId === p.id);
      const qty = inv ? inv.availableQty : p.quantity;

      const matchSearch = search ? p.name.toLowerCase().includes(search.toLowerCase()) : true;
      const matchFarmer = farmerFilter === 'all' || p.farmerId === farmerFilter;
      const matchCategory = categoryFilter === 'all' || p.category === categoryFilter;
      const matchStock = stockFilter === 'all' ||
        (stockFilter === 'low' && qty < 30) ||
        (stockFilter === 'out' && qty === 0);
      return matchSearch && matchFarmer && matchCategory && matchStock;
    });
  }, [hubProducts, search, farmerFilter, categoryFilter, stockFilter, inventory]);

  const lowStockCount = hubProducts.filter((p) => {
    const inv = inventory.find((i) => i.productId === p.id);
    const qty = inv ? inv.availableQty : p.quantity;
    return qty < 30;
  }).length;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold">Inventory Management 📦</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {hubProducts.length} products · {lowStockCount > 0 && <span className="text-destructive">{lowStockCount} low stock</span>}
        </p>
      </motion.div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search products..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={farmerFilter} onValueChange={setFarmerFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Farmer" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Farmers</SelectItem>
            {farmers.map((f) => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-36"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={stockFilter} onValueChange={setStockFilter}>
          <SelectTrigger className="w-36"><SelectValue placeholder="Stock" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stock</SelectItem>
            <SelectItem value="low">Low Stock</SelectItem>
            <SelectItem value="out">Out of Stock</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Inventory Table */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/30">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Product</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Farmer</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Category</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Available</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Reserved</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Sold</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Price</th>
                <th className="text-center py-3 px-4 font-medium text-muted-foreground">Status</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => {
                const inv = inventory.find((i) => i.productId === product.id);
                const qty = inv ? inv.availableQty : product.quantity;
                const reserved = inv ? inv.reservedQty : 0;
                const sold = inv ? inv.soldQty : 0;

                const isLow = qty < 30;
                const isOut = qty === 0;
                const farmerName = users.find(u => u.id === product.farmerId)?.name || 'Unknown';

                return (
                  <tr key={product.id} className="border-b border-border/30 last:border-0 hover:bg-muted/20">
                    <td className="py-3 px-4 font-medium">{product.name}</td>
                    <td className="py-3 px-4 text-muted-foreground">{farmerName}</td>
                    <td className="py-3 px-4 text-muted-foreground">{product.category}</td>
                    <td className="py-3 px-4 text-right">{qty} {product.unit}</td>
                    <td className="py-3 px-4 text-right text-secondary">{reserved}</td>
                    <td className="py-3 px-4 text-right text-primary">{sold}</td>
                    <td className="py-3 px-4 text-right font-semibold">₹{product.pricePerUnit}</td>
                    <td className="py-3 px-4 text-center">
                      {isOut ? (
                        <Badge className="bg-destructive/20 text-destructive text-[10px]">Out of Stock</Badge>
                      ) : isLow ? (
                        <Badge className="bg-secondary/20 text-secondary-foreground text-[10px] gap-1">
                          <AlertTriangle className="h-3 w-3" /> Low
                        </Badge>
                      ) : (
                        <Badge className="bg-primary/20 text-primary text-[10px]">In Stock</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {isLow && (
                        <Button size="sm" variant="outline" className="text-xs" onClick={() => toast({ title: 'Restock Requested', description: `Notified ${farmerName} to restock ${product.name}` })}>
                          Request Restock
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Package className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p>No products found</p>
          </div>
        )}
      </div>
    </div>
  );
}
