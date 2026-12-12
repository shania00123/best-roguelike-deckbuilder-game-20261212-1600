// Relics: run-long passives that bend the plan of every fight.
export const RELICS = {
  brass_keyring: { name: 'Brass Keyring', icon: '🗝', text: 'Start each combat with 6 Block.' },
  everlit_candle: { name: 'Everlit Candle', icon: '🕯', text: '+1 Energy on the first turn of each combat.' },
  misers_purse: { name: "Miser's Purse", icon: '👛', text: 'Gain 12 extra gold after every fight.' },
  whetstone: { name: 'Whetstone', icon: '🪨', text: 'Start each combat with 1 Strength.' },
  padded_coat: { name: 'Padded Coat', icon: '🧥', text: 'Start each combat with 1 Dexterity.' },
  ember_charm: { name: 'Ember Charm', icon: '🧿', text: 'Kindle burns for +2 damage.' },
  deep_pockets: { name: 'Deep Pockets', icon: '🎒', text: 'Draw 1 extra card on the first turn.' },
  iron_heart: { name: 'Iron Heart', icon: '🫀', text: '+12 Max HP. Heal 12 now.' },
  lucky_quill: { name: 'Lucky Quill', icon: '🪶', text: 'Card rewards offer 4 choices instead of 3.' },
  blood_inkwell: { name: 'Blood Inkwell', icon: '🩸', text: 'Heal 2 HP whenever you win a fight.' },
};
export function unownedRelics(owned) {
  return Object.keys(RELICS).filter((id) => !owned.includes(id));
}
