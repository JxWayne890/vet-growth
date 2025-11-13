import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QUIZ_QUESTIONS } from '../constants';
import QuestionCard from './QuestionCard';
import { ArrowRightIcon } from './Icons';

interface QuizContainerProps {
  currentQuestionIndex: number;
  answers: { [key: string]: any };
  handleAnswer: (questionId: string, answer: any) => void;
  handleNext: () => void;
}

const ProgressBar: React.FC<{ current: number; total: number }> = ({ current, total }) => {
  const progress = ((current + 1) / total) * 100;
  return (
    <div className="w-full bg-[--color-neutral] rounded-full h-2.5">
      <div
        className="bg-[--color-gold] h-2.5 rounded-full transition-all duration-500 ease-out"
        style={{ width: `${progress}%` }}
      ></div>
    </div>
  );
};

const QuizContainer: React.FC<QuizContainerProps> = ({
  currentQuestionIndex,
  answers,
  handleAnswer,
  handleNext,
}) => {
  const currentQuestion = QUIZ_QUESTIONS[currentQuestionIndex];
  const isAnswered = answers[currentQuestion.id] !== undefined && (Array.isArray(answers[currentQuestion.id]) ? answers[currentQuestion.id].length > 0 : true);
  const showNextButton = isAnswered && currentQuestion.type !== 'multiple-choice';

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6">
      <div className="w-full max-w-4xl">
        <ProgressBar current={currentQuestionIndex} total={QUIZ_QUESTIONS.length} />
        
        <div className="mt-10 relative h-[520px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestionIndex}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5 }}
              className="absolute w-full"
            >
              <QuestionCard
                question={currentQuestion}
                onAnswer={handleAnswer}
                currentAnswer={answers[currentQuestion.id]}
              />
            </motion.div>
          </AnimatePresence>
        </div>
        
        <div className="mt-8 text-center h-16">
          {showNextButton && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              onClick={handleNext}
              className="group inline-flex items-center justify-center px-8 py-3 bg-[--color-green-dark] text-white font-bold text-lg rounded-full shadow-lg transition-all duration-300 hover:bg-[--color-green-medium] hover:shadow-xl transform hover:-translate-y-1"
            >
              {currentQuestionIndex === QUIZ_QUESTIONS.length - 1 ? 'See My Results' : 'Next'}
              <ArrowRightIcon className="ml-2 h-5 w-5 transform transition-transform duration-300 group-hover:translate-x-1" />
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizContainer;