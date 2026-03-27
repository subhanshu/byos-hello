'use client';

import { useEffect, useState, useCallback } from 'react';

interface HelloData {
  message: string;
  timestamp: string;
  hostname: string;
  nodeVersion: string;
  environment: string;
  appName: string;
}

interface DbStatus {
  ok: boolean;
  latencyMs: number;
  error?: string;
  visits: number;
  databaseUrl: string | null;
}

interface EnvVar { key: string; present: boolean; value: string | null; }
interface EnvCheck { vars: EnvVar[]; allPresent: boolean; }

type Status = 'loading' | 'ok' | 'error';

function StatusDot({ status }: { status: Status }) {
  const colors: Record<Status, string> = {
    loading: 'bg-yellow-400 animate-pulse',
    ok: 'bg-emerald-400',
    error: 'bg-red-500',
  };
  return <span className={`inline-block w-2.5 h-2.5 rounded-full ${colors[status]}`} />;
}

function Card({ title, status, children }: { title: string; status: Status; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-700 text-sm uppercase tracking-wider">{title}</h2>
        <StatusDot status={status} />
      </div>
      {children}
    </div>
  );
}

export default function Home() {
  const [hello, setHello] = useState<HelloData | null>(null);
  const [db, setDb] = useState<DbStatus | null>(null);
  const [env, setEnv] = useState<EnvCheck | null>(null);
  const [recording, setRecording] = useState(false);

  const load = useCallback(async () => {
    const [h, d, e] = await Promise.allSettled([
      fetch('/api/hello').then(r => r.json()),
      fetch('/api/db-status').then(r => r.json()),
      fetch('/api/env-check').then(r => r.json()),
    ]);
    if (h.status === 'fulfilled') setHello(h.value);
    if (d.status === 'fulfilled') setDb(d.value);
    if (e.status === 'fulfilled') setEnv(e.value);
  }, []);

  useEffect(() => { load(); }, [load]);

  const recordVisit = async () => {
    setRecording(true);
    await fetch('/api/db-status', { method: 'POST' });
    const d = await fetch('/api/db-status').then(r => r.json());
    setDb(d);
    setRecording(false);
  };

  const helloStatus: Status = !hello ? 'loading' : 'ok';
  const dbStatus: Status = !db ? 'loading' : db.ok ? 'ok' : 'error';
  const envStatus: Status = !env ? 'loading' : env.allPresent ? 'ok' : 'error';

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-1.5 rounded-full text-xs font-semibold mb-4 tracking-wide uppercase">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse inline-block" />
            Deployed via BYOS Panel
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {hello?.appName ?? 'BYOS Hello World'}
          </h1>
          <p className="text-gray-500 text-lg">
            Next.js · PostgreSQL · Environment Variables · Running on{' '}
            <code className="text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded text-sm">{hello?.hostname ?? '…'}</code>
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          {/* API Status */}
          <Card title="API Health" status={helloStatus}>
            {hello ? (
              <div className="space-y-2 text-sm">
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-700 font-medium">
                  {hello.message}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    ['Environment', hello.environment],
                    ['Node.js', hello.nodeVersion],
                    ['Time', new Date(hello.timestamp).toLocaleTimeString()],
                    ['Host', hello.hostname],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-gray-50 rounded-lg px-3 py-2">
                      <p className="text-xs text-gray-400">{k}</p>
                      <p className="font-mono text-xs text-gray-700 truncate">{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-20 bg-gray-50 rounded-lg animate-pulse" />
            )}
          </Card>

          {/* Database Status */}
          <Card title="Database" status={dbStatus}>
            {db ? (
              <div className="space-y-3 text-sm">
                {db.ok ? (
                  <>
                    <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg">
                      <p className="text-emerald-700 font-medium">Connected</p>
                      <p className="text-emerald-500 text-xs mt-0.5">Latency: {db.latencyMs}ms</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg px-3 py-2">
                      <p className="text-xs text-gray-400">Connection String</p>
                      <p className="font-mono text-xs text-gray-600 truncate">{db.databaseUrl}</p>
                    </div>
                    <div className="flex items-center justify-between bg-blue-50 rounded-lg px-3 py-2">
                      <div>
                        <p className="text-xs text-gray-400">Total Visits Recorded</p>
                        <p className="text-2xl font-bold text-blue-600">{db.visits}</p>
                      </div>
                      <button
                        onClick={recordVisit}
                        disabled={recording}
                        className="px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                      >
                        {recording ? 'Recording…' : 'Record Visit'}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="p-3 bg-red-50 border border-red-100 rounded-lg">
                    <p className="text-red-700 font-medium">Disconnected</p>
                    <p className="text-red-500 text-xs mt-1 font-mono break-all">{db.error || 'DATABASE_URL not configured'}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-24 bg-gray-50 rounded-lg animate-pulse" />
            )}
          </Card>
        </div>

        {/* Environment Variables */}
        <Card title="Environment Variables" status={envStatus}>
          {env ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              {env.vars.map((v) => (
                <div
                  key={v.key}
                  className={`rounded-lg px-3 py-2.5 border ${v.present ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}
                >
                  <p className="text-xs text-gray-400 mb-0.5">{v.key}</p>
                  <p className={`font-mono text-xs font-medium truncate ${v.present ? 'text-emerald-700' : 'text-red-600'}`}>
                    {v.value ?? '⚠ not set'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-16 bg-gray-50 rounded-lg animate-pulse" />
          )}
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-xs text-gray-400">
          Deployed and managed by{' '}
          <a href="#" className="text-blue-500 hover:underline font-medium">BYOS Panel</a>
          {' '}· Refresh{' '}
          <button onClick={load} className="text-blue-500 hover:underline">to reload status</button>
        </div>
      </div>
    </main>
  );
}
