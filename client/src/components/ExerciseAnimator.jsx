import { useEffect, useState } from 'react';
import { Play, Pause, Copy, Check, Watch, ExternalLink } from 'lucide-react';

/**
 * Lateral biomechanical keyframe poses (viewBox 0 0 240 154)
 */
const SIDE_POSES = {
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

/**
 * Bilateral Front View poses (viewBox 0 0 240 154)
 * Shows grip width, elbow flare (~45°), knee tracking & symmetry.
 */
function makeFrontPose(prop, cue, a, b) {
  return { prop, cue, a, b };
}

const FRONT_POSES = {
  pushup: makeFrontPose(
    'floor',
    'Codos ~45° · Manos ancho hombros',
    { head: [120, 52], lSh: [96, 66], rSh: [144, 66], lEl: [88, 94], rEl: [152, 94], lWr: [86, 126], rWr: [154, 126], lHip: [104, 92], rHip: [136, 92], lKnee: [102, 112], rKnee: [138, 112], lAnk: [100, 130], rAnk: [140, 130] },
    { head: [120, 82], lSh: [96, 96], rSh: [144, 96], lEl: [72, 108], rEl: [168, 108], lWr: [86, 126], rWr: [154, 126], lHip: [104, 108], rHip: [136, 108], lKnee: [102, 120], rKnee: [138, 120], lAnk: [100, 130], rAnk: [140, 130] }
  ),
  incline_pushup: makeFrontPose(
    'bench_front',
    'Manos firmes · Codos a 45°',
    { head: [120, 36], lSh: [96, 50], rSh: [144, 50], lEl: [90, 74], rEl: [150, 74], lWr: [88, 96], rWr: [152, 96], lHip: [104, 84], rHip: [136, 84], lKnee: [102, 108], rKnee: [138, 108], lAnk: [100, 130], rAnk: [140, 130] },
    { head: [120, 58], lSh: [96, 72], rSh: [144, 72], lEl: [74, 84], rEl: [166, 84], lWr: [88, 96], rWr: [152, 96], lHip: [104, 96], rHip: [136, 96], lKnee: [102, 114], rKnee: [138, 114], lAnk: [100, 130], rAnk: [140, 130] }
  ),
  diamond_pushup: makeFrontPose(
    'floor',
    'Manos en diamante bajo pecho',
    { head: [120, 52], lSh: [96, 66], rSh: [144, 66], lEl: [94, 96], rEl: [146, 96], lWr: [114, 126], rWr: [126, 126], lHip: [104, 92], rHip: [136, 92], lKnee: [102, 112], rKnee: [138, 112], lAnk: [100, 130], rAnk: [140, 130] },
    { head: [120, 82], lSh: [96, 96], rSh: [144, 96], lEl: [80, 108], rEl: [160, 108], lWr: [114, 126], rWr: [126, 126], lHip: [104, 108], rHip: [136, 108], lKnee: [102, 120], rKnee: [138, 120], lAnk: [100, 130], rAnk: [140, 130] }
  ),
  dips: makeFrontPose(
    'parallel_bars',
    'Hombros abajo · Codos hacia atrás',
    { head: [120, 26], lSh: [100, 42], rSh: [140, 42], lEl: [92, 64], rEl: [148, 64], lWr: [90, 86], rWr: [150, 86], lHip: [106, 86], rHip: [134, 86], lKnee: [106, 112], rKnee: [134, 112], lAnk: [108, 132], rAnk: [132, 132] },
    { head: [120, 52], lSh: [100, 68], rSh: [140, 68], lEl: [80, 74], rEl: [160, 74], lWr: [90, 86], rWr: [150, 86], lHip: [106, 108], rHip: [134, 108], lKnee: [106, 124], rKnee: [134, 124], lAnk: [108, 136], rAnk: [132, 136] }
  ),
  pike_pushup: makeFrontPose(
    'floor',
    'Cabeza entra entre tus manos',
    { head: [120, 86], lSh: [96, 74], rSh: [144, 74], lEl: [88, 102], rEl: [152, 102], lWr: [88, 128], rWr: [152, 128], lHip: [104, 42], rHip: [136, 42], lKnee: [100, 86], rKnee: [140, 86], lAnk: [96, 130], rAnk: [144, 130] },
    { head: [120, 116], lSh: [96, 102], rSh: [144, 102], lEl: [76, 112], rEl: [164, 112], lWr: [88, 128], rWr: [152, 128], lHip: [104, 52], rHip: [136, 52], lKnee: [100, 92], rKnee: [140, 92], lAnk: [96, 130], rAnk: [144, 130] }
  ),
  dead_hang: makeFrontPose(
    'high_bar',
    'Agarre prono · Sin balanceo',
    { head: [120, 58], lSh: [100, 54], rSh: [140, 54], lEl: [90, 38], rEl: [150, 38], lWr: [84, 22], rWr: [156, 22], lHip: [108, 92], rHip: [132, 92], lKnee: [108, 118], rKnee: [132, 118], lAnk: [108, 144], rAnk: [132, 144] },
    { head: [120, 60], lSh: [100, 56], rSh: [140, 56], lEl: [90, 40], rEl: [150, 40], lWr: [84, 22], rWr: [156, 22], lHip: [108, 94], rHip: [132, 94], lKnee: [108, 120], rKnee: [132, 120], lAnk: [108, 146], rAnk: [132, 146] }
  ),
  scapular_pull: makeFrontPose(
    'high_bar',
    'Brazos rectos · Baja los hombros',
    { head: [120, 62], lSh: [100, 54], rSh: [140, 54], lEl: [90, 38], rEl: [150, 38], lWr: [84, 22], rWr: [156, 22], lHip: [108, 94], rHip: [132, 94], lKnee: [108, 120], rKnee: [132, 120], lAnk: [108, 144], rAnk: [132, 144] },
    { head: [120, 48], lSh: [100, 62], rSh: [140, 62], lEl: [90, 42], rEl: [150, 42], lWr: [84, 22], rWr: [156, 22], lHip: [108, 86], rHip: [132, 86], lKnee: [108, 112], rKnee: [132, 112], lAnk: [108, 138], rAnk: [132, 138] }
  ),
  inverted_row: makeFrontPose(
    'mid_bar',
    'Agarre firme · Pecho simétrico a barra',
    { head: [120, 92], lSh: [96, 102], rSh: [144, 102], lEl: [88, 82], rEl: [152, 82], lWr: [84, 62], rWr: [156, 62], lHip: [104, 118], rHip: [136, 118], lKnee: [102, 124], rKnee: [138, 124], lAnk: [100, 130], rAnk: [140, 130] },
    { head: [120, 58], lSh: [96, 72], rSh: [144, 72], lEl: [72, 76], rEl: [168, 76], lWr: [84, 62], rWr: [156, 62], lHip: [104, 102], rHip: [136, 102], lKnee: [102, 116], rKnee: [138, 116], lAnk: [100, 130], rAnk: [140, 130] }
  ),
  pullup: makeFrontPose(
    'high_bar',
    'Codos hacia abajo · Barbilla arriba',
    { head: [120, 58], lSh: [100, 56], rSh: [140, 56], lEl: [90, 38], rEl: [150, 38], lWr: [84, 22], rWr: [156, 22], lHip: [108, 94], rHip: [132, 94], lKnee: [108, 120], rKnee: [132, 120], lAnk: [108, 144], rAnk: [132, 144] },
    { head: [120, 16], lSh: [98, 36], rSh: [142, 36], lEl: [74, 52], rEl: [166, 52], lWr: [84, 22], rWr: [156, 22], lHip: [108, 74], rHip: [132, 74], lKnee: [108, 100], rKnee: [132, 100], lAnk: [108, 126], rAnk: [132, 126] }
  ),
  plank: makeFrontPose(
    'floor',
    'Codos bajo hombros · Cadera alineada',
    { head: [120, 74], lSh: [96, 86], rSh: [144, 86], lEl: [92, 116], rEl: [148, 116], lWr: [106, 118], rWr: [134, 118], lHip: [104, 96], rHip: [136, 96], lKnee: [102, 112], rKnee: [138, 112], lAnk: [100, 130], rAnk: [140, 130] },
    { head: [120, 73], lSh: [96, 85], rSh: [144, 85], lEl: [92, 116], rEl: [148, 116], lWr: [106, 118], rWr: [134, 118], lHip: [104, 95], rHip: [136, 95], lKnee: [102, 111], rKnee: [138, 111], lAnk: [100, 130], rAnk: [140, 130] }
  ),
  hollow_hold: makeFrontPose(
    'floor',
    'Lumbar pegada · Brazos junto a orejas',
    { head: [120, 82], lSh: [98, 96], rSh: [142, 96], lEl: [94, 72], rEl: [146, 72], lWr: [96, 50], rWr: [144, 50], lHip: [106, 120], rHip: [134, 120], lKnee: [108, 112], rKnee: [132, 112], lAnk: [110, 104], rAnk: [130, 104] },
    { head: [120, 78], lSh: [98, 92], rSh: [142, 92], lEl: [94, 68], rEl: [146, 68], lWr: [96, 46], rWr: [144, 46], lHip: [106, 120], rHip: [134, 120], lKnee: [108, 108], rKnee: [132, 108], lAnk: [110, 96], rAnk: [130, 96] }
  ),
  hanging_raise: makeFrontPose(
    'high_bar',
    'Rodillas juntas · Sin columpiarse',
    { head: [120, 56], lSh: [100, 52], rSh: [140, 52], lEl: [90, 36], rEl: [150, 36], lWr: [86, 22], rWr: [154, 22], lHip: [108, 90], rHip: [132, 90], lKnee: [108, 118], rKnee: [132, 118], lAnk: [108, 144], rAnk: [132, 144] },
    { head: [120, 56], lSh: [100, 52], rSh: [140, 52], lEl: [90, 36], rEl: [150, 36], lWr: [86, 22], rWr: [154, 22], lHip: [108, 86], rHip: [132, 86], lKnee: [108, 66], rKnee: [132, 66], lAnk: [108, 96], rAnk: [132, 96] }
  ),
  lsit: makeFrontPose(
    'parallel_bars',
    'Brazos bloqueados · Piernas juntas',
    { head: [120, 44], lSh: [100, 60], rSh: [140, 60], lEl: [92, 80], rEl: [148, 80], lWr: [88, 100], rWr: [152, 100], lHip: [108, 100], rHip: [132, 100], lKnee: [110, 108], rKnee: [130, 108], lAnk: [112, 122], rAnk: [128, 122] },
    { head: [120, 42], lSh: [100, 58], rSh: [140, 58], lEl: [92, 78], rEl: [148, 78], lWr: [88, 100], rWr: [152, 100], lHip: [108, 98], rHip: [132, 98], lKnee: [110, 98], rKnee: [130, 98], lAnk: [112, 98], rAnk: [128, 98] }
  ),
  squat: makeFrontPose(
    'floor',
    'Rodillas alineadas sobre puntas',
    { head: [120, 26], lSh: [100, 44], rSh: [140, 44], lEl: [92, 64], rEl: [148, 64], lWr: [102, 56], rWr: [138, 56], lHip: [106, 78], rHip: [134, 78], lKnee: [102, 104], rKnee: [138, 104], lAnk: [98, 132], rAnk: [142, 132] },
    { head: [120, 56], lSh: [100, 74], rSh: [140, 74], lEl: [90, 90], rEl: [150, 90], lWr: [104, 78], rWr: [136, 78], lHip: [104, 104], rHip: [136, 104], lKnee: [90, 100], rKnee: [150, 100], lAnk: [98, 132], rAnk: [142, 132] }
  ),
  lunge: makeFrontPose(
    'floor',
    'Rodilla firme · Cadera nivelada',
    { head: [120, 26], lSh: [100, 44], rSh: [140, 44], lEl: [92, 66], rEl: [148, 66], lWr: [90, 86], rWr: [150, 86], lHip: [106, 78], rHip: [134, 78], lKnee: [104, 104], rKnee: [136, 98], lAnk: [104, 132], rAnk: [136, 114] },
    { head: [120, 52], lSh: [100, 68], rSh: [140, 68], lEl: [92, 88], rEl: [148, 88], lWr: [90, 106], rWr: [150, 106], lHip: [106, 98], rHip: [134, 98], lKnee: [104, 106], rKnee: [136, 118], lAnk: [104, 132], rAnk: [136, 114] }
  ),
  pistol_squat: makeFrontPose(
    'floor',
    'Rodilla estable · Sin caer hacia dentro',
    { head: [120, 26], lSh: [100, 44], rSh: [140, 44], lEl: [92, 58], rEl: [148, 58], lWr: [94, 62], rWr: [146, 62], lHip: [106, 78], rHip: [134, 78], lKnee: [106, 104], rKnee: [136, 92], lAnk: [106, 132], rAnk: [140, 104] },
    { head: [120, 64], lSh: [100, 80], rSh: [140, 80], lEl: [88, 84], rEl: [152, 84], lWr: [94, 86], rWr: [146, 86], lHip: [106, 108], rHip: [134, 108], lKnee: [106, 112], rKnee: [136, 106], lAnk: [106, 132], rAnk: [142, 108] }
  ),
  bench_press: makeFrontPose(
    'bench_front',
    'Agarre medio · Codos ~45°',
    { head: [120, 74], lSh: [96, 84], rSh: [144, 84], lEl: [86, 62], rEl: [154, 62], lWr: [82, 40], rWr: [158, 40], lHip: [106, 112], rHip: [134, 112], lKnee: [96, 118], rKnee: [144, 118], lAnk: [92, 132], rAnk: [148, 132] },
    { head: [120, 74], lSh: [96, 84], rSh: [144, 84], lEl: [72, 92], rEl: [168, 92], lWr: [82, 72], rWr: [158, 72], lHip: [106, 112], rHip: [134, 112], lKnee: [96, 118], rKnee: [144, 118], lAnk: [92, 132], rAnk: [148, 132] }
  ),
  chest_fly: makeFrontPose(
    'cables_wide',
    'Codos semiflexionados · Cierra al centro',
    { head: [120, 32], lSh: [98, 48], rSh: [142, 48], lEl: [66, 54], rEl: [174, 54], lWr: [44, 56], rWr: [196, 56], lHip: [106, 88], rHip: [134, 88], lKnee: [104, 110], rKnee: [136, 110], lAnk: [102, 132], rAnk: [138, 132] },
    { head: [120, 32], lSh: [98, 48], rSh: [142, 48], lEl: [86, 62], rEl: [154, 62], lWr: [112, 66], rWr: [128, 66], lHip: [106, 88], rHip: [134, 88], lKnee: [104, 110], rKnee: [136, 110], lAnk: [102, 132], rAnk: [138, 132] }
  ),
  lateral_raise: makeFrontPose(
    'dumbbells',
    'Sube hasta línea de hombros · Sin encoger',
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [90, 68], rEl: [150, 68], lWr: [86, 88], rWr: [154, 88], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [104, 132], rAnk: [136, 132] },
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [68, 44], rEl: [172, 44], lWr: [42, 48], rWr: [198, 48], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [104, 132], rAnk: [136, 132] }
  ),
  triceps_pushdown: makeFrontPose(
    'cable_center',
    'Codos pegados a costillas',
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [94, 68], rEl: [146, 68], lWr: [108, 54], rWr: [132, 54], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] },
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [94, 68], rEl: [146, 68], lWr: [104, 92], rWr: [136, 92], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] }
  ),
  lat_pulldown: makeFrontPose(
    'pulldown_bar',
    'Agarre ancho · Jala codos hacia abajo',
    { head: [120, 44], lSh: [98, 58], rSh: [142, 58], lEl: [86, 38], rEl: [154, 38], lWr: [76, 20], rWr: [164, 20], lHip: [106, 96], rHip: [134, 96], lKnee: [102, 114], rKnee: [138, 114], lAnk: [102, 132], rAnk: [138, 132] },
    { head: [120, 46], lSh: [98, 60], rSh: [142, 60], lEl: [72, 74], rEl: [168, 74], lWr: [76, 54], rWr: [164, 54], lHip: [106, 96], rHip: [134, 96], lKnee: [102, 114], rKnee: [138, 114], lAnk: [102, 132], rAnk: [138, 132] }
  ),
  cable_row: makeFrontPose(
    'cable_center',
    'Jala simétrico · Junta escápulas',
    { head: [120, 48], lSh: [98, 62], rSh: [142, 62], lEl: [94, 72], rEl: [146, 72], lWr: [110, 74], rWr: [130, 74], lHip: [106, 102], rHip: [134, 102], lKnee: [102, 116], rKnee: [138, 116], lAnk: [102, 130], rAnk: [138, 130] },
    { head: [120, 48], lSh: [98, 62], rSh: [142, 62], lEl: [78, 78], rEl: [162, 78], lWr: [104, 82], rWr: [136, 82], lHip: [106, 102], rHip: [134, 102], lKnee: [102, 116], rKnee: [138, 116], lAnk: [102, 130], rAnk: [138, 130] }
  ),
  bicep_curl: makeFrontPose(
    'dumbbells',
    'Codos pegados al torso · Sube simétrico',
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [92, 68], rEl: [148, 68], lWr: [88, 90], rWr: [152, 90], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] },
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [92, 68], rEl: [148, 68], lWr: [94, 48], rWr: [146, 48], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] }
  ),
  leg_press: makeFrontPose(
    'leg_press_front',
    'Pies al ancho hombros · Rodillas rectas',
    { head: [120, 62], lSh: [98, 76], rSh: [142, 76], lEl: [90, 96], rEl: [150, 96], lWr: [86, 112], rWr: [154, 112], lHip: [106, 112], rHip: [134, 112], lKnee: [100, 80], rKnee: [140, 80], lAnk: [98, 46], rAnk: [142, 46] },
    { head: [120, 62], lSh: [98, 76], rSh: [142, 76], lEl: [90, 96], rEl: [150, 96], lWr: [86, 112], rWr: [154, 112], lHip: [106, 112], rHip: [134, 112], lKnee: [96, 94], rKnee: [144, 94], lAnk: [98, 72], rAnk: [142, 72] }
  ),
  rdl: makeFrontPose(
    'dumbbells',
    'Mancuernas pegadas a los muslos',
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [94, 66], rEl: [146, 66], lWr: [98, 86], rWr: [142, 86], lHip: [106, 80], rHip: [134, 80], lKnee: [104, 106], rKnee: [136, 106], lAnk: [104, 132], rAnk: [136, 132] },
    { head: [120, 62], lSh: [98, 74], rSh: [142, 74], lEl: [96, 92], rEl: [144, 92], lWr: [100, 108], rWr: [140, 108], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [104, 132], rAnk: [136, 132] }
  ),
  treadmill: makeFrontPose(
    'floor',
    'Brazos a 90° · Rodillas al frente',
    { head: [120, 28], lSh: [100, 44], rSh: [140, 44], lEl: [92, 62], rEl: [148, 56], lWr: [96, 56], rWr: [144, 70], lHip: [106, 78], rHip: [134, 78], lKnee: [104, 100], rKnee: [136, 106], lAnk: [104, 122], rAnk: [136, 132] },
    { head: [120, 26], lSh: [100, 42], rSh: [140, 42], lEl: [92, 56], rEl: [148, 62], lWr: [96, 70], rWr: [144, 56], lHip: [106, 76], rHip: [134, 76], lKnee: [104, 106], rKnee: [136, 100], lAnk: [104, 132], rAnk: [136, 122] }
  ),
  stair_climber: makeFrontPose(
    'floor',
    'Postura erguida · Paso completo',
    { head: [120, 24], lSh: [100, 40], rSh: [140, 40], lEl: [92, 58], rEl: [148, 58], lWr: [94, 52], rWr: [146, 52], lHip: [106, 74], rHip: [134, 74], lKnee: [104, 92], rKnee: [136, 104], lAnk: [104, 114], rAnk: [136, 130] },
    { head: [120, 22], lSh: [100, 38], rSh: [140, 38], lEl: [92, 56], rEl: [148, 56], lWr: [94, 50], rWr: [146, 50], lHip: [106, 72], rHip: [134, 72], lKnee: [104, 104], rKnee: [136, 92], lAnk: [104, 130], rAnk: [136, 114] }
  ),
  hiit: makeFrontPose(
    'floor',
    'Ritmo constante · Rodillas estables',
    { head: [120, 28], lSh: [100, 44], rSh: [140, 44], lEl: [92, 64], rEl: [148, 64], lWr: [90, 82], rWr: [150, 82], lHip: [106, 78], rHip: [134, 78], lKnee: [104, 104], rKnee: [136, 104], lAnk: [104, 132], rAnk: [136, 132] },
    { head: [120, 18], lSh: [100, 34], rSh: [140, 34], lEl: [72, 24], rEl: [168, 24], lWr: [62, 12], rWr: [178, 12], lHip: [106, 70], rHip: [134, 70], lKnee: [96, 98], rKnee: [144, 98], lAnk: [86, 126], rAnk: [154, 126] }
  )
};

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
            <line x1="120" y1="16" x2={pose.wr[0]} y2={pose.wr[1]} stroke="#38bdf8" strokeWidth="2" />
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

        {poseDef.prop === 'high_bar' && (
          <g>
            <line x1="48" y1="22" x2="192" y2="22" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
            <line x1="56" y1="22" x2="56" y2="132" stroke="#334155" strokeWidth="3" />
            <line x1="184" y1="22" x2="184" y2="132" stroke="#334155" strokeWidth="3" />
          </g>
        )}
        {poseDef.prop === 'mid_bar' && (
          <g>
            <line x1="56" y1="62" x2="184" y2="62" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
            <line x1="62" y1="62" x2="62" y2="132" stroke="#334155" strokeWidth="3" />
            <line x1="178" y1="62" x2="178" y2="132" stroke="#334155" strokeWidth="3" />
          </g>
        )}
        {poseDef.prop === 'parallel_bars' && (
          <g>
            <line x1="76" y1="86" x2="96" y2="86" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
            <line x1="144" y1="86" x2="164" y2="86" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
            <line x1="86" y1="86" x2="86" y2="132" stroke="#334155" strokeWidth="3" />
            <line x1="154" y1="86" x2="154" y2="132" stroke="#334155" strokeWidth="3" />
          </g>
        )}
        {poseDef.prop === 'bench_front' && (
          <g>
            <line x1="82" y1="98" x2="158" y2="98" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
            <line x1="94" y1="98" x2="94" y2="132" stroke="#334155" strokeWidth="3" />
            <line x1="146" y1="98" x2="146" y2="132" stroke="#334155" strokeWidth="3" />
            {animationKey === 'bench_press' && (
              <line x1={p.lWr[0] - 12} y1={p.lWr[1]} x2={p.rWr[0] + 12} y2={p.rWr[1]} stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
            )}
          </g>
        )}
        {poseDef.prop === 'pulldown_bar' && (
          <g>
            <line x1="120" y1="8" x2="120" y2={p.lWr[1]} stroke="#38bdf8" strokeWidth="2" />
            <line x1={p.lWr[0] - 8} y1={p.lWr[1]} x2={p.rWr[0] + 8} y2={p.rWr[1]} stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
        {poseDef.prop === 'cables_wide' && (
          <g>
            <line x1="28" y1="18" x2="28" y2="132" stroke="#334155" strokeWidth="3" />
            <line x1="212" y1="18" x2="212" y2="132" stroke="#334155" strokeWidth="3" />
            <line x1="28" y1="54" x2={p.lWr[0]} y2={p.lWr[1]} stroke="#38bdf8" strokeWidth="2" />
            <line x1="212" y1="54" x2={p.rWr[0]} y2={p.rWr[1]} stroke="#38bdf8" strokeWidth="2" />
          </g>
        )}
        {poseDef.prop === 'cable_center' && (
          <g>
            <line x1="120" y1="14" x2={p.lWr[0]} y2={p.lWr[1]} stroke="#38bdf8" strokeWidth="1.8" opacity="0.8" />
            <line x1="120" y1="14" x2={p.rWr[0]} y2={p.rWr[1]} stroke="#38bdf8" strokeWidth="1.8" opacity="0.8" />
          </g>
        )}
        {poseDef.prop === 'dumbbells' && (
          <g fill="#38bdf8">
            <rect x={p.lWr[0] - 6} y={p.lWr[1] - 3} width="12" height="6" rx="2" />
            <rect x={p.rWr[0] - 6} y={p.rWr[1] - 3} width="12" height="6" rx="2" />
          </g>
        )}
        {poseDef.prop === 'leg_press_front' && (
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
