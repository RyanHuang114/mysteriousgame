/* SoftField: fixed-weight soft activations over player vitals.
 * Not a trained network — a multi-factor “scenario field” that nudges
 * deltas / probabilities while keeping expected values near legacy constants.
 *
 * When activation ≈ 0.5, modulateDelta(base) ≈ base
 *   (factor = 0.75 + 0.5 * a).
 */

const PROFILES = {
  daily: {
    bias: -0.15,
    w: { live: 0.55, mood: 0.7, luck: 0.25, social: 0.2, teacher: 0.15, integrity: 0.2, energy: 0.25 },
  },
  lunch: {
    bias: -0.1,
    w: { live: 0.35, mood: 0.9, luck: 0.35, social: 0.15, teacher: 0.05, integrity: 0.1, energy: 0.3 },
  },
  lottery: {
    bias: -0.35,
    w: { live: 0.1, mood: 0.35, luck: 1.25, social: 0.05, teacher: 0.05, integrity: 0.15, energy: 0.1 },
  },
  inspiration: {
    bias: -0.2,
    w: { live: 0.2, mood: 0.55, luck: 0.45, social: 0.1, teacher: 0.2, integrity: 0.25, energy: 0.35 },
  },
  contest: {
    bias: -0.05,
    w: { live: 0.25, mood: 0.35, luck: 0.55, social: 0.35, teacher: 0.3, integrity: 0.2, energy: 0.2 },
  },
  lesson: {
    bias: -0.1,
    w: { live: 0.45, mood: 0.5, luck: 0.15, social: 0.1, teacher: 0.35, integrity: 0.25, energy: 0.55 },
  },
  trigger: {
    bias: -0.25,
    w: { live: 0.3, mood: 0.55, luck: 0.4, social: 0.45, teacher: 0.15, integrity: 0.15, energy: 0.2 },
  },
};

let lastActivation = 0.5;
let lastProfile = 'daily';

function clamp01(x) {
  if (x < 0) return 0;
  if (x > 1) return 1;
  return x;
}

function sigmoid(z) {
  if (z > 20) return 1;
  if (z < -20) return 0;
  return 1 / (1 + Math.exp(-z));
}

function features(character) {
  const liveMax = Math.max(1, character.getLive_max());
  const moodMax = Math.max(1, character.getMood_max());
  return {
    live: clamp01(character.getLive() / liveMax),
    mood: clamp01(character.getMood() / moodMax),
    luck: clamp01(character.getLuckiness() / 100),
    social: clamp01(character.getSocialexp() / 100),
    teacher: clamp01((character.getTeachercred() + 50) / 150),
    integrity: clamp01(character.getIntegrity() / 100),
    energy: clamp01((character.getEnergy() + 3) / 12),
  };
}

export function activation(character, profileName = 'daily') {
  const profile = PROFILES[profileName] || PROFILES.daily;
  const f = features(character);
  let z = profile.bias;
  const keys = Object.keys(profile.w);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    z += profile.w[k] * (f[k] !== undefined ? f[k] : 0.5);
  }
  const a = sigmoid(z);
  lastActivation = a;
  lastProfile = profileName;
  return a;
}

/** Identity — gameplay numbers stay at legacy constants. SoftField only feeds HUD. */
export function modulateDelta(base, _character, _profileName = 'daily') {
  return base;
}

export function modulateProb(p, _character, _profileName = 'daily') {
  return p;
}

export function modulateScore(score, _character, _profileName = 'contest') {
  return score;
}

export function lastField() {
  return { activation: lastActivation, profile: lastProfile };
}

export function snapshotForStatus(character, clock) {
  const a = activation(character, 'daily');
  return {
    year: clock.year,
    month: clock.month,
    day: clock.day,
    weekday: clock.weekday || '',
    grade: clock.grade,
    semester: clock.semester,
    live: character.getLive(),
    liveMax: character.getLive_max(),
    mood: character.getMood(),
    moodMax: character.getMood_max(),
    gpa: character.getLastsemestergpa(),
    nationality: character.getNationality(),
    money: character.getMoney(),
    energy: character.getEnergy(),
    tension: a,
    tensionLabel: tensionLabel(a),
  };
}

function tensionLabel(a) {
  if (a < 0.28) return '沉滞';
  if (a < 0.42) return '平缓';
  if (a < 0.58) return '躁动';
  if (a < 0.72) return '紧绷';
  return '沸腾';
}

export const SoftField = {
  activation,
  modulateDelta,
  modulateProb,
  modulateScore,
  lastField,
  snapshotForStatus,
  PROFILES,
};
