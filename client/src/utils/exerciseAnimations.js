/**
 * Dual-view biomechanical keyframe library (viewBox 0 0 240 154)
 * Every one of the 55 exercises has its own unique SIDE_POSES + FRONT_POSES entry.
 */

function makeFrontPose(prop, cue, a, b) {
  return { prop, cue, a, b };
}

export const SIDE_POSES = {
  // === CALISTENIA EMPUJE ===
  incline_pushup: {
    prop: 'bench_right',
    a: { head: [188, 44], sh: [168, 56], el: [168, 76], wr: [174, 94], hip: [112, 86], knee: [68, 108], ankle: [28, 130] },
    b: { head: [196, 68], sh: [176, 78], el: [156, 84], wr: [174, 94], hip: [116, 98], knee: [70, 114], ankle: [28, 130] }
  },
  pushup: {
    prop: 'floor',
    a: { head: [188, 72], sh: [168, 82], el: [166, 106], wr: [168, 130], hip: [112, 96], knee: [66, 112], ankle: [26, 130] },
    b: { head: [194, 108], sh: [172, 116], el: [152, 108], wr: [168, 130], hip: [114, 118], knee: [68, 124], ankle: [26, 130] }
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
  assisted_dip: {
    prop: 'assisted_platform',
    a: { head: [120, 26], sh: [120, 42], el: [120, 64], wr: [120, 86], hip: [118, 88], knee: [126, 112], ankle: [110, 124] },
    b: { head: [122, 54], sh: [120, 70], el: [102, 82], wr: [120, 86], hip: [118, 108], knee: [126, 124], ankle: [110, 130] }
  },
  pike_pushup: {
    prop: 'floor',
    a: { head: [154, 92], sh: [146, 80], el: [152, 104], wr: [162, 130], hip: [102, 42], knee: [66, 86], ankle: [38, 130] },
    b: { head: [174, 122], sh: [158, 108], el: [142, 116], wr: [162, 130], hip: [106, 52], knee: [68, 92], ankle: [38, 130] }
  },

  // === CALISTENIA TIRÓN ===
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
  assisted_pullup: {
    prop: 'assisted_bar_pad',
    a: { head: [120, 64], sh: [120, 54], el: [120, 38], wr: [120, 24], hip: [120, 90], knee: [130, 112], ankle: [112, 124] },
    b: { head: [120, 22], sh: [120, 38], el: [98, 46], wr: [120, 24], hip: [120, 74], knee: [130, 98], ankle: [112, 110] }
  },
  pullup: {
    prop: 'high_bar',
    a: { head: [120, 68], sh: [120, 56], el: [120, 40], wr: [120, 24], hip: [120, 94], knee: [120, 122], ankle: [120, 146] },
    b: { head: [120, 20], sh: [120, 38], el: [96, 46], wr: [120, 24], hip: [120, 76], knee: [120, 104], ankle: [120, 130] }
  },

  // === CALISTENIA CORE ===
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
  captains_chair_raise: {
    prop: 'captains_chair',
    a: { head: [108, 34], sh: [108, 50], el: [120, 68], wr: [134, 68], hip: [108, 86], knee: [110, 112], ankle: [110, 136] },
    b: { head: [108, 34], sh: [108, 50], el: [120, 68], wr: [134, 68], hip: [110, 84], knee: [144, 82], ankle: [176, 80] }
  },
  tuck_lsit: {
    prop: 'parallel_bars',
    a: { head: [112, 48], sh: [112, 64], el: [112, 82], wr: [112, 100], hip: [114, 102], knee: [130, 106], ankle: [122, 126] },
    b: { head: [112, 46], sh: [112, 62], el: [112, 80], wr: [112, 100], hip: [116, 98], knee: [142, 84], ankle: [134, 106] }
  },
  lsit: {
    prop: 'parallel_bars',
    a: { head: [110, 48], sh: [110, 64], el: [110, 82], wr: [110, 100], hip: [112, 102], knee: [132, 94], ankle: [138, 114] },
    b: { head: [110, 46], sh: [110, 62], el: [110, 80], wr: [110, 100], hip: [112, 100], knee: [148, 100], ankle: [184, 100] }
  },

  // === CALISTENIA PIERNA ===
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
  assisted_pistol: {
    prop: 'trx_straps_high',
    a: { head: [112, 28], sh: [112, 44], el: [130, 56], wr: [148, 52], hip: [110, 80], knee: [112, 106], ankle: [110, 132] },
    b: { head: [114, 66], sh: [108, 80], el: [128, 70], wr: [148, 54], hip: [86, 108], knee: [120, 110], ankle: [110, 132] }
  },
  pistol_squat: {
    prop: 'floor',
    a: { head: [116, 28], sh: [116, 44], el: [138, 52], wr: [158, 54], hip: [114, 80], knee: [116, 106], ankle: [114, 132] },
    b: { head: [124, 68], sh: [116, 82], el: [142, 84], wr: [166, 84], hip: [90, 110], knee: [126, 110], ankle: [114, 132] }
  },

  // === PLANET FITNESS PECHO / HOMBRO / TRÍCEPS ===
  bench_press: {
    prop: 'bench_flat',
    a: { head: [66, 90], sh: [84, 96], el: [88, 72], wr: [90, 48], hip: [136, 98], knee: [170, 102], ankle: [176, 130] },
    b: { head: [66, 90], sh: [84, 96], el: [86, 110], wr: [90, 82], hip: [136, 98], knee: [170, 102], ankle: [176, 130] }
  },
  incline_smith_press: {
    prop: 'incline_bench_bar',
    a: { head: [76, 56], sh: [90, 70], el: [96, 48], wr: [98, 26], hip: [126, 104], knee: [160, 106], ankle: [166, 130] },
    b: { head: [76, 56], sh: [90, 70], el: [88, 86], wr: [98, 60], hip: [126, 104], knee: [160, 106], ankle: [166, 130] }
  },
  incline_db_press: {
    prop: 'incline_bench_db',
    a: { head: [76, 56], sh: [90, 70], el: [94, 48], wr: [96, 28], hip: [126, 104], knee: [160, 106], ankle: [166, 130] },
    b: { head: [76, 56], sh: [90, 70], el: [84, 86], wr: [94, 62], hip: [126, 104], knee: [160, 106], ankle: [166, 130] }
  },
  db_bench_press: {
    prop: 'bench_flat_db',
    a: { head: [66, 90], sh: [84, 96], el: [88, 72], wr: [92, 48], hip: [136, 98], knee: [170, 102], ankle: [176, 130] },
    b: { head: [66, 90], sh: [84, 96], el: [84, 112], wr: [90, 84], hip: [136, 98], knee: [170, 102], ankle: [176, 130] }
  },
  chest_fly: {
    prop: 'seat_upright',
    a: { head: [116, 36], sh: [116, 52], el: [88, 58], wr: [76, 54], hip: [116, 92], knee: [146, 96], ankle: [148, 130] },
    b: { head: [116, 36], sh: [116, 52], el: [132, 56], wr: [148, 52], hip: [116, 92], knee: [146, 96], ankle: [148, 130] }
  },
  cable_crossover: {
    prop: 'cables_wide_side',
    a: { head: [118, 28], sh: [118, 44], el: [94, 48], wr: [74, 46], hip: [114, 82], knee: [128, 106], ankle: [134, 132] },
    b: { head: [122, 30], sh: [122, 46], el: [138, 66], wr: [154, 82], hip: [114, 82], knee: [128, 106], ankle: [134, 132] }
  },
  lateral_raise: {
    prop: 'floor',
    a: { head: [120, 28], sh: [120, 44], el: [136, 66], wr: [138, 86], hip: [120, 82], knee: [120, 108], ankle: [120, 132] },
    b: { head: [120, 28], sh: [120, 44], el: [148, 44], wr: [172, 46], hip: [120, 82], knee: [120, 108], ankle: [120, 132] }
  },
  shoulder_press: {
    prop: 'seat_upright_bar',
    a: { head: [114, 34], sh: [114, 50], el: [118, 64], wr: [120, 42], hip: [114, 92], knee: [146, 96], ankle: [148, 130] },
    b: { head: [114, 34], sh: [114, 50], el: [116, 32], wr: [116, 14], hip: [114, 92], knee: [146, 96], ankle: [148, 130] }
  },
  triceps_pushdown: {
    prop: 'cable_top',
    a: { head: [104, 30], sh: [106, 46], el: [114, 68], wr: [128, 54], hip: [104, 82], knee: [106, 108], ankle: [104, 132] },
    b: { head: [104, 30], sh: [106, 46], el: [114, 68], wr: [122, 92], hip: [104, 82], knee: [106, 108], ankle: [104, 132] }
  },
  overhead_triceps: {
    prop: 'cable_behind',
    a: { head: [118, 30], sh: [116, 46], el: [120, 28], wr: [96, 36], hip: [112, 84], knee: [122, 108], ankle: [126, 132] },
    b: { head: [118, 30], sh: [116, 46], el: [126, 26], wr: [144, 14], hip: [112, 84], knee: [122, 108], ankle: [126, 132] }
  },

  // === PLANET FITNESS ESPALDA / BÍCEPS ===
  lat_pulldown: {
    prop: 'seat_pulldown',
    a: { head: [116, 44], sh: [116, 60], el: [118, 40], wr: [120, 22], hip: [116, 96], knee: [146, 98], ankle: [148, 130] },
    b: { head: [116, 46], sh: [116, 62], el: [102, 74], wr: [118, 58], hip: [116, 96], knee: [146, 98], ankle: [148, 130] }
  },
  cable_pullover: {
    prop: 'cable_high_straight',
    a: { head: [100, 42], sh: [106, 56], el: [130, 42], wr: [152, 30], hip: [88, 86], knee: [94, 110], ankle: [94, 132] },
    b: { head: [100, 42], sh: [106, 56], el: [112, 74], wr: [112, 94], hip: [88, 86], knee: [94, 110], ankle: [94, 132] }
  },
  cable_row: {
    prop: 'floor',
    a: { head: [100, 56], sh: [104, 72], el: [128, 78], wr: [152, 82], hip: [96, 112], knee: [132, 116], ankle: [168, 122] },
    b: { head: [90, 54], sh: [94, 70], el: [78, 86], wr: [104, 86], hip: [96, 112], knee: [132, 116], ankle: [168, 122] }
  },
  bent_over_row: {
    prop: 'smith_rails_row',
    a: { head: [152, 52], sh: [138, 66], el: [138, 86], wr: [138, 106], hip: [96, 82], knee: [112, 108], ankle: [114, 132] },
    b: { head: [152, 52], sh: [138, 66], el: [122, 58], wr: [132, 80], hip: [96, 82], knee: [112, 108], ankle: [114, 132] }
  },
  face_pull: {
    prop: 'cable_high_face',
    a: { head: [98, 30], sh: [100, 46], el: [126, 44], wr: [150, 40], hip: [96, 84], knee: [102, 108], ankle: [100, 132] },
    b: { head: [94, 30], sh: [96, 46], el: [78, 42], wr: [96, 30], hip: [96, 84], knee: [102, 108], ankle: [100, 132] }
  },
  bicep_curl: {
    prop: 'floor',
    a: { head: [116, 28], sh: [116, 44], el: [120, 68], wr: [124, 90], hip: [116, 82], knee: [116, 108], ankle: [116, 132] },
    b: { head: [116, 28], sh: [116, 44], el: [122, 68], wr: [134, 46], hip: [116, 82], knee: [116, 108], ankle: [116, 132] }
  },
  incline_bicep_curl: {
    prop: 'incline_bench_curl',
    a: { head: [84, 48], sh: [96, 64], el: [92, 86], wr: [92, 108], hip: [122, 98], knee: [154, 102], ankle: [158, 130] },
    b: { head: [84, 48], sh: [96, 64], el: [94, 86], wr: [112, 70], hip: [122, 98], knee: [154, 102], ankle: [158, 130] }
  },

  // === PLANET FITNESS PIERNA / GLÚTEO / CORE ===
  leg_press: {
    prop: 'leg_press_sled',
    a: { head: [66, 82], sh: [80, 96], el: [90, 112], wr: [104, 114], hip: [110, 114], knee: [144, 86], ankle: [176, 62] },
    b: { head: [66, 82], sh: [80, 96], el: [90, 112], wr: [104, 114], hip: [110, 114], knee: [124, 68], ankle: [158, 70] }
  },
  smith_squat: {
    prop: 'smith_rails_squat',
    a: { head: [118, 28], sh: [118, 44], el: [114, 62], wr: [116, 44], hip: [116, 80], knee: [122, 106], ankle: [124, 132] },
    b: { head: [118, 60], sh: [114, 74], el: [110, 90], wr: [114, 72], hip: [96, 104], knee: [134, 104], ankle: [124, 132] }
  },
  rdl: {
    prop: 'floor',
    a: { head: [118, 28], sh: [118, 44], el: [122, 68], wr: [126, 88], hip: [116, 80], knee: [118, 106], ankle: [118, 132] },
    b: { head: [152, 60], sh: [140, 72], el: [142, 92], wr: [142, 110], hip: [96, 82], knee: [114, 108], ankle: [118, 132] }
  },
  leg_extension: {
    prop: 'seat_leg_ext',
    a: { head: [96, 36], sh: [98, 52], el: [102, 72], wr: [112, 86], hip: [102, 90], knee: [138, 90], ankle: [138, 124] },
    b: { head: [96, 36], sh: [98, 52], el: [102, 72], wr: [112, 86], hip: [102, 90], knee: [138, 90], ankle: [176, 88] }
  },
  seated_leg_curl: {
    prop: 'seat_leg_curl',
    a: { head: [96, 36], sh: [98, 52], el: [102, 72], wr: [114, 84], hip: [102, 90], knee: [138, 90], ankle: [174, 92] },
    b: { head: [96, 36], sh: [98, 52], el: [102, 72], wr: [114, 84], hip: [102, 90], knee: [138, 90], ankle: [132, 126] }
  },
  prone_leg_curl: {
    prop: 'prone_bench',
    a: { head: [64, 84], sh: [82, 92], el: [78, 106], wr: [64, 108], hip: [126, 94], knee: [162, 96], ankle: [198, 96] },
    b: { head: [64, 84], sh: [82, 92], el: [78, 106], wr: [64, 108], hip: [126, 94], knee: [162, 96], ankle: [142, 60] }
  },
  trx_hamstring_curl: {
    prop: 'trx_straps_low',
    a: { head: [54, 118], sh: [74, 122], el: [64, 128], wr: [52, 128], hip: [120, 108], knee: [158, 100], ankle: [194, 94] },
    b: { head: [54, 118], sh: [74, 122], el: [64, 128], wr: [52, 128], hip: [122, 96], knee: [148, 72], ankle: [176, 96] }
  },
  back_extension: {
    prop: 'roman_chair',
    a: { head: [154, 92], sh: [138, 86], el: [144, 98], wr: [150, 86], hip: [106, 72], knee: [86, 102], ankle: [68, 128] },
    b: { head: [152, 46], sh: [138, 56], el: [146, 68], wr: [150, 56], hip: [106, 72], knee: [86, 102], ankle: [68, 128] }
  },
  glute_kickback: {
    prop: 'glute_machine',
    a: { head: [136, 40], sh: [128, 54], el: [144, 62], wr: [156, 56], hip: [104, 82], knee: [116, 106], ankle: [106, 124] },
    b: { head: [136, 40], sh: [128, 54], el: [144, 62], wr: [156, 56], hip: [104, 82], knee: [72, 88], ankle: [44, 82] }
  },
  decline_crunch: {
    prop: 'decline_bench',
    a: { head: [66, 98], sh: [84, 102], el: [78, 88], wr: [68, 92], hip: [126, 90], knee: [158, 70], ankle: [176, 90] },
    b: { head: [102, 56], sh: [104, 72], el: [112, 62], wr: [104, 52], hip: [126, 90], knee: [158, 70], ankle: [176, 90] }
  },
  pallof_press: {
    prop: 'band_side',
    a: { head: [116, 28], sh: [116, 44], el: [124, 62], wr: [134, 60], hip: [116, 82], knee: [118, 108], ankle: [116, 132] },
    b: { head: [116, 28], sh: [116, 44], el: [138, 52], wr: [162, 54], hip: [116, 82], knee: [118, 108], ankle: [116, 132] }
  },

  // === CARDIO & ACTION BLACK ===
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
  rowing_machine: {
    prop: 'ergometer',
    a: { head: [116, 62], sh: [114, 76], el: [136, 78], wr: [158, 80], hip: [102, 110], knee: [132, 88], ankle: [160, 114] },
    b: { head: [80, 56], sh: [86, 72], el: [72, 86], wr: [98, 84], hip: [86, 110], knee: [122, 112], ankle: [160, 114] }
  },
  battle_rope: {
    prop: 'battle_ropes',
    a: { head: [102, 44], sh: [94, 58], el: [108, 74], wr: [126, 68], hip: [78, 92], knee: [102, 110], ankle: [96, 132] },
    b: { head: [102, 46], sh: [94, 60], el: [110, 58], wr: [128, 46], hip: [78, 92], knee: [102, 110], ankle: [96, 132] }
  },
  jump_rope: {
    prop: 'jump_rope_arc',
    a: { head: [120, 28], sh: [120, 44], el: [116, 62], wr: [128, 72], hip: [120, 80], knee: [122, 106], ankle: [120, 132] },
    b: { head: [120, 18], sh: [120, 34], el: [116, 52], wr: [128, 62], hip: [120, 70], knee: [124, 96], ankle: [120, 120] }
  },
  hiit: {
    prop: 'floor',
    a: { head: [120, 26], sh: [120, 42], el: [104, 58], wr: [96, 76], hip: [120, 78], knee: [114, 106], ankle: [112, 132] },
    b: { head: [120, 18], sh: [120, 34], el: [90, 24], wr: [74, 14], hip: [120, 70], knee: [136, 96], ankle: [146, 122] }
  }
};

export const FRONT_POSES = {
  // === CALISTENIA EMPUJE ===
  incline_pushup: makeFrontPose(
    'bench_front',
    'Manos firmes · Codos a 45°',
    { head: [120, 36], lSh: [96, 50], rSh: [144, 50], lEl: [90, 74], rEl: [150, 74], lWr: [88, 96], rWr: [152, 96], lHip: [104, 84], rHip: [136, 84], lKnee: [102, 108], rKnee: [138, 108], lAnk: [100, 130], rAnk: [140, 130] },
    { head: [120, 58], lSh: [96, 72], rSh: [144, 72], lEl: [74, 84], rEl: [166, 84], lWr: [88, 96], rWr: [152, 96], lHip: [104, 96], rHip: [136, 96], lKnee: [102, 114], rKnee: [138, 114], lAnk: [100, 130], rAnk: [140, 130] }
  ),
  pushup: makeFrontPose(
    'floor',
    'Codos ~45° · Manos ancho hombros',
    { head: [120, 52], lSh: [96, 66], rSh: [144, 66], lEl: [88, 94], rEl: [152, 94], lWr: [86, 126], rWr: [154, 126], lHip: [104, 92], rHip: [136, 92], lKnee: [102, 112], rKnee: [138, 112], lAnk: [100, 130], rAnk: [140, 130] },
    { head: [120, 82], lSh: [96, 96], rSh: [144, 96], lEl: [72, 108], rEl: [168, 108], lWr: [86, 126], rWr: [154, 126], lHip: [104, 108], rHip: [136, 108], lKnee: [102, 120], rKnee: [138, 120], lAnk: [100, 130], rAnk: [140, 130] }
  ),
  diamond_pushup: makeFrontPose(
    'floor',
    'Manos en diamante bajo pecho',
    { head: [120, 52], lSh: [96, 66], rSh: [144, 66], lEl: [94, 96], rEl: [146, 96], lWr: [114, 126], rWr: [126, 126], lHip: [104, 92], rHip: [136, 92], lKnee: [102, 112], rKnee: [138, 112], lAnk: [100, 130], rAnk: [140, 130] },
    { head: [120, 82], lSh: [96, 96], rSh: [144, 96], lEl: [80, 108], rEl: [160, 108], lWr: [114, 126], rWr: [126, 126], lHip: [104, 108], rHip: [136, 108], lKnee: [102, 120], rKnee: [138, 120], lAnk: [100, 130], rAnk: [140, 130] }
  ),
  dips: makeFrontPose(
    'parallel_bars',
    'Torre libre · Hombros abajo',
    { head: [120, 26], lSh: [100, 42], rSh: [140, 42], lEl: [92, 64], rEl: [148, 64], lWr: [90, 86], rWr: [150, 86], lHip: [106, 86], rHip: [134, 86], lKnee: [106, 112], rKnee: [134, 112], lAnk: [108, 132], rAnk: [132, 132] },
    { head: [120, 52], lSh: [100, 68], rSh: [140, 68], lEl: [80, 74], rEl: [160, 74], lWr: [90, 86], rWr: [150, 86], lHip: [106, 108], rHip: [134, 108], lKnee: [106, 124], rKnee: [134, 124], lAnk: [108, 136], rAnk: [132, 136] }
  ),
  assisted_dip: makeFrontPose(
    'assisted_platform',
    'Rodillas sobre plataforma · Baja a 90°',
    { head: [120, 26], lSh: [100, 42], rSh: [140, 42], lEl: [92, 64], rEl: [148, 64], lWr: [90, 86], rWr: [150, 86], lHip: [106, 84], rHip: [134, 84], lKnee: [106, 112], rKnee: [134, 112], lAnk: [108, 124], rAnk: [132, 124] },
    { head: [120, 50], lSh: [100, 66], rSh: [140, 66], lEl: [80, 72], rEl: [160, 72], lWr: [90, 86], rWr: [150, 86], lHip: [106, 104], rHip: [134, 104], lKnee: [106, 124], rKnee: [134, 124], lAnk: [108, 130], rAnk: [132, 130] }
  ),
  pike_pushup: makeFrontPose(
    'floor',
    'Cabeza entra entre tus manos',
    { head: [120, 86], lSh: [96, 74], rSh: [144, 74], lEl: [88, 102], rEl: [152, 102], lWr: [88, 128], rWr: [152, 128], lHip: [104, 42], rHip: [136, 42], lKnee: [100, 86], rKnee: [140, 86], lAnk: [96, 130], rAnk: [144, 130] },
    { head: [120, 116], lSh: [96, 102], rSh: [144, 102], lEl: [76, 112], rEl: [164, 112], lWr: [88, 128], rWr: [152, 128], lHip: [104, 52], rHip: [136, 52], lKnee: [100, 92], rKnee: [140, 92], lAnk: [96, 130], rAnk: [144, 130] }
  ),

  // === CALISTENIA TIRÓN ===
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
  assisted_pullup: makeFrontPose(
    'assisted_bar_pad',
    'Baja lento 4–5 seg · Codos abajo',
    { head: [120, 56], lSh: [100, 54], rSh: [140, 54], lEl: [90, 38], rEl: [150, 38], lWr: [84, 22], rWr: [156, 22], lHip: [108, 90], rHip: [132, 90], lKnee: [108, 114], rKnee: [132, 114], lAnk: [108, 126], rAnk: [132, 126] },
    { head: [120, 18], lSh: [98, 36], rSh: [142, 36], lEl: [74, 52], rEl: [166, 52], lWr: [84, 22], rWr: [156, 22], lHip: [108, 72], rHip: [132, 72], lKnee: [108, 98], rKnee: [132, 98], lAnk: [108, 110], rAnk: [132, 110] }
  ),
  pullup: makeFrontPose(
    'high_bar',
    'Codos hacia abajo · Barbilla arriba',
    { head: [120, 58], lSh: [100, 56], rSh: [140, 56], lEl: [90, 38], rEl: [150, 38], lWr: [84, 22], rWr: [156, 22], lHip: [108, 94], rHip: [132, 94], lKnee: [108, 120], rKnee: [132, 120], lAnk: [108, 144], rAnk: [132, 144] },
    { head: [120, 16], lSh: [98, 36], rSh: [142, 36], lEl: [74, 52], rEl: [166, 52], lWr: [84, 22], rWr: [156, 22], lHip: [108, 74], rHip: [132, 74], lKnee: [108, 100], rKnee: [132, 100], lAnk: [108, 126], rAnk: [132, 126] }
  ),

  // === CALISTENIA CORE ===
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
  captains_chair_raise: makeFrontPose(
    'captains_chair',
    'Antebrazos firmes · Sube pelvis',
    { head: [120, 32], lSh: [98, 48], rSh: [142, 48], lEl: [86, 68], rEl: [154, 68], lWr: [86, 52], rWr: [154, 52], lHip: [108, 86], rHip: [132, 86], lKnee: [108, 112], rKnee: [132, 112], lAnk: [108, 136], rAnk: [132, 136] },
    { head: [120, 32], lSh: [98, 48], rSh: [142, 48], lEl: [86, 68], rEl: [154, 68], lWr: [86, 52], rWr: [154, 52], lHip: [108, 82], rHip: [132, 82], lKnee: [110, 74], rKnee: [130, 74], lAnk: [112, 68], rAnk: [128, 68] }
  ),
  tuck_lsit: makeFrontPose(
    'parallel_bars',
    'Rodillas pegadas al pecho · Hombros abajo',
    { head: [120, 44], lSh: [100, 60], rSh: [140, 60], lEl: [92, 80], rEl: [148, 80], lWr: [88, 100], rWr: [152, 100], lHip: [108, 100], rHip: [132, 100], lKnee: [104, 108], rKnee: [136, 108], lAnk: [110, 126], rAnk: [130, 126] },
    { head: [120, 42], lSh: [100, 58], rSh: [140, 58], lEl: [92, 78], rEl: [148, 78], lWr: [88, 100], rWr: [152, 100], lHip: [108, 96], rHip: [132, 96], lKnee: [102, 80], rKnee: [138, 80], lAnk: [110, 102], rAnk: [130, 102] }
  ),
  lsit: makeFrontPose(
    'parallel_bars',
    'Brazos bloqueados · Piernas rectas',
    { head: [120, 44], lSh: [100, 60], rSh: [140, 60], lEl: [92, 80], rEl: [148, 80], lWr: [88, 100], rWr: [152, 100], lHip: [108, 100], rHip: [132, 100], lKnee: [110, 108], rKnee: [130, 108], lAnk: [112, 122], rAnk: [128, 122] },
    { head: [120, 42], lSh: [100, 58], rSh: [140, 58], lEl: [92, 78], rEl: [148, 78], lWr: [88, 100], rWr: [152, 100], lHip: [108, 98], rHip: [132, 98], lKnee: [110, 98], rKnee: [130, 98], lAnk: [112, 98], rAnk: [128, 98] }
  ),

  // === CALISTENIA PIERNA ===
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
  assisted_pistol: makeFrontPose(
    'trx_straps_high',
    'TRX solo equilibra · Fuerza con pierna',
    { head: [120, 26], lSh: [100, 44], rSh: [140, 44], lEl: [90, 56], rEl: [150, 56], lWr: [84, 52], rWr: [156, 52], lHip: [106, 78], rHip: [134, 78], lKnee: [106, 104], rKnee: [136, 92], lAnk: [106, 132], rAnk: [140, 104] },
    { head: [120, 64], lSh: [100, 80], rSh: [140, 80], lEl: [88, 68], rEl: [152, 68], lWr: [84, 54], rWr: [156, 54], lHip: [106, 108], rHip: [134, 108], lKnee: [106, 112], rKnee: [136, 106], lAnk: [106, 132], rAnk: [142, 108] }
  ),
  pistol_squat: makeFrontPose(
    'floor',
    'Rodilla estable · Sin caer hacia dentro',
    { head: [120, 26], lSh: [100, 44], rSh: [140, 44], lEl: [92, 58], rEl: [148, 58], lWr: [94, 62], rWr: [146, 62], lHip: [106, 78], rHip: [134, 78], lKnee: [106, 104], rKnee: [136, 92], lAnk: [106, 132], rAnk: [140, 104] },
    { head: [120, 64], lSh: [100, 80], rSh: [140, 80], lEl: [88, 84], rEl: [152, 84], lWr: [94, 86], rWr: [146, 86], lHip: [106, 108], rHip: [134, 108], lKnee: [106, 112], rKnee: [136, 106], lAnk: [106, 132], rAnk: [142, 108] }
  ),

  // === PLANET FITNESS PECHO / HOMBRO / TRÍCEPS ===
  bench_press: makeFrontPose(
    'bench_front_bar',
    'Barra Smith plana · Codos ~45°',
    { head: [120, 74], lSh: [96, 84], rSh: [144, 84], lEl: [86, 62], rEl: [154, 62], lWr: [82, 40], rWr: [158, 40], lHip: [106, 112], rHip: [134, 112], lKnee: [96, 118], rKnee: [144, 118], lAnk: [92, 132], rAnk: [148, 132] },
    { head: [120, 74], lSh: [96, 84], rSh: [144, 84], lEl: [72, 92], rEl: [168, 92], lWr: [82, 72], rWr: [158, 72], lHip: [106, 112], rHip: [134, 112], lKnee: [96, 118], rKnee: [144, 118], lAnk: [92, 132], rAnk: [148, 132] }
  ),
  incline_smith_press: makeFrontPose(
    'incline_bench_bar',
    'Pecho superior · Guías Smith verticales',
    { head: [120, 48], lSh: [96, 64], rSh: [144, 64], lEl: [88, 46], rEl: [152, 46], lWr: [82, 26], rWr: [158, 26], lHip: [106, 102], rHip: [134, 102], lKnee: [96, 112], rKnee: [144, 112], lAnk: [92, 132], rAnk: [148, 132] },
    { head: [120, 48], lSh: [96, 64], rSh: [144, 64], lEl: [72, 76], rEl: [168, 76], lWr: [82, 56], rWr: [158, 56], lHip: [106, 102], rHip: [134, 102], lKnee: [96, 112], rKnee: [144, 112], lAnk: [92, 132], rAnk: [148, 132] }
  ),
  incline_db_press: makeFrontPose(
    'incline_bench_db',
    'Mancuernas a 45° · Junta suave arriba',
    { head: [120, 48], lSh: [96, 64], rSh: [144, 64], lEl: [92, 46], rEl: [148, 46], lWr: [104, 28], rWr: [136, 28], lHip: [106, 102], rHip: [134, 102], lKnee: [96, 112], rKnee: [144, 112], lAnk: [92, 132], rAnk: [148, 132] },
    { head: [120, 48], lSh: [96, 64], rSh: [144, 64], lEl: [74, 76], rEl: [166, 76], lWr: [82, 56], rWr: [158, 56], lHip: [106, 102], rHip: [134, 102], lKnee: [96, 112], rKnee: [144, 112], lAnk: [92, 132], rAnk: [148, 132] }
  ),
  db_bench_press: makeFrontPose(
    'bench_front_db',
    'Mancuernas independientes · Codos ~45°',
    { head: [120, 74], lSh: [96, 84], rSh: [144, 84], lEl: [92, 62], rEl: [148, 62], lWr: [104, 40], rWr: [136, 40], lHip: [106, 112], rHip: [134, 112], lKnee: [96, 118], rKnee: [144, 118], lAnk: [92, 132], rAnk: [148, 132] },
    { head: [120, 74], lSh: [96, 84], rSh: [144, 84], lEl: [72, 92], rEl: [168, 92], lWr: [82, 70], rWr: [158, 70], lHip: [106, 112], rHip: [134, 112], lKnee: [96, 118], rKnee: [144, 118], lAnk: [92, 132], rAnk: [148, 132] }
  ),
  chest_fly: makeFrontPose(
    'cables_wide',
    'Pec Deck · Hombros pegados al respaldo',
    { head: [120, 32], lSh: [98, 48], rSh: [142, 48], lEl: [66, 54], rEl: [174, 54], lWr: [44, 56], rWr: [196, 56], lHip: [106, 88], rHip: [134, 88], lKnee: [104, 110], rKnee: [136, 110], lAnk: [102, 132], rAnk: [138, 132] },
    { head: [120, 32], lSh: [98, 48], rSh: [142, 48], lEl: [86, 62], rEl: [154, 62], lWr: [112, 66], rWr: [128, 66], lHip: [106, 88], rHip: [134, 88], lKnee: [104, 110], rKnee: [136, 110], lAnk: [102, 132], rAnk: [138, 132] }
  ),
  cable_crossover: makeFrontPose(
    'cables_wide',
    'Poleas altura media/baja · Cruza al frente',
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [68, 46], rEl: [172, 46], lWr: [40, 44], rWr: [200, 44], lHip: [106, 84], rHip: [134, 84], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] },
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [92, 66], rEl: [148, 66], lWr: [116, 78], rWr: [124, 78], lHip: [106, 84], rHip: [134, 84], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] }
  ),
  lateral_raise: makeFrontPose(
    'dumbbells',
    'Sube hasta línea de hombros · Sin encoger',
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [90, 68], rEl: [150, 68], lWr: [86, 88], rWr: [154, 88], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [104, 132], rAnk: [136, 132] },
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [68, 44], rEl: [172, 44], lWr: [42, 48], rWr: [198, 48], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [104, 132], rAnk: [136, 132] }
  ),
  shoulder_press: makeFrontPose(
    'seat_upright_bar',
    'Empuje vertical · Abdomen firme',
    { head: [120, 32], lSh: [98, 48], rSh: [142, 48], lEl: [76, 62], rEl: [164, 62], lWr: [78, 40], rWr: [162, 40], lHip: [106, 90], rHip: [134, 90], lKnee: [102, 112], rKnee: [138, 112], lAnk: [100, 132], rAnk: [140, 132] },
    { head: [120, 32], lSh: [98, 48], rSh: [142, 48], lEl: [86, 30], rEl: [154, 30], lWr: [86, 12], rWr: [154, 12], lHip: [106, 90], rHip: [134, 90], lKnee: [102, 112], rKnee: [138, 112], lAnk: [100, 132], rAnk: [140, 132] }
  ),
  triceps_pushdown: makeFrontPose(
    'cable_center',
    'Codos pegados a costillas',
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [94, 68], rEl: [146, 68], lWr: [108, 54], rWr: [132, 54], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] },
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [94, 68], rEl: [146, 68], lWr: [104, 92], rWr: [136, 92], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] }
  ),
  overhead_triceps: makeFrontPose(
    'cable_center',
    'Codos altos cerca de la cabeza',
    { head: [120, 30], lSh: [98, 46], rSh: [142, 46], lEl: [98, 24], rEl: [142, 24], lWr: [112, 34], rWr: [128, 34], lHip: [106, 84], rHip: [134, 84], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] },
    { head: [120, 30], lSh: [98, 46], rSh: [142, 46], lEl: [98, 26], rEl: [142, 26], lWr: [106, 10], rWr: [134, 10], lHip: [106, 84], rHip: [134, 84], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] }
  ),

  // === PLANET FITNESS ESPALDA / BÍCEPS ===
  lat_pulldown: makeFrontPose(
    'pulldown_bar',
    'Agarre ancho · Jala codos hacia abajo',
    { head: [120, 44], lSh: [98, 58], rSh: [142, 58], lEl: [86, 38], rEl: [154, 38], lWr: [76, 20], rWr: [164, 20], lHip: [106, 96], rHip: [134, 96], lKnee: [102, 114], rKnee: [138, 114], lAnk: [102, 132], rAnk: [138, 132] },
    { head: [120, 46], lSh: [98, 60], rSh: [142, 60], lEl: [72, 74], rEl: [168, 74], lWr: [76, 54], rWr: [164, 54], lHip: [106, 96], rHip: [134, 96], lKnee: [102, 114], rKnee: [138, 114], lAnk: [102, 132], rAnk: [138, 132] }
  ),
  cable_pullover: makeFrontPose(
    'pulldown_bar',
    'Brazos casi rectos · Aprieta dorsales',
    { head: [120, 36], lSh: [98, 50], rSh: [142, 50], lEl: [94, 34], rEl: [146, 34], lWr: [92, 22], rWr: [148, 22], lHip: [106, 88], rHip: [134, 88], lKnee: [104, 110], rKnee: [136, 110], lAnk: [104, 132], rAnk: [136, 132] },
    { head: [120, 36], lSh: [98, 50], rSh: [142, 50], lEl: [94, 70], rEl: [146, 70], lWr: [94, 90], rWr: [146, 90], lHip: [106, 88], rHip: [134, 88], lKnee: [104, 110], rKnee: [136, 110], lAnk: [104, 132], rAnk: [136, 132] }
  ),
  cable_row: makeFrontPose(
    'cable_center',
    'Jala simétrico al ombligo',
    { head: [120, 48], lSh: [98, 62], rSh: [142, 62], lEl: [94, 72], rEl: [146, 72], lWr: [110, 74], rWr: [130, 74], lHip: [106, 102], rHip: [134, 102], lKnee: [102, 116], rKnee: [138, 116], lAnk: [102, 130], rAnk: [138, 130] },
    { head: [120, 48], lSh: [98, 62], rSh: [142, 62], lEl: [78, 78], rEl: [162, 78], lWr: [104, 82], rWr: [136, 82], lHip: [106, 102], rHip: [134, 102], lKnee: [102, 116], rKnee: [138, 116], lAnk: [102, 130], rAnk: [138, 130] }
  ),
  bent_over_row: makeFrontPose(
    'smith_rails_row',
    'Torso inclinado · Jala barra al abdomen',
    { head: [120, 42], lSh: [96, 56], rSh: [144, 56], lEl: [90, 78], rEl: [150, 78], lWr: [88, 98], rWr: [152, 98], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] },
    { head: [120, 42], lSh: [96, 56], rSh: [144, 56], lEl: [76, 62], rEl: [164, 62], lWr: [88, 76], rWr: [152, 76], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] }
  ),
  face_pull: makeFrontPose(
    'cable_center',
    'Codos altos · Separa cuerda a orejas',
    { head: [120, 30], lSh: [98, 46], rSh: [142, 46], lEl: [104, 42], rEl: [136, 42], lWr: [114, 38], rWr: [126, 38], lHip: [106, 84], rHip: [134, 84], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] },
    { head: [120, 30], lSh: [98, 46], rSh: [142, 46], lEl: [68, 40], rEl: [172, 40], lWr: [84, 28], rWr: [156, 28], lHip: [106, 84], rHip: [134, 84], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] }
  ),
  bicep_curl: makeFrontPose(
    'dumbbells',
    'Codos pegados al torso · Sube simétrico',
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [92, 68], rEl: [148, 68], lWr: [88, 90], rWr: [152, 90], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] },
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [92, 68], rEl: [148, 68], lWr: [94, 48], rWr: [146, 48], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [102, 132], rAnk: [138, 132] }
  ),
  incline_bicep_curl: makeFrontPose(
    'incline_bench_db',
    'Banco 45° · Codos atrás estirando bíceps',
    { head: [120, 44], lSh: [96, 60], rSh: [144, 60], lEl: [88, 86], rEl: [152, 86], lWr: [84, 108], rWr: [156, 108], lHip: [106, 98], rHip: [134, 98], lKnee: [98, 114], rKnee: [142, 114], lAnk: [96, 132], rAnk: [144, 132] },
    { head: [120, 44], lSh: [96, 60], rSh: [144, 60], lEl: [88, 86], rEl: [152, 86], lWr: [94, 64], rWr: [146, 64], lHip: [106, 98], rHip: [134, 98], lKnee: [98, 114], rKnee: [142, 114], lAnk: [96, 132], rAnk: [144, 132] }
  ),

  // === PLANET FITNESS PIERNA / GLÚTEO / CORE ===
  leg_press: makeFrontPose(
    'leg_press_front',
    'Pies al ancho hombros · Rodillas rectas',
    { head: [120, 62], lSh: [98, 76], rSh: [142, 76], lEl: [90, 96], rEl: [150, 96], lWr: [86, 112], rWr: [154, 112], lHip: [106, 112], rHip: [134, 112], lKnee: [100, 80], rKnee: [140, 80], lAnk: [98, 46], rAnk: [142, 46] },
    { head: [120, 62], lSh: [98, 76], rSh: [142, 76], lEl: [90, 96], rEl: [150, 96], lWr: [86, 112], rWr: [154, 112], lHip: [106, 112], rHip: [134, 112], lKnee: [96, 94], rKnee: [144, 94], lAnk: [98, 72], rAnk: [142, 72] }
  ),
  smith_squat: makeFrontPose(
    'smith_rails_squat',
    'Barra en trapecio · Rodillas al frente',
    { head: [120, 26], lSh: [100, 44], rSh: [140, 44], lEl: [78, 58], rEl: [162, 58], lWr: [76, 40], rWr: [164, 40], lHip: [106, 78], rHip: [134, 78], lKnee: [102, 104], rKnee: [138, 104], lAnk: [98, 132], rAnk: [142, 132] },
    { head: [120, 56], lSh: [100, 74], rSh: [140, 74], lEl: [78, 88], rEl: [162, 88], lWr: [76, 70], rWr: [164, 70], lHip: [104, 104], rHip: [136, 104], lKnee: [92, 100], rKnee: [148, 100], lAnk: [98, 132], rAnk: [142, 132] }
  ),
  rdl: makeFrontPose(
    'dumbbells',
    'Mancuernas pegadas a los muslos',
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [94, 66], rEl: [146, 66], lWr: [98, 86], rWr: [142, 86], lHip: [106, 80], rHip: [134, 80], lKnee: [104, 106], rKnee: [136, 106], lAnk: [104, 132], rAnk: [136, 132] },
    { head: [120, 62], lSh: [98, 74], rSh: [142, 74], lEl: [96, 92], rEl: [144, 92], lWr: [100, 108], rWr: [140, 108], lHip: [106, 82], rHip: [134, 82], lKnee: [104, 108], rKnee: [136, 108], lAnk: [104, 132], rAnk: [136, 132] }
  ),
  leg_extension: makeFrontPose(
    'seat_leg_front',
    'Puntas al frente · Extiende ambas piernas',
    { head: [120, 32], lSh: [98, 48], rSh: [142, 48], lEl: [90, 68], rEl: [150, 68], lWr: [86, 86], rWr: [154, 86], lHip: [106, 88], rHip: [134, 88], lKnee: [102, 92], rKnee: [138, 92], lAnk: [102, 124], rAnk: [138, 124] },
    { head: [120, 32], lSh: [98, 48], rSh: [142, 48], lEl: [90, 68], rEl: [150, 68], lWr: [86, 86], rWr: [154, 86], lHip: [106, 88], rHip: [134, 88], lKnee: [102, 92], rKnee: [138, 92], lAnk: [102, 96], rAnk: [138, 96] }
  ),
  seated_leg_curl: makeFrontPose(
    'seat_leg_front',
    'Muslos fijos · Flexiona talones abajo',
    { head: [120, 32], lSh: [98, 48], rSh: [142, 48], lEl: [90, 68], rEl: [150, 68], lWr: [86, 86], rWr: [154, 86], lHip: [106, 88], rHip: [134, 88], lKnee: [102, 92], rKnee: [138, 92], lAnk: [102, 96], rAnk: [138, 96] },
    { head: [120, 32], lSh: [98, 48], rSh: [142, 48], lEl: [90, 68], rEl: [150, 68], lWr: [86, 86], rWr: [154, 86], lHip: [106, 88], rHip: [134, 88], lKnee: [102, 92], rKnee: [138, 92], lAnk: [102, 124], rAnk: [138, 124] }
  ),
  prone_leg_curl: makeFrontPose(
    'bench_front',
    'Cadera pegada al banco · Talones arriba',
    { head: [120, 74], lSh: [98, 86], rSh: [142, 86], lEl: [88, 98], rEl: [152, 98], lWr: [84, 112], rWr: [156, 112], lHip: [106, 94], rHip: [134, 94], lKnee: [102, 102], rKnee: [138, 102], lAnk: [102, 114], rAnk: [138, 114] },
    { head: [120, 74], lSh: [98, 86], rSh: [142, 86], lEl: [88, 98], rEl: [152, 98], lWr: [84, 112], rWr: [156, 112], lHip: [106, 94], rHip: [134, 94], lKnee: [102, 102], rKnee: [138, 102], lAnk: [102, 62], rAnk: [138, 62] }
  ),
  trx_hamstring_curl: makeFrontPose(
    'trx_straps_low_front',
    'Puente de glúteo activo · Jala TRX',
    { head: [120, 114], lSh: [98, 120], rSh: [142, 120], lEl: [84, 126], rEl: [156, 126], lWr: [72, 128], rWr: [168, 128], lHip: [106, 104], rHip: [134, 104], lKnee: [104, 94], rKnee: [136, 94], lAnk: [104, 86], rAnk: [136, 86] },
    { head: [120, 114], lSh: [98, 120], rSh: [142, 120], lEl: [84, 126], rEl: [156, 126], lWr: [72, 128], rWr: [168, 128], lHip: [106, 96], rHip: [134, 96], lKnee: [100, 68], rKnee: [140, 68], lAnk: [104, 88], rAnk: [136, 88] }
  ),
  back_extension: makeFrontPose(
    'bench_front',
    'Espalda neutra · Aprieta glúteo al subir',
    { head: [120, 94], lSh: [98, 92], rSh: [142, 92], lEl: [88, 104], rEl: [152, 104], lWr: [102, 94], rWr: [138, 94], lHip: [106, 76], rHip: [134, 76], lKnee: [104, 104], rKnee: [136, 104], lAnk: [102, 130], rAnk: [138, 130] },
    { head: [120, 32], lSh: [98, 48], rSh: [142, 48], lEl: [88, 62], rEl: [152, 62], lWr: [102, 52], rWr: [138, 52], lHip: [106, 76], rHip: [134, 76], lKnee: [104, 104], rKnee: [136, 104], lAnk: [102, 130], rAnk: [138, 130] }
  ),
  glute_kickback: makeFrontPose(
    'glute_machine_front',
    'Cadera cuadrada · Empuja talón atrás',
    { head: [120, 36], lSh: [98, 50], rSh: [142, 50], lEl: [88, 64], rEl: [152, 64], lWr: [96, 56], rWr: [144, 56], lHip: [106, 82], rHip: [134, 82], lKnee: [106, 108], rKnee: [134, 106], lAnk: [106, 132], rAnk: [134, 126] },
    { head: [120, 36], lSh: [98, 50], rSh: [142, 50], lEl: [88, 64], rEl: [152, 64], lWr: [96, 56], rWr: [144, 56], lHip: [106, 82], rHip: [134, 82], lKnee: [106, 108], rKnee: [138, 88], lAnk: [106, 132], rAnk: [142, 74] }
  ),
  decline_crunch: makeFrontPose(
    'bench_front',
    'Enrolla costillas hacia la pelvis',
    { head: [120, 96], lSh: [98, 102], rSh: [142, 102], lEl: [84, 96], rEl: [156, 96], lWr: [98, 88], rWr: [142, 88], lHip: [106, 86], rHip: [134, 86], lKnee: [100, 68], rKnee: [140, 68], lAnk: [102, 92], rAnk: [138, 92] },
    { head: [120, 50], lSh: [98, 66], rSh: [142, 66], lEl: [86, 60], rEl: [154, 60], lWr: [98, 50], rWr: [142, 50], lHip: [106, 86], rHip: [134, 86], lKnee: [100, 68], rKnee: [140, 68], lAnk: [102, 92], rAnk: [138, 92] }
  ),
  pallof_press: makeFrontPose(
    'band_side_front',
    'Resiste la torsión · Hombros quietos',
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [88, 62], rEl: [152, 62], lWr: [112, 62], rWr: [128, 62], lHip: [106, 82], rHip: [134, 82], lKnee: [102, 108], rKnee: [138, 108], lAnk: [98, 132], rAnk: [142, 132] },
    { head: [120, 28], lSh: [98, 44], rSh: [142, 44], lEl: [106, 56], rEl: [134, 56], lWr: [114, 58], rWr: [126, 58], lHip: [106, 82], rHip: [134, 82], lKnee: [102, 108], rKnee: [138, 108], lAnk: [98, 132], rAnk: [142, 132] }
  ),

  // === CARDIO & ACTION BLACK ===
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
  rowing_machine: makeFrontPose(
    'cable_center',
    'Empuja piernas primero · Jala simétrico',
    { head: [120, 46], lSh: [98, 60], rSh: [142, 60], lEl: [92, 66], rEl: [148, 66], lWr: [110, 68], rWr: [130, 68], lHip: [106, 104], rHip: [134, 104], lKnee: [96, 88], rKnee: [144, 88], lAnk: [102, 118], rAnk: [138, 118] },
    { head: [120, 50], lSh: [98, 64], rSh: [142, 64], lEl: [78, 80], rEl: [162, 80], lWr: [106, 82], rWr: [134, 82], lHip: [106, 108], rHip: [134, 108], lKnee: [100, 112], rKnee: [140, 112], lAnk: [102, 118], rAnk: [138, 118] }
  ),
  battle_rope: makeFrontPose(
    'battle_ropes_front',
    'Ondas alternadas · Media sentadilla firme',
    { head: [120, 36], lSh: [98, 52], rSh: [142, 52], lEl: [90, 74], rEl: [150, 56], lWr: [86, 86], rWr: [154, 48], lHip: [104, 88], rHip: [136, 88], lKnee: [98, 110], rKnee: [142, 110], lAnk: [94, 132], rAnk: [146, 132] },
    { head: [120, 36], lSh: [98, 52], rSh: [142, 52], lEl: [90, 56], rEl: [150, 74], lWr: [86, 48], rWr: [154, 86], lHip: [104, 88], rHip: [136, 88], lKnee: [98, 110], rKnee: [142, 110], lAnk: [94, 132], rAnk: [146, 132] }
  ),
  jump_rope: makeFrontPose(
    'jump_rope_front',
    'Codos pegados · Giro con muñecas',
    { head: [120, 28], lSh: [100, 44], rSh: [140, 44], lEl: [88, 64], rEl: [152, 64], lWr: [72, 70], rWr: [168, 70], lHip: [106, 80], rHip: [134, 80], lKnee: [106, 106], rKnee: [134, 106], lAnk: [106, 132], rAnk: [134, 132] },
    { head: [120, 18], lSh: [100, 34], rSh: [140, 34], lEl: [88, 54], rEl: [152, 54], lWr: [72, 60], rWr: [168, 60], lHip: [106, 70], rHip: [134, 70], lKnee: [106, 96], rKnee: [134, 96], lAnk: [106, 120], rAnk: [134, 120] }
  ),
  hiit: makeFrontPose(
    'floor',
    'Ritmo constante · Rodillas estables',
    { head: [120, 28], lSh: [100, 44], rSh: [140, 44], lEl: [92, 64], rEl: [148, 64], lWr: [90, 82], rWr: [150, 82], lHip: [106, 78], rHip: [134, 78], lKnee: [104, 104], rKnee: [136, 104], lAnk: [104, 132], rAnk: [136, 132] },
    { head: [120, 18], lSh: [100, 34], rSh: [140, 34], lEl: [72, 24], rEl: [168, 24], lWr: [62, 12], rWr: [178, 12], lHip: [106, 70], rHip: [134, 70], lKnee: [96, 98], rKnee: [144, 98], lAnk: [86, 126], rAnk: [154, 126] }
  )
};

