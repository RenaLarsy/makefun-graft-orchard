// relics.js — tools of the trade. Relics are passive run-long bonuses,
// shown as a row of badges under the top bar; the combat engine checks
// `hasRelic(state, id)` at the moment each one matters.

const R = (id, name, icon, text) => ({ id, name, icon, text });

export const RELICS = [
  R('brass-secateurs', 'Brass Secateurs', '✂', 'Your first Strike each fight deals +4 damage.'),
  R('rain-barrel', 'Rain Barrel', '🛢', 'Start each fight with 6 Block.'),
  R('sun-dial', 'Sun Dial', '☀', '+1 Sunlight on the first turn of each fight.'),
  R('bee-box', 'Bee Box', '🐝', 'Start each fight with 1 Bloom.'),
  R('thorn-gloves', 'Thorn Gloves', '🧤', 'Start each fight with 3 Thorn.'),
  R('seed-pouch', 'Seed Pouch', '🌱', 'Draw 1 extra card on turn 1.'),
  R('copper-kettle', 'Copper Kettle', '🫖', 'Heal 3 HP after every fight.'),
  R('grafting-wax', 'Grafting Wax', '🕯', 'Hybrids you graft cost 1 less Sunlight.'),
  R('ripening-cellar', 'Ripening Cellar', '🍎', 'Cards ripen +1 extra each dawn (and rot sooner!).'),
  R('old-boots', 'Old Boots', '🥾', '+12 max HP. They have walked every row.'),
  R('lucky-pip', 'Lucky Pip', '🍀', 'Earn 25% more Pips from fights.'),
  R('frost-blanket', 'Frost Blanket', '🧣', 'Frost steals 1 less Sunlight from you.'),
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
export function hasRelic(run, id) {
  return run.relics.includes(id);
}
