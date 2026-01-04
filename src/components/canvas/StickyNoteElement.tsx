import React, { useState, useRef, useEffect } from 'react';
import { StickyNote } from '../../types';
import { Trash2 } from 'lucide-react';

interface StickyNoteElementProps {
  note: StickyNote;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<StickyNote>) => void;
  onDelete: () => void;
  scale: number;
}

export const StickyNoteElement: React.FC<StickyNoteElementProps> = ({
  note,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  scale,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isEditing) return;
    e.stopPropagation();
    onSelect();
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - note.position.x * scale,
      y: e.clientY - note.position.y * scale,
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
        left: note.position.x,
        top: note.position.y,
        width: note.size.width,
        height: note.size.height,
        zIndex: note.zIndex,
        cursor: isDragging ? 'grabbing' : isEditing ? 'text' : 'grab',
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
      className={`rounded-lg shadow-md transition-shadow ${
        isSelected ? 'ring-2 ring-emerald-500 shadow-lg' : ''
      }`}
    >
      <div
        className="w-full h-full p-4 rounded-lg"
        style={{ backgroundColor: note.color }}
      >
        {isEditing ? (
          <textarea
            ref={textareaRef}
            value={note.content}
            onChange={(e) => onUpdate({ content: e.target.value })}
            onBlur={() => setIsEditing(false)}
            className="w-full h-full bg-transparent border-none outline-none resize-none text-gray-800"
            style={{ fontSize: '14px' }}
          />
        ) : (
          <div className="w-full h-full overflow-hidden text-gray-800 whitespace-pre-wrap break-words text-sm">
            {note.content || 'Double click to edit'}
          </div>
        )}
      </div>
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
