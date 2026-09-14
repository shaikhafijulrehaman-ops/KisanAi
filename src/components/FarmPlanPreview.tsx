import React, { useState } from 'react';
import { AlertTriangle, Clock, Eye, Sparkles, Check, ArrowRight } from 'lucide-react';
import { FarmPlanItem } from '../types';

const INITIAL_PLAN: FarmPlanItem[] = [
  {
    id: 'plan-1',
    category: 'do-now',
    title: 'Inspect affected tomato plants (Row 4-6)',
    reason: 'Leaf imagery flagged moderate early-blight stress risk. Inspect neighboring stems before afternoon humidity rises.',
    iconType: 'alert',
    actionText: 'Open Leaf Inspection Guide',
    badge: 'Urgent Action'
  },
  {
    id: 'plan-2',
    category: 'consider-later',
    title: 'Delay drip irrigation until 6:00 PM',
    reason: 'Root-zone moisture is currently sufficient (38%) and rain likelihood is 75% by late evening.',
    iconType: 'clock',
    actionText: 'Simulate Water Savings',
    badge: 'Contingent on Rain'
  },
  {
    id: 'plan-3',
    category: 'monitor',
    title: 'Monitor wholesale tomato prices in Kolar Mandi',
    reason: 'Current local market rates are favorable (₹2,100/qtl) but trending upward over the next 48 hours.',
    iconType: 'eye',
    actionText: 'View Price Projection',
    badge: 'Market Trend'
  }
];

