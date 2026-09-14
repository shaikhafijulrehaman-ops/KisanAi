import React from 'react';
import { VoiceIntent, AppIntent } from '../../types';
import {
  Droplets,
  Sprout,
  TrendingUp,
  CloudRain,
  Compass,
  HelpCircle,
  AlertTriangle,
  ShoppingBag,
  Package,
  DollarSign,
  Store,
  Clock,
  BookOpen,
} from 'lucide-react';

interface IntentBadgeProps {
  intent: VoiceIntent | AppIntent;
}

const INTENT_DISPLAY_NAMES: Record<string, string> = {
  WHAT_TO_DO_NOW: 'Action Priority',
  CHECK_WATER: 'Irrigation & Moisture',
  watering: 'Irrigation & Moisture',
  CROP_HEALTH: 'Crop Health & Leaf',
  crop_health: 'Crop Health & Leaf',
  CROP_PROBLEM: 'Pest & Disease Care',
  WHY_RECOMMENDATION: 'Decision Rationale',
  WEATHER: 'Weather Forecast',
  weather: 'Weather Forecast',
  MARKET: 'Wholesale Market Rate',
  market: 'Wholesale Market Rate',
  SELL_PRODUCE: 'Sell Produce Consent',
  MY_STOCK: 'Produce Inventory',
  MY_SALES: 'Farm Sales & Orders',
  STORE: 'KisanAI Farm Store',
  ORDER: 'Order Fulfillment',
  FARM_MEMORY: 'Farm Memory & Timeline',
  GENERAL_FARM_QUESTION: 'General Advisory',
  general: 'General Advisory',
  UNKNOWN: 'Advisory Assistance',
  unknown: 'Advisory Assistance',
};

const getIntentIcon = (intent: string) => {
  switch (intent) {
    case 'CHECK_WATER':
    case 'watering':
      return <Droplets className="w-3.5 h-3.5 text-brand" />;
    case 'CROP_HEALTH':
    case 'crop_health':
      return <Sprout className="w-3.5 h-3.5 text-brand" />;
    case 'CROP_PROBLEM':
      return <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />;
    case 'MARKET':
    case 'market':
      return <TrendingUp className="w-3.5 h-3.5 text-brand" />;
    case 'SELL_PRODUCE':
      return <ShoppingBag className="w-3.5 h-3.5 text-emerald-500" />;
    case 'MY_STOCK':
      return <Package className="w-3.5 h-3.5 text-brand" />;
    case 'MY_SALES':
      return <DollarSign className="w-3.5 h-3.5 text-purple-500" />;
    case 'STORE':
      return <Store className="w-3.5 h-3.5 text-emerald-600" />;
    case 'ORDER':
      return <Clock className="w-3.5 h-3.5 text-brand" />;
    case 'FARM_MEMORY':
      return <BookOpen className="w-3.5 h-3.5 text-brand" />;
    case 'WEATHER':
    case 'weather':
      return <CloudRain className="w-3.5 h-3.5 text-blue-500" />;
    case 'GENERAL_FARM_QUESTION':
    case 'general':
      return <Compass className="w-3.5 h-3.5 text-brand" />;
    default:
      return <HelpCircle className="w-3.5 h-3.5 text-brand" />;
  }
};

export const IntentBadge: React.FC<IntentBadgeProps> = ({ intent }) => {
  const label = INTENT_DISPLAY_NAMES[intent] || 'Farm Advisory';

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/10 border border-brand/25 text-brand text-xs font-mono">
      {getIntentIcon(intent)}
      <span className="font-semibold">{label}</span>
      <span className="text-border-strong">•</span>
      <span className="text-[10px] text-text-muted">Topic</span>
    </div>
  );
};
