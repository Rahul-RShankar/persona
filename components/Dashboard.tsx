
import React, { useState } from 'react';
import { Mission } from '../types.ts';

interface Props {
  mission: Mission | null;
  isLoading: boolean;
  onComplete: (amount: number, stress: number, energy: number, method: string, timeTakenMinutes: number) => void;
  onSkip: () => void;
  isRecalibrating?: boolean;
  streak: number;
  identityState: 'SURVIVAL' | 'STABILIZE' | 'SCALE';
}

const Dashboard: React.FC<Props> = ({ mission, isLoading, onComplete, onSkip, isRecalibrating, streak, identityState }) => {
  const [showLogForm, setShowLogForm] = useState(false);
  const [amount, setAmount] = useState('');
  const [stress, setStress] = useState(3);
  const [energy, setEnergy] = useState(3);
  const [timeTaken, setTimeTaken] = useState(45);

  if (isLoading) {
    return (
      <div className="animate-pulse bg-zinc-900 rounded-[2rem] h-96 border border-zinc-800 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-zinc-700 border-t-zinc-400 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!mission) {
    return (
      <div className="bg-zinc-900/50 rounded-[2rem] p-8 border border-zinc-800 text-center">
        <h3 className="text-xl font-bold mb-2">{isRecalibrating ? 'Fresh Start?' : 'Recalibrating...'}</h3>
        <p className="text-zinc-500 text-sm mb-6">
          {isRecalibrating
            ? "Ready to start from zero? No theories, just action."
            : "No mission currently active. Ready for the next one?"}
        </p>
        <button
          onClick={onSkip}
          className="bg-zinc-100 text-zinc-950 font-black px-6 py-3 rounded-full uppercase tracking-tighter"
        >
          Generate Mission
        </button>
      </div>
    );
  }

  if (showLogForm) {
    return (
      <div className="bg-zinc-100 text-zinc-950 rounded-[2rem] p-6 animate-in slide-in-from-right-4">
        <h3 className="text-xl font-black mb-4">LOG MISSION</h3>
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest block mb-1">Amount Earned (₹)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-zinc-200 border-none rounded-xl p-4 font-bold text-xl outline-none"
              placeholder="0"
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest block mb-1">Stress Level (1-5)</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(v => (
                <button key={v} onClick={() => setStress(v)} className={`flex-1 p-2 rounded-lg font-bold border-2 ${stress === v ? 'bg-zinc-950 text-zinc-100 border-zinc-950' : 'border-zinc-300'}`}>
                  {v}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest block mb-1">Energy Level (1-5)</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(v => (
                <button key={v} onClick={() => setEnergy(v)} className={`flex-1 p-2 rounded-lg font-bold border-2 ${energy === v ? 'bg-zinc-950 text-zinc-100 border-zinc-950' : 'border-zinc-300'}`}>
                  {v}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest block mb-1">Time Taken (minutes)</label>
            <input
              type="number"
              min={15}
              max={240}
              value={timeTaken}
              onChange={(e) => setTimeTaken(Number(e.target.value))}
              className="w-full bg-zinc-200 border-none rounded-xl p-4 font-bold text-xl outline-none"
              placeholder="45"
            />
          </div>
          <button
            onClick={() => onComplete(Number(amount) || 0, stress, energy, mission.title, timeTaken)}
            className="w-full bg-zinc-950 text-zinc-100 font-black py-4 rounded-2xl uppercase tracking-tighter mt-4"
          >
            Finish & Archive
          </button>
          <button
            onClick={() => setShowLogForm(false)}
            className="w-full text-zinc-500 font-bold py-2 text-sm"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-zinc-100 text-zinc-950 rounded-[2rem] p-8 shadow-2xl shadow-zinc-100/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        </div>

        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${identityState === 'SURVIVAL' ? 'bg-amber-500 text-zinc-950' : identityState === 'STABILIZE' ? 'bg-blue-500 text-zinc-100' : 'bg-emerald-500 text-zinc-950'}`}>
              {identityState} {identityState === 'SURVIVAL' ? '💸' : identityState === 'STABILIZE' ? '⚖️' : '🚀'}
            </span>
          </div>
          {streak > 0 && (
            <div className="flex items-center gap-1">
              <span className="text-orange-500 font-black tracking-tighter text-sm">{streak} mission streak</span>
              <span className="text-orange-500">🔥</span>
            </div>
          )}
        </div>

        <div className="mb-6">
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-1">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-zinc-950 text-zinc-100 px-3 py-1 rounded-full w-fit">Today's Money Mission</span>
            <span className="text-[10px] font-bold text-zinc-400 ml-1">PATH {mission.path}</span>
          </div>
            {mission.difficultyAdj === 'low' && (
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-600 bg-amber-100 px-2 py-1 rounded-full animate-pulse">Low Energy Mode</span>
            )}
          </div>
          <h2 className="text-3xl font-black mt-4 leading-none uppercase italic">{mission.title}</h2>
        </div>

        <ul className="space-y-4 mb-8">
          {mission.steps.map((step, i) => (
            <li key={i} className="flex gap-3 group">
              <span className="w-6 h-6 flex-shrink-0 bg-zinc-950 text-zinc-100 rounded-full flex items-center justify-center text-[10px] font-black">{i + 1}</span>
              <p className="text-zinc-800 font-medium leading-tight">{step}</p>
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-2 gap-3 mb-6 text-[10px] uppercase tracking-widest text-zinc-500 font-bold">
          <div className="bg-zinc-200/80 rounded-2xl p-3">
            Estimated Effort
            <p className="text-zinc-900 text-sm font-black mt-1">{mission.estimatedEffortMinutes} min</p>
          </div>
          <div className="bg-zinc-200/80 rounded-2xl p-3">
            Daily Target
            <p className="text-zinc-900 text-sm font-black mt-1">{mission.dailyTarget || '1 mission'}</p>
          </div>
        </div>

        <div className="bg-zinc-200/70 rounded-2xl p-4 mb-6">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-2">Done When</p>
          <p className="text-zinc-900 text-sm font-bold">{mission.doneWhen || 'You get a reply, lead, or payment signal.'}</p>
        </div>

        {(mission.scripts.length > 0 || mission.channels.length > 0) && (
          <div className="grid grid-cols-1 gap-4 mb-6">
            {mission.scripts.length > 0 && (
              <div className="bg-zinc-950 text-zinc-100 rounded-2xl p-4">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-2">Script</p>
                <ul className="space-y-2 text-sm text-zinc-200">
                  {mission.scripts.map((script, i) => (
                    <li key={i} className="leading-relaxed">“{script}”</li>
                  ))}
                </ul>
              </div>
            )}
            {mission.channels.length > 0 && (
              <div className="bg-zinc-900/80 rounded-2xl p-4">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-2">Where to Post</p>
                <div className="flex flex-wrap gap-2">
                  {mission.channels.map(channel => (
                    <span key={channel} className="text-[10px] font-bold uppercase tracking-widest bg-zinc-800 text-zinc-300 px-3 py-1 rounded-full">
                      {channel}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={() => setShowLogForm(true)}
            className="flex-1 bg-zinc-950 text-zinc-100 font-black py-4 rounded-2xl uppercase tracking-tighter hover:scale-[0.98] transition-transform"
          >
            I'm Done
          </button>
          <button
            onClick={onSkip}
            className="px-6 bg-zinc-200 text-zinc-500 font-black py-4 rounded-2xl uppercase tracking-tighter hover:bg-zinc-300 transition-all"
          >
            Skip
          </button>
        </div>
      </div>

      <p className="text-center text-zinc-500 text-xs italic">
        {mission.difficultyAdj === 'low'
          ? "Detected heavy load. We're keeping it light today. No pressure."
          : "Skipping adapts the system to your current speed. Zero guilt."}
      </p>
    </div>
  );
};

export default Dashboard;
