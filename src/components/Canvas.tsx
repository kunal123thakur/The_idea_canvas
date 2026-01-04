import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CanvasElement, StickyNote, Shape, TextElement as TextElementType, Connector, ShapeType } from '../types';
import { ArrowLeft } from 'lucide-react';
import { Toolbar } from './canvas/Toolbar';
import { StickyNoteElement } from './canvas/StickyNoteElement';
import { ShapeElement } from './canvas/ShapeElement';
import { TextElement } from './canvas/TextElement';
import { ConnectorElement } from './canvas/ConnectorElement';
import { AIAssistant } from './AIAssistant';

export const Canvas: React.FC = () => {
  const { currentBoard, updateBoardElements, navigateTo } = useApp();
  const [elements, setElements] = useState<CanvasElement[]>(currentBoard?.elements || []);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [isConnectorMode, setIsConnectorMode] = useState(false);
  const [connectorStart, setConnectorStart] = useState<{ x: number; y: number } | null>(null);
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentBoard) {
      setElements(currentBoard.elements);
    }
  }, [currentBoard]);

  const getNextZIndex = () => {
    return elements.length > 0 ? Math.max(...elements.map((e) => e.zIndex)) + 1 : 1;
  };

  const addStickyNote = (color: string) => {
    const newSticky: StickyNote = {
      id: Date.now().toString(),
      type: 'sticky',
      position: { x: 400, y: 300 },
      size: { width: 200, height: 200 },
      content: '',
      color,
      zIndex: getNextZIndex(),
    };
    const updated = [...elements, newSticky];
    setElements(updated);
    updateBoardElements(updated);
  };

  const addShape = (shapeType: ShapeType) => {
    const newShape: Shape = {
      id: Date.now().toString(),
      type: 'shape',
      shapeType,
      position: { x: 400, y: 300 },
      size: { width: 150, height: 150 },
      content: '',
      fillColor: '#d1fae5',
      borderColor: '#10b981',
      zIndex: getNextZIndex(),
    };
    const updated = [...elements, newShape];
    setElements(updated);
    updateBoardElements(updated);
  };

  const addText = () => {
    const newText: TextElementType = {
      id: Date.now().toString(),
      type: 'text',
      position: { x: 400, y: 300 },
      content: 'New Text',
      fontSize: 24,
      zIndex: getNextZIndex(),
    };
    const updated = [...elements, newText];
    setElements(updated);
    updateBoardElements(updated);
  };

  const startConnector = () => {
    setIsConnectorMode(!isConnectorMode);
    setConnectorStart(null);
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (isConnectorMode) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = (e.clientX - rect.left - pan.x) / zoom;
      const y = (e.clientY - rect.top - pan.y) / zoom;

      if (!connectorStart) {
        setConnectorStart({ x, y });
      } else {
        const newConnector: Connector = {
          id: Date.now().toString(),
          type: 'connector',
          from: connectorStart,
          to: { x, y },
          zIndex: getNextZIndex(),
        };
        const updated = [...elements, newConnector];
        setElements(updated);
        updateBoardElements(updated);
        setConnectorStart(null);
        setIsConnectorMode(false);
      }
    } else {
      setSelectedElementId(null);
    }
  };

  const updateElement = (id: string, updates: Partial<CanvasElement>) => {
    const updated = elements.map((el) =>
      el.id === id ? { ...el, ...updates } : el
    ) as CanvasElement[];
    setElements(updated);
    updateBoardElements(updated);
  };

  const deleteElement = (id: string) => {
    const updated = elements.filter((el) => el.id !== id);
    setElements(updated);
    updateBoardElements(updated);
    setSelectedElementId(null);
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.1, 2));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.1, 0.5));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  useEffect(() => {
    if (!isPanning) return;

    const handleMouseMove = (e: MouseEvent) => {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
    };

    const handleMouseUp = () => {
      setIsPanning(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isPanning, panStart]);

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.05 : 0.05;
      setZoom((prev) => Math.max(0.5, Math.min(2, prev + delta)));
    }
  };

  const handleSave = () => {
    updateBoardElements(elements);
  };

  const handleGoHome = () => {
    navigateTo('dashboard');
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-emerald-50 to-teal-50">
      <button
        onClick={handleGoHome}
        className="absolute top-4 left-4 z-20 p-3 bg-white hover:bg-gray-100 rounded-xl shadow-lg border border-gray-200 transition"
        title="Back to Dashboard"
      >
        <ArrowLeft className="w-5 h-5 text-gray-700" />
      </button>

      <Toolbar
        onAddSticky={addStickyNote}
        onAddShape={addShape}
        onAddText={addText}
        onStartConnector={startConnector}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onSave={handleSave}
        onGoHome={handleGoHome}
        onToggleAI={() => setAiPanelOpen(!aiPanelOpen)}
        isConnectorMode={isConnectorMode}
        zoom={zoom}
        aiPanelOpen={aiPanelOpen}
      />

      <div
        ref={canvasRef}
        className="w-full h-full relative"
        onMouseDown={handleMouseDown}
        onClick={handleCanvasClick}
        onWheel={handleWheel}
        style={{
          cursor: isPanning
            ? 'grabbing'
            : isConnectorMode
            ? 'crosshair'
            : 'default',
        }}
      >
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
            width: '4000px',
            height: '4000px',
            backgroundImage: `
              linear-gradient(to right, rgba(16, 185, 129, 0.1) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(16, 185, 129, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
            position: 'relative',
          }}
        >
          <svg
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
            }}
          >
            {elements
              .filter((el): el is Connector => el.type === 'connector')
              .map((connector) => (
                <ConnectorElement
                  key={connector.id}
                  connector={connector}
                  isSelected={selectedElementId === connector.id}
                  onSelect={() => setSelectedElementId(connector.id)}
                  onDelete={() => deleteElement(connector.id)}
                />
              ))}
            {connectorStart && (
              <circle
                cx={connectorStart.x}
                cy={connectorStart.y}
                r="5"
                fill="#10b981"
              />
            )}
          </svg>

          {elements
            .filter((el): el is StickyNote => el.type === 'sticky')
            .map((note) => (
              <StickyNoteElement
                key={note.id}
                note={note}
                isSelected={selectedElementId === note.id}
                onSelect={() => setSelectedElementId(note.id)}
                onUpdate={(updates) => updateElement(note.id, updates)}
                onDelete={() => deleteElement(note.id)}
                scale={zoom}
              />
            ))}

          {elements
            .filter((el): el is Shape => el.type === 'shape')
            .map((shape) => (
              <ShapeElement
                key={shape.id}
                shape={shape}
                isSelected={selectedElementId === shape.id}
                onSelect={() => setSelectedElementId(shape.id)}
                onUpdate={(updates) => updateElement(shape.id, updates)}
                onDelete={() => deleteElement(shape.id)}
                scale={zoom}
              />
            ))}

          {elements
            .filter((el): el is TextElementType => el.type === 'text')
            .map((text) => (
              <TextElement
                key={text.id}
                text={text}
                isSelected={selectedElementId === text.id}
                onSelect={() => setSelectedElementId(text.id)}
                onUpdate={(updates) => updateElement(text.id, updates)}
                onDelete={() => deleteElement(text.id)}
                scale={zoom}
              />
            ))}
        </div>
      </div>

      <AIAssistant isOpen={aiPanelOpen} onClose={() => setAiPanelOpen(false)} />

      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg px-4 py-2 text-sm text-gray-600">
        <p className="font-medium">{currentBoard?.title}</p>
        <p className="text-xs text-gray-500">
          {elements.length} elements • Shift+Drag to pan
        </p>
      </div>
    </div>
  );
};
