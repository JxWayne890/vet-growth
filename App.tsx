import React, { useState, useCallback, useRef } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import QuizContainer from './components/QuizContainer';
import Results from './components/Results';
import { QUIZ_QUESTIONS } from './constants';
import type { Answers } from './types';

function App() {
  const [quizState, setQuizState] = useState<'welcome' | 'active' | 'results'>('welcome');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const navigationLock = useRef(false);

  const handleStartQuiz = useCallback(() => {
    setQuizState('active');
  }, []);
  
  const handleRestart = useCallback(() => {
    setAnswers({});
    setCurrentQuestionIndex(0);
    setQuizState('welcome');
  }, []);

  const handleNext = useCallback(() => {
    if (navigationLock.current) return;
    navigationLock.current = true;

    // Add a slight delay for a smoother transition, allowing the user to see their selection.
    setTimeout(() => {
      if (currentQuestionIndex < QUIZ_QUESTIONS.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        setQuizState('results');
      }
      navigationLock.current = false;
    }, 300);
  }, [currentQuestionIndex]);
  
  const handleAnswer = useCallback((questionId: string, answer: any) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));

    const question = QUIZ_QUESTIONS.find(q => q.id === questionId);
    // Automatically advance for single-choice questions
    if (question?.type === 'multiple-choice') {
        handleNext();
    }
  }, [handleNext]);

  const renderContent = () => {
    switch (quizState) {
      case 'active':
        return (
          <QuizContainer
            currentQuestionIndex={currentQuestionIndex}
            answers={answers}
            handleAnswer={handleAnswer}
            handleNext={handleNext}
          />
        );
      case 'results':
        return <Results answers={answers} onRestart={handleRestart} />;
      case 'welcome':
      default:
        return <WelcomeScreen onStart={handleStartQuiz} />;
    }
  };

  return (
    <main className="min-h-screen w-full bg-[--color-ivory]">
      {renderContent()}
    </main>
  );
}

export default App;