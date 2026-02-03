import React from 'react';

interface Props {
  onStart: () => void;
}

const Landing: React.FC<Props> = ({ onStart }) => (
  <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-zinc-950">
    <div className="max-w-md space-y-6">
      <p className="text-[10px] uppercase tracking-[0.4em] text-zinc-500 font-bold">SCRAPPY SYSTEM</p>
      <h1 className="text-4xl font-black tracking-tight text-zinc-100">
        Make money from scratch.
      </h1>
      <p className="text-zinc-500 text-sm leading-relaxed">
        No courses. No theory. Just one daily mission that generates cash, learns your habits,
        and moves you from survival to scale.
      </p>
      <button
        onClick={onStart}
        className="bg-zinc-100 text-zinc-950 font-black px-8 py-4 rounded-full uppercase tracking-tighter w-full"
      >
        Make Money From Scratch
      </button>
      <div className="grid grid-cols-3 gap-3 text-[10px] uppercase tracking-widest text-zinc-600">
        <span>Survive</span>
        <span>Stabilize</span>
        <span>Scale</span>
      </div>
    </div>
  </div>
);

export default Landing;
