import React, { forwardRef } from 'react';
import type { ResultCategory } from '../types';

interface StrategyPlanProps {
  aiPlan: string;
  category: ResultCategory;
}

const StrategyPlan = forwardRef<HTMLDivElement, StrategyPlanProps>(({ aiPlan, category }, ref) => {
    const COLORS = {
        greenDark: '#1a7a4e',
        gold: '#d4a574',
        gray800: '#1f2937',
        gray500: '#6b7280',
    };

    const renderMarkdownToHtml = (text: string): string => {
        const processInlineMarkdown = (line: string): string => {
            return line.replace(/\*\*(.*?)\*\*/g, `<strong style="font-weight: bold; color: ${COLORS.greenDark};">$1</strong>`);
        };

        let html = '';
        const lines = text.split('\n');
        let inList = false;

        for (const line of lines) {
            const trimmedLine = line.trim();

            if (trimmedLine.startsWith('### ')) {
                if (inList) {
                    html += '</ul>';
                    inList = false;
                }
                html += `<h3 style="font-size: 20px; font-weight: bold; color: ${COLORS.greenDark}; margin-top: 24px; margin-bottom: 12px;">${processInlineMarkdown(trimmedLine.substring(4))}</h3>`;
            } else if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
                if (!inList) {
                    html += `<ul style="list-style-type: disc; margin-left: 20px; margin-top: 8px; margin-bottom: 8px;">`;
                    inList = true;
                }
                html += `<li style="color: ${COLORS.gray800}; line-height: 1.5; font-size: 13px; margin-bottom: 8px;">${processInlineMarkdown(trimmedLine.substring(2))}</li>`;
            } else if (trimmedLine === '') {
                if (inList) {
                    html += '</ul>';
                    inList = false;
                }
            } else {
                if (inList) {
                    html += '</ul>';
                    inList = false;
                }
                if (trimmedLine) {
                    html += `<p style="margin-top: 8px; margin-bottom: 8px; color: ${COLORS.gray800}; line-height: 1.5; font-size: 13px;">${processInlineMarkdown(trimmedLine)}</p>`;
                }
            }
        }

        if (inList) {
            html += '</ul>';
        }

        return html;
    };

    return (
        <div 
            ref={ref}
            className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200"
            style={{
                fontFamily: 'Arial, sans-serif',
                lineHeight: '1.5',
                fontSize: '13px',
            }}
        >
            <div style={{
                textAlign: 'center',
                paddingBottom: '20px',
                borderBottom: '2px solid #e5e7eb',
                marginBottom: '20px',
            }}>
                <h1 style={{
                    fontSize: '32px',
                    fontWeight: 'bold',
                    color: COLORS.greenDark,
                    margin: '0 0 10px 0',
                }}>
                    Your Custom AI Strategy Plan
                </h1>
                <p style={{
                    fontSize: '16px',
                    color: COLORS.gold,
                    fontWeight: '600',
                    margin: '8px 0',
                }}>
                    {category.title}
                </p>
                <p style={{
                    fontSize: '11px',
                    color: COLORS.gray500,
                    margin: '4px 0 0 0',
                }}>
                    Powered by Vellum Agency & Gemini AI
                </p>
            </div>
            
            <div style={{
                marginTop: '20px',
            }}
                dangerouslySetInnerHTML={{ __html: renderMarkdownToHtml(aiPlan) }}
            />
        </div>
    );
});

export default StrategyPlan;
