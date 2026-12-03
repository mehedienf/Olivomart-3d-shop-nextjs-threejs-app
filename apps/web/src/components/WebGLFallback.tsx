'use client';

import { AlertTriangle } from 'lucide-react';

interface WebGLFallbackProps {
  reason?: string;
}

export function WebGLFallback({ reason }: WebGLFallbackProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
      <div className="max-w-md rounded-3xl border border-amber-500/30 bg-slate-900 p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-bold">3D Graphics Unavailable</h1>
        <p className="mt-2 text-sm text-slate-300">
          Your browser or device does not currently have WebGL enabled, which is required for the
          interactive 3D supermarket experience.
        </p>
        {reason ? (
          <p className="mt-3 rounded-xl bg-slate-950 px-3 py-2 font-mono text-xs text-slate-400">
            {reason}
          </p>
        ) : null}
        <p className="mt-4 text-xs text-slate-400">
          Try enabling hardware acceleration in your browser settings or switching to a modern
          desktop/mobile browser. Traditional 2D catalog browsing will be integrated here in Phase 5.
        </p>
      </div>
    </div>
  );
}
