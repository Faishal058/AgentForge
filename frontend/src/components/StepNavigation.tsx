"use client";

import React from "react";
import { Check, Sparkles, Settings2, BookOpen, Code2, Rocket, MessageSquare, ChevronRight } from "lucide-react";

export interface StepItem {
  id: number;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
  description: string;
  tag: string;
}

export const WIZARD_STEPS: StepItem[] = [
  {
    id: 1,
    label: "Choose Template",
    shortLabel: "Template",
    icon: <Sparkles className="w-4 h-4" />,
    description: "Pick a production-ready boilerplate",
    tag: "01",
  },
  {
    id: 2,
    label: "Configure Agent",
    shortLabel: "Configure",
    icon: <Settings2 className="w-4 h-4" />,
    description: "Persona, model & guardrails",
    tag: "02",
  },
  {
    id: 3,
    label: "Knowledge & Tools",
    shortLabel: "Knowledge",
    icon: <BookOpen className="w-4 h-4" />,
    description: "RAG docs & integrations",
    tag: "03",
  },
  {
    id: 4,
    label: "Code & Boilerplate",
    shortLabel: "Boilerplate",
    icon: <Code2 className="w-4 h-4" />,
    description: "Python DSL & spec editor",
    tag: "04",
  },
  {
    id: 5,
    label: "Build & Deploy",
    shortLabel: "Build",
    icon: <Rocket className="w-4 h-4" />,
    description: "Compile & deploy to cloud",
    tag: "05",
  },
  {
    id: 6,
    label: "Test & Launch",
    shortLabel: "Launch",
    icon: <MessageSquare className="w-4 h-4" />,
    description: "Chat playground & integrations",
    tag: "06",
  },
];

interface StepNavigationProps {
  currentStep: number;
  onSelectStep: (stepId: number) => void;
  maxVisitedStep: number;
}

