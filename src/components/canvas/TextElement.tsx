import React, { useState, useRef, useEffect } from 'react';
import { TextElement as TextElementType } from '../../types';
import { Trash2 } from 'lucide-react';

interface TextElementProps {
  text: TextElementType;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<TextElementType>) => void;
  onDelete: () => void;
  scale: number;
}

export const TextElement: React.FC<TextElementProps> = ({
  text,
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
      x: e.clientX - text.position.x * scale,
      y: e.clientY - text.position.y * scale,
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

  return (
    <div
      style={{
        position: 'absolute',
        left: text.position.x,
        top: text.position.y,
        zIndex: text.zIndex,
        cursor: isDragging ? 'grabbing' : isEditing ? 'text' : 'grab',
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
      className={`transition-shadow ${
        isSelected ? 'ring-2 ring-emerald-500 rounded px-1' : ''
      }`}
    >
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={text.content}
          onChange={(e) => onUpdate({ content: e.target.value })}
          onBlur={() => setIsEditing(false)}
          className="bg-transparent border-none outline-none text-gray-800 font-medium"
          style={{ fontSize: `${text.fontSize}px` }}
        />
      ) : (
        <span
          className="text-gray-800 font-medium"
          style={{ fontSize: `${text.fontSize}px` }}
        >
          {text.content || 'Text'}
        </span>
      )}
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
