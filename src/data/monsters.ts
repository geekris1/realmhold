import type { MonsterDef, MonsterSkillId } from './types';

export const MONSTERS: MonsterDef[] = [
  // ---------- 小怪 ----------
  {
    id: 'boar', name: '野猪', emoji: '🐗', tint: '#7a5236', rank: 'minion', move: 'ground',
    hp: 90, armor: 15, mres: 0, speed: 50, bounty: 8, leak: 1, size: 15,
    skills: [{ id: 'charge', value: 0.6 }],
    habitat: '湖北山区丘陵', protection: '三有保护动物',
    science: '野猪适应力极强，近年在湖北多地种群恢复。被墨煞附身后，血量越低冲得越猛。',
  },
  {
    id: 'muntjac', name: '小麂', emoji: '🦌', tint: '#b07a45', rank: 'minion', move: 'ground',
    hp: 55, armor: 0, mres: 10, speed: 75, bounty: 6, leak: 1, size: 13,
    skills: [{ id: 'dash', value: 1, interval: 5, duration: 1.2 }],
    habitat: '神农架、鄂西山地', protection: '三有保护动物',
    science: '小麂是我国特有的小型鹿类，受惊时会发出类似狗叫的声音，所以又叫"吠麂"。',
  },
  {
    id: 'leopardcat', name: '豹猫', emoji: '🐆', tint: '#a8823c', rank: 'minion', move: 'ground',
    hp: 70, armor: 5, mres: 15, speed: 60, bounty: 9, leak: 1, size: 13,
    skills: [{ id: 'stealth' }],
    habitat: '湖北林地与农田边缘', protection: '国家二级保护动物',
    science: '豹猫是夜行性的小型猫科动物，擅长隐蔽。只有贴近塔、或被编钟塔的钟声笼罩时才会现形。',
  },
  {
    id: 'weasel', name: '黄鼬', emoji: '🦡', tint: '#c9913f', rank: 'minion', move: 'ground',
    hp: 50, armor: 0, mres: 0, speed: 70, bounty: 7, leak: 1, size: 12,
    skills: [{ id: 'stealGold', value: 15 }],
    habitat: '湖北城乡各地', protection: '三有保护动物',
    science: '也就是黄鼠狼。它其实主要吃老鼠，是农田益兽。漏过去会顺走你的铜钱。',
  },
  {
    id: 'pochard', name: '青头潜鸭', emoji: '🦆', tint: '#2f6b5a', rank: 'minion', move: 'flying',
    hp: 60, armor: 0, mres: 20, speed: 65, bounty: 8, leak: 1, size: 13,
    skills: [],
    habitat: '武汉府河湿地', protection: '国家一级保护动物',
    science: '全球极危鸟类，野外不足千只。武汉是它重要的繁殖地之一，会飞，投石车打不到。',
  },
  {
    id: 'swan', name: '小天鹅', emoji: '🦢', tint: '#e8e8e8', rank: 'minion', move: 'flying',
    hp: 110, armor: 5, mres: 25, speed: 50, bounty: 10, leak: 1, size: 15,
    skills: [{ id: 'healAura', value: 4, radius: 90 }],
    habitat: '洪湖、沉湖湿地越冬', protection: '国家二级保护动物',
    science: '每年冬天从西伯利亚飞来湖北越冬。会持续治疗身边的同伴。',
  },
  {
    id: 'mandarin', name: '鸳鸯', emoji: '🦆', tint: '#d9633b', rank: 'minion', move: 'ground',
    hp: 65, armor: 5, mres: 10, speed: 55, bounty: 7, leak: 1, size: 12,
    skills: [{ id: 'pack', value: 0.3, radius: 70 }],
    habitat: '神农架大九湖', protection: '国家二级保护动物',
    science: '鸳鸯总是成对出现，身边有同伴时移速提高 30%。',
  },
  {
    id: 'goldenmonkey', name: '川金丝猴', emoji: '🐒', tint: '#d99a2b', rank: 'minion', move: 'ground',
    hp: 75, armor: 5, mres: 15, speed: 60, bounty: 9, leak: 1, size: 13,
    skills: [{ id: 'dash', value: 0.8, interval: 6, duration: 1 }, { id: 'stealGold', value: 10 }],
    habitat: '神农架', protection: '国家一级保护动物',
    science: '神农架是川金丝猴分布的最东端，种群已恢复到约 1600 只。会冲刺，也会顺走铜钱。',
  },
  {
    id: 'salamander', name: '大鲵', emoji: '🦎', tint: '#5b5a3a', rank: 'minion', move: 'water',
    hp: 140, armor: 10, mres: 20, speed: 40, bounty: 10, leak: 1, size: 15,
    skills: [{ id: 'regen', value: 0.02 }],
    habitat: '神农架、恩施山溪', protection: '国家二级保护动物',
    science: '就是"娃娃鱼"，叫声像婴儿啼哭，是现存最大的两栖动物。每秒回复 2% 生命。',
  },
  {
    id: 'porpoise', name: '长江江豚', emoji: '🐬', tint: '#7d8b99', rank: 'minion', move: 'water',
    hp: 120, armor: 5, mres: 15, speed: 55, bounty: 10, leak: 1, size: 15,
    skills: [{ id: 'dodge', value: 0.25 }],
    habitat: '长江湖北段', protection: '国家一级保护动物',
    science: '"微笑天使"，长江里仅剩的淡水鲸类。动作灵活，25% 概率躲开物理攻击。',
  },
  {
    id: 'crayfish', name: '小龙虾', emoji: '🦞', tint: '#c0392b', rank: 'minion', move: 'water',
    hp: 100, armor: 35, mres: 5, speed: 45, bounty: 9, leak: 1, size: 14,
    skills: [{ id: 'split', value: 2, spawn: 'shrimp' }],
    habitat: '潜江、洪湖', protection: '外来物种',
    science: '原产北美的克氏原螯虾，在湖北成了"国民夜宵"。壳硬，死后还会分裂出小虾米。',
  },
  {
    id: 'shrimp', name: '虾米', emoji: '🦐', tint: '#e0775a', rank: 'minion', move: 'water',
    hp: 30, armor: 10, mres: 0, speed: 70, bounty: 2, leak: 1, size: 9,
    skills: [],
    habitat: '小龙虾肚子里', protection: '无',
    science: '小龙虾被打散后跑出来的小家伙，跑得很快。',
  },
  // ---------- 精英 ----------
  {
    id: 'serow', name: '中华鬣羚', emoji: '🐐', tint: '#4a4036', rank: 'elite', move: 'ground',
    hp: 380, armor: 35, mres: 10, speed: 50, bounty: 30, leak: 3, size: 19,
    skills: [{ id: 'charge', value: 0.8 }],
    habitat: '鄂西悬崖峭壁', protection: '国家二级保护动物',
    science: '俗称"四不像"，能在近乎垂直的崖壁上行走。皮糙肉厚，残血时冲锋。',
  },
  {
    id: 'musk', name: '林麝', emoji: '🦌', tint: '#6b4e2e', rank: 'elite', move: 'ground',
    hp: 300, armor: 15, mres: 20, speed: 48, bounty: 30, leak: 3, size: 18,
    skills: [{ id: 'weakenAura', value: 0.25, radius: 110 }],
    habitat: '神农架', protection: '国家一级保护动物',
    science: '雄麝能分泌名贵的麝香。被附身后浓烈的气味会让附近的塔攻击力降低 25%。',
  },
  {
    id: 'stork', name: '黑鹳', emoji: '🐦', tint: '#222', rank: 'elite', move: 'flying',
    hp: 260, armor: 10, mres: 30, speed: 55, bounty: 30, leak: 3, size: 18,
    skills: [{ id: 'silenceTower', interval: 6, duration: 3, radius: 140 }],
    habitat: '长江中游湿地', protection: '国家一级保护动物',
    science: '性格机警，比大熊猫还稀少。每隔一段时间会沉默附近的一座塔。',
  },
  {
    id: 'eagle', name: '金雕', emoji: '🦅', tint: '#8a5a2b', rank: 'elite', move: 'flying',
    hp: 280, armor: 15, mres: 20, speed: 70, bounty: 32, leak: 3, size: 19,
    skills: [{ id: 'stunTower', interval: 7, duration: 1.5, radius: 150 }],
    habitat: '鄂西北高山', protection: '国家一级保护动物',
    science: '猛禽之王，俯冲时速可达 300 公里。会俯冲击晕附近的塔。',
  },
  {
    id: 'whitebear', name: '神农架白熊', emoji: '🐻‍❄️', tint: '#f3f3f3', rank: 'elite', move: 'ground',
    hp: 600, armor: 20, mres: 50, speed: 35, bounty: 40, leak: 4, size: 21,
    skills: [{ id: 'regen', value: 0.01 }],
    habitat: '神农架', protection: '国家二级保护动物',
    science: '神农架以出现白化动物闻名，白熊其实是黑熊的白化个体。魔抗很高，用物理塔对付它。',
  },
  // ---------- 首领 ----------
  {
    id: 'sturgeon', name: '中华鲟', emoji: '🐟', tint: '#56708a', rank: 'boss', move: 'water',
    hp: 1900, armor: 35, mres: 20, speed: 32, bounty: 150, leak: 10, size: 28,
    skills: [{ id: 'shield', value: 200, interval: 10 }, { id: 'revive', value: 0.35 }],
    habitat: '宜昌葛洲坝下游', protection: '国家一级保护动物',
    science: '"水中大熊猫"，在地球上生存了 1.4 亿年的活化石。会周期性生成护盾，倒下后还会复活一次。',
  },
  {
    id: 'monkeyking', name: '金丝猴王', emoji: '🐵', tint: '#e0a12b', rank: 'boss', move: 'ground',
    hp: 2200, armor: 15, mres: 30, speed: 45, bounty: 150, leak: 10, size: 27,
    skills: [
      { id: 'summon', value: 3, interval: 8, spawn: 'goldenmonkey' },
      { id: 'dash', value: 0.8, interval: 9, duration: 1.5 },
      { id: 'stealGold', value: 60 },
    ],
    habitat: '神农架大龙潭', protection: '国家一级保护动物',
    science: '猴群的首领，会不停召唤小猴子助阵。',
  },
  {
    id: 'crayfishking', name: '小龙虾王', emoji: '🦞', tint: '#8e1b12', rank: 'boss', move: 'water',
    hp: 2800, armor: 80, mres: 10, speed: 30, bounty: 160, leak: 10, size: 30,
    skills: [
      { id: 'stunTower', interval: 6, duration: 1.5, radius: 160 },
      { id: 'split', value: 6, spawn: 'crayfish' },
    ],
    habitat: '洪湖', protection: '外来物种',
    science: '护甲极高，用魔法塔或碎甲来对付它。钳子会夹晕附近的塔，死后裂成一堆小龙虾。',
  },
  {
    id: 'jiutouniao', name: '九头鸟', emoji: '🦅', tint: '#b8322a', rank: 'boss', move: 'flying',
    hp: 4200, armor: 30, mres: 40, speed: 34, bounty: 300, leak: 15, size: 34,
    skills: [
      { id: 'heads', value: 9 },
      { id: 'drainAura', value: 3, radius: 130 },
      { id: 'summon', value: 5, interval: 0, spawn: 'pochard' },
    ],
    habitat: '楚地神话', protection: '传说生物',
    science: '"天上九头鸟，地上湖北佬"。源自楚人崇拜的九凤。每掉一个头都会更狂暴，掉到第 6 和第 3 个头时会召唤鸟群并沉默周围的塔。',
  },
  {
    id: 'yeren', name: '神农架野人', emoji: '🦍', tint: '#5a3d2b', rank: 'boss', move: 'ground',
    hp: 3000, armor: 25, mres: 25, speed: 40, bounty: 200, leak: 0, size: 28,
    skills: [{ id: 'stealth' }, { id: 'harmless' }],
    habitat: '神农架（传说）', protection: '至今未被证实',
    science: '神农架流传了几十年的"野人"传说，目击者众多，却从没拍到过清晰的照片。',
  },
];

export const MONSTER_MAP: Record<string, MonsterDef> = Object.fromEntries(MONSTERS.map((m) => [m.id, m]));

export const SKILL_LABEL: Record<MonsterSkillId, string> = {
  dash: '冲刺',
  charge: '残血冲锋',
  stealth: '隐身',
  stealGold: '偷铜钱',
  pack: '成双',
  healAura: '治疗光环',
  regen: '再生',
  shield: '护盾',
  split: '分裂',
  weakenAura: '削弱光环',
  silenceTower: '沉默塔',
  stunTower: '击晕塔',
  drainAura: '吸魔',
  revive: '复活',
  summon: '召唤',
  dodge: '闪避',
  harmless: '无害',
  heads: '九头',
};

export const MOVE_LABEL = { ground: '地面', flying: '飞行', water: '水生' } as const;
export const RANK_LABEL = { minion: '小怪', elite: '精英', boss: '首领' } as const;
