export type ElementType = 'sticky' | 'shape' | 'text' | 'connector' | 'icon';

export type ShapeType = 'rectangle' | 'circle' | 'diamond' | 'star';

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface StickyNote {
  id: string;
  type: 'sticky';
  position: Position;
  size: Size;
  content: string;
  color: string;
  zIndex: number;
}

export interface Shape {
  id: string;
  type: 'shape';
  shapeType: ShapeType;
  position: Position;
  size: Size;
  content: string;
  fillColor: string;
  borderColor: string;
  zIndex: number;
}

export interface TextElement {
  id: string;
  type: 'text';
  position: Position;
  content: string;
  fontSize: number;
  zIndex: number;
}

export interface Connector {
  id: string;
  type: 'connector';
  from: Position;
  to: Position;
  fromElementId?: string;
  toElementId?: string;
  zIndex: number;
}

export type CanvasElement = StickyNote | Shape | TextElement | Connector;

export interface Board {
  id: string;
  title: string;
  description?: string;
  elements: CanvasElement[];
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export type Page = 'login' | 'signup' | 'dashboard' | 'canvas';
