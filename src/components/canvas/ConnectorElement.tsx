import React from 'react';
import { Connector } from '../../types';
import { Trash2 } from 'lucide-react';

interface ConnectorElementProps {
  connector: Connector;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

export const ConnectorElement: React.FC<ConnectorElementProps> = ({
  connector,
  isSelected,
  onSelect,
  onDelete,
}) => {
  const { from, to } = connector;

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.atan2(dy, dx);
  const length = Math.sqrt(dx * dx + dy * dy);

  const arrowSize = 12;
  const arrowPoints = `${to.x},${to.y} ${
    to.x - arrowSize * Math.cos(angle - Math.PI / 6)
  },${to.y - arrowSize * Math.sin(angle - Math.PI / 6)} ${
    to.x - arrowSize * Math.cos(angle + Math.PI / 6)
  },${to.y - arrowSize * Math.sin(angle + Math.PI / 6)}`;

  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;

  return (
    <g style={{ zIndex: connector.zIndex }}>
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={isSelected ? '#10b981' : '#6b7280'}
        strokeWidth={isSelected ? '3' : '2'}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        style={{ cursor: 'pointer' }}
      />
      <polygon
        points={arrowPoints}
        fill={isSelected ? '#10b981' : '#6b7280'}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        style={{ cursor: 'pointer' }}
      />
      {isSelected && (
        <foreignObject
          x={midX - 12}
          y={midY - 12}
          width="24"
          height="24"
        >
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg transition"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </foreignObject>
      )}
    </g>
  );
};
