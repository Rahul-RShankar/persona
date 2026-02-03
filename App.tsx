
import React, { useState, useEffect } from 'react';
import {
  Project,
  ProjectCategory,
  ProjectStatus,
  WorkPreference,
  Timeframe,
  UserState,
  Mission,
  EarningLog
} from './types.ts';
import { APP_STORAGE_KEY } from './constants.ts';
import Onboarding from './components/Onboarding.tsx';
import Dashboard from './components/Dashboard.tsx';
import ProjectList from './components/ProjectList.tsx';
import Insights from './components/Insights.tsx';
import Celebration from './components/Celebration.tsx';
import Landing from './components/Landing.tsx';
import { generateMoneyMission } from './services/geminiService.ts';

const preferenceCounts = () => ({
  [WorkPreference.PEOPLE]: 0,
  [WorkPreference.WRITING]: 0,
  [WorkPreference.TECH]: 0,
  [WorkPreference.PHYSICAL]: 0,
  [WorkPreference.REPETITIVE]: 0
});

const initialState: UserState = {
  hasStarted: false,
  hasOnboarded: false,
  incomeGoal: 0,
  timeframe: Timeframe.TODAY,
  preference: WorkPreference.PEOPLE,
  projects: [],
  currentMission: null,
  earningHistory: [],
  behaviorStats: {
    missionsCompleted: 0,
    missionsSkipped: 0,
    totalEarned: 0,
    peakActivityHours: [],
    lastActivityTimestamp: Date.now(),
    streak: 0,
    identityState: 'SURVIVAL',
    completesByPreference: preferenceCounts(),
    skipsByPreference: preferenceCounts(),
  }
};

