import React from 'react';
import { DecisionContextItem } from '../../types';
import { Sprout, TrendingUp, MapPin, Droplets, Clock, CloudSun } from 'lucide-react';

interface DecisionContextRailProps {
  contextItems: DecisionContextItem[];
}

const getContextIcon = (label: string) => {
  const l = label.toLowerCase();
  if (l.includes('crop')) return <Sprout className="w-3 h-3 text-brand" />;
  if (l.includes('stage') || l.includes('growth')) return <TrendingUp className="w-3 h-3 text-brand" />;
  if (l.includes('area') || l.includes('plot')) return <MapPin className="w-3 h-3 text-brand" />;
  if (l.includes('water')) return <Droplets className="w-3 h-3 text-brand" />;
  if (l.includes('irrigat') || l.includes('last') || l.includes('time')) return <Clock className="w-3 h-3 text-brand" />;
  if (l.includes('weather')) return <CloudSun className="w-3 h-3 text-brand" />;
  return <Sprout className="w-3 h-3 text-brand" />;
};

export const DecisionContextRail: React.FC<DecisionContextRailProps> = ({
  contextItems,
}) => {
  return (
    <div className="p-4 rounded-2xl bg-surface-sunken border border-border-subtle space-y-2.5">
      <div className="flex items-center justify-between text-xs font-mono text-text-muted">
        <span className="uppercase tracking-wider">Farm Verified Details</span>
        <span className="text-brand font-semibold">Active</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
        {contextItems.map((item, idx) => (
          <div
            key={idx}
            className="p-2.5 rounded-xl bg-surface-1 border border-border-subtle space-y-0.5"
          >
            <div className="text-[10px] font-mono text-text-muted flex items-center gap-1.5">
              {getContextIcon(item.label)}
              <span>{item.label}</span>
            </div>
            <div className="font-ui font-semibold text-text-primary truncate">
              {item.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
