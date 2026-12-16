import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { SIDE_POSES, FRONT_POSES } from '../client/src/utils/exerciseAnimations.js';

const TEST_PORT = '3020';
const TEST_DB = path.resolve(process.cwd(), './data/verify_test.db');
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

function cleanTestDb() {
  for (const suffix of ['', '-wal', '-shm']) {
    const p = `${TEST_DB}${suffix}`;
    if (fs.existsSync(p)) {
      try {
        fs.unlinkSync(p);
      } catch {
        // Ignore cleanup lock
      }
    }
  }
}

async function waitForHealth(timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.ok) return await res.json();
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Server did not respond to /api/health in time');
}

async function main() {
  cleanTestDb();

  const child = spawn(process.execPath, ['server/index.js'], {
    env: {
      ...process.env,
      PORT: TEST_PORT,
      HOST: '127.0.0.1',
      NODE_ENV: 'test',
      COOKIE_SECURE: 'false',
      DB_PATH: TEST_DB,
      ADMIN_USER: 'ddavalos',
      ADMIN_PASS: 'ejercicio2026'
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  let stderrBuf = '';
  child.stderr.on('data', (d) => {
    stderrBuf += d.toString();
  });

  try {
    const health = await waitForHealth();
    assert.equal(health.ok, true, '/api/health must return ok: true');
    console.log('✓ /api/health OK');

    // 1. Verify SPA HTML served at /
    const rootRes = await fetch(`${BASE_URL}/`);
    assert.equal(rootRes.status, 200, 'GET / should return 200');
    const html = await rootRes.text();
    assert.ok(html.includes('Ejercicios'), 'SPA HTML should include title');
    console.log('✓ Frontend SPA served at /');

    // 2. Verify unauthenticated /api/exercises returns 401
    const unauthRes = await fetch(`${BASE_URL}/api/exercises`);
    assert.equal(unauthRes.status, 401, 'Unauthenticated GET /api/exercises must return 401');
    console.log('✓ Auth guard returns 401');

    // 3. Login
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'ddavalos', password: 'ejercicio2026' })
    });
    assert.equal(loginRes.status, 200, 'Login should succeed');
    const setCookie = loginRes.headers.get('set-cookie');
    assert.ok(setCookie, 'Login should set session cookie');
    const cookieHeader = setCookie.split(';')[0];

    const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Cookie: cookieHeader }
    });
    const meData = await meRes.json();
    const apiToken = meData.user.api_token;
    assert.ok(apiToken && apiToken.length >= 32, 'User should have api_token');
    console.log('✓ Login & /api/auth/me OK');

    // 4. Verify seeded exercises & routines
    const exRes = await fetch(`${BASE_URL}/api/exercises`, {
      headers: { Cookie: cookieHeader }
    });
    const { exercises } = await exRes.json();
    assert.ok(exercises.length >= 50, `Expected >= 50 exercises, got ${exercises.length}`);
    const tracks = new Set(exercises.map((e) => e.progression_track).filter(Boolean));
    assert.equal(tracks.size, 4, 'Expected 4 calisthenics progression tracks');
    const animKeys = exercises.map((e) => e.animation_key);
    assert.equal(
      new Set(animKeys).size,
      exercises.length,
      'Every seeded exercise must have a unique animation_key'
    );
    for (const ex of exercises) {
      assert.ok(SIDE_POSES[ex.animation_key], `Missing SIDE_POSES for ${ex.slug} (${ex.animation_key})`);
      assert.ok(FRONT_POSES[ex.animation_key], `Missing FRONT_POSES for ${ex.slug} (${ex.animation_key})`);
    }
    console.log(`✓ Seeded ${exercises.length} exercises with ${exercises.length} unique Side+Front animations & ${tracks.size} calisthenics tracks`);

    const rtRes = await fetch(`${BASE_URL}/api/routines`, {
      headers: { Cookie: cookieHeader }
    });
    const { routines } = await rtRes.json();
    assert.ok(routines.length >= 9, `Expected >= 9 routines, got ${routines.length}`);
    const ppl6dSlugs = routines.filter((r) => r.plan_group === 'plan_principal_6d').map((r) => r.slug);
    assert.equal(ppl6dSlugs.length, 6, 'Expected 6 Lunes-Sábado PF México routines');
    const hasFullBody = routines.some((r) => r.plan_group === 'plan_fullbody_calistenia');
    assert.ok(hasFullBody, 'Full Body Calisthenics must exist');
    console.log(`✓ Seeded ${routines.length} routines (6d PF Bloque A/B + Full Body Calistenia + Action Black)`);

    // 5. Log workout with strength sets + cardio distance and verify PR detection
    const benchEx = exercises.find((e) => e.slug === 'pf-incline-db-press');
    assert.ok(benchEx, 'Incline DB press should exist');
    const today = new Date().toISOString().slice(0, 10);
    const wRes = await fetch(`${BASE_URL}/api/workouts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({
        title: 'Día 1 Empuje PF',
        workout_type: 'gym',
        location: 'Planet Fitness',
        date: today,
        duration_minutes: 55,
        distance_mi: 1.5,
        calories: 380,
        sets: [
          { exercise_id: benchEx.id, set_number: 1, weight_lb: 45, reps: 10, is_warmup: false },
          { exercise_id: benchEx.id, set_number: 2, weight_lb: 50, reps: 10, is_warmup: false }
        ]
      })
    });
    assert.equal(wRes.status, 201, 'Workout POST should return 201');
    const wData = await wRes.json();
    assert.ok(wData.newPrs.length > 0, 'Should detect PR on first workout');
    assert.equal(wData.workout.distance_mi, 1.5);
    console.log('✓ Workout logged + automatic PR detection OK');

    // 6. Test Calisthenics progression auto-unlock
    const pushLvl1 = exercises.find((e) => e.progression_track === 'push' && e.progression_level === 1);
    const pushLvl2 = exercises.find((e) => e.progression_track === 'push' && e.progression_level === 2);
    const progRes = await fetch(`${BASE_URL}/api/exercises/${pushLvl1.id}/progress`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ status: 'mastered', best_record: '3x15' })
    });
    const progData = await progRes.json();
    assert.equal(progData.unlockedNext.id, pushLvl2.id, 'Mastering level 1 should unlock level 2');
    console.log('✓ Calisthenics level mastery & auto-unlock OK');

    // 7. Test VeSync / Etekcity Fit 8S CSV import (kg + all 13 Fit 8S metrics)
    const sampleCsv = [
      'Time,Weight,Body Fat,Fat-Free Body Weight,Muscle Mass,Skeletal Muscle,Subcutaneous Fat,Protein,Body Water,Visceral Fat,BMI,BMR,Bone Mass,Metabolic Age',
      '2026-12-01 07:30:00,"65.8 kg","17.0%","54.6 kg","51.8 kg","48.0%","14.5%","19.2%","57.8%",6,24.2,1640,"3.1 kg",28',
      '2026-12-10 07:25:00,"65.0 kg","16.6%","54.2 kg","51.4 kg","48.6%","14.1%","19.5%","58.4%",6,23.9,1625,"3.1 kg",27'
    ].join('\n');
    const csvRes = await fetch(`${BASE_URL}/api/body/import-csv`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ csv: sampleCsv, defaultUnit: 'kg' })
    });
    const csvData = await csvRes.json();
    assert.equal(csvData.imported, 2, 'Should import 2 VeSync CSV rows');
    const bodyListRes = await fetch(`${BASE_URL}/api/body`, { headers: { Cookie: cookieHeader } });
    const bodyListData = await bodyListRes.json();
    assert.equal(bodyListData.latest.subcutaneous_fat_pct, 14.1, 'Should store subcutaneous_fat_pct');
    assert.equal(bodyListData.latest.protein_pct, 19.5, 'Should store protein_pct');
    assert.equal(bodyListData.latest.skeletal_muscle_pct, 48.6, 'Should store skeletal_muscle_pct');
    assert.equal(bodyListData.latest.metabolic_age, 27, 'Should store metabolic_age');
    console.log('✓ VeSync Etekcity Fit 8S CSV import (kg + 13 Fit 8S metrics) OK');

    // 7b. Test real Spanish VeSync CSV export with "Tiempo" and quoted DD/MM/YYYY, HH:MM
    const spanishVeSyncCsv = [
      'Tiempo,Peso,IMC,Grasa corporal,Peso corporal sin grasa,Grasa subcutánea,Grasa visceral,Agua corporal,Músculos esqueléticos,Masa muscular,La masa ósea,Proteína,BMR,Edad metabólica',
      '"14/12/2026, 21:43",67.35kg,24.1,16.8%,56.02kg,14.7%,7,60.0%,53.7%,53.17kg,2.80kg,18.9%,1611kcal,29',
      '"07/01/2026, 23:15",61.35kg,22.0,13.5%,53.06kg,11.9%,5,62.4%,55.8%,50.36kg,2.65kg,19.7%,1536kcal,27'
    ].join('\n');
    const esCsvRes = await fetch(`${BASE_URL}/api/body/import-csv`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ csv: spanishVeSyncCsv, defaultUnit: 'kg' })
    });
    const esCsvData = await esCsvRes.json();
    assert.equal(esCsvData.imported, 2, 'Should import 2 Spanish VeSync CSV rows');
    const esBodyRes = await fetch(`${BASE_URL}/api/body`, { headers: { Cookie: cookieHeader } });
    const esBodyData = await esBodyRes.json();
    const decRow = esBodyData.metrics.find((m) => m.date === '2026-12-14');
    const janRow = esBodyData.metrics.find((m) => m.date === '2026-01-07');
    assert.ok(decRow, 'Should parse "14/12/2026, 21:43" as 2026-12-14');
    assert.equal(decRow.body_fat_pct, 16.8);
    assert.equal(decRow.subcutaneous_fat_pct, 14.7);
    assert.equal(decRow.skeletal_muscle_pct, 53.7);
    assert.equal(decRow.protein_pct, 18.9);
    assert.equal(decRow.bmr, 1611);
    assert.equal(decRow.metabolic_age, 29);
    assert.ok(janRow, 'Should parse "07/01/2026, 23:15" as 2026-01-07');
    assert.equal(janRow.body_fat_pct, 13.5);
    assert.equal(janRow.visceral_fat, 5);
    assert.ok(!esBodyData.metrics.some((m) => m.date === '2026-14-12'), 'Must not produce invalid month 14');
    console.log('✓ Spanish VeSync CSV import ("Tiempo" + DD/MM/YYYY) OK');

    // 8. Test iPhone Shortcuts / Apple Health webhook with x-api-key & decimal BF
    const whRes = await fetch(`${BASE_URL}/api/body/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': apiToken },
      body: JSON.stringify({
        date: '2026-12-13',
        weight_lb: 164.2,
        body_fat: 0.158
      })
    });
    assert.equal(whRes.status, 201, 'Webhook should return 201');
    const whData = await whRes.json();
    assert.equal(whData.metric.body_fat_pct, 15.8, 'Decimal body_fat 0.158 should normalize to 15.8%');
    assert.ok(whData.metric.lean_mass_lb > 130, 'Should compute lean_mass_lb');

    // Second webhook on same date must update cleanly without 500
    const whRes2 = await fetch(`${BASE_URL}/api/body/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': apiToken },
      body: JSON.stringify({
        date: '2026-12-13',
        weight_kg: 65.0,
        body_fat: 0.166,
        bmi: 23.9,
        lean_mass_kg: 54.2
      })
    });
    assert.equal(whRes2.status, 201, 'Same-day webhook update should return 201');
    const whData2 = await whRes2.json();
    assert.equal(whData2.metric.body_fat_pct, 16.6, 'Updated body_fat should be 16.6%');
    assert.equal(whData2.metric.bmi, 23.9, 'Updated bmi should be 23.9');
    console.log('✓ Apple Health / Shortcuts webhook insert & same-day update OK');

    // 9. Stats endpoints
    const ovRes = await fetch(`${BASE_URL}/api/stats/overview`, { headers: { Cookie: cookieHeader } });
    assert.equal(ovRes.status, 200);
    const calRes = await fetch(`${BASE_URL}/api/stats/calendar`, { headers: { Cookie: cookieHeader } });
    assert.equal(calRes.status, 200);
    const prgRes = await fetch(`${BASE_URL}/api/stats/progress?exercise_id=${benchEx.id}`, {
      headers: { Cookie: cookieHeader }
    });
    assert.equal(prgRes.status, 200);
    console.log('✓ Stats overview, calendar & progress endpoints OK');

    // 10. Nutrition plan & nutritionist appointment checklist
    const nutGetRes = await fetch(`${BASE_URL}/api/nutrition`, { headers: { Cookie: cookieHeader } });
    assert.equal(nutGetRes.status, 200, 'GET /api/nutrition should return 200');
    const nutData = await nutGetRes.json();
    assert.equal(nutData.plan.calories_min, 1850, 'Seeded nutrition calories_min should be 1850');
    assert.ok(Array.isArray(nutData.plan.meals) && nutData.plan.meals.length >= 4, 'Should seed 4 meals');
    assert.ok(Array.isArray(nutData.questions) && nutData.questions.length >= 9, 'Should seed 9 nutritionist questions');

    const nutPlanPutRes = await fetch(`${BASE_URL}/api/nutrition/plan`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({
        calories_min: 1900,
        calories_max: 2050,
        nutritionist_summary: 'Ajuste confirmado tras cita.'
      })
    });
    assert.equal(nutPlanPutRes.status, 200, 'PUT /api/nutrition/plan should return 200');
    const nutPlanPutData = await nutPlanPutRes.json();
    assert.equal(nutPlanPutData.plan.calories_min, 1900);
    assert.equal(nutPlanPutData.plan.calories_max, 2050);
    assert.equal(nutPlanPutData.plan.nutritionist_summary, 'Ajuste confirmado tras cita.');

    const qPostRes = await fetch(`${BASE_URL}/api/nutrition/questions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({
        category: 'Menú actual',
        question: '¿Puedo cambiar arroz por papa cocida?',
        context_note: 'Para variar en comida'
      })
    });
    assert.equal(qPostRes.status, 201, 'POST /api/nutrition/questions should return 201');
    const qPostData = await qPostRes.json();
    const customQId = qPostData.question.id;

    const qPutRes = await fetch(`${BASE_URL}/api/nutrition/questions/${customQId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({
        is_asked: true,
        answer: 'Sí, ~200 g de papa cocida equivalen a media taza de arroz.'
      })
    });
    assert.equal(qPutRes.status, 200);
    const qPutData = await qPutRes.json();
    assert.equal(qPutData.question.is_asked, 1);
    assert.ok(qPutData.question.answer.includes('200 g'));

    const qDelRes = await fetch(`${BASE_URL}/api/nutrition/questions/${customQId}`, {
      method: 'DELETE',
      headers: { Cookie: cookieHeader }
    });
    assert.equal(qDelRes.status, 200);
    console.log('✓ Nutrition plan & nutritionist checklist CRUD OK');

    console.log('\nALL VERIFICATION CHECKS PASSED!');
  } finally {
    child.kill();
    await new Promise((r) => setTimeout(r, 300));
    cleanTestDb();
    if (stderrBuf.trim()) {
      console.error('Server stderr:', stderrBuf);
    }
  }
}

main().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
