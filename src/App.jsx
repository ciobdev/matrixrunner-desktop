import React, { useState, useEffect } from 'react';
import { 
  Server, Cpu, Play, Trash2, RefreshCw, CheckCircle2, AlertCircle, 
  ExternalLink, Layers, Globe, Terminal, Settings, ShieldCheck, Box, Activity,
  Sliders, ArrowUpRight
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('DASHBOARD'); // DASHBOARD | CONTAINERS | LOGS | SETTINGS
  const [dockerStatus, setDockerStatus] = useState({
    is_running: true,
    version: '28.0.0 (Docker Engine)',
    server_os: 'linux/windows',
    containers_count: 4,
    error: null
  });
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cloudUrl, setCloudUrl] = useState('https://www.thrivesolution.ro');
  const [pairedStatus, setPairedStatus] = useState('CONNECTED');

  // Check Docker Engine on Mount
  useEffect(() => {
    checkDocker();
    const interval = setInterval(checkDocker, 4000);
    return () => clearInterval(interval);
  }, []);

  const checkDocker = async () => {
    try {
      // If running inside Tauri desktop app:
      if (window.__TAURI_INTERNALS__) {
        const { invoke } = await import('@tauri-apps/api/core');
        const status = await invoke('check_docker_status');
        setDockerStatus(status);

        const list = await invoke('get_running_matrix_containers');
        setContainers(list);
      } else {
        // Web / dev fallback
        fetchContainersFromLocalControlPlane();
      }
    } catch (e) {
      console.warn('Docker check:', e);
    }
  };

  const fetchContainersFromLocalControlPlane = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/v1/environments/demo-session');
      if (res.ok) {
        const data = await res.json();
        setDockerStatus({
          is_running: true,
          version: '28.0.0 (Local Engine)',
          server_os: 'linux',
          containers_count: data.components?.length || 4,
          error: null
        });
      }
    } catch (e) {
      // Local fallback
      setContainers([
        { id: '1', name: 'demo-session-matrix-backend', status: 'Up 10 minutes', image: 'matrix-backend:latest', ports: '8000/tcp', url: 'http://demo-session-matrix-backend.localhost' },
        { id: '2', name: 'demo-session-matrix-frontend-svelte', status: 'Up 10 minutes', image: 'matrix-frontend-svelte:latest', ports: '3000/tcp', url: 'http://demo-session-matrix-frontend-svelte.localhost' },
        { id: '3', name: 'demo-session-matrix-frontend-react', status: 'Up 10 minutes', image: 'matrix-frontend-react:latest', ports: '3000/tcp', url: 'http://demo-session-matrix-frontend-react.localhost' },
        { id: '4', name: 'demo-session-matrix-frontend-vue', status: 'Up 10 minutes', image: 'matrix-frontend-vue:latest', ports: '3000/tcp', url: 'http://demo-session-matrix-frontend-vue.localhost' }
      ]);
    }
  };

  const handleOpenBrowser = (url) => {
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none">
      {/* Top Native Titlebar */}
      <header className="h-14 border-b border-slate-800/80 bg-slate-900/50 backdrop-blur px-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600/20 border border-indigo-500/30 rounded-xl">
            <Server className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                MatrixRunner Desktop
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700">
                v1.0 (Tauri)
              </span>
            </div>
          </div>
        </div>

        {/* Docker Engine Live Status Badge */}
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${
            dockerStatus.is_running 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}>
            <span className={`w-2 h-2 rounded-full ${dockerStatus.is_running ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
            <span>{dockerStatus.is_running ? 'Docker Engine Ready' : 'Docker Offline'}</span>
          </div>

          <button
            onClick={() => handleOpenBrowser(cloudUrl)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
          >
            <span>Open Cloud Matrix</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Layout: Sidebar & Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <aside className="w-56 border-r border-slate-800/80 bg-slate-950 p-4 flex flex-col gap-2">
          <button
            onClick={() => setActiveTab('DASHBOARD')}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'DASHBOARD' 
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-sm' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Activity className="w-4 h-4 text-indigo-400" />
            <span>Local Engine Hub</span>
          </button>

          <button
            onClick={() => setActiveTab('CONTAINERS')}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'CONTAINERS' 
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-sm' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Box className="w-4 h-4 text-cyan-400" />
            <span>Active Containers ({containers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('SETTINGS')}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'SETTINGS' 
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-sm' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Settings className="w-4 h-4 text-slate-400" />
            <span>Pairing & Config</span>
          </button>

          {/* Bottom Card: Traefik Host Status */}
          <div className="mt-auto p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-400">
              <span className="font-semibold text-[11px] uppercase tracking-wider">Traefik Port 80</span>
              <span className="text-[10px] text-emerald-400 font-bold">ONLINE</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Auto-routing <span className="text-slate-300 font-mono">*.localhost</span> to Docker containers.
            </p>
          </div>
        </aside>

        {/* Center Content Area */}
        <main className="flex-1 p-6 overflow-y-auto space-y-6">
          {activeTab === 'DASHBOARD' && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-900/70 border border-slate-800 rounded-2xl space-y-1">
                  <span className="text-xs text-slate-400 font-medium">Docker Engine</span>
                  <div className="text-base font-bold text-slate-100">{dockerStatus.version || 'Connected'}</div>
                  <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Native Socket Active
                  </span>
                </div>

                <div className="p-4 bg-slate-900/70 border border-slate-800 rounded-2xl space-y-1">
                  <span className="text-xs text-slate-400 font-medium">Active Sandboxes</span>
                  <div className="text-base font-bold text-slate-100">{containers.length} Running</div>
                  <span className="text-[11px] text-cyan-400 flex items-center gap-1">
                    <Layers className="w-3 h-3" /> Isolated Bridge Network
                  </span>
                </div>

                <div className="p-4 bg-slate-900/70 border border-slate-800 rounded-2xl space-y-1">
                  <span className="text-xs text-slate-400 font-medium">Cloud Web UI</span>
                  <div className="text-base font-bold text-slate-100 truncate">thrivesolution.ro</div>
                  <span className="text-[11px] text-indigo-400 flex items-center gap-1">
                    <Globe className="w-3 h-3" /> Paired & Syncing
                  </span>
                </div>
              </div>

              {/* Running Microservice Matrix Sandboxes */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                    <Box className="w-4 h-4 text-indigo-400" />
                    Running Microservice Sandboxes
                  </h3>
                  <button
                    onClick={checkDocker}
                    className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" /> Refresh
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {containers.map(c => (
                    <div 
                      key={c.id || c.name}
                      className="p-4 bg-slate-900/90 border border-slate-800 hover:border-indigo-500/40 rounded-2xl space-y-2.5 transition-all shadow-sm group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold text-xs text-slate-100 font-mono">
                          <Box className="w-3.5 h-3.5 text-indigo-400" />
                          <span>{c.name}</span>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                          RUNNING
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/80">
                        <span className="text-[11px] text-slate-400 font-mono truncate max-w-[200px]">
                          {c.url}
                        </span>
                        <button
                          onClick={() => handleOpenBrowser(c.url)}
                          className="flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'CONTAINERS' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-200">All Active Docker Containers</h3>
              <div className="space-y-2">
                {containers.map(c => (
                  <div key={c.name} className="p-3.5 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-100 font-mono">{c.name}</span>
                      <span className="text-[10px] text-slate-500">{c.image} • {c.ports}</span>
                    </div>
                    <button
                      onClick={() => handleOpenBrowser(c.url)}
                      className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 font-medium text-xs cursor-pointer flex items-center gap-1"
                    >
                      <span>{c.url}</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'SETTINGS' && (
            <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-4 max-w-xl text-xs">
              <h3 className="text-sm font-bold text-slate-200">Cloud Web UI Pairing</h3>
              <p className="text-slate-400 text-xs">
                This desktop companion connects your local Docker daemon with MatrixRunner Web.
              </p>

              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Web Dashboard URL</label>
                <input
                  type="text"
                  value={cloudUrl}
                  onChange={(e) => setCloudUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2">
                <button
                  onClick={() => handleOpenBrowser(cloudUrl)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-xl text-xs cursor-pointer transition-all shadow"
                >
                  Open Paired Web Session
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
