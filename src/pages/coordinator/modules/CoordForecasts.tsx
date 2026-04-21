import { useState } from 'react';
import { motion } from 'framer-motion';
import { mockForecasts, mockHubs } from '@/lib/mock-data';
import { BarChart3, TrendingUp, TrendingDown, Minus, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function CoordForecasts() {
  const hub = mockHubs[0];
  const hubForecasts = mockForecasts.filter((f) => f.hubId === hub.id);
  const [period, setPeriod] = useState('7');

  const trendIcon = (trend: string) => {
    if (trend === 'increasing') return <TrendingUp className="h-4 w-4 text-accent" />;
    if (trend === 'decreasing') return <TrendingDown className="h-4 w-4 text-destructive" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  };

  const recommendations = [
    { product: 'Organic Basmati Rice', action: 'Increase supply', reason: 'Demand up 20% — current stock may not meet next week needs', priority: 'high' },
    { product: 'Red Onions', action: 'Reduce pricing', reason: 'Demand declining — consider 5-10% price reduction', priority: 'medium' },
    { product: 'Fresh Tomatoes', action: 'Maintain current', reason: 'Stable demand with good stock levels', priority: 'low' },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Demand Forecasting 📈</h1>
          <p className="text-muted-foreground text-sm mt-1">AI-powered demand predictions for your hub</p>
        </div>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Next 7 days</SelectItem>
            <SelectItem value="14">Next 14 days</SelectItem>
            <SelectItem value="30">Next 30 days</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Forecast Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {hubForecasts.map((forecast) => (
          <motion.div key={forecast.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border/50 shadow-soft p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h4 className="font-display font-semibold">{forecast.productName}</h4>
                <p className="text-xs text-muted-foreground">{forecast.category}</p>
              </div>
              {trendIcon(forecast.trend)}
            </div>
            <p className="text-3xl font-display font-bold text-primary">{Math.round(forecast.predictedDemand * (Number(period) / 7))}</p>
            <p className="text-xs text-muted-foreground">units predicted for next {period} days</p>
            <div className="flex items-center gap-2 mt-3">
              <Badge className={`text-xs ${
                forecast.trend === 'increasing' ? 'bg-accent/20 text-accent' :
                forecast.trend === 'decreasing' ? 'bg-destructive/20 text-destructive' :
                'bg-muted text-muted-foreground'
              }`}>
                {forecast.trend === 'increasing' ? '📈' : forecast.trend === 'decreasing' ? '📉' : '➡️'} {forecast.trend}
              </Badge>
              <span className="text-xs text-muted-foreground">{Math.round(forecast.confidence * 100)}% confidence</span>
            </div>
            {/* Confidence bar */}
            <div className="mt-3 h-1.5 rounded-full bg-muted overflow-hidden">
              <div className="h-full rounded-full bg-primary" style={{ width: `${forecast.confidence * 100}%` }} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recommendations */}
      <div>
        <h3 className="font-display font-semibold mb-3">Recommendations for Farmers</h3>
        <div className="space-y-3">
          {recommendations.map((rec, i) => (
            <div key={i} className="bg-card rounded-xl border border-border/50 p-4 flex items-start gap-4">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                rec.priority === 'high' ? 'bg-destructive/10 text-destructive' :
                rec.priority === 'medium' ? 'bg-secondary/10 text-secondary' :
                'bg-primary/10 text-primary'
              }`}>
                {rec.priority === 'high' ? '!' : rec.priority === 'medium' ? '~' : '✓'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">{rec.product}</p>
                  <Badge className={`text-[10px] ${
                    rec.priority === 'high' ? 'bg-destructive/20 text-destructive' :
                    rec.priority === 'medium' ? 'bg-secondary/20 text-secondary-foreground' :
                    'bg-primary/20 text-primary'
                  }`}>
                    {rec.action}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{rec.reason}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
