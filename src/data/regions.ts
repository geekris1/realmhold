import type { CityDef, DistrictDef, ProvinceDef } from './types';

const P = (id: string, name: string, short: string, area: string, available = false): ProvinceDef => ({
  id, name, short, area, available,
});

export const PROVINCES: ProvinceDef[] = [
  P('beijing', '北京市', '京', '华北'),
  P('tianjin', '天津市', '津', '华北'),
  P('hebei', '河北省', '冀', '华北'),
  P('shanxi', '山西省', '晋', '华北'),
  P('neimenggu', '内蒙古自治区', '蒙', '华北'),
  P('liaoning', '辽宁省', '辽', '东北'),
  P('jilin', '吉林省', '吉', '东北'),
  P('heilongjiang', '黑龙江省', '黑', '东北'),
  P('shanghai', '上海市', '沪', '华东'),
  P('jiangsu', '江苏省', '苏', '华东'),
  P('zhejiang', '浙江省', '浙', '华东'),
  P('anhui', '安徽省', '皖', '华东'),
  P('fujian', '福建省', '闽', '华东'),
  P('jiangxi', '江西省', '赣', '华东'),
  P('shandong', '山东省', '鲁', '华东'),
  P('taiwan', '台湾省', '台', '华东'),
  P('henan', '河南省', '豫', '华中'),
  P('hubei', '湖北省', '鄂', '华中', true),
  P('hunan', '湖南省', '湘', '华中'),
  P('guangdong', '广东省', '粤', '华南'),
  P('guangxi', '广西壮族自治区', '桂', '华南'),
  P('hainan', '海南省', '琼', '华南'),
  P('hongkong', '香港特别行政区', '港', '华南'),
  P('macau', '澳门特别行政区', '澳', '华南'),
  P('chongqing', '重庆市', '渝', '西南'),
  P('sichuan', '四川省', '川', '西南'),
  P('guizhou', '贵州省', '黔', '西南'),
  P('yunnan', '云南省', '滇', '西南'),
  P('xizang', '西藏自治区', '藏', '西南'),
  P('shaanxi', '陕西省', '陕', '西北'),
  P('gansu', '甘肃省', '甘', '西北'),
  P('qinghai', '青海省', '青', '西北'),
  P('ningxia', '宁夏回族自治区', '宁', '西北'),
  P('xinjiang', '新疆维吾尔自治区', '新', '西北'),
];

export const AREAS = ['华北', '东北', '华东', '华中', '华南', '西南', '西北'];

export const PROVINCE_MAP: Record<string, ProvinceDef> = Object.fromEntries(PROVINCES.map((p) => [p.id, p]));

export const HUBEI_CITIES: CityDef[] = [
  { id: 'wuhan', name: '武汉市', note: '省会 · 江城' },
  { id: 'yichang', name: '宜昌市', note: '三峡门户' },
  { id: 'shennongjia', name: '神农架林区', note: '华中屋脊' },
  { id: 'jingzhou', name: '荆州市', note: '楚都故地' },
  { id: 'xiangyang', name: '襄阳市', note: '卧龙故里' },
];

