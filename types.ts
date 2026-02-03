
export enum ProjectCategory {
  SURVIVAL = 'SURVIVAL',
  GROWTH = 'GROWTH',
  SOUL = 'SOUL',
  EXPERIMENTAL = 'EXPERIMENTAL'
}

export enum ProjectStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  SLEEPING = 'SLEEPING',
  KILLED = 'KILLED'
}

export enum WorkPreference {
  PEOPLE = 'Talking to people',
  WRITING = 'Writing',
  TECH = 'Tech/tools',
  PHYSICAL = 'Physical effort',
  REPETITIVE = 'Repetitive tasks'
}

export enum Timeframe {
  TODAY = 'Today',
  WEEK = 'This week',
  MONTH = 'This month'
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  githubUrl?: string;
  demoUrl?: string;
  techStack?: string[];
  configNotes?: string;
  category: ProjectCategory;
  status: ProjectStatus;
  note?: string;
  createdAt: number;
}

export interface Mission {
  id: string;
  title: string;
  steps: string[];
  scripts: string[];
  channels: string[];
  dailyTarget: string;
  doneWhen: string;
  estimatedEffortMinutes: number;
  targetEarnings: number;
  timeframe: Timeframe;
  preference: WorkPreference;
  path: 'A' | 'B' | 'C' | 'D';
  difficultyAdj: 'low' | 'normal' | 'high';
  completed: boolean;
  skipped: boolean;
  createdAt: number;
}

export interface EarningLog {
  id: string;
  amount: number;
  method: string;
  timeTakenMinutes: number;
  stressLevel: number; // 1-5
  energyLevel: number; // 1-5
  timestamp: number;
}

export interface UserState {
  hasStarted: boolean;
  hasOnboarded: boolean;
  incomeGoal: number;
  timeframe: Timeframe;
  preference: WorkPreference;
  projects: Project[];
  currentMission: Mission | null;
  earningHistory: EarningLog[];
  behaviorStats: {
    missionsCompleted: number;
    missionsSkipped: number;
    totalEarned: number;
    peakActivityHours: number[];
    lastActivityTimestamp: number;
    streak: number;
    identityState: 'SURVIVAL' | 'STABILIZE' | 'SCALE';
    completesByPreference: Record<WorkPreference, number>;
    skipsByPreference: Record<WorkPreference, number>;
  };
}
