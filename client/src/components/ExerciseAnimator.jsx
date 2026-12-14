import { useEffect, useState } from 'react';
import { Play, Pause, Copy, Check, Watch, ExternalLink } from 'lucide-react';

/**
 * Biomechanical keyframe poses for smooth interpolation:
 * Coordinate space: viewBox 0 0 240 160, floor around y=132, bar around y=24.
 * Each pose defines joints: head [x,y], sh (shoulder), el (elbow), wr (wrist),
 * hip, knee, ankle, plus optional barY/prop type.
 */
const POSES = {
  pushup: {
    prop: 'floor',
    a: { head: [188, 72], sh: [168, 82], el: [166, 106], wr: [168, 130], hip: [112, 96], knee: [66, 112], ankle: [26, 130] },
    b: { head: [194, 108], sh: [172, 116], el: [152, 108], wr: [168, 130], hip: [114, 118], knee: [68, 124], ankle: [26, 130] }
  },
  incline_pushup: {
    prop: 'bench_right',
    a: { head: [188, 44], sh: [168, 56], el: [168, 76], wr: [174, 94], hip: [112, 86], knee: [68, 108], ankle: [28, 130] },
    b: { head: [196, 68], sh: [176, 78], el: [156, 84], wr: [174, 94], hip: [116, 98], knee: [70, 114], ankle: [28, 130] }
  },
  diamond_pushup: {
    prop: 'floor',
    a: { head: [188, 70], sh: [166, 80], el: [164, 106], wr: [162, 130], hip: [110, 95], knee: [66, 112], ankle: [26, 130] },
    b: { head: [194, 106], sh: [170, 116], el: [146, 108], wr: [162, 130], hip: [112, 118], knee: [66, 124], ankle: [26, 130] }
  },
  dips: {
    prop: 'parallel_bars',
    a: { head: [120, 28], sh: [120, 44], el: [120, 68], wr: [120, 90], hip: [118, 92], knee: [114, 118], ankle: [106, 132] },
    b: { head: [124, 56], sh: [122, 72], el: [102, 86], wr: [120, 90], hip: [116, 114], knee: [108, 128], ankle: [96, 136] }
  },
  pike_pushup: {
    prop: 'floor',
    a: { head: [154, 92], sh: [146, 80], el: [152, 104], wr: [162, 130], hip: [102, 42], knee: [66, 86], ankle: [38, 130] },
    b: { head: [174, 122], sh: [158, 108], el: [142, 116], wr: [162, 130], hip: [106, 52], knee: [68, 92], ankle: [38, 130] }
  },
  dead_hang: {
    prop: 'high_bar',
    a: { head: [120, 68], sh: [120, 56], el: [120, 40], wr: [120, 24], hip: [120, 94], knee: [120, 122], ankle: [120, 146] },
    b: { head: [120, 71], sh: [120, 58], el: [120, 41], wr: [120, 24], hip: [120, 96], knee: [120, 124], ankle: [120, 148] }
  },
  scapular_pull: {
    prop: 'high_bar',
    a: { head: [120, 70], sh: [120, 58], el: [120, 41], wr: [120, 24], hip: [120, 96], knee: [120, 124], ankle: [120, 148] },
    b: { head: [120, 56], sh: [120, 66], el: [120, 44], wr: [120, 24], hip: [120, 86], knee: [120, 114], ankle: [120, 140] }
  },
  inverted_row: {
    prop: 'mid_bar',
    a: { head: [166, 106], sh: [150, 108], el: [148, 86], wr: [146, 66], hip: [100, 116], knee: [62, 124], ankle: [26, 130] },
    b: { head: [168, 66], sh: [150, 74], el: [130, 88], wr: [146, 66], hip: [104, 96], knee: [64, 114], ankle: [26, 130] }
  },
  pullup: {
    prop: 'high_bar',
    a: { head: [120, 68], sh: [120, 56], el: [120, 40], wr: [120, 24], hip: [120, 94], knee: [120, 122], ankle: [120, 146] },
    b: { head: [120, 20], sh: [120, 38], el: [96, 46], wr: [120, 24], hip: [120, 76], knee: [120, 104], ankle: [120, 130] }
  },
  plank: {
    prop: 'floor',
    a: { head: [192, 92], sh: [170, 98], el: [170, 126], wr: [184, 128], hip: [112, 104], knee: [68, 116], ankle: [28, 130] },
    b: { head: [192, 90], sh: [170, 96], el: [170, 126], wr: [184, 128], hip: [112, 102], knee: [68, 115], ankle: [28, 130] }
  },
  hollow_hold: {
    prop: 'floor',
    a: { head: [182, 110], sh: [164, 120], el: [188, 114], wr: [208, 108], hip: [118, 128], knee: [74, 120], ankle: [34, 106] },
    b: { head: [182, 104], sh: [164, 116], el: [190, 108], wr: [212, 100], hip: [118, 128], knee: [74, 116], ankle: [34, 98] }
  },
  hanging_raise: {
    prop: 'high_bar',
    a: { head: [120, 66], sh: [120, 54], el: [120, 38], wr: [120, 24], hip: [120, 92], knee: [120, 122], ankle: [120, 146] },
    b: { head: [116, 66], sh: [118, 54], el: [120, 38], wr: [120, 24], hip: [124, 90], knee: [154, 76], ankle: [148, 106] }
  },
  lsit: {
    prop: 'parallel_bars',
    a: { head: [110, 48], sh: [110, 64], el: [110, 82], wr: [110, 100], hip: [112, 102], knee: [132, 94], ankle: [138, 114] },
    b: { head: [110, 46], sh: [110, 62], el: [110, 80], wr: [110, 100], hip: [112, 100], knee: [148, 100], ankle: [184, 100] }
  },
  squat: {
    prop: 'floor',
    a: { head: [120, 28], sh: [120, 44], el: [136, 62], wr: [148, 56], hip: [118, 80], knee: [122, 106], ankle: [118, 132] },
    b: { head: [128, 60], sh: [122, 74], el: [142, 86], wr: [156, 76], hip: [96, 104], knee: [134, 104], ankle: [118, 132] }
  },
  lunge: {
    prop: 'bench_left',
    a: { head: [132, 28], sh: [130, 44], el: [134, 68], wr: [136, 82], hip: [128, 78], knee: [142, 104], ankle: [144, 132] },
    b: { head: [134, 54], sh: [132, 68], el: [136, 90], wr: [138, 102], hip: [126, 98], knee: [154, 104], ankle: [144, 132] }
  },
  pistol_squat: {
    prop: 'floor',
    a: { head: [116, 28], sh: [116, 44], el: [138, 52], wr: [158, 54], hip: [114, 80], knee: [116, 106], ankle: [114, 132] },
    b: { head: [124, 68], sh: [116, 82], el: [142, 84], wr: [166, 84], hip: [90, 110], knee: [126, 110], ankle: [114, 132] }
  },
  bench_press: {
    prop: 'bench_flat',
    a: { head: [66, 90], sh: [84, 96], el: [88, 72], wr: [90, 48], hip: [136, 98], knee: [170, 102], ankle: [176, 130] },
    b: { head: [66, 90], sh: [84, 96], el: [86, 110], wr: [90, 82], hip: [136, 98], knee: [170, 102], ankle: [176, 130] }
  },
  chest_fly: {
    prop: 'seat_upright',
    a: { head: [116, 36], sh: [116, 52], el: [88, 58], wr: [76, 54], hip: [116, 92], knee: [146, 96], ankle: [148, 130] },
    b: { head: [116, 36], sh: [116, 52], el: [132, 56], wr: [148, 52], hip: [116, 92], knee: [146, 96], ankle: [148, 130] }
  },
  lateral_raise: {
    prop: 'floor',
    a: { head: [120, 28], sh: [120, 44], el: [136, 66], wr: [138, 86], hip: [120, 82], knee: [120, 108], ankle: [120, 132] },
    b: { head: [120, 28], sh: [120, 44], el: [148, 44], wr: [172, 46], hip: [120, 82], knee: [120, 108], ankle: [120, 132] }
  },
  triceps_pushdown: {
    prop: 'cable_top',
    a: { head: [104, 30], sh: [106, 46], el: [114, 68], wr: [128, 54], hip: [104, 82], knee: [106, 108], ankle: [104, 132] },
    b: { head: [104, 30], sh: [106, 46], el: [114, 68], wr: [122, 92], hip: [104, 82], knee: [106, 108], ankle: [104, 132] }
  },
  lat_pulldown: {
    prop: 'seat_pulldown',
    a: { head: [116, 44], sh: [116, 60], el: [118, 40], wr: [120, 22], hip: [116, 96], knee: [146, 98], ankle: [148, 130] },
    b: { head: [116, 46], sh: [116, 62], el: [102, 74], wr: [118, 58], hip: [116, 96], knee: [146, 98], ankle: [148, 130] }
  },
  cable_row: {
    prop: 'floor',
    a: { head: [100, 56], sh: [104, 72], el: [128, 78], wr: [152, 82], hip: [96, 112], knee: [132, 116], ankle: [168, 122] },
    b: { head: [90, 54], sh: [94, 70], el: [78, 86], wr: [104, 86], hip: [96, 112], knee: [132, 116], ankle: [168, 122] }
  },
  bicep_curl: {
    prop: 'floor',
    a: { head: [116, 28], sh: [116, 44], el: [120, 68], wr: [124, 90], hip: [116, 82], knee: [116, 108], ankle: [116, 132] },
    b: { head: [116, 28], sh: [116, 44], el: [122, 68], wr: [134, 46], hip: [116, 82], knee: [116, 108], ankle: [116, 132] }
  },
  leg_press: {
    prop: 'leg_press_sled',
    a: { head: [66, 82], sh: [80, 96], el: [90, 112], wr: [104, 114], hip: [110, 114], knee: [144, 86], ankle: [176, 62] },
    b: { head: [66, 82], sh: [80, 96], el: [90, 112], wr: [104, 114], hip: [110, 114], knee: [124, 68], ankle: [158, 70] }
  },
  rdl: {
    prop: 'floor',
    a: { head: [118, 28], sh: [118, 44], el: [122, 68], wr: [126, 88], hip: [116, 80], knee: [118, 106], ankle: [118, 132] },
    b: { head: [152, 60], sh: [140, 72], el: [142, 92], wr: [142, 110], hip: [96, 82], knee: [114, 108], ankle: [118, 132] }
  },
  treadmill: {
    prop: 'treadmill',
    a: { head: [124, 28], sh: [120, 44], el: [132, 60], wr: [144, 54], hip: [116, 78], knee: [134, 100], ankle: [126, 122] },
    b: { head: [126, 26], sh: [122, 42], el: [110, 58], wr: [122, 64], hip: [118, 76], knee: [104, 100], ankle: [94, 120] }
  },
  stair_climber: {
    prop: 'stairs',
    a: { head: [124, 24], sh: [120, 40], el: [136, 52], wr: [152, 50], hip: [116, 74], knee: [136, 92], ankle: [134, 114] },
    b: { head: [124, 20], sh: [120, 36], el: [134, 48], wr: [152, 48], hip: [118, 70], knee: [112, 98], ankle: [112, 124] }
  },
  hiit: {
    prop: 'floor',
    a: { head: [120, 26], sh: [120, 42], el: [104, 58], wr: [96, 76], hip: [120, 78], knee: [114, 106], ankle: [112, 132] },
    b: { head: [120, 18], sh: [120, 34], el: [90, 24], wr: [74, 14], hip: [120, 70], knee: [136, 96], ankle: [146, 122] }
  }
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function interpJoint(p1, p2, t) {
  return [lerp(p1[0], p2[0], t), lerp(p1[1], p2[1], t)];
}

export default function ExerciseAnimator({
  animationKey = 'pushup',
  name,
  garminName,
  muscleGroup,
  customMediaUrl,
  compact = false
}) {
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!playing || customMediaUrl) return undefined;
    let rafId;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = (now - start) / 1000;
      // Smooth 0 -> 1 -> 0 sine cycle every 2.2 seconds
      const t = (Math.sin(elapsed * Math.PI * 0.9 - Math.PI / 2) + 1) / 2;
      setPhase(t);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, animationKey, customMediaUrl]);

  const poseDef = POSES[animationKey] || POSES.pushup;
  const pose = {
    head: interpJoint(poseDef.a.head, poseDef.b.head, phase),
    sh: interpJoint(poseDef.a.sh, poseDef.b.sh, phase),
    el: interpJoint(poseDef.a.el, poseDef.b.el, phase),
    wr: interpJoint(poseDef.a.wr, poseDef.b.wr, phase),
    hip: interpJoint(poseDef.a.hip, poseDef.b.hip, phase),
    knee: interpJoint(poseDef.a.knee, poseDef.b.knee, phase),
    ankle: interpJoint(poseDef.a.ankle, poseDef.b.ankle, phase)
  };

  async function copyGarmin() {
    if (!garminName) return;
    try {
      await navigator.clipboard.writeText(garminName);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="bg-slate-950/90 border border-slate-800 rounded-xl overflow-hidden">
      <div className="relative flex items-center justify-center bg-gradient-to-b from-slate-900 to-slate-950 p-2">
        {customMediaUrl ? (
          <img
            src={customMediaUrl}
            alt={name || 'Ejercicio'}
            className={`${compact ? 'h-32' : 'h-44'} w-full object-contain rounded-lg`}
          />
        ) : (
          <svg
            viewBox="0 0 240 154"
            className={`${compact ? 'h-28' : 'h-40'} w-full max-w-[280px]`}
            aria-label={`Animación de ${name || animationKey}`}
          >
            {/* Subtle grid lines */}
            <line x1="12" y1="132" x2="228" y2="132" stroke="#334155" strokeWidth="2" strokeDasharray="4 4" />

            {/* Props depending on exercise */}
            {poseDef.prop === 'bench_right' && (
              <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
                <line x1="160" y1="96" x2="210" y2="96" />
                <line x1="196" y1="96" x2="196" y2="132" />
              </g>
            )}
            {poseDef.prop === 'bench_left' && (
              <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
                <line x1="40" y1="100" x2="86" y2="100" />
                <line x1="56" y1="100" x2="56" y2="132" />
              </g>
            )}
            {poseDef.prop === 'bench_flat' && (
              <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
                <line x1="56" y1="102" x2="152" y2="102" />
                <line x1="72" y1="102" x2="72" y2="132" />
                <line x1="138" y1="102" x2="138" y2="132" />
                <circle cx={pose.wr[0]} cy={pose.wr[1]} r="6" fill="#38bdf8" stroke="none" opacity="0.85" />
              </g>
            )}
            {poseDef.prop === 'seat_upright' && (
              <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
                <line x1="104" y1="38" x2="104" y2="98" />
                <line x1="104" y1="98" x2="140" y2="98" />
                <line x1="116" y1="98" x2="116" y2="132" />
              </g>
            )}
            {poseDef.prop === 'seat_pulldown' && (
              <g stroke="#475569" strokeWidth="3" strokeLinecap="round">
                <line x1="96" y1="16" x2="144" y2="16" stroke="#64748b" />
                <line x1="120" y1="16" x2={pose.wr[0]} cy={pose.wr[1]} y2={pose.wr[1]} stroke="#38bdf8" strokeWidth="2" />
                <line x1="102" y1="102" x2="140" y2="102" strokeWidth="4" />
                <line x1="116" y1="102" x2="116" y2="132" strokeWidth="4" />
              </g>
            )}
            {poseDef.prop === 'cable_top' && (
              <g>
                <line x1="156" y1="14" x2="156" y2="132" stroke="#334155" strokeWidth="4" />
                <line x1="156" y1="18" x2={pose.wr[0]} y2={pose.wr[1]} stroke="#38bdf8" strokeWidth="2" />
              </g>
            )}
            {poseDef.prop === 'high_bar' && (
              <g>
                <line x1="48" y1="22" x2="192" y2="22" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
                <line x1="56" y1="22" x2="56" y2="132" stroke="#334155" strokeWidth="3" />
                <line x1="184" y1="22" x2="184" y2="132" stroke="#334155" strokeWidth="3" />
              </g>
            )}
            {poseDef.prop === 'mid_bar' && (
              <g>
                <line x1="104" y1="66" x2="188" y2="66" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
                <line x1="180" y1="66" x2="180" y2="132" stroke="#334155" strokeWidth="3" />
              </g>
            )}
            {poseDef.prop === 'parallel_bars' && (
              <g>
                <line x1="76" y1="100" x2="164" y2="100" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
                <line x1="88" y1="100" x2="88" y2="132" stroke="#334155" strokeWidth="3" />
                <line x1="152" y1="100" x2="152" y2="132" stroke="#334155" strokeWidth="3" />
              </g>
            )}
            {poseDef.prop === 'leg_press_sled' && (
              <g>
                <line x1="56" y1="78" x2="86" y2="116" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
                <line x1="86" y1="116" x2="124" y2="116" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
                <line
                  x1={pose.ankle[0] + 4}
                  y1={pose.ankle[1] - 18}
                  x2={pose.ankle[0] + 12}
                  y2={pose.ankle[1] + 12}
                  stroke="#38bdf8"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </g>
            )}
            {poseDef.prop === 'treadmill' && (
              <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
                <line x1="78" y1="128" x2="162" y2="118" />
                <line x1="156" y1="118" x2="152" y2="54" />
                <line x1="144" y1="54" x2="160" y2="54" />
              </g>
            )}
            {poseDef.prop === 'stairs' && (
              <g stroke="#475569" strokeWidth="3" fill="none">
                <polyline points="84,132 106,132 106,118 128,118 128,104 150,104 150,90" />
                <line x1="152" y1="48" x2="152" y2="132" strokeWidth="4" />
              </g>
            )}

            {/* Back leg / support leg for lunge or pistol */}
            {animationKey === 'lunge' && (
              <polyline
                points={`${pose.hip[0]},${pose.hip[1]} 90,${lerp(112, 124, phase)} 66,100`}
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.55"
              />
            )}
            {animationKey === 'pistol_squat' && (
              <polyline
                points={`${pose.hip[0]},${pose.hip[1]} ${lerp(136, 140, phase)},${lerp(96, 108, phase)} ${lerp(166, 178, phase)},${lerp(106, 114, phase)}`}
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.6"
              />
            )}

            {/* Primary athletic silhouette */}
            {/* Legs */}
            <polyline
              points={`${pose.hip[0]},${pose.hip[1]} ${pose.knee[0]},${pose.knee[1]} ${pose.ankle[0]},${pose.ankle[1]}`}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Torso */}
            <line
              x1={pose.hip[0]}
              y1={pose.hip[1]}
              x2={pose.sh[0]}
              y2={pose.sh[1]}
              stroke="#10b981"
              strokeWidth="7"
              strokeLinecap="round"
            />
            {/* Arm */}
            <polyline
              points={`${pose.sh[0]},${pose.sh[1]} ${pose.el[0]},${pose.el[1]} ${pose.wr[0]},${pose.wr[1]}`}
              fill="none"
              stroke="#34d399"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Head */}
            <circle cx={pose.head[0]} cy={pose.head[1]} r="9" fill="var(--color-slate-100)" stroke="#10b981" strokeWidth="2.5" />
            {/* Joint highlight dots */}
            <circle cx={pose.sh[0]} cy={pose.sh[1]} r="3.5" fill="#fbbf24" />
            <circle cx={pose.hip[0]} cy={pose.hip[1]} r="3.5" fill="#fbbf24" />
          </svg>
        )}

        {!customMediaUrl && (
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            title={playing ? 'Pausar animación' : 'Reproducir animación'}
            className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-slate-900/85 hover:bg-slate-800 border border-slate-700 text-slate-300"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
        )}

        {muscleGroup && (
          <span className="absolute top-2 left-2 text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
            {muscleGroup}
          </span>
        )}
      </div>

      {garminName && (
        <div className="px-3 py-2 bg-slate-900/80 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400 truncate">
            <Watch className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>Garmin:</span>
            <span className="font-mono text-slate-200 truncate">{garminName}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={copyGarmin}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center gap-1 border border-slate-700"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                `${garminName} exercise form`
              )}`}
              target="_blank"
              rel="noreferrer"
              title="Buscar video de técnica"
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700"
            >
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
