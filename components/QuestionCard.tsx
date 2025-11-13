
import React, { useState, useEffect } from 'react';
import type { Question, Option } from '../types';
import { CheckIcon } from './Icons';

interface QuestionCardProps {
  question: Question;
  onAnswer: (questionId: string, answer: any) => void;
  currentAnswer: any;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, onAnswer, currentAnswer }) => {
  const [localCheckboxState, setLocalCheckboxState] = useState<string[]>(currentAnswer || []);

  useEffect(() => {
    if (question.type === 'checkbox') {
        setLocalCheckboxState(currentAnswer || []);
    }
  }, [currentAnswer, question.type]);

  const handleCheckboxChange = (value: string) => {
    const newSelection = localCheckboxState.includes(value)
      ? localCheckboxState.filter((item) => item !== value)
      : [...localCheckboxState, value];
    setLocalCheckboxState(newSelection);
    onAnswer(question.id, newSelection);
  };
  
  const renderOptions = () => {
    switch (question.type) {
      case 'multiple-choice':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {question.options?.map((option) => (
              <button
                key={option.value.toString()}
                onClick={() => onAnswer(question.id, option.value)}
                className={`w-full text-left p-4 rounded-lg border transition-all duration-200 text-base md:text-lg font-medium
                  ${currentAnswer === option.value
                    ? 'bg-[--color-green-medium] text-white border-[--color-green-medium] shadow-md'
                    : 'bg-white/50 hover:bg-white/80 border-gray-200 text-[--color-green-dark]'
                  }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        );
      case 'checkbox':
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {question.options?.map((option) => (
              <button
                key={option.value.toString()}
                onClick={() => handleCheckboxChange(option.value as string)}
                className={`w-full text-left p-4 rounded-lg border transition-all duration-200 flex items-center justify-between
                  ${localCheckboxState.includes(option.value as string)
                    ? 'bg-[--color-green-medium] text-white border-[--color-green-medium] shadow-md'
                    : 'bg-white/50 hover:bg-white/80 border-gray-200 text-[--color-green-dark]'
                  }`}
              >
                <span className="text-base md:text-lg font-medium">{option.label}</span>
                {localCheckboxState.includes(option.value as string) && <CheckIcon className="h-5 w-5" />}
              </button>
            ))}
          </div>
        );
      case 'number-input':
          return (
             <input
                type="number"
                value={currentAnswer || ''}
                onChange={(e) => onAnswer(question.id, e.target.value ? parseInt(e.target.value) : undefined)}
                className="w-full max-w-xs mx-auto p-4 text-center text-2xl font-bold text-[--color-green-dark] bg-white/50 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[--color-gold] focus:border-[--color-gold] transition"
                placeholder="0"
            />
          );
      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
        <div className="text-center mb-10">
            <p className="text-sm font-semibold uppercase tracking-widest text-[--color-gold]">{question.section}</p>
            <h2 className="mt-2 text-2xl md:text-4xl font-bold text-[--color-green-dark]">{question.text}</h2>
        </div>
        
        <div className="w-full">
            {renderOptions()}
        </div>

        <div className="mt-8 text-center">
            <p className="text-sm md:text-base text-[--color-green-medium] italic">
                <span className="font-bold">Insight:</span> {question.insightTip}
            </p>
        </div>
    </div>
  );
};

export default QuestionCard;
