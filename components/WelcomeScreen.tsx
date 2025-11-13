
import React from 'react';
import { ArrowRightIcon } from './Icons';

interface WelcomeScreenProps {
  onStart: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-4 animate-fade-in">
      <div className="max-w-3xl">
        <h1 className="text-4xl md:text-6xl font-bold text-[--color-green-dark] tracking-tight leading-tight">
          Discover How Much Growth You’re Leaving on the Table
        </h1>
        <p className="mt-6 text-lg md:text-xl text-[--color-green-medium] max-w-2xl mx-auto">
          This 2-minute quiz helps veterinary leaders like you pinpoint inefficiencies and uncover how AI can reclaim your time, reduce staff burnout, and drive sustainable growth.
        </p>
        <div className="mt-12">
          <button
            onClick={onStart}
            className="group inline-flex items-center justify-center px-8 py-4 bg-[--color-green-dark] text-white font-bold text-lg rounded-full shadow-lg transition-all duration-300 hover:bg-[--color-green-medium] hover:shadow-xl transform hover:-translate-y-1"
          >
            Start the Quiz
            <ArrowRightIcon className="ml-3 h-6 w-6 transform transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
