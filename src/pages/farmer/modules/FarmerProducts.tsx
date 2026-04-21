import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { mockFarmers, categoryEmojis } from '@/lib/mock-data';
import { Product } from '@/lib/types';
import { Package, Plus, Edit2, Trash2, ToggleLeft, ToggleRight, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';

const categories = ['Rice', 'Vegetables', 'Fruits', 'Spices', 'Grains'];
const units = ['kg', 'pieces', 'liters', 'bunches', 'dozen'];

export default function FarmerProducts() {
  const { user } = useAuth();
  const { products, addProduct, updateProduct, deleteProduct, farmers } = useStore();
  const { toast } = useToast();

  // In a real app, we'd fetch the farmer profile based on auth user
  const farmer = farmers.find((f) => f.userId === user?.id) || farmers[0];

  const myProducts = products.filter((p) => p.farmerId === farmer.id);

  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '', category: 'Vegetables', variety: '', quantity: 0, unit: 'kg',
    pricePerUnit: 0, minOrder: 1, description: '',
  });

  const filtered = myProducts.filter((p) =>
    search ? p.name.toLowerCase().includes(search.toLowerCase()) : true
  );

  const resetForm = () => {
    setForm({ name: '', category: 'Vegetables', variety: '', quantity: 0, unit: 'kg', pricePerUnit: 0, minOrder: 1, description: '' });
  };

  const handleAdd = () => {
    const newProduct: Product = {
      id: `p-${Date.now()}`,
      farmerId: farmer.id,
      farmerName: farmer.name,
      hubId: farmer.hubId,
      name: form.name,
      category: form.category,
      variety: form.variety,
      quantity: form.quantity,
      unit: form.unit,
      pricePerUnit: form.pricePerUnit,
      minOrder: form.minOrder,
      harvestDate: new Date().toISOString().split('T')[0],
      images: [],
      description: form.description,
      status: 'active',
    };
    addProduct(newProduct);
    setShowAddModal(false);
    resetForm();
    toast({ title: 'Product Added! 🌱', description: `${form.name} is now listed.` });
  };

  const handleEdit = () => {
    if (!editProduct) return;
    const updated: Product = {
      ...editProduct,
      name: form.name,
      category: form.category,
      variety: form.variety,
      quantity: form.quantity,
      unit: form.unit,
      pricePerUnit: form.pricePerUnit,
      minOrder: form.minOrder,
      description: form.description
    };
    updateProduct(updated);
    setEditProduct(null);
    resetForm();
    toast({ title: 'Product Updated!', description: `${form.name} has been updated.` });
  };

  const handleDelete = (id: string) => {
    deleteProduct(id);
    setDeleteConfirm(null);
    toast({ title: 'Product Deleted', description: 'Product has been removed.' });
  };

  const toggleStatus = (product: Product) => {
    updateProduct({ ...product, status: product.status === 'active' ? 'inactive' : 'active' });
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelectedIds(next);
  };

  const bulkDelete = () => {
    selectedIds.forEach(id => deleteProduct(id));
    setSelectedIds(new Set());
    toast({ title: 'Products Deleted', description: `${selectedIds.size} products removed.` });
  };

  const bulkToggle = (status: 'active' | 'inactive') => {
    selectedIds.forEach(id => {
      const product = myProducts.find(p => p.id === id);
      if (product) updateProduct({ ...product, status });
    });
    setSelectedIds(new Set());
    toast({ title: 'Status Updated', description: `${selectedIds.size} products set to ${status}.` });
  };

  const openEditModal = (product: Product) => {
    setEditProduct(product);
    setForm({
      name: product.name, category: product.category, variety: product.variety,
      quantity: product.quantity, unit: product.unit, pricePerUnit: product.pricePerUnit,
      minOrder: product.minOrder, description: product.description,
    });
  };

  const ProductFormContent = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Product Name</Label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Organic Rice" />
        </div>
        <div>
          <Label>Category</Label>
          <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label>Variety</Label>
          <Input value={form.variety} onChange={(e) => setForm({ ...form, variety: e.target.value })} placeholder="e.g. Basmati" />
        </div>
        <div>
          <Label>Quantity</Label>
          <Input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
        </div>
        <div>
          <Label>Unit</Label>
          <Select value={form.unit} onValueChange={(v) => setForm({ ...form, unit: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {units.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Price per Unit (₹)</Label>
          <Input type="number" value={form.pricePerUnit} onChange={(e) => setForm({ ...form, pricePerUnit: Number(e.target.value) })} />
        </div>
        <div>
          <Label>Minimum Order</Label>
          <Input type="number" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} />
        </div>
      </div>
      <div>
        <Label>Description</Label>
        <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">My Products 📦</h1>
          <p className="text-muted-foreground text-sm mt-1">{myProducts.length} products · {myProducts.filter((p) => p.status === 'active').length} active</p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => { resetForm(); setShowAddModal(true); }}>
          <Plus className="h-4 w-4 mr-1.5" /> Add Product
        </Button>
      </motion.div>

      {/* Search & Bulk Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search products..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {selectedIds.size > 0 && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => bulkToggle('active')}>Activate ({selectedIds.size})</Button>
            <Button size="sm" variant="outline" onClick={() => bulkToggle('inactive')}>Deactivate</Button>
            <Button size="sm" variant="destructive" onClick={bulkDelete}>Delete ({selectedIds.size})</Button>
          </div>
        )}
      </div>

      {/* Product Table */}
      <div className="bg-card rounded-xl border border-border/50 shadow-soft overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/50 bg-muted/30">
              <th className="py-3 px-4 w-10">
                <Checkbox
                  checked={selectedIds.size === filtered.length && filtered.length > 0}
                  onCheckedChange={(checked) => {
                    setSelectedIds(checked ? new Set(filtered.map((p) => p.id)) : new Set());
                  }}
                />
              </th>
              <th className="text-left py-3 px-4 font-medium text-muted-foreground">Product</th>
              <th className="text-left py-3 px-4 font-medium text-muted-foreground">Category</th>
              <th className="text-right py-3 px-4 font-medium text-muted-foreground">Stock</th>
              <th className="text-right py-3 px-4 font-medium text-muted-foreground">Price</th>
              <th className="text-center py-3 px-4 font-medium text-muted-foreground">Status</th>
              <th className="text-right py-3 px-4 font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr key={product.id} className="border-b border-border/30 last:border-0 hover:bg-muted/20">
                <td className="py-3 px-4">
                  <Checkbox checked={selectedIds.has(product.id)} onCheckedChange={() => toggleSelect(product.id)} />
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{categoryEmojis[product.category] || '🌱'}</span>
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-xs text-muted-foreground">{product.variety}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-muted-foreground">{product.category}</td>
                <td className="py-3 px-4 text-right">{product.quantity} {product.unit}</td>
                <td className="py-3 px-4 text-right font-semibold">₹{product.pricePerUnit}/{product.unit}</td>
                <td className="py-3 px-4 text-center">
                  <Badge className={product.status === 'active' ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}>
                    {product.status}
                  </Badge>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="flex justify-end gap-1">
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => toggleStatus(product)}>
                      {product.status === 'active' ? <ToggleRight className="h-4 w-4 text-primary" /> : <ToggleLeft className="h-4 w-4 text-muted-foreground" />}
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEditModal(product)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => setDeleteConfirm(product.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Package className="h-10 w-10 mx-auto mb-2 opacity-50" />
            <p>No products found</p>
          </div>
        )}
      </div>

      {/* Add Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Add New Product</DialogTitle></DialogHeader>
          <ProductFormContent />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={handleAdd} disabled={!form.name}>Add Product</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={!!editProduct} onOpenChange={() => setEditProduct(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Edit Product</DialogTitle></DialogHeader>
          <ProductFormContent />
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditProduct(null)}>Cancel</Button>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={handleEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Product?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This action cannot be undone. The product will be permanently removed.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

