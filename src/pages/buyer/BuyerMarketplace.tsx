import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '@/components/layout/DashboardLayout';
import ProductCard from '@/components/ProductCard';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { mockBuyers } from '@/lib/mock-data';
import { ShoppingCart, Sprout, Search, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

export default function BuyerMarketplace() {
    const { user, addToCart, cart } = useAuth();
    const { products: storeProducts, hubs } = useStore();
    const { toast } = useToast();

    // Safe buyer access
    const buyer = useMemo(() => {
        if (!user) return mockBuyers[0];
        return mockBuyers.find((b) => b.userId === user.id) || mockBuyers[0];
    }, [user]);

    const [search, setSearch] = useState('');

    // Filter products
    const products = useMemo(() => {
        return storeProducts.filter((p) =>
            p.status === 'active' &&
            (search ? p.name.toLowerCase().includes(search.toLowerCase()) : true)
        );
    }, [search, storeProducts]);

    const handleAddToCart = (product: any) => {
        addToCart(product, product.minOrder || 1);
        toast({ title: 'Added to cart!', description: product.name });
    };

    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    const marketplaceContent = (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl lg:text-3xl font-bold">Global Marketplace 🌍</h1>
                    <p className="text-muted-foreground text-sm">Browse fresh produce from all hubs.</p>
                </div>
                <div className="flex gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search products..."
                            className="pl-10 w-[200px]"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    {cartCount > 0 && user && (
                        <Link to="/buyer/cart">
                            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2">
                                <ShoppingCart className="h-4 w-4" /> ({cartCount})
                            </Button>
                        </Link>
                    )}
                </div>
            </div>

            {products.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-12">
                    <p className="text-muted-foreground">No products found.</p>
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
                            <Link to="/buyer/cart">
                                <Button size="sm" variant="outline" className="relative">
                                    <ShoppingCart className="h-4 w-4" />
                                    {cartCount > 0 && <span className="absolute -top-1 -right-1 h-3 w-3 bg-primary rounded-full" />}
                                </Button>
                            </Link>
                        </div>
                    </div>
                </header>
                <main className="container mx-auto px-4 py-8">
                    {marketplaceContent}
                </main>
            </div>
        );
    }

    return (
        <DashboardLayout>
            {marketplaceContent}
        </DashboardLayout>
    );
}
