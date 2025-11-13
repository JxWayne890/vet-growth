import React, { useState, useMemo, useEffect, useRef } from 'react';
import type { Answers, ResultCategory } from '../types';
import { RESULT_CATEGORIES } from '../constants';
import { generateAiStrategyPlan } from '../services/geminiService';
import { SparklesIcon } from './Icons';
import StrategyPlan from './StrategyPlan';

interface ResultsProps {
  answers: Answers;
  onRestart: () => void;
}

const Results: React.FC<ResultsProps> = ({ answers, onRestart }) => {
  const [generationStatus, setGenerationStatus] = useState<'idle' | 'loading' | 'done'>('idle');
  const [aiPlan, setAiPlan] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const strategyPlanRef = useRef<HTMLDivElement>(null);

  const { score, category } = useMemo(() => {
    const calculatedScore = Object.values(answers).reduce<number>(
      (total, answer) => total + (answer as number || 0),
      0
    );

    let determinedCategory: ResultCategory = RESULT_CATEGORIES.futureReady;
    for (const catKey in RESULT_CATEGORIES) {
        const cat = RESULT_CATEGORIES[catKey as keyof typeof RESULT_CATEGORIES];
        if (calculatedScore >= cat.scoreRange[0] && calculatedScore < cat.scoreRange[1]) {
            determinedCategory = cat;
            break;
        }
    }
     if (calculatedScore >= RESULT_CATEGORIES.burnout.scoreRange[0]) {
        determinedCategory = RESULT_CATEGORIES.burnout;
    }

    return { score: calculatedScore, category: determinedCategory };
  }, [answers]);
  
  const revenueScore = score * 5000;
  const [revenueGauge, setRevenueGauge] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
        const percentage = Math.min((revenueScore / 300000) * 100, 100);
        setRevenueGauge(percentage);
    }, 300);
    return () => clearTimeout(timer);
  }, [revenueScore]);

  const handleGeneratePlan = async () => {
    if (generationStatus !== 'idle') return;

    setGenerationStatus('loading');
    try {
      const plan = await generateAiStrategyPlan(answers, category);
      setAiPlan(plan);
      setGenerationStatus('done');
    } catch (error) {
      console.error("Error fetching AI plan:", error);
      alert("There was an error generating your AI strategy plan. Please try again later.");
      setGenerationStatus('idle');
    }
  };
  
    const handleDownloadPdf = async () => {
        if (isDownloading) return;
        
        setIsDownloading(true);

        try {
            const [jsPDFModule, html2canvasModule] = await Promise.all([
                import('jspdf').then(m => m.jsPDF),
                import('html2canvas').then(m => m.default)
            ]);

            const generateAndSavePdf = async (element: HTMLElement, fileName: string) => {
                const canvas = await html2canvasModule(element, {
                    scale: 2,
                    useCORS: true,
                    allowTaint: true,
                    backgroundColor: '#ffffff', // Use a solid white background for the PDF
                    logging: false
                });

                const imgData = canvas.toDataURL('image/png');
                const imgWidth = 210; // A4 width in mm
                const pageHeight = 297; // A4 height in mm
                const imgHeight = (canvas.height * imgWidth) / canvas.width;
                
                const pdf = new jsPDFModule({
                    orientation: 'p',
                    unit: 'mm',
                    format: 'a4'
                });

                let heightLeft = imgHeight;
                let position = 0;

                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;

                while (heightLeft >= 0) {
                    position = heightLeft - imgHeight;
                    pdf.addPage();
                    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                    heightLeft -= pageHeight;
                }

                pdf.save(fileName);
            };

            if (resultsRef.current) {
                await generateAndSavePdf(resultsRef.current, `Veterinary-AI-Readiness-Results.pdf`);
            }
    
            if (strategyPlanRef.current) {
                await generateAndSavePdf(strategyPlanRef.current, `Veterinary-AI-Strategy-Plan.pdf`);
            }

        } catch (error) {
            console.error("Error creating PDFs:", error);
            alert("Sorry, there was an error creating the PDFs. Please try again.");
        } finally {
            setIsDownloading(false);
        }
    };

  const timeReclaimed = 5 + Math.floor(revenueScore / 25000);
  const isLoading = generationStatus === 'loading';

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-start py-12 p-4 sm:p-6 md:p-8 animate-fade-in">
      <div ref={resultsRef} className="w-full max-w-5xl mx-auto">
        <div className="glass-card rounded-2xl p-6 sm:p-10 shadow-2xl">
          <div className="text-center">
            <h2 className="text-base font-semibold uppercase tracking-widest text-[--color-gold]">Your Results Are In</h2>
            <h1 className="mt-2 text-3xl sm:text-4xl md:text-5xl font-extrabold text-[--color-green-dark]">You're a <span className="text-[--color-gold]">{category.title}</span></h1>
            <p className="mt-4 max-w-3xl mx-auto text-base sm:text-lg text-[--color-green-medium]">{category.description}</p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="text-center">
                  <h3 className="font-bold text-lg text-[--color-green-dark]">Revenue Recovery Meter</h3>
                  <div className="relative w-full h-8 bg-[--color-neutral] rounded-full mt-3 overflow-hidden">
                      <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-[--color-gold] to-yellow-400 rounded-full transition-all duration-1000 ease-out" style={{ width: `${revenueGauge}%` }}></div>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-[--color-green-dark]">${revenueScore.toLocaleString()} - ${(revenueScore + 75000).toLocaleString()}</p>
                  <p className="text-sm text-[--color-green-medium]">Estimated unrealized annual revenue</p>
              </div>

              <div className="text-center">
                  <h3 className="font-bold text-lg text-[--color-green-dark]">Clinic Efficiency Score</h3>
                  <div className="relative mt-3">
                      <div className="mx-auto w-32 h-32 rounded-full flex items-center justify-center text-4xl font-extrabold bg-white shadow-inner text-[--color-green-dark]">
                         {Math.round(100 - revenueGauge)}<span className="text-2xl">%</span>
                      </div>
                  </div>
                  <p className="text-sm text-[--color-green-medium] mt-1">Your practice's operational effectiveness</p>
              </div>
          </div>

          <div className="mt-10 bg-white/50 rounded-xl p-6 border border-gray-200">
              <h3 className="text-xl font-bold text-center text-[--color-green-dark]">Your 90-Day Potential</h3>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                  <div>
                      <p className="text-3xl font-extrabold text-[--color-green-dark]">{timeReclaimed}+</p>
                      <p className="text-sm text-[--color-green-medium]">Hours Reclaimed Weekly</p>
                  </div>
                  <div>
                      <p className="text-3xl font-extrabold text-[--color-green-dark]">${(revenueScore/4).toLocaleString()}+</p>
                      <p className="text-sm text-[--color-green-medium]">Quarterly Revenue Boost</p>
                  </div>
                  <div>
                      <p className="text-3xl font-extrabold text-[--color-green-dark]">Top Priority</p>
                      <p className="text-sm text-[--color-green-medium]">{category.focusArea}</p>
                  </div>
              </div>
          </div>
          
          {generationStatus === 'idle' && (
            <div className="mt-10 text-center">
                <button
                onClick={handleGeneratePlan}
                className="group inline-flex items-center justify-center px-8 py-4 bg-[--color-green-dark] text-white font-bold text-lg rounded-full shadow-lg transition-all duration-300 hover:bg-[--color-green-medium] hover:shadow-xl transform hover:-translate-y-1"
                >
                    <SparklesIcon className="mr-3 h-6 w-6"/>
                    Generate My AI Strategy Plan
                </button>
            </div>
          )}
        </div>
      </div>
      
      <div className="w-full max-w-3xl mx-auto mt-12 animate-fade-in">
        {isLoading && (
            <div className="text-center p-8 glass-card rounded-2xl">
                <svg className="animate-spin mx-auto h-12 w-12 text-[--color-green-dark]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <h3 className="mt-4 text-2xl font-bold text-[--color-green-dark]">Crafting Your AI Roadmap...</h3>
                <p className="mt-2 text-md text-[--color-green-medium]">Our AI is analyzing your results to build a personalized strategy.</p>
            </div>
        )}
        {generationStatus === 'done' && aiPlan && (
            <StrategyPlan ref={strategyPlanRef} aiPlan={aiPlan} category={category} />
        )}
      </div>
      
       {generationStatus === 'done' && (
            <div className="mt-10 flex items-center justify-center">
                <button
                    onClick={handleDownloadPdf}
                    disabled={isDownloading}
                    className="group inline-flex items-center justify-center px-8 py-3 bg-[--color-green-dark] text-white font-bold text-lg rounded-full shadow-lg transition-all duration-300 hover:bg-[--color-green-medium] hover:shadow-xl transform hover:-translate-y-1 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                    {isDownloading ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Downloading...
                        </>
                    ) : 'Download Report & Plan'}
                </button>
            </div>
        )}
    </div>
  );
};

export default Results;