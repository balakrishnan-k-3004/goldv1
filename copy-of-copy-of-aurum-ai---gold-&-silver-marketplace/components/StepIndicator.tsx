
import React from 'react';
import CheckCircleIcon from './icons/CheckCircleIcon';

interface StepIndicatorProps {
  currentStep: number;
  steps: string[];
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, steps }) => {
  return (
    <nav aria-label="Progress">
      <ol role="list" className="flex w-full rounded-md overflow-hidden border border-gray-700">
        {steps.map((step, stepIdx) => {
          const stepNumber = stepIdx + 1;
          const isCompleted = currentStep > stepNumber;
          const isActive = currentStep === stepNumber;

          return (
            <li key={step} className="relative flex-1">
              <div className={`flex items-center text-sm font-medium h-full ${stepIdx > 0 ? 'pl-4' : ''}`}>
                {/* Background color based on state */}
                <span
                  className={`absolute inset-0 h-full w-full ${
                    isActive ? 'bg-brand-gold/20' : isCompleted ? 'bg-brand-gold/10' : 'bg-transparent'
                  }`}
                  aria-hidden="true"
                />

                {/* Separator chevron */}
                {stepIdx < steps.length - 1 ? (
                  <div
                    className="absolute right-0 top-0 h-full w-5 z-0"
                    aria-hidden="true"
                  >
                    <svg
                      className={`h-full w-full ${isActive ? 'text-brand-gold/20' : isCompleted ? 'text-brand-gold/10' : 'text-brand-purple'}`}
                      viewBox="0 0 22 80"
                      fill="currentColor"
                      preserveAspectRatio="none"
                    >
                      <path d="M0 -2L20 40L0 82" />
                    </svg>
                     <svg
                      className="absolute h-full w-full text-gray-700 -translate-x-[1.5px]"
                      viewBox="0 0 22 80"
                      fill="none"
                      stroke="currentColor"
                      preserveAspectRatio="none"
                    >
                      <path d="M0 -2L20 40L0 82" />
                    </svg>
                  </div>
                ) : null}

                {/* Step Content */}
                <div className="relative flex items-center gap-3 p-4 z-10">
                    {isCompleted ? (
                         <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand-gold">
                            <CheckCircleIcon className="h-5 w-5 text-brand-dark" />
                         </span>
                    ) : (
                         <span className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border-2 ${isActive ? 'border-brand-gold' : 'border-gray-600'}`}>
                            <span className={`${isActive ? 'text-brand-gold' : 'text-gray-500'}`}>{stepNumber}</span>
                         </span>
                    )}
                  <span className={`text-sm font-medium ${isActive ? 'text-brand-gold-light' : isCompleted ? 'text-brand-silver-light' : 'text-brand-silver-dark'}`}>
                    {step}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default StepIndicator;
