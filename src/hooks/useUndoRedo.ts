import { useState, useCallback, useRef } from 'react';

interface UseUndoRedoOptions {
  maxHistory?: number;
}

export function useUndoRedo<T>(initialState: T, options: UseUndoRedoOptions = {}) {
  const { maxHistory = 50 } = options;
  
  const [state, setState] = useState<T>(initialState);
  const historyRef = useRef<T[]>([initialState]);
  const currentIndexRef = useRef(0);
  
  const canUndo = currentIndexRef.current > 0;
  const canRedo = currentIndexRef.current < historyRef.current.length - 1;
  
  const set = useCallback((newState: T | ((prev: T) => T)) => {
    const nextState = typeof newState === 'function' 
      ? (newState as (prev: T) => T)(state) 
      : newState;
    
    // Don't add to history if state hasn't changed
    if (JSON.stringify(nextState) === JSON.stringify(state)) return;
    
    // Remove any redo history when making a new change
    const newHistory = historyRef.current.slice(0, currentIndexRef.current + 1);
    newHistory.push(nextState);
    
    // Limit history size
    if (newHistory.length > maxHistory) {
      newHistory.shift();
    } else {
      currentIndexRef.current += 1;
    }
    
    historyRef.current = newHistory;
    setState(nextState);
  }, [state, maxHistory]);
  
  const undo = useCallback(() => {
    if (!canUndo) return;
    
    currentIndexRef.current -= 1;
    setState(historyRef.current[currentIndexRef.current]);
  }, [canUndo]);
  
  const redo = useCallback(() => {
    if (!canRedo) return;
    
    currentIndexRef.current += 1;
    setState(historyRef.current[currentIndexRef.current]);
  }, [canRedo]);
  
  const reset = useCallback((newInitialState: T) => {
    historyRef.current = [newInitialState];
    currentIndexRef.current = 0;
    setState(newInitialState);
  }, []);
  
  const historyLength = historyRef.current.length;
  const currentIndex = currentIndexRef.current;
  
  return {
    state,
    set,
    undo,
    redo,
    reset,
    canUndo,
    canRedo,
    historyLength,
    currentIndex,
  };
}
