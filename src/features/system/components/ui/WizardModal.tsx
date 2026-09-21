import { ReactNode, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Modal from "./Modal";
import Button from "./Button";

interface WizardStep {
  label: string;
  icon?: ReactNode;
}

interface WizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  steps: WizardStep[];
  currentStep: number;
  onStepChange: (step: number) => void;
  onFinish: () => void;
  children: ReactNode;
  finishLabel?: string;
  size?: "md" | "lg" | "xl";
}

export default function WizardModal({
  isOpen,
  onClose,
  title,
  steps,
  currentStep,
  onStepChange,
  onFinish,
  children,
  finishLabel = "Crear",
  size = "lg",
}: WizardModalProps) {
  const totalSteps = steps.length;
  const isFirst = currentStep === 0;
  const isLast = currentStep === totalSteps - 1;
  const progress = ((currentStep + 1) / totalSteps) * 100;

  function handleNext() {
    if (!isLast) onStepChange(currentStep + 1);
  }

  function handlePrev() {
    if (!isFirst) onStepChange(currentStep - 1);
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="" size={size} hideHeader>
      <div className="-m-5 -mt-5">
        {/* Header with title and step indicator */}
        <div className="px-6 pt-5 pb-4 border-b border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800">{title}</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Step indicators */}
          <div className="flex items-center gap-2">
            {steps.map((step, i) => {
              const isActive = i === currentStep;
              const isCompleted = i < currentStep;
              return (
                <div key={i} className="flex items-center gap-2 flex-1">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all duration-300 ${
                        isCompleted
                          ? "bg-sky-500 text-white"
                          : isActive
                            ? "bg-sky-500 text-white ring-4 ring-sky-100"
                            : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {isCompleted ? (
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        i + 1
                      )}
                    </div>
                    <span
                      className={`text-xs font-medium truncate transition-colors hidden sm:block ${
                        isActive ? "text-sky-600" : isCompleted ? "text-slate-600" : "text-slate-400"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  {i < totalSteps - 1 && (
                    <div className="h-0.5 w-6 bg-slate-100 rounded-full shrink-0 mx-1 hidden sm:block" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-0.5 bg-slate-100">
          <motion.div
            className="h-full bg-sky-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
          />
        </div>

        {/* Step content */}
        <div className="p-6 min-h-[280px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer with navigation */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-b-xl">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <div className="flex items-center gap-3">
            {!isFirst && (
              <Button variant="secondary" onClick={handlePrev}>
                Anterior
              </Button>
            )}
            {isLast ? (
              <Button onClick={onFinish}>{finishLabel}</Button>
            ) : (
              <Button onClick={handleNext}>Siguiente</Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
