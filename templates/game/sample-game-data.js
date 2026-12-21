// templates/game/sample-game-data.js
// Sample Action RPG skills and inventory items
export const HOTBAR_SKILLS = [
  { key: '1', name: 'ฟันดาบ', icon: '⚔️', cooldown: 1.2, remaining: 0, cost: 0, locked: false },
  { key: '2', name: 'ลูกไฟเวท', icon: '🔥', cooldown: 4.0, remaining: 0, cost: 25, locked: false },
  { key: '3', name: 'โล่น้ำแข็ง', icon: '🛡️', cooldown: 6.5, remaining: 0, cost: 20, locked: false },
  { key: '4', name: 'ฮีลฉุกเฉิน', icon: '💚', cooldown: 8.0, remaining: 0, cost: 30, locked: false },
  { key: '5', name: 'พุ่งทะยาน', icon: '💨', cooldown: 3.0, remaining: 0, cost: 15, locked: false },
  { key: '6', name: 'อัลติเมท', icon: '⚡', cooldown: 12.0, remaining: 0, cost: 50, locked: true },
];

export const EQUIPPED_WEAPON = {
  id: 'wpn-iron',
  name: 'ดาบเหล็กกล้าแห่งรุ่งอรุณ',
  slot: 'weapon',
  rarity: 'rare',
  stats: { atk: 42, def: 8, spd: 12, crit: 10 },
  stackable: false,
  qty: 1,
  description: 'ดาบมาตรฐานสำหรับนักผจญภัยระดับกลาง',
};

export const INVENTORY_ITEMS = [
  {
    id: 'wpn-eclipse',
    name: 'ดาบจันทคราส (Eclipse Blade)',
    slot: 'weapon',
    rarity: 'legend',
    stats: { atk: 68, def: 4, spd: 16, crit: 22 },
    stackable: false,
    qty: 1,
    description: 'เพิ่มโอกาสคริติคอลสูงมากและมีพลังโจมตีเหนือกว่าอาวุธทั่วไป',
  },
  {
    id: 'wpn-oak',
    name: 'กระบองไม้โอ๊คฝึกหัด',
    slot: 'weapon',
    rarity: 'common',
    stats: { atk: 18, def: 12, spd: 8, crit: 4 },
    stackable: false,
    qty: 1,
    description: 'อาวุธพื้นฐานน้ำหนักเบา ป้องกันได้เล็กน้อย',
  },
  {
    id: 'wpn-arcane',
    name: 'มีดสั้นอาร์เคน',
    slot: 'weapon',
    rarity: 'epic',
    stats: { atk: 51, def: 6, spd: 24, crit: 18 },
    stackable: false,
    qty: 1,
    description: 'เพิ่มความเร็วการโจมตีอย่างชัดเจน เหมาะกับสายคอมโบ',
  },
];
