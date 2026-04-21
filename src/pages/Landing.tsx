import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sprout, MapPin, Truck, BarChart3, ShieldCheck, Users, ArrowRight, Star, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import heroFarm from '@/assets/hero-farm.jpg';

const features = [
  {
    icon: MapPin,
    title: 'Village Micro-Hubs',
    description: 'Farmers cluster at village-level hubs. Buyers are matched to their nearest hub using GPS for fresher, cheaper produce.',
  },
  {
    icon: Truck,
    title: 'Smart Delivery Routes',
    description: 'AI-optimized delivery routes reduce costs and ensure your produce arrives fresh, fast, and affordable.',
  },
  {
    icon: BarChart3,
    title: 'Demand Forecasting',
    description: 'Data-driven insights help farmers grow what buyers need, reducing waste and maximizing earnings.',
  },
  {
    icon: ShieldCheck,
    title: 'Fair Cluster Pricing',
    description: 'Collective pricing ensures farmers get fair value while buyers enjoy competitive, transparent rates.',
  },
];

const steps = [
  { num: '01', title: 'Farmers List Produce', desc: 'Local farmers add their fresh harvest to the nearest hub with pricing and photos.' },
  { num: '02', title: 'Buyers Get Matched', desc: 'Your location automatically connects you to the closest hub for the freshest options.' },
  { num: '03', title: 'Optimized Delivery', desc: 'Smart routes batch nearby orders for cost-effective, same-day delivery.' },
];

const testimonials = [
  { name: 'Ravi Kumar', role: 'Farmer, Thiruparankundram', text: 'FarmConnect doubled my income. I now sell directly to buyers without middlemen taking a cut.', rating: 5 },
  { name: 'Divya Sharma', role: 'Buyer, Madurai', text: 'The freshest vegetables I\'ve ever had. And the prices are better than the local market!', rating: 5 },
  { name: 'Senthil Kumar', role: 'Hub Coordinator', text: 'Managing 12 farmers and their deliveries is seamless. The route optimizer saves us hours daily.', rating: 5 },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-gradient-hero flex items-center justify-center">
              <Sprout className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display text-xl font-bold text-foreground">FarmConnect</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroFarm} alt="Lush green farmlands" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/60 to-foreground/30" />
        </div>
        <div className="relative container mx-auto px-4 py-24 lg:py-36">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-2xl"
          >
            <span className="inline-flex items-center gap-2 bg-primary/20 text-primary-foreground px-4 py-1.5 rounded-full text-sm font-medium backdrop-blur-sm mb-6">
              <Leaf className="h-4 w-4" />
              Village-Level Digital Micro-Hubs
            </span>
            <h1 className="font-display text-4xl lg:text-6xl font-bold text-primary-foreground leading-tight mb-6">
              Fresh From Farm
              <br />
              <span className="text-secondary">To Your Door</span>
            </h1>
            <p className="text-lg text-primary-foreground/80 mb-8 max-w-lg leading-relaxed">
              Connecting farmers and buyers through village-level micro-hubs.
              Get the freshest produce at fair prices with optimized delivery.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/buyer/marketplace">
                <Button size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold px-8">
                  Start Shopping
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/register">
                <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                  Join as Farmer
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-primary text-primary-foreground py-6">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {[
              { value: '20+', label: 'Active Hubs' },
              { value: '150+', label: 'Local Farmers' },
              { value: '2,000+', label: 'Happy Buyers' },
              { value: '50+', label: 'Villages Connected' },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <p className="font-display text-3xl font-bold">{stat.value}</p>
                <p className="text-primary-foreground/70 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl lg:text-4xl font-bold mb-4">Why FarmConnect?</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              A smarter way to connect local farms with local tables, powered by technology.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card rounded-xl p-6 shadow-card hover:shadow-elevated transition-shadow border border-border/30"
              >
                <div className="h-12 w-12 rounded-xl bg-leaf-light flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl lg:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground">Three simple steps to fresh, local produce</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center"
              >
                <div className="inline-flex h-16 w-16 rounded-2xl bg-gradient-hero items-center justify-center mb-4">
                  <span className="font-display text-xl font-bold text-primary-foreground">
                    {step.num}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl lg:text-4xl font-bold mb-4">What Our Community Says</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card rounded-xl p-6 shadow-card border border-border/30"
              >
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-secondary text-secondary" />
                  ))}
                </div>
                <p className="text-sm text-foreground mb-4 leading-relaxed">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-gradient-hero flex items-center justify-center text-sm font-bold text-primary-foreground">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-hero text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-3xl lg:text-4xl font-bold mb-4">
            Ready to Connect?
          </h2>
          <p className="text-primary-foreground/80 max-w-lg mx-auto mb-8">
            Join thousands of farmers and buyers building a more sustainable local food economy.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/register">
              <Button size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold px-8">
                Get Started Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-primary-foreground/70 py-10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Sprout className="h-5 w-5 text-secondary" />
              <span className="font-display font-bold text-primary-foreground">FarmConnect</span>
            </div>
            <p className="text-sm">© 2026 FarmConnect. Empowering local agriculture.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
