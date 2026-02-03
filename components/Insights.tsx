
import React from 'react';
import { EarningLog, UserState, WorkPreference } from '../types.ts';
import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts';

interface Props {
  history: EarningLog[];
  stats: UserState['behaviorStats'];
  identityState: 'SURVIVAL' | 'STABILIZE' | 'SCALE';
}

const Insights: React.FC<Props> = ({ history, stats, identityState }) => {
  const chartData = React.useMemo(() => {
    const topMethods = history.reduce((acc, curr) => {
      acc[curr.method] = (acc[curr.method] || 0) + curr.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(topMethods)
      .sort((a, b) => (b[1] as number) - (a[1] as number))
      .slice(0, 5)
      .map(([name, value]) => ({ name, value }));
  }, [history]);

  const averageEnergy = React.useMemo(() =>
    history.length > 0
      ? history.reduce((acc, curr) => acc + curr.energyLevel, 0) / history.length
      : 0,
    [history]);

  const averageStress = React.useMemo(() =>
    history.length > 0
      ? history.reduce((acc, curr) => acc + curr.stressLevel, 0) / history.length
      : 0,
    [history]);

  const behaviorSignals = React.useMemo(() => {
    const signals: string[] = [];
    const completes = stats.completesByPreference ?? {};
    const skips = stats.skipsByPreference ?? {};

    if ((skips[WorkPreference.PEOPLE] || 0) > (completes[WorkPreference.PEOPLE] || 0) + 1) {
      signals.push('You avoid outreach. Switching to non-social tasks helps you finish.');
    }

    const nightHours = (stats.peakActivityHours || []).filter(hour => hour >= 20 || hour <= 5).length;
    if (nightHours >= 3) {
      signals.push('You execute best at night. Schedule your mission for that window.');
    }

    if (history.length >= 3) {
      const avgTime = history.reduce((acc, curr) => acc + curr.timeTakenMinutes, 0) / history.length;
      if (avgTime <= 45) {
        signals.push('You finish fast. Keep missions under 60 minutes.');
      } else if (avgTime >= 90) {
        signals.push('You overplan. Force a tight finish line tomorrow.');
      }
    }

    if (signals.length === 0) {
      signals.push('Log 3 missions to unlock personalized behavior signals.');
    }

    return signals;
  }, [history, stats]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800">
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Total Earned</span>
          <p className="text-3xl font-black mt-1 tracking-tighter italic">₹{stats.totalEarned.toLocaleString()}</p>
        </div>
        <div className="bg-zinc-900 p-6 rounded-3xl border border-zinc-800">
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Completed</span>
          <p className="text-3xl font-black mt-1 tracking-tighter italic">{stats.missionsCompleted}</p>
        </div>
      </div>

      <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-6 text-zinc-400">The ROI Map</h3>
        <div className="h-48 w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" hide />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {chartData.map((_, index) => (
                    <Cell key={index} fill={index === 0 ? '#f4f4f5' : '#3f3f46'} />
                  ))}
                </Bar>
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px' }}
                  itemStyle={{ color: '#f4f4f5', fontWeight: 'bold' }}
                  cursor={{ fill: 'transparent' }}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-zinc-700 text-xs italic">
              Generate some logs to see your ROI map.
            </div>
          )}
        </div>
        <p className="text-[10px] font-bold text-zinc-500 mt-4 text-center">Top Methods vs Earnings</p>
      </div>

      <div className="space-y-4">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-zinc-400">Survival Indicators</h3>
        <div className="bg-zinc-100 text-zinc-950 p-6 rounded-3xl shadow-lg">
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] font-black uppercase">Average Energy Cost</span>
            <span className="font-black">{averageEnergy.toFixed(1)} / 5</span>
          </div>
          <div className="w-full h-2 bg-zinc-300 rounded-full overflow-hidden">
            <div className="h-full bg-zinc-950 transition-all duration-1000" style={{ width: `${(averageEnergy / 5) * 100}%` }}></div>
          </div>
        </div>

        <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800">
          <div className="flex justify-between items-center mb-4 text-zinc-100">
            <span className="text-[10px] font-black uppercase">Average Stress Load</span>
            <span className="font-black">{averageStress.toFixed(1)} / 5</span>
          </div>
          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-zinc-100 transition-all duration-1000" style={{ width: `${(averageStress / 5) * 100}%` }}></div>
          </div>
        </div>
      </div>

      <div className="p-4 bg-zinc-900/30 rounded-2xl border border-zinc-800/50">
        <p className="text-zinc-500 text-xs italic text-center">
          {history.length > 0
            ? (averageStress > 4
              ? "STRESS PEAK DETECTED. Execute a Path A mission only or take 24h rest."
              : (chartData[0]?.value > 5000 && averageStress < 3
                ? `You are an outlier in "${chartData[0].name}". Double down to hit STABILIZE.`
                : `Brutal Reality: Stop forcing "${history[history.length - 1]?.method}" if the payoff is low. Focus on ROI.`))
            : "Keep building. Real data will reveal your true money levers."}
        </p>
        <div className="mt-4 flex flex-col items-center gap-2">
          <span className="text-[8px] font-black uppercase text-zinc-600 tracking-[0.3em]">Current Mode</span>
          <span className={`text-xs font-black uppercase px-4 py-1 rounded-full border ${identityState === 'SURVIVAL' ? 'border-amber-500/50 text-amber-500' : identityState === 'STABILIZE' ? 'border-blue-500/50 text-blue-500' : 'border-emerald-500/50 text-emerald-500'}`}>
            {identityState}
          </span>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-zinc-400">Behavior Signals</h3>
        <ul className="space-y-3 text-sm text-zinc-200">
          {behaviorSignals.map((signal, index) => (
            <li key={index} className="flex gap-3">
              <span className="text-zinc-500">●</span>
              <span>{signal}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Insights;