const App: React.FC = () => {
  const [state, setState] = useState<UserState>(() => {
    const saved = localStorage.getItem(APP_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : initialState;

    if (typeof parsed.hasStarted !== 'boolean') {
      parsed.hasStarted = false;
    }

    if (!parsed.behaviorStats?.completesByPreference) {
      parsed.behaviorStats = {
        ...parsed.behaviorStats,
        completesByPreference: preferenceCounts(),
        skipsByPreference: preferenceCounts()
      };
    }

    if (parsed.currentMission) {
      parsed.currentMission = {
        ...parsed.currentMission,
        scripts: parsed.currentMission.scripts ?? [],
        channels: parsed.currentMission.channels ?? [],
        dailyTarget: parsed.currentMission.dailyTarget ?? '',
        doneWhen: parsed.currentMission.doneWhen ?? '',
        estimatedEffortMinutes: parsed.currentMission.estimatedEffortMinutes ?? 60
      };
    }

    // Check for 3 days inactivity
    const lastActive = parsed.behaviorStats?.lastActivityTimestamp || Date.now();
    const threeDays = 3 * 24 * 60 * 60 * 1000;
    if (Date.now() - lastActive > threeDays && parsed.hasOnboarded) {
      // Automatic recalibration if inactive for 3 days
      parsed.currentMission = null;
    }

    return parsed;
  });
  const [activeTab, setActiveTab] = useState<'home' | 'projects' | 'insights'>('home');
  const [loadingMission, setLoadingMission] = useState(false);
  const [celebration, setCelebration] = useState<{ type: 'FIRST_EARN' | 'STREAK' | 'IDENTITY_SHIFT', message: string } | null>(null);

  const isRecalibrating = React.useMemo(() =>
    state.hasOnboarded && (Date.now() - (state.behaviorStats?.lastActivityTimestamp || 0) > 3 * 24 * 60 * 60 * 1000) && !state.currentMission,
    [state.hasOnboarded, state.behaviorStats?.lastActivityTimestamp, state.currentMission]);

  useEffect(() => {
    const handler = setTimeout(() => {
      localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(state));
    }, 500);
    return () => clearTimeout(handler);
  }, [state]);

  const buildBehaviorSignals = () => {
    const signals: string[] = [];
    const { completesByPreference, skipsByPreference, peakActivityHours } = state.behaviorStats;
    const avoidsOutreach = skipsByPreference[WorkPreference.PEOPLE] > completesByPreference[WorkPreference.PEOPLE] + 1;

    if (avoidsOutreach) {
      signals.push('Avoids outreach or people-heavy tasks.');
    }

    const nightHours = peakActivityHours.filter(hour => hour >= 20 || hour <= 5).length;
    if (nightHours >= 3) {
      signals.push('Prefers night bursts.');
    }

    const recentHistory = state.earningHistory.slice(-5);
    if (recentHistory.length >= 3) {
      const avgTime = recentHistory.reduce((sum, item) => sum + item.timeTakenMinutes, 0) / recentHistory.length;
      if (avgTime <= 45) {
        signals.push('Finishes fast; prefers short sprints.');
      } else if (avgTime >= 90) {
        signals.push('Overplans; needs tighter finish lines.');
      }
    }

    return signals;
  };

  const handleOnboarding = async (goal: number, time: Timeframe, pref: WorkPreference) => {
    setLoadingMission(true);
    try {
      const missionData = await generateMoneyMission(goal, time, pref, 'normal', 'SURVIVAL', buildBehaviorSignals());
      const newMission: Mission = {
        id: crypto.randomUUID(),
        ...missionData,
        scripts: missionData.scripts ?? [],
        channels: missionData.channels ?? [],
        dailyTarget: missionData.dailyTarget ?? '',
        doneWhen: missionData.doneWhen ?? '',
        estimatedEffortMinutes: missionData.estimatedEffortMinutes ?? 60,
        targetEarnings: goal,
        timeframe: time,
        preference: pref,
        difficultyAdj: 'normal',
        completed: false,
        skipped: false,
        createdAt: Date.now()
      };

      setState(prev => ({
        ...prev,
        hasStarted: true,
        hasOnboarded: true,
        incomeGoal: goal,
        timeframe: time,
        preference: pref,
        currentMission: newMission,
        behaviorStats: {
          ...prev.behaviorStats,
          lastActivityTimestamp: Date.now()
        }
      }));
    } catch (error) {
      console.error("Mission generation failed", error);
      setState(prev => ({
        ...prev,
        hasStarted: true,
        hasOnboarded: true,
        incomeGoal: goal,
        timeframe: time,
        preference: pref,
        currentMission: {
          id: 'fallback',
          title: 'Direct Outreach',
          steps: ['Identify 3 people who need help with ' + pref, 'Send them a value-first DM', 'Follow up in 2 hours'],
          scripts: ['Hey — saw you might need help with [X]. I can deliver [Y] today. Want me to share a quick outline?'],
          channels: ['WhatsApp', 'Instagram DMs', 'LinkedIn'],
          dailyTarget: 'Send 3 outreach messages and get 1 reply.',
          doneWhen: 'You receive 1 positive reply or a request for a quote.',
          estimatedEffortMinutes: 45,
          targetEarnings: goal,
          timeframe: time,
          preference: pref,
          completed: false,
          skipped: false,
          createdAt: Date.now()
        }
      }));
    } finally {
      setLoadingMission(false);
    }
  };

  const handleCompleteMission = (earnedAmount: number, stress: number, energy: number, method: string, timeTakenMinutes: number) => {
    if (!state.currentMission) return;

    const newLog: EarningLog = {
      id: crypto.randomUUID(),
      amount: earnedAmount,
      method: method || state.currentMission.title,
      timeTakenMinutes,
      stressLevel: stress,
      energyLevel: energy,
      timestamp: Date.now()
    };

    const currentHour = new Date().getHours();

    setState(prev => {
      const newTotalEarned = prev.behaviorStats.totalEarned + earnedAmount;
      const newStreak = prev.behaviorStats.streak + 1;

      // Identity Shift Logic
      let newIdentity = prev.behaviorStats.identityState;
      if (newTotalEarned >= 50000) newIdentity = 'SCALE';
      else if (newTotalEarned >= 5000) newIdentity = 'STABILIZE';

      setCelebration(null);

      // Calculate Celebration
      if (prev.behaviorStats.totalEarned === 0 && earnedAmount > 0) {
        setCelebration({ type: 'FIRST_EARN', message: `You just earned your first ₹${earnedAmount}!` });
      } else if (newIdentity !== prev.behaviorStats.identityState) {
        setCelebration({ type: 'IDENTITY_SHIFT', message: `You have shifted from ${prev.behaviorStats.identityState} to ${newIdentity}!` });
      } else if (newStreak > 0 && newStreak % 3 === 0) {
        setCelebration({ type: 'STREAK', message: `${newStreak} MISSIONS IN A ROW. UNSTOPPABLE.` });
      }

      return {
        ...prev,
        earningHistory: [...prev.earningHistory, newLog],
        behaviorStats: {
          ...prev.behaviorStats,
          missionsCompleted: prev.behaviorStats.missionsCompleted + 1,
          missionsSkipped: 0,
          totalEarned: newTotalEarned,
          streak: newStreak,
          identityState: newIdentity,
          lastActivityTimestamp: Date.now(),
          peakActivityHours: [...new Set([...prev.behaviorStats.peakActivityHours, currentHour])],
          completesByPreference: {
            ...prev.behaviorStats.completesByPreference,
            [state.currentMission.preference]: prev.behaviorStats.completesByPreference[state.currentMission.preference] + 1
          }
        },
        currentMission: null
      };
    });
  };

  const handleSkipMission = async () => {
    setLoadingMission(true);
    const skipsInRow = state.behaviorStats.missionsSkipped + 1;
    const diffAdj = skipsInRow > 2 ? 'low' : 'normal';
    const skippedPreference = state.currentMission?.preference ?? state.preference;

    try {
      const missionData = await generateMoneyMission(
        state.incomeGoal,
        state.timeframe,
        state.preference,
        diffAdj,
        state.behaviorStats.identityState,
        buildBehaviorSignals()
      );
      const newMission: Mission = {
        id: crypto.randomUUID(),
        ...missionData,
        scripts: missionData.scripts ?? [],
        channels: missionData.channels ?? [],
        dailyTarget: missionData.dailyTarget ?? '',
        doneWhen: missionData.doneWhen ?? '',
        estimatedEffortMinutes: missionData.estimatedEffortMinutes ?? 60,
        targetEarnings: state.incomeGoal,
        timeframe: state.timeframe,
        preference: state.preference,
        difficultyAdj: diffAdj,
        completed: false,
        skipped: false,
        createdAt: Date.now()
      };

      setState(prev => ({
        ...prev,
        behaviorStats: {
          ...prev.behaviorStats,
          missionsSkipped: skipsInRow,
          streak: 0, // Reset streak on skip
          lastActivityTimestamp: Date.now(),
          skipsByPreference: {
            ...prev.behaviorStats.skipsByPreference,
            [skippedPreference]: prev.behaviorStats.skipsByPreference[skippedPreference] + 1
          }
        },
        currentMission: newMission
      }));
    } catch (error) {
      console.error("Skip regeneration failed", error);
    } finally {
      setLoadingMission(false);
    }
  };

  const addProject = (projectData: Omit<Project, 'id' | 'status' | 'createdAt'>) => {
    const newProject: Project = {
      ...projectData,
      id: crypto.randomUUID(),
      status: ProjectStatus.ACTIVE,
      createdAt: Date.now()
    };
    setState(prev => ({ ...prev, projects: [...prev.projects, newProject] }));
  };

  const updateProjectStatus = (id: string, status: ProjectStatus, note?: string) => {
    setState(prev => ({
      ...prev,
      projects: prev.projects.map(p => p.id === id ? { ...p, status, note } : p)
    }));
  };

  if (!state.hasStarted) {
    return (
      <Landing
        onStart={() => setState(prev => ({ ...prev, hasStarted: true }))}
      />
    );
  }

  if (!state.hasOnboarded) {
    return <Onboarding onComplete={handleOnboarding} isLoading={loadingMission} />;
  }

  return (
    <div className="min-h-screen pb-24 max-w-md mx-auto px-4 pt-8">
      <header className="mb-8">
        <h1 className="text-2xl font-black tracking-tighter">SCRAPPY.</h1>
        <p className="text-zinc-500 text-sm">Action over noise.</p>
      </header>

      <main>
        {activeTab === 'home' && (
          <Dashboard
            mission={state.currentMission}
            isLoading={loadingMission}
            isRecalibrating={isRecalibrating}
            streak={state.behaviorStats.streak}
            identityState={state.behaviorStats.identityState}
            onComplete={handleCompleteMission}
            onSkip={handleSkipMission}
          />
        )}
        {activeTab === 'projects' && (
          <ProjectList
            projects={state.projects}
            onAdd={addProject}
            onUpdate={updateProjectStatus}
          />
        )}
        {activeTab === 'insights' && (
          <Insights
            history={state.earningHistory}
            stats={state.behaviorStats}
            identityState={state.behaviorStats.identityState}
          />
        )}
      </main>

      {celebration && (
        <Celebration
          type={celebration.type}
          message={celebration.message}
          onClose={() => setCelebration(null)}
        />
      )}

      <nav className="fixed bottom-0 left-0 right-0 bg-zinc-950/80 backdrop-blur-md border-t border-zinc-800 flex justify-around p-4 max-w-md mx-auto">
        <NavButton
          active={activeTab === 'home'}
          onClick={() => setActiveTab('home')}
          label="Mission"
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
        />
        <NavButton
          active={activeTab === 'projects'}
          onClick={() => setActiveTab('projects')}
          label="Hub"
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>}
        />
        <NavButton
          active={activeTab === 'insights'}
          onClick={() => setActiveTab('insights')}
          label="Realities"
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
        />
      </nav>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean, onClick: () => void, label: string, icon: React.ReactNode }> = ({ active, onClick, label, icon }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center transition-all ${active ? 'text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'}`}
  >
    {icon}
    <span className="text-[10px] mt-1 font-bold uppercase tracking-widest">{label}</span>
  </button>
);

export default App;
