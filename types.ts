
export interface Option {
  label: string;
  value: string | number;
}

export interface Question {
  id: string;
  section: string;
  text: string;
  type: 'multiple-choice' | 'slider' | 'checkbox' | 'number-input';
  options?: Option[];
  sliderLabels?: { min: string; max: string };
  insightTip: string;
}

export interface Answers {
  [key: string]: any;
}

export interface ResultCategory {
  id: string;
  title: string;
  scoreRange: [number, number];
  description: string;
  focusArea: string;
  tools: string[];
}
