import type { TerrainId } from './types';

export interface TerrainDef {
  id: TerrainId;
  name: string;
  rule: string;
  ground: string;
  groundAlt: string;
  road: string;
  deco: string[];
  decoRate: number;
  towerRange: number;
  manaRegen: number;
  monsterArmor: number;
  monsterSpeed: number;
  waterSpeed: number;
  /** 江城火炉：每隔 heatEvery 秒出现 heatFor 秒的热浪 */
  heatEvery?: number;
  heatFor?: number;
}

export const TERRAINS: Record<TerrainId, TerrainDef> = {
  plain: {
    id: 'plain', name: '平原', rule: '无特殊规则，适合熟悉玩法。',
    ground: '#a7da83', groundAlt: '#9bd47e', road: '#f9dc9c', deco: ['field-tree', 'field-grain', 'field-village'], decoRate: 0.06,
    towerRange: 1, manaRegen: 1, monsterArmor: 1, monsterSpeed: 1, waterSpeed: 1,
  },
  jiangcheng: {
    id: 'jiangcheng', name: '江城', rule: '水陆两条路。火炉：每 30 秒来一次 5 秒的热浪，所有塔攻速降低 20%。',
    ground: '#96dac0', groundAlt: '#89d3b3', road: '#f9d9a3', deco: ['field-tree', 'field-street', 'field-bloom'], decoRate: 0.07,
    towerRange: 1, manaRegen: 1, monsterArmor: 1, monsterSpeed: 1, waterSpeed: 1, heatEvery: 30, heatFor: 5,
  },
  gorge: {
    id: 'gorge', name: '峡谷', rule: '居高临下：塔射程 +10%。山石嶙峋：怪物护甲 +20%。',
    ground: '#a4cead', groundAlt: '#97c7a7', road: '#f0cca0', deco: ['field-peak', 'field-stone', 'field-fir'], decoRate: 0.12,
    towerRange: 1.1, manaRegen: 1, monsterArmor: 1.2, monsterSpeed: 1, waterSpeed: 1,
  },
  forest: {
    id: 'forest', name: '山林', rule: '灵气充沛：魔法回复 +25%。林间大雾：塔射程 -10%。',
    ground: '#7ec992', groundAlt: '#71bf8d', road: '#f4d198', deco: ['field-fir', 'field-fir', 'field-mushroom', 'field-fern'], decoRate: 0.14,
    towerRange: 0.9, manaRegen: 1.25, monsterArmor: 1, monsterSpeed: 1, waterSpeed: 1,
  },
  wetland: {
    id: 'wetland', name: '水乡', rule: '水陆两条路。泥泞：地面怪物移速 -10%，水生怪物移速 +10%。',
    ground: '#99dcaa', groundAlt: '#88d3a4', road: '#f6daaa', deco: ['field-lotus', 'field-grain', 'field-boat'], decoRate: 0.08,
    towerRange: 1, manaRegen: 1, monsterArmor: 1, monsterSpeed: 0.9, waterSpeed: 1.1,
  },
  hills: {
    id: 'hills', name: '丘陵', rule: '起伏的丘陵：可建造的位置更少，怪物移速 -5%。',
    ground: '#b2d980', groundAlt: '#a6d07a', road: '#f7d29a', deco: ['field-tree', 'field-peak', 'field-bamboo'], decoRate: 0.18,
    towerRange: 1, manaRegen: 1, monsterArmor: 1, monsterSpeed: 0.95, waterSpeed: 1,
  },
};
