export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  hidden: boolean;
  fragments: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_win', name: '初守山河', desc: '第一次通关。', hidden: false, fragments: 2 },
  { id: 'three_star', name: '滴水不漏', desc: '以三星通关任意关卡。', hidden: false, fragments: 2 },
  { id: 'sturgeon', name: '护鲟行动', desc: '净化中华鲟。', hidden: false, fragments: 3 },
  { id: 'crayfish', name: '夜宵管够', desc: '净化小龙虾王。', hidden: false, fragments: 3 },
  { id: 'monkeyking', name: '猴王归山', desc: '净化金丝猴王。', hidden: false, fragments: 3 },
  { id: 'jiutouniao', name: '九头鸟落', desc: '净化九头鸟，守住湖北。', hidden: false, fragments: 5 },
  { id: 'yeren_seen', name: '野人目击者', desc: '在神农架见到了野人。', hidden: true, fragments: 5 },
  { id: 'yeren_beaten', name: '这次拍清楚了', desc: '净化神农架野人。', hidden: true, fragments: 10 },
  { id: 'reganmian', name: '过早', desc: '在武汉吃到热干面。', hidden: true, fragments: 1 },
  { id: 'yellow_crane', name: '昔人已乘黄鹤去', desc: '召唤黄鹤楼的黄鹤。', hidden: true, fragments: 2 },
  { id: 'three_gorges', name: '高峡出平湖', desc: '开启三峡大坝泄洪。', hidden: true, fragments: 2 },
  { id: 'jingzhou', name: '大意失荆州', desc: '在荆州区漏掉了怪物。', hidden: true, fragments: 1 },
  { id: 'wolong', name: '卧龙出山', desc: '三星通关襄城区，习得"借东风"。', hidden: true, fragments: 3 },
  { id: 'retro', name: '上上下下左右左右', desc: '在标题画面输入了那串秘籍。', hidden: true, fragments: 2 },
  { id: 'night_owl', name: '夜猫子', desc: '在深夜守卫山河。', hidden: true, fragments: 1 },
  { id: 'laoxiang', name: '老乡见老乡', desc: '把家乡选为湖北。', hidden: true, fragments: 1 },
];

export const ACHIEVEMENT_MAP: Record<string, AchievementDef> = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