export const HUBEI_DISTRICTS: DistrictDef[] = [
  {
    id: 'hongshan', name: '洪山区', cityId: 'wuhan', terrain: 'plain', water: false,
    difficulty: 1, pressure: 1.2, waves: 8, seed: 1101, pool: ['muntjac', 'boar', 'weasel'], elites: ['serow'], boss: 'serow',
    requires: [], blurb: '光谷的大学城里冒出了墨煞，先从这里练练手。', reganmian: true,
  },
  {
    id: 'jiangan', name: '江岸区', cityId: 'wuhan', terrain: 'jiangcheng', water: true,
    difficulty: 2, pressure: 1.15, waves: 10, seed: 1102, pool: ['muntjac', 'boar', 'pochard', 'porpoise'], elites: ['serow'], boss: 'serow',
    requires: ['hongshan'], blurb: '汉口江滩，江豚顺着长江游了过来。', reganmian: true,
  },
  {
    id: 'hanyang', name: '汉阳区', cityId: 'wuhan', terrain: 'jiangcheng', water: true,
    difficulty: 3, pressure: 1.1, waves: 10, seed: 1103, pool: ['weasel', 'mandarin', 'pochard', 'porpoise', 'leopardcat'], elites: ['stork'], boss: 'stork',
    requires: ['jiangan'], blurb: '龟山脚下，豹猫藏在暗处，需要编钟才能看见。', reganmian: true,
  },
  {
    id: 'xiling', name: '西陵区', cityId: 'yichang', terrain: 'gorge', water: false,
    difficulty: 4, pressure: 1.4, waves: 11, seed: 2101, pool: ['boar', 'muntjac', 'goldenmonkey', 'pochard'], elites: ['serow', 'eagle'], boss: 'eagle',
    requires: ['hanyang'], blurb: '西陵峡口，高处的塔射得更远。',
  },
  {
    id: 'yiling', name: '夷陵区', cityId: 'yichang', terrain: 'gorge', water: true,
    difficulty: 5, pressure: 1, waves: 12, seed: 2102, pool: ['boar', 'porpoise', 'salamander', 'pochard'], elites: ['serow', 'stork'], boss: 'sturgeon',
    requires: ['xiling'], blurb: '三峡大坝脚下，中华鲟逆流而上。', landmark: 'threeGorges',
  },
  {
    id: 'muyu', name: '木鱼镇', cityId: 'shennongjia', terrain: 'forest', water: false,
    difficulty: 6, pressure: 1.25, waves: 12, seed: 3101, pool: ['muntjac', 'goldenmonkey', 'leopardcat', 'mandarin'], elites: ['musk', 'whitebear'], boss: 'whitebear',
    requires: ['yiling'], blurb: '雾气缭绕的原始森林，灵气充沛，但视野受限。',
  },
  {
    id: 'hongping', name: '红坪镇', cityId: 'shennongjia', terrain: 'forest', water: false,
    difficulty: 7, pressure: 1.05, waves: 13, seed: 3102, pool: ['goldenmonkey', 'boar', 'leopardcat', 'muntjac'], elites: ['musk', 'whitebear', 'eagle'], boss: 'monkeyking',
    requires: ['muyu'], blurb: '金丝猴王的领地。据说……这里还有人见过野人。',
  },
  {
    id: 'jingzhouqu', name: '荆州区', cityId: 'jingzhou', terrain: 'plain', water: false,
    difficulty: 4, pressure: 1.2, waves: 11, seed: 4101, pool: ['boar', 'weasel', 'mandarin', 'swan'], elites: ['serow', 'musk'], boss: 'musk',
    requires: ['hanyang'], blurb: '荆州古城墙下，千万别大意。',
  },
  {
    id: 'honghu', name: '洪湖市', cityId: 'jingzhou', terrain: 'wetland', water: true,
    difficulty: 6, pressure: 0.85, waves: 12, seed: 4102, pool: ['mandarin', 'crayfish', 'pochard', 'porpoise', 'swan'], elites: ['stork'], boss: 'crayfishking',
    requires: ['jingzhouqu'], blurb: '洪湖水浪打浪，小龙虾王从湖底爬了出来。',
  },
  {
    id: 'xiangcheng', name: '襄城区', cityId: 'xiangyang', terrain: 'hills', water: false,
    difficulty: 7, pressure: 1.05, waves: 13, seed: 5101, pool: ['boar', 'muntjac', 'weasel', 'goldenmonkey', 'swan'], elites: ['serow', 'eagle', 'musk'], boss: 'serow',
    requires: ['honghu'], blurb: '古隆中，诸葛亮躬耕之地。三星通关有惊喜。',
  },
  {
    id: 'wuchang', name: '武昌区', cityId: 'wuhan', terrain: 'jiangcheng', water: true,
    difficulty: 8, pressure: 0.82, waves: 14, seed: 1104, pool: ['boar', 'pochard', 'crayfish', 'porpoise', 'leopardcat', 'swan'], elites: ['stork', 'eagle', 'musk', 'whitebear'], boss: 'jiutouniao',
    requires: ['yiling', 'hongping', 'honghu'], blurb: '省会决战。黄鹤楼上空，九头鸟遮天蔽日。', landmark: 'yellowCrane', reganmian: true,
  },
];

export const DISTRICT_MAP: Record<string, DistrictDef> = Object.fromEntries(HUBEI_DISTRICTS.map((d) => [d.id, d]));

export const SOUTHERN_AREAS = new Set(['华东', '华中', '华南', '西南']);
