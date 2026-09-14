import React from 'react';
import { SimulationScenario, SimulationScenarioId } from '../../types';
import { Droplets, Search, Scale } from 'lucide-react';

interface ScenarioSelectorProps {
  scenarios: SimulationScenario[];
  activeScenarioId: SimulationScenarioId;
  onSelectScenario: (id: SimulationScenarioId) => void;
}

const getScenarioIcon = (id: SimulationScenarioId) => {
  switch (id) {
    case 'irrigation':
      return <Droplets className="w-4 h-4" />;
    case 'crop_monitoring':
      return <Search className="w-4 h-4" />;
    case 'market':
      return <Scale className="w-4 h-4" />;
    default:
      return null;
  }
};

export const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({
  scenarios,
  activeScenarioId,
  onSelectScenario,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
      <span className="text-xs font-semibold uppercase tracking-wider mr-1" style={{ color: 'var(--text-muted)' }}>
        Compare:
      </span>
      {scenarios.map((sc) => {
        const isActive = sc.id === activeScenarioId;
        return (
          <button
            key={sc.id}
            onClick={() => onSelectScenario(sc.id)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200"
            style={{
              backgroundColor: isActive ? 'var(--primary-subtle)' : 'var(--surface-muted)',
              color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
              border: isActive ? '1px solid var(--primary-border)' : '1px solid var(--border-subtle)',
              boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
            }}
          >
            <span className={isActive ? 'text-brand' : 'text-text-muted'}>{getScenarioIcon(sc.id)}</span>
            <span>{sc.shortTitle}</span>
            {isActive && (
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: 'var(--primary)' }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
