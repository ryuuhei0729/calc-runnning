import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';
import {Problem, generateProblem} from '../utils/problemGenerator';

export type GameStatus = 'idle' | 'playing' | 'finished';

export interface GameState {
  status: GameStatus;
  currentProblem: Problem | null;
  totalProblems: number;
  currentProblemIndex: number;
  correctCount: number;
  incorrectCount: number;
  problems: Problem[];
}

interface GameContextType {
  state: GameState;
  startGame: (totalProblems: number) => void;
  submitAnswer: (answer: number) => boolean;
  nextProblem: () => void;
  resetGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({children}: {children: ReactNode}) {
  const [state, setState] = useState<GameState>({
    status: 'idle',
    currentProblem: null,
    totalProblems: 0,
    currentProblemIndex: 0,
    correctCount: 0,
    incorrectCount: 0,
    problems: [],
  });

  const startGame = useCallback((totalProblems: number) => {
    const problems: Problem[] = [];
    for (let i = 0; i < totalProblems; i++) {
      problems.push(generateProblem());
    }

    setState({
      status: 'playing',
      currentProblem: problems[0],
      totalProblems,
      currentProblemIndex: 0,
      correctCount: 0,
      incorrectCount: 0,
      problems,
    });
  }, []);

  const submitAnswer = useCallback((answer: number): boolean => {
    let isCorrect = false;
    setState(prevState => {
      if (!prevState.currentProblem) {
        return prevState;
      }

      isCorrect = answer === prevState.currentProblem.answer;
      const newCorrectCount = isCorrect
        ? prevState.correctCount + 1
        : prevState.correctCount;
      const newIncorrectCount = !isCorrect
        ? prevState.incorrectCount + 1
        : prevState.incorrectCount;

      return {
        ...prevState,
        correctCount: newCorrectCount,
        incorrectCount: newIncorrectCount,
      };
    });

    return isCorrect;
  }, []);

  const nextProblem = useCallback(() => {
    setState(prevState => {
      const nextIndex = prevState.currentProblemIndex + 1;

      if (nextIndex >= prevState.totalProblems) {
        // ゲーム終了
        return {
          ...prevState,
          status: 'finished',
          currentProblem: null,
        };
      }

      return {
        ...prevState,
        currentProblemIndex: nextIndex,
        currentProblem: prevState.problems[nextIndex],
      };
    });
  }, []);

  const resetGame = useCallback(() => {
    setState({
      status: 'idle',
      currentProblem: null,
      totalProblems: 0,
      currentProblemIndex: 0,
      correctCount: 0,
      incorrectCount: 0,
      problems: [],
    });
  }, []);

  return (
    <GameContext.Provider
      value={{
        state,
        startGame,
        submitAnswer,
        nextProblem,
        resetGame,
      }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
