import { useEffect, useState } from 'react';
import { Play, Pause, Copy, Check, Watch, ExternalLink } from 'lucide-react';
import { SIDE_POSES, FRONT_POSES } from '../utils/exerciseAnimations.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function interpJoint(p1, p2, t) {
  return [lerp(p1[0], p2[0], t), lerp(p1[1], p2[1], t)];
}

function interpPoseMap(poseA, poseB, t) {
  const out = {};
  for (const key of Object.keys(poseA)) {
    out[key] = interpJoint(poseA[key], poseB[key], t);
  }
  return out;
}

function SideProps({ prop, pose, phase }) {
  return (
    <>
      {prop === 'bench_right' && (
        <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
          <line x1="160" y1="96" x2="210" y2="96" />
          <line x1="196" y1="96" x2="196" y2="132" />
        </g>
      )}
      {prop === 'bench_left' && (
        <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
          <line x1="40" y1="100" x2="86" y2="100" />
          <line x1="56" y1="100" x2="56" y2="132" />
        </g>
      )}
      {(prop === 'bench_flat' || prop === 'bench_flat_db') && (
        <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
          <line x1="56" y1="102" x2="152" y2="102" />
          <line x1="72" y1="102" x2="72" y2="132" />
          <line x1="138" y1="102" x2="138" y2="132" />
          {prop === 'bench_flat' ? (
            <circle cx={pose.wr[0]} cy={pose.wr[1]} r="6" fill="#38bdf8" stroke="none" opacity="0.85" />
          ) : (
            <rect x={pose.wr[0] - 8} y={pose.wr[1] - 4} width="16" height="8" rx="3" fill="#38bdf8" stroke="none" />
          )}
        </g>
      )}
      {(prop === 'incline_bench_bar' || prop === 'incline_bench_db' || prop === 'incline_bench_curl') && (
        <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
          <line x1="72" y1="54" x2="112" y2="108" />
          <line x1="112" y1="108" x2="146" y2="108" />
          <line x1="92" y1="84" x2="92" y2="132" />
          <line x1="136" y1="108" x2="136" y2="132" />
          {prop === 'incline_bench_bar' && (
            <>
              <line x1="98" y1="14" x2="98" y2="132" stroke="#334155" strokeWidth="2.5" />
              <circle cx={pose.wr[0]} cy={pose.wr[1]} r="6" fill="#38bdf8" stroke="none" />
            </>
          )}
          {(prop === 'incline_bench_db' || prop === 'incline_bench_curl') && (
            <rect x={pose.wr[0] - 7} y={pose.wr[1] - 4} width="14" height="8" rx="3" fill="#38bdf8" stroke="none" />
          )}
        </g>
      )}
      {(prop === 'seat_upright' || prop === 'seat_upright_bar') && (
        <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
          <line x1="104" y1="38" x2="104" y2="98" />
          <line x1="104" y1="98" x2="140" y2="98" />
          <line x1="116" y1="98" x2="116" y2="132" />
          {prop === 'seat_upright_bar' && (
            <>
              <line x1="116" y1="10" x2="116" y2="132" stroke="#334155" strokeWidth="2" />
              <circle cx={pose.wr[0]} cy={pose.wr[1]} r="6" fill="#38bdf8" stroke="none" />
            </>
          )}
        </g>
      )}
      {(prop === 'seat_leg_ext' || prop === 'seat_leg_curl') && (
        <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
          <line x1="94" y1="38" x2="94" y2="96" />
          <line x1="94" y1="96" x2="138" y2="96" />
          <line x1="112" y1="96" x2="112" y2="132" />
          {prop === 'seat_leg_curl' && (
            <circle cx="142" cy="84" r="5" fill="#64748b" stroke="none" />
          )}
          <line x1="138" y1="92" x2={pose.ankle[0]} y2={pose.ankle[1]} stroke="#64748b" strokeWidth="2.5" />
          <circle cx={pose.ankle[0]} cy={pose.ankle[1]} r="5.5" fill="#38bdf8" stroke="none" />
        </g>
      )}
      {prop === 'prone_bench' && (
        <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
          <line x1="68" y1="98" x2="164" y2="98" />
          <line x1="82" y1="98" x2="82" y2="132" />
          <line x1="150" y1="98" x2="150" y2="132" />
          <line x1="162" y1="98" x2={pose.ankle[0]} y2={pose.ankle[1]} stroke="#64748b" strokeWidth="2.5" />
          <circle cx={pose.ankle[0]} cy={pose.ankle[1]} r="5" fill="#38bdf8" stroke="none" />
        </g>
      )}
      {prop === 'trx_straps_low' && (
        <g>
          <line x1="196" y1="10" x2={pose.ankle[0]} y2={pose.ankle[1]} stroke="#fbbf24" strokeWidth="2.5" />
          <circle cx={pose.ankle[0]} cy={pose.ankle[1]} r="4" fill="#fbbf24" />
        </g>
      )}
      {prop === 'trx_straps_high' && (
        <g>
          <line x1="184" y1="10" x2={pose.wr[0]} y2={pose.wr[1]} stroke="#fbbf24" strokeWidth="2.5" />
          <circle cx={pose.wr[0]} cy={pose.wr[1]} r="4" fill="#fbbf24" />
        </g>
      )}
      {prop === 'seat_pulldown' && (
        <g stroke="#475569" strokeWidth="3" strokeLinecap="round">
          <line x1="96" y1="16" x2="144" y2="16" stroke="#64748b" />
          <line x1="120" y1="16" x2={pose.wr[0]} y2={pose.wr[1]} stroke="#38bdf8" strokeWidth="2" />
          <line x1="102" y1="102" x2="140" y2="102" strokeWidth="4" />
          <line x1="116" y1="102" x2="116" y2="132" strokeWidth="4" />
        </g>
      )}
      {(prop === 'cable_top' || prop === 'cable_high_face' || prop === 'cable_high_straight') && (
        <g>
          <line x1="186" y1="14" x2="186" y2="132" stroke="#334155" strokeWidth="4" />
          <line
            x1="186"
            y1={prop === 'cable_high_face' ? 32 : 18}
            x2={pose.wr[0]}
            y2={pose.wr[1]}
            stroke="#38bdf8"
            strokeWidth="2.2"
          />
          <circle cx={pose.wr[0]} cy={pose.wr[1]} r="4" fill="#38bdf8" />
        </g>
      )}
      {prop === 'cable_behind' && (
        <g>
          <line x1="68" y1="14" x2="68" y2="132" stroke="#334155" strokeWidth="4" />
          <line x1="68" y1="36" x2={pose.wr[0]} y2={pose.wr[1]} stroke="#38bdf8" strokeWidth="2.2" />
          <circle cx={pose.wr[0]} cy={pose.wr[1]} r="4" fill="#38bdf8" />
        </g>
      )}
      {prop === 'cables_wide_side' && (
        <g>
          <line x1="56" y1="18" x2="56" y2="132" stroke="#334155" strokeWidth="3.5" />
          <line x1="56" y1="46" x2={pose.wr[0]} y2={pose.wr[1]} stroke="#38bdf8" strokeWidth="2" />
        </g>
      )}
      {prop === 'band_side' && (
        <g>
          <line x1="58" y1="14" x2="58" y2="132" stroke="#334155" strokeWidth="4" />
          <line x1="58" y1="60" x2={pose.wr[0]} y2={pose.wr[1]} stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="4 2" />
        </g>
      )}
      {(prop === 'smith_rails_row' || prop === 'smith_rails_squat') && (
        <g>
          <line x1={prop === 'smith_rails_row' ? 135 : 115} y1="14" x2={prop === 'smith_rails_row' ? 135 : 115} y2="132" stroke="#334155" strokeWidth="3" />
          <circle cx={pose.wr[0]} cy={pose.wr[1]} r="6.5" fill="#38bdf8" />
        </g>
      )}
      {prop === 'high_bar' && (
        <g>
          <line x1="48" y1="22" x2="192" y2="22" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="56" y1="22" x2="56" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="184" y1="22" x2="184" y2="132" stroke="#334155" strokeWidth="3" />
        </g>
      )}
      {prop === 'mid_bar' && (
        <g>
          <line x1="104" y1="66" x2="188" y2="66" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="180" y1="66" x2="180" y2="132" stroke="#334155" strokeWidth="3" />
        </g>
      )}
      {prop === 'parallel_bars' && (
        <g>
          <line x1="76" y1="100" x2="164" y2="100" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="88" y1="100" x2="88" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="152" y1="100" x2="152" y2="132" stroke="#334155" strokeWidth="3" />
        </g>
      )}
      {prop === 'assisted_platform' && (
        <g>
          <line x1="76" y1="86" x2="164" y2="86" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="88" y1="86" x2="88" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="152" y1="86" x2="152" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="112" y1={pose.knee[1] + 4} x2="140" y2={pose.knee[1] + 4} stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
      {prop === 'assisted_bar_pad' && (
        <g>
          <line x1="48" y1="22" x2="192" y2="22" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="56" y1="22" x2="56" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="184" y1="22" x2="184" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="114" y1={pose.knee[1] + 4} x2="144" y2={pose.knee[1] + 4} stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
      {prop === 'captains_chair' && (
        <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
          <line x1="100" y1="36" x2="100" y2="132" />
          <line x1="100" y1="70" x2="142" y2="70" stroke="#64748b" strokeWidth="5" />
          <line x1="138" y1="70" x2="138" y2="132" stroke="#334155" strokeWidth="3" />
        </g>
      )}
      {prop === 'roman_chair' && (
        <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
          <line x1="58" y1="132" x2="112" y2="76" />
          <line x1="100" y1="72" x2="116" y2="76" stroke="#64748b" strokeWidth="6" />
          <line x1="106" y1="84" x2="106" y2="132" />
        </g>
      )}
      {prop === 'decline_bench' && (
        <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
          <line x1="60" y1="112" x2="162" y2="86" />
          <line x1="154" y1="88" x2="154" y2="132" />
          <circle cx="164" cy="70" r="4.5" fill="#64748b" stroke="none" />
        </g>
      )}
      {prop === 'glute_machine' && (
        <g>
          <line x1="146" y1="54" x2="166" y2="60" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
          <line x1="160" y1="60" x2="160" y2="132" stroke="#475569" strokeWidth="4" />
          <line x1="94" y1="88" x2="94" y2="132" stroke="#334155" strokeWidth="3" />
          <circle cx={pose.ankle[0]} cy={pose.ankle[1]} r="5" fill="#38bdf8" />
        </g>
      )}
      {prop === 'ergometer' && (
        <g>
          <line x1="58" y1="124" x2="188" y2="124" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <line x1="178" y1="78" x2="178" y2="124" stroke="#475569" strokeWidth="4" />
          <line x1="178" y1="82" x2={pose.wr[0]} y2={pose.wr[1]} stroke="#38bdf8" strokeWidth="2.2" />
          <rect x={pose.hip[0] - 8} y="114" width="16" height="6" rx="2" fill="#64748b" />
        </g>
      )}
      {prop === 'battle_ropes' && (
        <path
          d={`M ${pose.wr[0]},${pose.wr[1]} Q ${lerp(156, 152, phase)},${lerp(90, 44, phase)} 180,${lerp(94, 118, phase)} T 222,126`}
          fill="none"
          stroke="#fbbf24"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}
      {prop === 'jump_rope_arc' && (
        <path
          d={`M ${pose.wr[0]},${pose.wr[1]} Q 120,${lerp(144, 4, phase)} ${pose.wr[0] - 12},${pose.wr[1] + 2}`}
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2.2"
          strokeDasharray="3 2"
        />
      )}
      {prop === 'leg_press_sled' && (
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
      {prop === 'treadmill' && (
        <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
          <line x1="78" y1="128" x2="162" y2="118" />
          <line x1="156" y1="118" x2="152" y2="54" />
          <line x1="144" y1="54" x2="160" y2="54" />
        </g>
      )}
      {prop === 'stairs' && (
        <g stroke="#475569" strokeWidth="3" fill="none">
          <polyline points="84,132 106,132 106,118 128,118 128,104 150,104 150,90" />
          <line x1="152" y1="48" x2="152" y2="132" strokeWidth="4" />
        </g>
      )}
    </>
  );
}

function FrontProps({ prop, p }) {
  return (
    <>
      {prop === 'high_bar' && (
        <g>
          <line x1="48" y1="22" x2="192" y2="22" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="56" y1="22" x2="56" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="184" y1="22" x2="184" y2="132" stroke="#334155" strokeWidth="3" />
        </g>
      )}
      {prop === 'mid_bar' && (
        <g>
          <line x1="56" y1="62" x2="184" y2="62" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="62" y1="62" x2="62" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="178" y1="62" x2="178" y2="132" stroke="#334155" strokeWidth="3" />
        </g>
      )}
      {(prop === 'parallel_bars' || prop === 'assisted_platform') && (
        <g>
          <line x1="76" y1="86" x2="96" y2="86" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="144" y1="86" x2="164" y2="86" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="86" y1="86" x2="86" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="154" y1="86" x2="154" y2="132" stroke="#334155" strokeWidth="3" />
          {prop === 'assisted_platform' && (
            <line x1="100" y1={p.lKnee[1] + 4} x2="140" y2={p.rKnee[1] + 4} stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
          )}
        </g>
      )}
      {prop === 'assisted_bar_pad' && (
        <g>
          <line x1="48" y1="22" x2="192" y2="22" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <line x1="56" y1="22" x2="56" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="184" y1="22" x2="184" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="100" y1={p.lKnee[1] + 4} x2="140" y2={p.rKnee[1] + 4} stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
      {prop === 'captains_chair' && (
        <g>
          <line x1="78" y1="68" x2="96" y2="68" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
          <line x1="144" y1="68" x2="162" y2="68" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
          <line x1="82" y1="68" x2="82" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="158" y1="68" x2="158" y2="132" stroke="#334155" strokeWidth="3" />
        </g>
      )}
      {(prop === 'bench_front' || prop === 'bench_front_bar' || prop === 'bench_front_db' || prop === 'incline_bench_bar' || prop === 'incline_bench_db') && (
        <g>
          <line x1="82" y1="98" x2="158" y2="98" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
          <line x1="94" y1="98" x2="94" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="146" y1="98" x2="146" y2="132" stroke="#334155" strokeWidth="3" />
          {(prop === 'bench_front_bar' || prop === 'incline_bench_bar') && (
            <line x1={p.lWr[0] - 14} y1={p.lWr[1]} x2={p.rWr[0] + 14} y2={p.rWr[1]} stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
          )}
          {(prop === 'bench_front_db' || prop === 'incline_bench_db') && (
            <g fill="#38bdf8">
              <rect x={p.lWr[0] - 6} y={p.lWr[1] - 3} width="12" height="6" rx="2" />
              <rect x={p.rWr[0] - 6} y={p.rWr[1] - 3} width="12" height="6" rx="2" />
            </g>
          )}
        </g>
      )}
      {prop === 'seat_upright_bar' && (
        <g>
          <line x1="66" y1="14" x2="66" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="174" y1="14" x2="174" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1={p.lWr[0] - 10} y1={p.lWr[1]} x2={p.rWr[0] + 10} y2={p.rWr[1]} stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}
      {(prop === 'smith_rails_row' || prop === 'smith_rails_squat') && (
        <g>
          <line x1="66" y1="14" x2="66" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="174" y1="14" x2="174" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1={p.lWr[0] - 12} y1={p.lWr[1]} x2={p.rWr[0] + 12} y2={p.rWr[1]} stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}
      {prop === 'seat_leg_front' && (
        <g>
          <line x1="92" y1="90" x2="148" y2="90" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
          <line x1={p.lAnk[0] - 10} y1={p.lAnk[1]} x2={p.rAnk[0] + 10} y2={p.rAnk[1]} stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {prop === 'trx_straps_high' && (
        <g>
          <line x1="100" y1="8" x2={p.lWr[0]} y2={p.lWr[1]} stroke="#fbbf24" strokeWidth="2" />
          <line x1="140" y1="8" x2={p.rWr[0]} y2={p.rWr[1]} stroke="#fbbf24" strokeWidth="2" />
        </g>
      )}
      {prop === 'trx_straps_low_front' && (
        <g>
          <line x1="104" y1="8" x2={p.lAnk[0]} y2={p.lAnk[1]} stroke="#fbbf24" strokeWidth="2" />
          <line x1="136" y1="8" x2={p.rAnk[0]} y2={p.rAnk[1]} stroke="#fbbf24" strokeWidth="2" />
        </g>
      )}
      {prop === 'band_side_front' && (
        <g>
          <line x1="36" y1="18" x2="36" y2="132" stroke="#334155" strokeWidth="3.5" />
          <line x1="36" y1="60" x2={p.lWr[0]} y2={p.lWr[1]} stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="4 2" />
        </g>
      )}
      {prop === 'glute_machine_front' && (
        <g>
          <line x1="88" y1="54" x2="152" y2="54" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <circle cx={p.rAnk[0]} cy={p.rAnk[1]} r="4.5" fill="#38bdf8" />
        </g>
      )}
      {prop === 'battle_ropes_front' && (
        <g stroke="#fbbf24" strokeWidth="2.5" fill="none">
          <line x1={p.lWr[0]} y1={p.lWr[1]} x2="72" y2="128" />
          <line x1={p.rWr[0]} y1={p.rWr[1]} x2="168" y2="128" />
        </g>
      )}
      {prop === 'jump_rope_front' && (
        <path
          d={`M ${p.lWr[0]},${p.lWr[1]} Q 120,142 ${p.rWr[0]},${p.rWr[1]}`}
          fill="none"
          stroke="#fbbf24"
          strokeWidth="2"
          strokeDasharray="3 2"
        />
      )}
      {prop === 'pulldown_bar' && (
        <g>
          <line x1="120" y1="8" x2="120" y2={p.lWr[1]} stroke="#38bdf8" strokeWidth="2" />
          <line x1={p.lWr[0] - 8} y1={p.lWr[1]} x2={p.rWr[0] + 8} y2={p.rWr[1]} stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {prop === 'cables_wide' && (
        <g>
          <line x1="28" y1="18" x2="28" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="212" y1="18" x2="212" y2="132" stroke="#334155" strokeWidth="3" />
          <line x1="28" y1="54" x2={p.lWr[0]} y2={p.lWr[1]} stroke="#38bdf8" strokeWidth="2" />
          <line x1="212" y1="54" x2={p.rWr[0]} y2={p.rWr[1]} stroke="#38bdf8" strokeWidth="2" />
        </g>
      )}
      {prop === 'cable_center' && (
        <g>
          <line x1="120" y1="14" x2={p.lWr[0]} y2={p.lWr[1]} stroke="#38bdf8" strokeWidth="1.8" opacity="0.8" />
          <line x1="120" y1="14" x2={p.rWr[0]} y2={p.rWr[1]} stroke="#38bdf8" strokeWidth="1.8" opacity="0.8" />
        </g>
      )}
      {prop === 'dumbbells' && (
        <g fill="#38bdf8">
          <rect x={p.lWr[0] - 6} y={p.lWr[1] - 3} width="12" height="6" rx="2" />
          <rect x={p.rWr[0] - 6} y={p.rWr[1] - 3} width="12" height="6" rx="2" />
        </g>
      )}
      {prop === 'leg_press_front' && (
        <line
          x1={p.lAnk[0] - 14}
          y1={p.lAnk[1]}
          x2={p.rAnk[0] + 14}
          y2={p.rAnk[1]}
          stroke="#38bdf8"
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}
    </>
  );
}

function SideSvg({ animationKey, phase, name, compact }) {
  const poseDef = SIDE_POSES[animationKey] || SIDE_POSES.pushup;
  const pose = interpPoseMap(poseDef.a, poseDef.b, phase);

  return (
    <div className="relative bg-slate-950/60 border border-slate-800/80 rounded-lg p-1 flex flex-col items-center">
      <span className="absolute top-1.5 left-1.5 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-900/90 text-slate-300 border border-slate-700/80">
        Vista de Lado
      </span>
      <svg
        viewBox="0 0 240 154"
        className={`${compact ? 'h-28' : 'h-36'} w-full max-w-[260px]`}
        aria-label={`Vista lateral de ${name || animationKey}`}
      >
        <line x1="12" y1="132" x2="228" y2="132" stroke="#334155" strokeWidth="2" strokeDasharray="4 4" />

        <SideProps prop={poseDef.prop} pose={pose} phase={phase} />

        {/* Secondary legs for single-leg / split / kickback exercises */}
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
        {(animationKey === 'pistol_squat' || animationKey === 'assisted_pistol') && (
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
        {animationKey === 'glute_kickback' && (
          <polyline
            points={`${pose.hip[0]},${pose.hip[1]} 106,106 106,132`}
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.5"
          />
        )}

        <polyline
          points={`${pose.hip[0]},${pose.hip[1]} ${pose.knee[0]},${pose.knee[1]} ${pose.ankle[0]},${pose.ankle[1]}`}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1={pose.hip[0]}
          y1={pose.hip[1]}
          x2={pose.sh[0]}
          y2={pose.sh[1]}
          stroke="#10b981"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <polyline
          points={`${pose.sh[0]},${pose.sh[1]} ${pose.el[0]},${pose.el[1]} ${pose.wr[0]},${pose.wr[1]}`}
          fill="none"
          stroke="#34d399"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={pose.head[0]} cy={pose.head[1]} r="9" fill="var(--color-slate-100)" stroke="#10b981" strokeWidth="2.5" />
        <circle cx={pose.sh[0]} cy={pose.sh[1]} r="3.5" fill="#fbbf24" />
        <circle cx={pose.hip[0]} cy={pose.hip[1]} r="3.5" fill="#fbbf24" />
      </svg>
    </div>
  );
}

function FrontSvg({ animationKey, phase, name, compact }) {
  const poseDef = FRONT_POSES[animationKey] || FRONT_POSES.pushup;
  const p = interpPoseMap(poseDef.a, poseDef.b, phase);
  const shMidX = (p.lSh[0] + p.rSh[0]) / 2;
  const shMidY = (p.lSh[1] + p.rSh[1]) / 2;
  const hipMidX = (p.lHip[0] + p.rHip[0]) / 2;
  const hipMidY = (p.lHip[1] + p.rHip[1]) / 2;

  return (
    <div className="relative bg-slate-950/60 border border-slate-800/80 rounded-lg p-1 flex flex-col items-center">
      <span className="absolute top-1.5 left-1.5 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-900/90 text-sky-300 border border-sky-500/30">
        Vista de Frente
      </span>
      <svg
        viewBox="0 0 240 154"
        className={`${compact ? 'h-28' : 'h-36'} w-full max-w-[260px]`}
        aria-label={`Vista frontal de ${name || animationKey}`}
      >
        <line x1="12" y1="132" x2="228" y2="132" stroke="#334155" strokeWidth="2" strokeDasharray="4 4" />

        <FrontProps prop={poseDef.prop} p={p} />

        {/* Bilateral legs */}
        <polyline
          points={`${p.lHip[0]},${p.lHip[1]} ${p.lKnee[0]},${p.lKnee[1]} ${p.lAnk[0]},${p.lAnk[1]}`}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points={`${p.rHip[0]},${p.rHip[1]} ${p.rKnee[0]},${p.rKnee[1]} ${p.rAnk[0]},${p.rAnk[1]}`}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Pelvis & Torso */}
        <line x1={p.lHip[0]} y1={p.lHip[1]} x2={p.rHip[0]} y2={p.rHip[1]} stroke="#10b981" strokeWidth="5.5" strokeLinecap="round" />
        <line x1={hipMidX} y1={hipMidY} x2={shMidX} y2={shMidY} stroke="#10b981" strokeWidth="7" strokeLinecap="round" />
        <line x1={p.lSh[0]} y1={p.lSh[1]} x2={p.rSh[0]} y2={p.rSh[1]} stroke="#10b981" strokeWidth="6" strokeLinecap="round" />

        {/* Bilateral arms */}
        <polyline
          points={`${p.lSh[0]},${p.lSh[1]} ${p.lEl[0]},${p.lEl[1]} ${p.lWr[0]},${p.lWr[1]}`}
          fill="none"
          stroke="#34d399"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points={`${p.rSh[0]},${p.rSh[1]} ${p.rEl[0]},${p.rEl[1]} ${p.rWr[0]},${p.rWr[1]}`}
          fill="none"
          stroke="#34d399"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Head & Shoulder/Hip markers */}
        <circle cx={p.head[0]} cy={p.head[1]} r="9" fill="var(--color-slate-100)" stroke="#10b981" strokeWidth="2.5" />
        <circle cx={p.lSh[0]} cy={p.lSh[1]} r="3" fill="#fbbf24" />
        <circle cx={p.rSh[0]} cy={p.rSh[1]} r="3" fill="#fbbf24" />
        <circle cx={p.lHip[0]} cy={p.lHip[1]} r="3" fill="#fbbf24" />
        <circle cx={p.rHip[0]} cy={p.rHip[1]} r="3" fill="#fbbf24" />
      </svg>
      {poseDef.cue && (
        <div className="text-[10px] text-slate-400 text-center pb-1 px-1.5 leading-tight">
          {poseDef.cue}
        </div>
      )}
    </div>
  );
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
  const [viewMode, setViewMode] = useState('both'); // 'both' | 'side' | 'front'
  const [phase, setPhase] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!playing || customMediaUrl) return undefined;
    let rafId;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = (now - start) / 1000;
      const t = (Math.sin(elapsed * Math.PI * 0.9 - Math.PI / 2) + 1) / 2;
      setPhase(t);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, animationKey, customMediaUrl]);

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
      {/* Top toolbar */}
      <div className="px-2.5 py-2 bg-slate-900/70 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
        {muscleGroup ? (
          <span className="text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
            {muscleGroup}
          </span>
        ) : (
          <span />
        )}

        {!customMediaUrl && (
          <div className="flex items-center gap-1.5">
            <div className="inline-flex p-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[10px] font-semibold">
              {[
                { id: 'both', label: 'Ambas' },
                { id: 'side', label: 'Lado' },
                { id: 'front', label: 'Frente' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setViewMode(opt.id)}
                  className={`px-2 py-0.5 rounded-md transition-colors ${
                    viewMode === opt.id
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              title={playing ? 'Pausar animación' : 'Reproducir animación'}
              className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}
      </div>

      {/* Canvas area */}
      <div className="bg-gradient-to-b from-slate-900 to-slate-950 p-2">
        {customMediaUrl ? (
          <img
            src={customMediaUrl}
            alt={name || 'Ejercicio'}
            className={`${compact ? 'h-32' : 'h-44'} w-full object-contain rounded-lg`}
          />
        ) : (
          <div
            className={`grid gap-2 ${
              viewMode === 'both' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {(viewMode === 'both' || viewMode === 'side') && (
              <SideSvg animationKey={animationKey} phase={phase} name={name} compact={compact} />
            )}
            {(viewMode === 'both' || viewMode === 'front') && (
              <FrontSvg animationKey={animationKey} phase={phase} name={name} compact={compact} />
            )}
          </div>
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