export default function StepNavigation({ currentStep, onSelectStep, maxVisitedStep }: StepNavigationProps) {
  const activeStep = WIZARD_STEPS.find((s) => s.id === currentStep);

  return (
    <div
      className="w-full border-b select-none relative z-10"
      style={{
        background: "rgba(6,10,18,0.95)",
        borderColor: "#162035",
        backdropFilter: "blur(20px)",
      }}
    >
      {/* Top neon line */}
      <div
        className="h-px w-full"
        style={{
          background: "linear-gradient(90deg, transparent, rgba(0,212,255,0.4), rgba(79,142,247,0.5), rgba(168,85,247,0.4), transparent)",
        }}
      />

      <div className="max-w-5xl mx-auto px-6 py-4">
        <div className="flex items-center">
          {WIZARD_STEPS.map((step, idx) => {
            const isActive = currentStep === step.id;
            const isCompleted = step.id < currentStep;
            const canClick = step.id <= maxVisitedStep;

            return (
              <React.Fragment key={step.id}>
                {/* Step Button */}
                <button
                  onClick={() => canClick && onSelectStep(step.id)}
                  disabled={!canClick}
                  className={`group flex items-center gap-2.5 transition-all duration-300 ${
                    canClick ? "cursor-pointer" : "cursor-not-allowed"
                  }`}
                  aria-label={step.label}
                >
                  {/* Circle indicator */}
                  <div
                    className="relative flex items-center justify-center transition-all duration-300"
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      ...(isActive
                        ? {
                            background: "linear-gradient(135deg, #4F8EF7, #7C3AED)",
                            boxShadow: "0 0 20px rgba(79,142,247,0.5), 0 0 40px rgba(79,142,247,0.2)",
                            border: "2px solid rgba(79,142,247,0.5)",
                          }
                        : isCompleted
                        ? {
                            background: "linear-gradient(135deg, #00E5A0, #00B87A)",
                            boxShadow: "0 0 16px rgba(0,229,160,0.4)",
                            border: "2px solid rgba(0,229,160,0.4)",
                          }
                        : {
                            background: "#0A1020",
                            border: "1px solid #1D2D47",
                            opacity: canClick ? 1 : 0.4,
                          }),
                    }}
                  >
                    {/* Pulse ring on active */}
                    {isActive && (
                      <div
                        className="absolute inset-0 rounded-full animate-ping"
                        style={{
                          background: "rgba(79,142,247,0.2)",
                          animationDuration: "2s",
                        }}
                      />
                    )}

                    <span
                      className="relative z-10"
                      style={{
                        color: isActive || isCompleted ? "white" : "#CBD5E1",
                        fontSize: 13,
                        fontWeight: 700,
                      }}
                    >
                      {isCompleted ? (
                        <Check className="w-4 h-4 stroke-[3]" />
                      ) : (
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
                          {step.tag}
                        </span>
                      )}
                    </span>
                  </div>

                  {/* Label — only shown for active step on mobile, always on desktop */}
                  <div className={`hidden sm:flex flex-col gap-0.5 ${isActive ? "" : "opacity-85 group-hover:opacity-100 transition-opacity"}`}>
                    <span
                      className="text-xs font-semibold leading-none transition-colors"
                      style={{
                        color: isActive ? "#60A5FA" : isCompleted ? "#34D399" : "#CBD5E1",
                        fontFamily: "'Outfit', sans-serif",
                        fontSize: 12,
                        textShadow: isActive ? "0 0 10px rgba(79,142,247,0.5)" : "none",
                      }}
                    >
                      {step.shortLabel}
                    </span>
                    {isActive && (
                      <span
                        className="text-[9px] leading-none font-bold"
                        style={{ color: "#A5B4FC", fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        ACTIVE
                      </span>
                    )}
                  </div>
                </button>

                {/* Connector */}
                {idx < WIZARD_STEPS.length - 1 && (
                  <div className="flex-1 mx-2 h-px overflow-hidden" style={{ background: "#1E293B" }}>
                    <div
                      className="h-full transition-all duration-700 ease-out"
                      style={{
                        width: isCompleted ? "100%" : isActive ? "50%" : "0%",
                        background: isCompleted
                          ? "linear-gradient(90deg, #00E5A0, #4F8EF7)"
                          : "linear-gradient(90deg, #4F8EF7, transparent)",
                        boxShadow: isCompleted ? "0 0 8px rgba(0,229,160,0.4)" : "none",
                      }}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Active Step Info Bar */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="px-2 py-0.5 rounded font-bold"
              style={{
                background: "rgba(79,142,247,0.15)",
                border: "1px solid rgba(79,142,247,0.4)",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 10,
                color: "#60A5FA",
                letterSpacing: "0.08em",
              }}
            >
              STEP {currentStep}/{WIZARD_STEPS.length}
            </div>
            <span className="text-xs font-bold" style={{ color: "#F8FAFC", fontFamily: "'Outfit', sans-serif" }}>
              {activeStep?.label}
            </span>
            <ChevronRight className="w-3.5 h-3.5" style={{ color: "#64748B" }} />
            <span className="text-xs font-medium" style={{ color: "#CBD5E1" }}>
              {activeStep?.description}
            </span>
          </div>

          {/* Progress % */}
          <div
            className="text-xs font-bold"
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              color: "#4F8EF7",
              textShadow: "0 0 10px rgba(79,142,247,0.5)",
            }}
          >
            {Math.round(((currentStep - 1) / (WIZARD_STEPS.length - 1)) * 100)}%
          </div>
        </div>
      </div>

      {/* Bottom gradient line showing progress */}
      <div className="h-0.5 w-full" style={{ background: "#0A1020" }}>
        <div
          className="h-full transition-all duration-700 ease-out"
          style={{
            width: `${((currentStep - 1) / (WIZARD_STEPS.length - 1)) * 100}%`,
            background: "linear-gradient(90deg, #00E5A0, #4F8EF7, #7C3AED)",
            boxShadow: "0 0 8px rgba(79,142,247,0.5)",
          }}
        />
      </div>
    </div>
  );
}