export const ANIMATION_OPTIONS = [
  { key: 'incline_pushup', label: 'Flexiones Inclinadas (Smith / Banco)' },
  { key: 'pushup', label: 'Flexiones Estrictas' },
  { key: 'diamond_pushup', label: 'Flexiones Diamante' },
  { key: 'dips', label: 'Fondos en Paralelas (Torre Libre)' },
  { key: 'assisted_dip', label: 'Fondos en Máquina Asistida PF' },
  { key: 'pike_pushup', label: 'Pike Push-Ups (Hombro)' },
  { key: 'dead_hang', label: 'Dead Hang (Colgado en Barra)' },
  { key: 'scapular_pull', label: 'Scapular Pulls (Retracción Escapular)' },
  { key: 'inverted_row', label: 'Remo Invertido (Smith / TRX)' },
  { key: 'assisted_pullup', label: 'Dominadas Asistidas / Negativas' },
  { key: 'pullup', label: 'Dominadas Estrictas' },
  { key: 'plank', label: 'Plancha Frontal' },
  { key: 'hollow_hold', label: 'Hollow Body Hold' },
  { key: 'hanging_raise', label: 'Elevación de Rodillas Colgado' },
  { key: 'captains_chair_raise', label: "Elevación de Piernas en Torre (Captain's Chair)" },
  { key: 'tuck_lsit', label: 'Tuck L-Sit (Rodillas al Pecho)' },
  { key: 'lsit', label: 'L-Sit Completo' },
  { key: 'squat', label: 'Sentadilla Corporal Profunda' },
  { key: 'lunge', label: 'Zancada Búlgara' },
  { key: 'assisted_pistol', label: 'Pistol Squat Asistida (TRX)' },
  { key: 'pistol_squat', label: 'Pistol Squat Libre' },
  { key: 'bench_press', label: 'Press Plano en Máquina Smith' },
  { key: 'incline_smith_press', label: 'Press Inclinado en Smith' },
  { key: 'incline_db_press', label: 'Press Inclinado con Mancuernas' },
  { key: 'db_bench_press', label: 'Press Plano con Mancuernas' },
  { key: 'chest_fly', label: 'Pec Deck / Aperturas en Máquina' },
  { key: 'cable_crossover', label: 'Cruces en Poleas' },
  { key: 'lateral_raise', label: 'Elevaciones Laterales' },
  { key: 'shoulder_press', label: 'Press de Hombro en Smith / Mancuernas' },
  { key: 'triceps_pushdown', label: 'Extensión de Tríceps en Polea' },
  { key: 'overhead_triceps', label: 'Tríceps Sobre Cabeza en Polea' },
  { key: 'lat_pulldown', label: 'Jalón al Pecho (Lat Pulldown)' },
  { key: 'cable_pullover', label: 'Pull-Over en Polea Alta' },
  { key: 'cable_row', label: 'Remo Sentado en Polea Baja' },
  { key: 'bent_over_row', label: 'Remo Inclinado en Smith' },
  { key: 'face_pull', label: 'Face Pull en Polea Alta' },
  { key: 'bicep_curl', label: 'Curl de Bíceps de Pie' },
  { key: 'incline_bicep_curl', label: 'Curl de Bíceps en Banco Inclinado' },
  { key: 'leg_press', label: 'Prensa de Pierna (Leg Press)' },
  { key: 'smith_squat', label: 'Sentadilla en Máquina Smith' },
  { key: 'rdl', label: 'Peso Muerto Rumano con Mancuernas' },
  { key: 'leg_extension', label: 'Extensión de Cuádriceps en Máquina' },
  { key: 'seated_leg_curl', label: 'Curl Femoral Sentado en Máquina' },
  { key: 'prone_leg_curl', label: 'Curl Femoral Tumbado (Prone)' },
  { key: 'trx_hamstring_curl', label: 'TRX Hamstring Curl (Connexus)' },
  { key: 'back_extension', label: 'Banco Romano / Extensión de Espalda' },
  { key: 'glute_kickback', label: 'Máquina de Glúteo (Matrix Glute)' },
  { key: 'decline_crunch', label: 'Banco Declinado de Abdomen' },
  { key: 'pallof_press', label: 'Pallof Press / Anti-Rotación con Banda' },
  { key: 'treadmill', label: 'Caminata Inclinada en Cinta' },
  { key: 'stair_climber', label: 'Escaladora StairMaster' },
  { key: 'rowing_machine', label: 'Remo Ergómetro' },
  { key: 'battle_rope', label: 'Cuerda de Batalla (Metabólico)' },
  { key: 'jump_rope', label: 'Saltar Cuerda / Intervalos' },
  { key: 'hiit', label: 'Circuito Híbrido (Action Black / HIIT)' }
];
