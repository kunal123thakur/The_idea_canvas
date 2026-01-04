import React, { useState } from 'react';
import {
  StickyNote,
  Square,
  Circle,
  Type,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  Save,
  Home,
  Sparkles,
} from 'lucide-react';
import { ShapeType } from '../../types';

interface ToolbarProps {
  onAddSticky: (color: string) => void;
  onAddShape: (shapeType: ShapeType) => void;
  onAddText: () => void;
  onStartConnector: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onSave: () => void;
  onGoHome: () => void;
  onToggleAI: () => void;
  isConnectorMode: boolean;
  zoom: number;
  aiPanelOpen: boolean;
}

const STICKY_COLORS = [
  '#fef3c7',
  '#fecaca',
  '#ddd6fe',
  '#bfdbfe',
  '#d1fae5',
  '#fbcfe8',
  '#e9d5ff',
  '#fed7aa',
];

export const Toolbar: React.FC<ToolbarProps> = ({
  onAddSticky,
  onAddShape,
  onAddText,
  onStartConnector,
  onZoomIn,
  onZoomOut,
  onSave,
  onGoHome,
  onToggleAI,
  isConnectorMode,
  zoom,
  aiPanelOpen,
}) => {
  const [showStickyColors, setShowStickyColors] = useState(false);
  const [showShapes, setShowShapes] = useState(false);

  return (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-2 flex items-center gap-2">
        <button
          onClick={onGoHome}
          className="p-3 hover:bg-gray-100 rounded-lg transition"
          title="Back to Dashboard"
        >
          <Home className="w-5 h-5 text-gray-700" />
        </button>

        <div className="w-px h-8 bg-gray-300"></div>

        <div className="relative">
          <button
            onClick={() => setShowStickyColors(!showStickyColors)}
            className={`p-3 hover:bg-emerald-50 rounded-lg transition ${
              showStickyColors ? 'bg-emerald-50' : ''
            }`}
            title="Add Sticky Note"
          >
            <StickyNote className="w-5 h-5 text-emerald-600" />
          </button>
          {showStickyColors && (
            <div className="absolute top-full mt-2 left-0 bg-white rounded-xl shadow-lg border border-gray-200 p-3 grid grid-cols-4 gap-2">
              {STICKY_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => {
                    onAddSticky(color);
                    setShowStickyColors(false);
                  }}
                  className="w-10 h-10 rounded-lg border-2 border-gray-300 hover:border-emerald-500 transition"
                  style={{ backgroundColor: color }}
                  title="Add sticky note"
                />
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setShowShapes(!showShapes)}
            className={`p-3 hover:bg-emerald-50 rounded-lg transition ${
              showShapes ? 'bg-emerald-50' : ''
            }`}
            title="Add Shape"
          >
            <Square className="w-5 h-5 text-emerald-600" />
          </button>
          {showShapes && (
            <div className="absolute top-full mt-2 left-0 bg-white rounded-xl shadow-lg border border-gray-200 p-3 flex gap-2">
              <button
                onClick={() => {
                  onAddShape('rectangle');
                  setShowShapes(false);
                }}
                className="p-3 hover:bg-gray-100 rounded-lg transition"
                title="Rectangle"
              >
                <Square className="w-5 h-5 text-gray-700" />
              </button>
              <button
                onClick={() => {
                  onAddShape('circle');
                  setShowShapes(false);
                }}
                className="p-3 hover:bg-gray-100 rounded-lg transition"
                title="Circle"
              >
                <Circle className="w-5 h-5 text-gray-700" />
              </button>
              <button
                onClick={() => {
                  onAddShape('diamond');
                  setShowShapes(false);
                }}
                className="p-3 hover:bg-gray-100 rounded-lg transition"
                title="Diamond"
              >
                <svg
                  className="w-5 h-5 text-gray-700"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 2 L22 12 L12 22 L2 12 Z" />
                </svg>
              </button>
              <button
                onClick={() => {
                  onAddShape('star');
                  setShowShapes(false);
                }}
                className="p-3 hover:bg-gray-100 rounded-lg transition"
                title="Star"
              >
                <svg
                  className="w-5 h-5 text-gray-700"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 2 L15 9 L22 10 L17 15 L18 22 L12 18 L6 22 L7 15 L2 10 L9 9 Z" />
                </svg>
              </button>
            </div>
          )}
        </div>

        <button
          onClick={onAddText}
          className="p-3 hover:bg-emerald-50 rounded-lg transition"
          title="Add Text"
        >
          <Type className="w-5 h-5 text-emerald-600" />
        </button>

        <button
          onClick={onStartConnector}
          className={`p-3 rounded-lg transition ${
            isConnectorMode
              ? 'bg-emerald-500 text-white'
              : 'hover:bg-emerald-50 text-emerald-600'
          }`}
          title="Draw Connector"
        >
          <ArrowRight className="w-5 h-5" />
        </button>

        <div className="w-px h-8 bg-gray-300"></div>

        <div className="flex items-center gap-1">
          <button
            onClick={onZoomOut}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4 text-gray-700" />
          </button>
          <span className="text-sm text-gray-600 w-12 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={onZoomIn}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4 text-gray-700" />
          </button>
        </div>

        <div className="w-px h-8 bg-gray-300"></div>

        <button
          onClick={onToggleAI}
          className={`p-3 rounded-lg transition ${
            aiPanelOpen
              ? 'bg-emerald-500 text-white'
              : 'hover:bg-emerald-50 text-emerald-600'
          }`}
          title="AI Assistant"
        >
          <Sparkles className="w-5 h-5" />
        </button>

        <button
          onClick={onSave}
          className="p-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition"
          title="Save Board"
        >
          <Save className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
