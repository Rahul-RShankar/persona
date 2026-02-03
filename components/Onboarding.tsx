
import React, { useState } from 'react';
import { WorkPreference, Timeframe } from '../types';
import { INCOME_OPTIONS } from '../constants';

interface Props {
  onComplete: (goal: number, time: Timeframe, pref: WorkPreference) => void;
  isLoading: boolean;
}

const Onboarding: React.FC<Props> = ({ onComplete, isLoading }) => {
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState<number>(2000);
  const [time, setTime] = useState<Timeframe>(Timeframe.WEEK);
  const [pref, setPref] = useState<WorkPreference>(WorkPreference.WRITING);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-zinc-950">
        <div className="w-12 h-12 border-4 border-zinc-800 border-t-zinc-100 rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-bold mb-2">Analyzing Money Paths...</h2>
        <p className="text-zinc-500 text-sm">Building a survival-optimized plan for you.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col p-6 pt-16 max-w-md mx-auto bg-zinc-950">
      <div className="flex gap-1 mb-8">
        {[1, 2, 3].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-zinc-100' : 'bg-zinc-800'}`}></div>
        ))}
      </div>

      {step === 1 && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-3xl font-black mb-6 leading-tight">How much money do you need first?</h2>
          <div className="grid grid-cols-2 gap-3">
            {INCOME_OPTIONS.map(opt => (
              <button
                key={opt}
                onClick={() => { setGoal(opt); setStep(2); }}
                className="p-6 border-2 border-zinc-800 rounded-2xl text-xl font-bold hover:border-zinc-100 transition-all text-left"
              >
                ₹{opt.toLocaleString()}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-3xl font-black mb-6 leading-tight">How fast do you need it?</h2>
          <div className="flex flex-col gap-3">
            {Object.values(Timeframe).map(t => (
              <button
                key={t}
                onClick={() => { setTime(t); setStep(3); }}
                className="p-6 border-2 border-zinc-800 rounded-2xl text-xl font-bold hover:border-zinc-100 transition-all text-left"
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-3xl font-black mb-6 leading-tight">What kind of work do you hate the least?</h2>
          <div className="flex flex-col gap-3">
            {Object.values(WorkPreference).map(p => (
              <button
                key={p}
                onClick={() => { setPref(p); onComplete(goal, time, p); }}
                className="p-6 border-2 border-zinc-800 rounded-2xl text-xl font-bold hover:border-zinc-100 transition-all text-left"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Onboarding;
