import React, { useState, useRef, useEffect } from 'react';
import { Shape, ShapeType } from '../../types';
import { Trash2 } from 'lucide-react';

interface ShapeElementProps {
  shape: Shape;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<Shape>) => void;
  onDelete: () => void;
  scale: number;
}

export const ShapeElement: React.FC<ShapeElementProps> = ({
  shape,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  scale,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isEditing) return;
    e.stopPropagation();
    onSelect();
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - shape.position.x * scale,
      y: e.clientY - shape.position.y * scale,
    });
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newX = (e.clientX - dragOffset.x) / scale;
      const newY = (e.clientY - dragOffset.y) / scale;
      onUpdate({
        position: { x: newX, y: newY },
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset, scale, onUpdate]);

  const getShapePath = (type: ShapeType, width: number, height: number): string => {
    const cx = width / 2;
    const cy = height / 2;

    switch (type) {
      case 'circle':
        return '';
      case 'rectangle':
        return '';
      case 'diamond':
        return `M ${cx} 0 L ${width} ${cy} L ${cx} ${height} L 0 ${cy} Z`;
      case 'star':
        const outerRadius = Math.min(width, height) / 2;
        const innerRadius = outerRadius * 0.4;
        let path = '';
        for (let i = 0; i < 10; i++) {
          const radius = i % 2 === 0 ? outerRadius : innerRadius;
          const angle = (i * Math.PI) / 5 - Math.PI / 2;
          const x = cx + radius * Math.cos(angle);
          const y = cy + radius * Math.sin(angle);
          path += `${i === 0 ? 'M' : 'L'} ${x} ${y} `;
        }
        return path + 'Z';
      default:
        return '';
    }
  };

  const renderShape = () => {
    const { width, height } = shape.size;
    const { fillColor, borderColor } = shape;

    if (shape.shapeType === 'circle') {
      return (
        <div
          className="w-full h-full rounded-full flex items-center justify-center"
          style={{
            backgroundColor: fillColor,
            border: `2px solid ${borderColor}`,
          }}
        >
          {isEditing ? (
            <input
              ref={inputRef}
              type="text"
              value={shape.content}
              onChange={(e) => onUpdate({ content: e.target.value })}
              onBlur={() => setIsEditing(false)}
              className="w-4/5 bg-transparent border-none outline-none text-center text-gray-800"
              style={{ fontSize: '14px' }}
            />
          ) : (
            <span className="text-sm text-gray-800 text-center px-2">
              {shape.content}
            </span>
          )}
        </div>
      );
    }

    if (shape.shapeType === 'rectangle') {
      return (
        <div
          className="w-full h-full rounded-lg flex items-center justify-center"
          style={{
            backgroundColor: fillColor,
            border: `2px solid ${borderColor}`,
          }}
        >
          {isEditing ? (
            <input
              ref={inputRef}
              type="text"
              value={shape.content}
              onChange={(e) => onUpdate({ content: e.target.value })}
              onBlur={() => setIsEditing(false)}
              className="w-4/5 bg-transparent border-none outline-none text-center text-gray-800"
              style={{ fontSize: '14px' }}
            />
          ) : (
            <span className="text-sm text-gray-800 text-center px-2">
              {shape.content}
            </span>
          )}
        </div>
      );
    }

    return (
      <div className="relative w-full h-full">
        <svg width={width} height={height} className="absolute inset-0">
          <path
            d={getShapePath(shape.shapeType, width, height)}
            fill={fillColor}
            stroke={borderColor}
            strokeWidth="2"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          {isEditing ? (
            <input
              ref={inputRef}
              type="text"
              value={shape.content}
              onChange={(e) => onUpdate({ content: e.target.value })}
              onBlur={() => setIsEditing(false)}
              className="w-3/5 bg-transparent border-none outline-none text-center text-gray-800"
              style={{ fontSize: '14px' }}
            />
          ) : (
            <span className="text-sm text-gray-800 text-center px-2">
              {shape.content}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: shape.position.x,
        top: shape.position.y,
        width: shape.size.width,
        height: shape.size.height,
        zIndex: shape.zIndex,
        cursor: isDragging ? 'grabbing' : isEditing ? 'text' : 'grab',
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
      className={`transition-shadow ${
        isSelected ? 'ring-2 ring-emerald-500 shadow-lg' : ''
      }`}
    >
      {renderShape()}
      {isSelected && !isEditing && (
        <button
          onMouseDown={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg transition z-50"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      )}
    </div>
  );
};
