// Gobble Run configuration: every tunable number of the game lives here,
// so the world, the turkey and the farmer all read the same truth.
export const GAME = {
  width: 1280,
  height: 800,
  groundY: 660,
  gravity: 0.62,
  jumpVelocity: -14.2,
  turkeyX: 240,
  escapeDistance: 1200,
  startHearts: 3,
  baseSpeed: 430,
  maxSpeed: 760,
  farmerStartGap: 210,
  farmerCatchGap: 46,
  hitFarmerLurch: 95,
  cornFarmerPush: 26,
  goldenCornFarmerPush: 60,
};

export const STAGES = [
  { from: 0, name: 'FARMYARD', sky: '#f7c873', far: '#e8a04c', near: '#c97e2e', ground: '#a8622a', grass: '#7fae4c' },
  { from: 400, name: 'BARN LANE', sky: '#f2a95e', far: '#d97f33', near: '#a85a1e', ground: '#8f5222', grass: '#6f9a3e' },
  { from: 800, name: 'THE KITCHEN', sky: '#e88f4a', far: '#c96a28', near: '#93491a', ground: '#7c4218', grass: '#5f8a36' },
];

export function stageFor(distance) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distance >= s.from) stage = s;
  return stage;
}

// Points and farmer effects for each collectible.
export const CORN_SCORE = 10;
export const GOLDEN_CORN_SCORE = 50;
