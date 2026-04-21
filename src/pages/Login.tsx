import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/contexts/StoreContext';
import { demoCredentials } from '@/lib/mock-data';
import { Sprout, Eye, EyeOff, ArrowRight, Loader2, Leaf, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { users } = useStore();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Route map uses actual UserRole values (lowercase), matching the User type
  const roleRoutes: Record<string, string> = {
    farmer: '/farmer',
    buyer: '/buyer',
    coordinator: '/coordinator',
    admin: '/admin',
    delivery: '/delivery',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast({ title: 'Error', description: 'Please enter your email', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    // Simulate network delay for animation
    await new Promise(resolve => setTimeout(resolve, 800));

    const success = login(email, password);
    if (success) {
      toast({ title: 'Welcome back!', description: 'Logged in successfully' });

      // IMPORTANT: React state (user) hasn't re-rendered yet at this point, so we
      // do the same lookup AuthContext.login() does — directly from the users list.
      // This works for ALL users (demo + newly registered).
      const loggedUser = users.find((u) => u.email === email && u.isActive);
      navigate(roleRoutes[loggedUser?.role ?? ''] || '/');
    } else {
      toast({ title: 'Login Failed', description: 'Invalid credentials. Try a demo account below.', variant: 'destructive' });
    }
    // Always reset loading so spinner never gets stuck
    setIsLoading(false);
  };

  const handleDemoLogin = async (cred: typeof demoCredentials[0]) => {
    setEmail(cred.email);
    setPassword(cred.password);
    setIsLoading(true);

    await new Promise(resolve => setTimeout(resolve, 600));

    const success = login(cred.email, cred.password);
    if (success) {
      toast({ title: `Welcome, ${cred.name}!`, description: `Logged in as ${cred.role}` });
      // Map demo role labels → actual UserRole keys for routing
      const demoRoleMap: Record<string, string> = {
        'Farmer': 'farmer', 'Buyer': 'buyer',
        'Hub Coordinator': 'coordinator', 'Admin': 'admin', 'Delivery Partner': 'delivery',
      };
      navigate(roleRoutes[demoRoleMap[cred.role]] || '/');
    }
    // Always reset loading so spinner never gets stuck
    setIsLoading(false);
  };

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100 }
    }
  };

  const floatingVariant = {
    animate: {
      y: [0, -10, 0],
      rotate: [0, 5, -5, 0],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <div className="min-h-screen flex bg-background overflow-hidden">
      {/* Left: Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12 relative">
        {/* Background decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 0.05 }} transition={{ duration: 1 }}
            className="absolute -top-20 -left-20 w-64 h-64 bg-primary rounded-full blur-3xl"
          />
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 0.05 }} transition={{ duration: 1, delay: 0.5 }}
            className="absolute bottom-0 right-0 w-96 h-96 bg-secondary rounded-full blur-3xl"
          />
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-md z-10 glass-card p-8 rounded-2xl border border-border/50 shadow-xl backdrop-blur-sm"
        >
          <motion.div variants={itemVariants}>
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors group">
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
              <span>Back to Home</span>
            </Link>

            <Link to="/" className="flex items-center gap-3 mb-8 group">
              <motion.div
                whileHover={{ rotate: 180 }}
                transition={{ duration: 0.5 }}
                className="h-10 w-10 rounded-xl bg-gradient-hero flex items-center justify-center shadow-lg"
              >
                <Sprout className="h-5 w-5 text-primary-foreground" />
              </motion.div>
              <span className="font-display text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/60">
                FarmConnect
              </span>
            </Link>
          </motion.div>

          <motion.div variants={itemVariants} className="mb-8">
            <h1 className="font-display text-3xl font-bold mb-2">Welcome back</h1>
            <p className="text-muted-foreground">Sign in to your account to continue</p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <motion.div variants={itemVariants}>
              <Label htmlFor="email">Email</Label>
              <motion.div whileFocus={{ scale: 1.01 }} className="mt-1.5">
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                />
              </motion.div>
            </motion.div>

            <motion.div variants={itemVariants}>
              <div className="flex justify-between items-center mb-1.5">
                <Label htmlFor="password">Password</Label>
                <Link to="#" className="text-xs text-primary hover:underline">Forgot password?</Link>
              </div>
              <motion.div whileFocus={{ scale: 1.01 }} className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="transition-all duration-200 focus:ring-2 focus:ring-primary/20 pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </motion.div>
            </motion.div>

            <motion.div variants={itemVariants} className="pt-2">
              <Button
                type="submit"
                className="w-full bg-gradient-hero text-primary-foreground shadow-lg hover:shadow-primary/25 transition-all duration-300"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <span className="flex items-center">
                    Sign In <ArrowRight className="ml-2 h-4 w-4" />
                  </span>
                )}
              </Button>
            </motion.div>
          </form>

          <motion.div variants={itemVariants} className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary font-medium hover:underline relative inline-block group">
              Sign up
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            </Link>
          </motion.div>

          {/* Demo accounts */}
          <motion.div variants={itemVariants} className="mt-8 pt-6 border-t border-border/50">
            <p className="text-xs font-medium text-muted-foreground mb-4 uppercase tracking-wider text-center">
              Or Try A Demo Account
            </p>
            <div className="grid grid-cols-2 gap-3">
              {demoCredentials.map((cred, index) => (
                <motion.button
                  key={cred.email}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + (index * 0.1) }}
                  whileHover={{ scale: 1.03, backgroundColor: "rgba(var(--primary), 0.05)" }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleDemoLogin(cred)}
                  className="text-left p-3 rounded-lg border border-border/60 hover:border-primary/40 transition-colors bg-card/50"
                  disabled={isLoading}
                >
                  <p className="text-xs font-semibold text-foreground flex items-center justify-between">
                    {cred.role}
                    {isLoading && email === cred.email && <Loader2 className="h-3 w-3 animate-spin" />}
                  </p>
                  <p className="text-[10px] text-muted-foreground truncate opacity-70">{cred.email}</p>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Right: Decorative */}
      <div className="hidden lg:flex flex-1 relative items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1920&auto=format&fit=crop"
            alt="Farm background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
        </div>

        <div className="text-center text-primary-foreground max-w-md relative z-10">


          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="font-display text-4xl font-bold mb-6 leading-tight"
          >
            Farm to Table, <br />
            <span className="text-white/90">Simplified.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-primary-foreground/90 text-lg leading-relaxed font-light"
          >
            Connect directly with local farmers, access the freshest harvest, and build a sustainable food community.
          </motion.p>

          {/* Floating cards animation effect */}
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6, type: "spring" }}
            className="absolute -right-20 bottom-20 bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 shadow-2xl transform rotate-6 hidden xl:block"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                <Leaf className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-white">Fresh Harvest</p>
                <p className="text-xs text-white/70">Just arrived today</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
