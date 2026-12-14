import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Timer, Plus, Minus } from 'lucide-react';

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [0, 0.22].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.18, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.18);
    });
  } catch {
    // Ignore audio context blocks
  }
}

export default function RestTimer({ defaultSeconds = 90 }) {
  const [secondsLeft, setSecondsLeft] = useState(defaultSeconds);
  const [totalSeconds, setTotalSeconds] = useState(defaultSeconds);
  const [running, setRunning] = useState(false);
  const beepedRef = useRef(false);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (!beepedRef.current) {
            beepedRef.current = true;
            playBeep();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  function startPreset(sec) {
    beepedRef.current = false;
    setTotalSeconds(sec);
    setSecondsLeft(sec);
    setRunning(true);
  }

  function adjust(delta) {
    setSecondsLeft((s) => Math.max(0, s + delta));
    setTotalSeconds((t) => Math.max(15, t + delta));
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const pct = totalSeconds > 0 ? Math.round((secondsLeft / totalSeconds) * 100) : 0;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <Timer className="w-5 h-5" />
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
            Descanso
          </div>
          <div className="text-xl font-mono font-bold tabular-nums text-slate-100">
            {mins}:{String(secs).padStart(2, '0')}
          </div>
        </div>
        <div className="hidden sm:block w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {[45, 60, 90, 120].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => startPreset(preset)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            {preset}s
          </button>
        ))}

        <button
          type="button"
          onClick={() => adjust(-15)}
          title="-15 segundos"
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => adjust(15)}
          title="+15 segundos"
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => {
            if (secondsLeft === 0) {
              startPreset(totalSeconds || 90);
            } else {
              beepedRef.current = false;
              setRunning((r) => !r);
            }
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
            running
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
          }`}
        >
          {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {running ? 'Pausar' : 'Iniciar'}
        </button>

        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(totalSeconds || 90);
          }}
          title="Reiniciar"
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