export const FarmPlanPreview: React.FC = () => {
  const [completedItems, setCompletedItems] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'do-now' | 'consider-later' | 'monitor'>('all');

  const toggleComplete = (id: string) => {
    setCompletedItems(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const filteredItems = INITIAL_PLAN.filter(item => {
    if (activeTab === 'all') return true;
    return item.category === activeTab;
  });

  return (
    <div className="w-full rounded-2xl border border-border-medium bg-surface-1 shadow-card overflow-hidden">
      {/* Top Bar with Preview Tag and Date */}
      <div className="px-5 py-4 border-b border-border-subtle bg-surface-2/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-brand/10 text-brand border border-brand/20">
            Live Field Plan
          </span>
          <span className="text-xs text-text-muted font-mono">
            Today · 07:30 AM Sync
          </span>
        </div>
        <span className="text-[11px] font-mono text-text-muted bg-surface-sunken px-2.5 py-1 rounded-full border border-border-subtle">
          UI Demonstration Preview
        </span>
      </div>

      <div className="p-6 md:p-8 space-y-6">
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-brand">
              Daily Farm Schedule
            </div>
            <h3 className="font-editorial text-2xl md:text-3xl font-semibold text-text-primary mt-1">
              Today's Farm Plan
            </h3>
          </div>
          <p className="text-xs text-text-secondary max-w-sm">
            Three distinct priority tiers so you never feel overwhelmed by random alerts.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 pt-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'all'}
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium font-ui transition-all ${
              activeTab === 'all'
                ? 'bg-text-primary text-surface-1 font-semibold'
                : 'bg-surface-2 text-text-secondary hover:text-text-primary border border-border-subtle'
            }`}
          >
            All Decisions (3)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'do-now'}
            onClick={() => setActiveTab('do-now')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium font-ui transition-all ${
              activeTab === 'do-now'
                ? 'bg-decision-doNow text-white font-semibold'
                : 'bg-decision-doNowBg text-decision-doNow border border-decision-doNowBorder'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-decision-doNow" />
            DO NOW (1)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'consider-later'}
            onClick={() => setActiveTab('consider-later')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium font-ui transition-all ${
              activeTab === 'consider-later'
                ? 'bg-decision-consider text-white font-semibold'
                : 'bg-decision-considerBg text-decision-consider border border-decision-considerBorder'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-decision-consider" />
            CONSIDER LATER (1)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'monitor'}
            onClick={() => setActiveTab('monitor')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium font-ui transition-all ${
              activeTab === 'monitor'
                ? 'bg-decision-monitor text-white font-semibold'
                : 'bg-decision-monitorBg text-decision-monitor border border-decision-monitorBorder'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-decision-monitor" />
            MONITOR (1)
          </button>
        </div>

        {/* Action List */}
        <div className="space-y-3.5 pt-2">
          {filteredItems.map((item) => {
            const isCompleted = completedItems.includes(item.id);

            let borderClass = 'border-border-subtle';
            let badgeBg = 'bg-surface-2 text-text-secondary';
            let iconElement = <Clock className="w-3.5 h-3.5" />;

            if (item.category === 'do-now') {
              borderClass = 'border-decision-doNow/30 bg-decision-doNowBg/30';
              badgeBg = 'bg-decision-doNow/10 text-decision-doNow border border-decision-doNow/20';
              iconElement = <AlertTriangle className="w-3.5 h-3.5" />;
            } else if (item.category === 'consider-later') {
              borderClass = 'border-decision-consider/30 bg-decision-considerBg/30';
              badgeBg = 'bg-decision-consider/10 text-decision-consider border border-decision-consider/20';
              iconElement = <Clock className="w-3.5 h-3.5" />;
            } else if (item.category === 'monitor') {
              borderClass = 'border-decision-monitor/30 bg-decision-monitorBg/30';
              badgeBg = 'bg-decision-monitor/10 text-decision-monitor border border-decision-monitor/20';
              iconElement = <Eye className="w-3.5 h-3.5" />;
            }

            return (
              <div
                key={item.id}
                className={`p-4 md:p-5 rounded-xl border ${borderClass} transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isCompleted ? 'opacity-50 line-through' : ''
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {/* Complete checkbox */}
                  <button
                    type="button"
                    onClick={() => toggleComplete(item.id)}
                    aria-label={`Mark as ${isCompleted ? 'incomplete' : 'done'}`}
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-colors focus-visible:ring-2 focus-visible:ring-brand ${
                      isCompleted
                        ? 'bg-brand border-brand text-text-inverse'
                        : 'border-border-strong hover:border-brand bg-surface-1'
                    }`}
                  >
                    {isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 text-[10px] font-mono uppercase px-2 py-0.5 rounded font-semibold ${badgeBg}`}>
                        {iconElement}
                        {item.category === 'do-now' && 'DO NOW'}
                        {item.category === 'consider-later' && 'CONSIDER LATER'}
                        {item.category === 'monitor' && 'MONITOR'}
                      </span>
                      <span className="text-[11px] font-ui text-text-muted">{item.badge}</span>
                    </div>

                    <h4 className="text-sm font-semibold text-text-primary font-ui">
                      {item.title}
                    </h4>

                    <p className="text-xs text-text-secondary leading-relaxed max-w-xl">
                      <span className="font-semibold text-text-primary">Why? </span>
                      {item.reason}
                    </p>
                  </div>
                </div>

                {/* Micro Action Button */}
                {item.actionText && (
                  <button
                    type="button"
                    className="self-end sm:self-center shrink-0 px-3 py-1.5 text-xs font-semibold rounded-lg bg-surface-1 border border-border-medium hover:border-brand text-text-primary hover:text-brand transition-all flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <span>{item.actionText}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Thumb-Zone Primary Action Simulator */}
        <div className="mt-8 pt-6 border-t border-border-subtle">
          <div className="p-4 rounded-xl bg-surface-sunken border border-border-medium flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand/10 border border-brand/30 flex items-center justify-center text-brand">
                <Sparkles className="w-5 h-5 text-brand" />
              </div>
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-brand font-semibold">
                  Field Thumb Zone
                </div>
                <div className="text-sm font-semibold text-text-primary">
                  The Single Primary Action Principle
                </div>
              </div>
            </div>

            <button
              type="button"
              className="w-full sm:w-auto px-6 py-3.5 rounded-full font-ui text-xs font-bold uppercase tracking-wider bg-brand text-text-inverse hover:bg-brand-hover active:scale-[0.98] transition-all shadow-md flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <Sparkles className="w-4 h-4" />
              <span>WHAT SHOULD I DO NOW?</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
