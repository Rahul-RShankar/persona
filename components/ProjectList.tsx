
import React, { useState } from 'react';
import { Project, ProjectCategory, ProjectStatus } from '../types';
import { CATEGORY_COLORS, STATUS_COLORS } from '../constants';

interface Props {
  projects: Project[];
  onAdd: (project: Omit<Project, 'id' | 'status' | 'createdAt'>) => void;
  onUpdate: (id: string, status: ProjectStatus, note?: string) => void;
}

const ProjectList: React.FC<Props> = ({ projects, onAdd, onUpdate }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [techStack, setTechStack] = useState('');
  const [configNotes, setConfigNotes] = useState('');
  const [category, setCategory] = useState<ProjectCategory>(ProjectCategory.SURVIVAL);
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);

  const activeProjects = projects
    .filter(p => p.status !== ProjectStatus.KILLED)
    .sort((a, b) => {
      if (a.category === ProjectCategory.SURVIVAL && b.category !== ProjectCategory.SURVIVAL) return -1;
      if (a.category !== ProjectCategory.SURVIVAL && b.category === ProjectCategory.SURVIVAL) return 1;
      return 0;
    });
  const killedProjects = projects.filter(p => p.status === ProjectStatus.KILLED);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-4">
        <h2 className="text-xl font-black italic uppercase tracking-tighter">Project Hub</h2>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="text-[10px] font-black uppercase tracking-widest bg-zinc-100 text-zinc-950 px-4 py-2 rounded-full"
        >
          {showAdd ? 'Close' : 'Add New'}
        </button>
      </div>

      {showAdd && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 animate-in slide-in-from-top-4 space-y-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Project Name (e.g. Scrappy)"
            className="w-full bg-zinc-950 border-zinc-800 border rounded-xl p-4 text-zinc-100 font-bold outline-none focus:border-zinc-100"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="About this project..."
            className="w-full bg-zinc-950 border-zinc-800 border rounded-xl p-4 text-zinc-100 text-sm h-24 outline-none focus:border-zinc-100"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="GitHub Repo URL"
              className="bg-zinc-950 border-zinc-800 border rounded-xl p-3 text-xs text-zinc-400 outline-none focus:border-zinc-100"
            />
            <input
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="Live Demo URL"
              className="bg-zinc-950 border-zinc-800 border rounded-xl p-3 text-xs text-zinc-400 outline-none focus:border-zinc-100"
            />
          </div>
          <input
            value={techStack}
            onChange={(e) => setTechStack(e.target.value)}
            placeholder="Stack (comma separated: React, Vite, CSS)"
            className="w-full bg-zinc-950 border-zinc-800 border rounded-xl p-3 text-xs text-zinc-400 outline-none focus:border-zinc-100"
          />
          <textarea
            value={configNotes}
            onChange={(e) => setConfigNotes(e.target.value)}
            placeholder="Environment / Config Notes (e.g. PORT=3000)..."
            className="w-full bg-zinc-950 border-zinc-800 border rounded-xl p-3 text-zinc-100 text-[10px] h-16 outline-none focus:border-zinc-100 font-mono"
          />
          <div className="grid grid-cols-2 gap-2">
            {Object.values(ProjectCategory).map(c => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`p-3 rounded-xl border text-[10px] font-black uppercase tracking-widest ${category === c ? 'bg-zinc-100 text-zinc-950 border-zinc-100' : 'border-zinc-800 text-zinc-500'}`}
              >
                {c}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              onAdd({
                name,
                category,
                description,
                githubUrl,
                demoUrl,
                techStack: techStack.split(',').map(s => s.trim()).filter(Boolean),
                configNotes
              });
              setName(''); setDescription(''); setGithubUrl(''); setDemoUrl(''); setTechStack(''); setConfigNotes(''); setShowAdd(false);
            }}
            className="w-full bg-zinc-100 text-zinc-950 font-black py-4 rounded-xl uppercase tracking-tighter"
          >
            Create Repository
          </button>
        </div>
      )}

      <div className="space-y-4">
        {activeProjects.map(p => (
          <div key={p.id} className="bg-zinc-900/40 border border-zinc-800 p-5 rounded-3xl group transition-all hover:bg-zinc-900/60">
            <div className="flex justify-between items-start mb-2">
              <div onClick={() => setExpandedProjectId(expandedProjectId === p.id ? null : p.id)} className="cursor-pointer flex-1">
                <span className={`text-[8px] font-black px-2 py-0.5 rounded-full border border-opacity-20 inline-block mb-1 ${CATEGORY_COLORS[p.category]}`}>
                  {p.category}
                </span>
                <h3 className="font-bold text-lg leading-tight uppercase flex items-center gap-2">
                  {p.name}
                  {p.githubUrl && <span className="text-zinc-600">📂</span>}
                </h3>
                {p.description && <p className="text-zinc-500 text-xs mt-1 line-clamp-1 group-hover:line-clamp-none">{p.description}</p>}
              </div>
              <select
                value={p.status}
                onChange={(e) => onUpdate(p.id, e.target.value as ProjectStatus)}
                className={`bg-transparent text-[10px] font-black outline-none uppercase tracking-widest ${STATUS_COLORS[p.status]}`}
              >
                {Object.values(ProjectStatus).map(s => (
                  <option key={s} value={s} className="bg-zinc-900 text-zinc-100">{s}</option>
                ))}
              </select>
            </div>

            {expandedProjectId === p.id && (
              <div className="mt-4 pt-4 border-t border-zinc-800 space-y-4 animate-in fade-in slide-in-from-top-2">
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">About</h4>
                  <p className="text-sm text-zinc-300 leading-relaxed">{p.description || "No description provided."}</p>
                </div>

                {(p.githubUrl || p.demoUrl) && (
                  <div className="flex gap-4">
                    {p.githubUrl && (
                      <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold text-zinc-400 hover:text-zinc-100 flex items-center gap-1">
                        SSH / HTTPS
                      </a>
                    )}
                    {p.demoUrl && (
                      <a href={p.demoUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold text-zinc-400 hover:text-zinc-100 flex items-center gap-1">
                        VIEW APPS
                      </a>
                    )}
                  </div>
                )}

                {p.techStack && p.techStack.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {p.techStack.map(tag => (
                      <span key={tag} className="bg-zinc-800 text-zinc-400 text-[8px] font-bold px-2 py-1 rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {p.configNotes && (
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Environment Variables</h4>
                    <pre className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-[10px] text-emerald-500 font-mono overflow-x-auto">
                      {p.configNotes}
                    </pre>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2 mt-4">
              {p.status !== ProjectStatus.PAUSED && (
                <button
                  onClick={() => onUpdate(p.id, ProjectStatus.PAUSED)}
                  className="text-[9px] font-bold uppercase text-zinc-500 hover:text-zinc-300"
                >
                  Pause
                </button>
              )}
              {p.status !== ProjectStatus.SLEEPING && (
                <button
                  onClick={() => onUpdate(p.id, ProjectStatus.SLEEPING)}
                  className="text-[9px] font-bold uppercase text-zinc-500 hover:text-zinc-300"
                >
                  Sleep
                </button>
              )}
              <button
                onClick={() => {
                  const lesson = prompt("What was the lesson from killing this project?");
                  if (lesson !== null) onUpdate(p.id, ProjectStatus.KILLED, lesson);
                }}
                className="text-[9px] font-bold uppercase text-red-900 hover:text-red-400 ml-auto"
              >
                Kill
              </button>
            </div>
          </div>
        ))}

        {activeProjects.length === 0 && (
          <p className="text-center text-zinc-600 py-12 text-sm">No active projects. Just survival?</p>
        )}
      </div>

      {killedProjects.length > 0 && (
        <div className="mt-12 opacity-50">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-4 border-b border-zinc-800 pb-2">The Graveyard</h4>
          <div className="space-y-2">
            {killedProjects.map(p => (
              <div key={p.id} className="flex justify-between items-center bg-zinc-950 p-3 rounded-xl border border-zinc-900">
                <span className="text-xs font-bold text-zinc-600 line-through">{p.name}</span>
                {p.note && <span className="text-[9px] text-zinc-700 italic">" {p.note} "</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectList;
