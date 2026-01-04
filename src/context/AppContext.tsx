import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Board, User, Page, CanvasElement } from '../types';
import { supabase } from '../supabaseClient';

interface AppContextType {
  user: User | null;
  currentPage: Page;
  boards: Board[];
  currentBoard: Board | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  navigateTo: (page: Page) => void;
  createBoard: (title: string, description?: string) => Promise<void>;
  openBoard: (boardId: string) => void;
  deleteBoard: (boardId: string) => Promise<void>;
  updateBoardElements: (elements: CanvasElement[]) => Promise<void>;
  updateBoardTitle: (title: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<Page>('login');
  const [boards, setBoards] = useState<Board[]>([]);
  const [currentBoard, setCurrentBoard] = useState<Board | null>(null);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata.name || session.user.email?.split('@')[0] || 'User',
        });
        setCurrentPage('dashboard');
        fetchBoards(session.user.id);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata.name || session.user.email?.split('@')[0] || 'User',
        });
        if (currentPage === 'login' || currentPage === 'signup') {
          setCurrentPage('dashboard');
        }
        fetchBoards(session.user.id);
      } else {
        setUser(null);
        setBoards([]);
        setCurrentBoard(null);
        setCurrentPage('login');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchBoards = async (userId: string) => {
    const { data, error } = await supabase
      .from('boards')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching boards:', error);
      return;
    }

    if (data) {
      const mappedBoards: Board[] = data.map(b => ({
        id: b.id,
        title: b.title,
        description: b.description,
        elements: b.elements || [], // jsonb
        createdAt: b.created_at,
        updatedAt: b.updated_at,
      }));
      setBoards(mappedBoards);
    }
  };

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('Error logging in:', error);
      throw error;
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    });

    if (error) {
      console.error('Error signing up:', error);
      throw error;
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    // State clearing is handled by onAuthStateChange
  };

  const navigateTo = (page: Page) => {
    setCurrentPage(page);
  };

  const createBoard = async (title: string, description?: string) => {
    if (!user) return;

    const newBoard = {
      user_id: user.id,
      title,
      description,
      elements: [],
    };

    const { data, error } = await supabase
      .from('boards')
      .insert(newBoard)
      .select()
      .single();

    if (error) {
      console.error('Error creating board:', error);
      return;
    }

    if (data) {
      const createdBoard: Board = {
        id: data.id,
        title: data.title,
        description: data.description,
        elements: data.elements,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };

      setBoards(prev => [createdBoard, ...prev]);
      setCurrentBoard(createdBoard);
      setCurrentPage('canvas');
    }
  };

  const openBoard = (boardId: string) => {
    const board = boards.find(b => b.id === boardId);
    if (board) {
      setCurrentBoard(board);
      setCurrentPage('canvas');
    }
  };

  const deleteBoard = async (boardId: string) => {
    const { error } = await supabase
      .from('boards')
      .delete()
      .eq('id', boardId);

    if (error) {
      console.error('Error deleting board:', error);
      return;
    }

    setBoards(prev => prev.filter(b => b.id !== boardId));

    if (currentBoard?.id === boardId) {
      setCurrentBoard(null);
      setCurrentPage('dashboard');
    }
  };

  const updateBoardElements = async (elements: CanvasElement[]) => {
    if (!currentBoard) return;

    const updatedBoard = {
      ...currentBoard,
      elements,
      updatedAt: new Date().toISOString(),
    };

    // Optimistic update
    setCurrentBoard(updatedBoard);
    setBoards(prev =>
      prev.map(b => (b.id === updatedBoard.id ? updatedBoard : b))
    );

    const { error } = await supabase
      .from('boards')
      .update({ 
        elements: elements as any, // Cast to any to avoid strict JSON type checking issues with local types vs Supabase
        updated_at: new Date().toISOString() 
      })
      .eq('id', currentBoard.id);

    if (error) {
      console.error('Error updating board elements:', error);
      // Revert logic could be added here
    }
  };

  const updateBoardTitle = async (title: string) => {
    if (!currentBoard) return;

    const updatedBoard = {
      ...currentBoard,
      title,
      updatedAt: new Date().toISOString(),
    };

    setCurrentBoard(updatedBoard);
    setBoards(prev =>
      prev.map(b => (b.id === updatedBoard.id ? updatedBoard : b))
    );

    const { error } = await supabase
      .from('boards')
      .update({ 
        title,
        updated_at: new Date().toISOString()
      })
      .eq('id', currentBoard.id);

    if (error) {
      console.error('Error updating board title:', error);
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        currentPage,
        boards,
        currentBoard,
        login,
        signup,
        logout,
        navigateTo,
        createBoard,
        openBoard,
        deleteBoard,
        updateBoardElements,
        updateBoardTitle,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
