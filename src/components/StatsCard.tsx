import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
  variant?: 'default' | 'primary' | 'secondary' | 'accent';
}

const variantStyles = {
  default: 'bg-card shadow-card',
  primary: 'bg-gradient-hero text-primary-foreground',
  secondary: 'bg-gradient-harvest text-secondary-foreground',
  accent: 'bg-accent text-accent-foreground',
};

const iconBgStyles = {
  default: 'bg-muted text-primary',
  primary: 'bg-primary-foreground/20 text-primary-foreground',
  secondary: 'bg-secondary-foreground/20 text-secondary-foreground',
  accent: 'bg-accent-foreground/20 text-accent-foreground',
};

export default function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendValue,
  variant = 'default',
}: StatsCardProps) {
  const TrendIcon =
    trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`rounded-xl p-5 ${variantStyles[variant]}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p
            className={`text-sm font-medium ${
              variant === 'default' ? 'text-muted-foreground' : 'opacity-80'
            }`}
          >
            {title}
          </p>
          <p className="text-2xl font-display font-bold mt-1">{value}</p>
          {subtitle && (
            <p
              className={`text-xs mt-1 ${
                variant === 'default' ? 'text-muted-foreground' : 'opacity-70'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>
        <div
          className={`h-10 w-10 rounded-lg flex items-center justify-center ${iconBgStyles[variant]}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {trend && trendValue && (
        <div className="flex items-center gap-1 mt-3">
          <TrendIcon
            className={`h-3.5 w-3.5 ${
              trend === 'up'
                ? 'text-accent'
                : trend === 'down'
                ? 'text-destructive'
                : 'text-muted-foreground'
            }`}
          />
          <span
            className={`text-xs font-medium ${
              variant === 'default' ? '' : 'opacity-80'
            }`}
          >
            {trendValue}
          </span>
        </div>
      )}
    </motion.div>
  );
}
