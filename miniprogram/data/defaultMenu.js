const DEFAULT_MENU_VERSION = '1.1.0';
const DEFAULT_MENU_SCHEMA_VERSION = 1;
const DEFAULT_CREATED_AT = '2026-07-30T00:00:00+08:00';
const DEFAULT_EXPANSION_CREATED_AT = '2026-08-01T00:00:00+08:00';

const meal = [
  { id: 'meal_001', name: '番茄鸡蛋面', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_002', name: '红烧牛肉面', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_003', name: '鸡腿饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_004', name: '猪脚饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_005', name: '鱼香肉丝饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_006', name: '宫保鸡丁饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_007', name: '麻婆豆腐饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_008', name: '青椒肉丝饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_009', name: '土豆牛肉饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_010', name: '咖喱鸡饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_011', name: '酱香鸡腿饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_012', name: '烧鸭饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_013', name: '卤肉饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_014', name: '蛋炒饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_015', name: '扬州炒饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_016', name: '牛肉炒饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_017', name: '鸡蛋灌饼', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_018', name: '肉夹馍', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_019', name: '手抓饼', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_020', name: '水饺', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_021', name: '小笼包', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_022', name: '鲜肉馄饨', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_023', name: '过桥米线', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_024', name: '螺蛳粉', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_025', name: '酸辣粉', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_026', name: '重庆小面', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_027', name: '炒河粉', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_028', name: '炒乌冬', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_029', name: '盖浇饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_030', name: '亲子丼', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_031', name: '寿司拼盘', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_032', name: '鸡肉卷', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_033', name: '牛肉汉堡', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_034', name: '鸡肉汉堡', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_035', name: '水果披萨', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_036', name: '黑椒牛柳意面', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_037', name: '石锅拌饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_038', name: '海南鸡饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_039', name: '黄焖鸡米饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'meal_040', name: '铁板炒饭', category: 'meal', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT }
];

const drink = [
  { id: 'drink_001', name: '柠檬水', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_002', name: '蜂蜜柚子茶', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_003', name: '冰红茶', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_004', name: '冰绿茶', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_005', name: '乌龙茶', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_006', name: '茉莉花茶', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_007', name: '普洱茶', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_008', name: '奶茶', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_009', name: '珍珠奶茶', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_010', name: '椰果奶茶', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_011', name: '芋泥奶茶', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_012', name: '抹茶拿铁', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_013', name: '拿铁咖啡', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_014', name: '美式咖啡', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_015', name: '卡布奇诺', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_016', name: '摩卡咖啡', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_017', name: '冰美式', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_018', name: '橙汁', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_019', name: '苹果汁', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_020', name: '西瓜汁', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_021', name: '葡萄汁', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_022', name: '芒果汁', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_023', name: '酸梅汤', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_024', name: '豆浆', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_025', name: '香蕉牛奶', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_026', name: '酸奶', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_027', name: '热可可', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_028', name: '椰奶', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_029', name: '气泡水', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'drink_030', name: '姜汁汽水', category: 'drink', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT }
];

const snack = [
  { id: 'snack_001', name: '薯片', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_002', name: '海苔', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_003', name: '爆米花', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_004', name: '饼干', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_005', name: '曲奇', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_006', name: '蛋黄酥', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_007', name: '绿豆糕', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_008', name: '铜锣烧', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_009', name: '麻薯', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_010', name: '仙贝', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_011', name: '山楂片', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_012', name: '果冻', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_013', name: '话梅', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_014', name: '牛肉干', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_015', name: '猪肉脯', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_016', name: '鸡米花', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_017', name: '炸鸡块', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_018', name: '鸡蛋仔', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_019', name: '烤肠', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_020', name: '鱼豆腐', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_021', name: '辣条', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_022', name: '混合坚果', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_023', name: '炒花生', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_024', name: '葡萄干', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_025', name: '芒果干', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_026', name: '香蕉片', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_027', name: '酸奶果粒', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_028', name: '巧克力', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_029', name: '冰淇淋', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT },
  { id: 'snack_030', name: '华夫饼', category: 'snack', enabled: true, weight: 1, source: 'system', createdAt: DEFAULT_CREATED_AT }
];

/**
 * Build normalized system menu items for the expanded default library.
 * @param {string} category Food category.
 * @param {number} startIndex First stable three-digit ID index.
 * @param {Array<string>} names Complete food names to add.
 * @returns {Array<Object>} Normalized system menu items.
 */
function buildSystemItems(category, startIndex, names) {
  return names.map((name, offset) => ({
    id: `${category}_${`00${startIndex + offset}`.slice(-3)}`,
    name,
    category,
    enabled: true,
    weight: 1,
    source: 'system',
    createdAt: DEFAULT_EXPANSION_CREATED_AT
  }));
}

meal.push(...buildSystemItems('meal', 41, [
  '烤鸡腿饭', '盐焗鸡饭', '煲仔饭', '腊味煲仔饭', '豉汁排骨饭', '黑椒牛柳饭',
  '香菇滑鸡饭', '台式卤鸡腿饭', '台式三杯鸡', '台式盐酥鸡饭', '新疆大盘鸡', '新疆炒米粉',
  '兰州牛肉面', '武汉热干面', '北京炸酱面', '担担面', '刀削面', '肥肠粉',
  '桂林米粉', '云南小锅米线', '肠粉', '云吞面', '牛腩河粉', '韩式炸鸡饭',
  '韩式冷面', '韩式部队锅', '韩式烤肉拌饭', '日式拉面', '日式咖喱饭', '日式照烧鸡饭',
  '日式鳗鱼饭', '日式牛肉饭', '天妇罗盖饭', '三文鱼饭', '炙烤寿司', '牛肉寿喜烧',
  '越南牛肉粉', '泰式打抛猪饭', '泰式冬阴功面', '泰式菠萝炒饭', '意式番茄肉酱面', '海鲜意面',
  '奶油培根意面', '芝士焗饭', '牛肉千层面', '玛格丽特披萨', '培根披萨', '香辣鸡翅',
  '烤牛肉卷', '脆皮鸡饭', '叉烧饭', '广式烧鹅饭', '潮汕牛肉粿', '沙茶牛肉饭',
  '福建炒饭', '上海生煎', '武汉三鲜豆皮', '重庆酸菜鱼饭', '梅菜扣肉饭', '香辣虾仁炒饭'
]));

drink.push(...buildSystemItems('drink', 31, [
  '可乐', '雪碧', '芬达', '七喜', '青柠气泡饮', '蜜桃气泡饮', '西柚气泡饮', '柠檬气泡饮',
  '葡萄气泡饮', '菠萝气泡饮', '百香果气泡饮', '草莓气泡饮', '冰柠檬茶', '蜜桃乌龙茶',
  '葡萄乌龙茶', '桂花乌龙茶', '荔枝红茶', '冰摇桃桃', '杨枝甘露', '满杯红柚',
  '芝芝莓莓', '多肉葡萄', '芋泥波波奶茶', '黑糖珍珠奶茶', '烤奶', '椰奶咖啡',
  '香草拿铁', '焦糖玛奇朵', '榛果拿铁', '冷萃咖啡', '澳白咖啡', '浓缩咖啡',
  '生椰拿铁', '草莓奶昔', '芒果奶昔', '香蕉奶昔', '蓝莓酸奶昔', '草莓酸奶',
  '芒果酸奶', '燕麦奶', '杏仁奶', '黑豆浆', '玉米汁', '甘蔗汁',
  '菠萝汁', '番茄汁', '乳酸菌饮料', '可尔必思', '姜汁可乐', '沙棘汁'
]));

snack.push(...buildSystemItems('snack', 31, [
  '蛋挞', '奶油泡芙', '可颂', '肉松小贝', '红豆面包', '奶酪面包', '菠萝包', '肉桂卷',
  '玛芬蛋糕', '瑞士卷', '芝士蛋糕', '提拉米苏', '抹茶千层', '芒果班戟', '杨枝甘露杯',
  '双皮奶', '芝麻球', '糯米糍', '红糖糍粑', '糖葫芦', '鸡蛋布丁', '芒果布丁',
  '巧克力布朗尼', '软曲奇', '坚果燕麦棒', '杏仁', '腰果', '开心果', '夏威夷果', '核桃仁',
  '南瓜子', '葵花籽', '五香瓜子', '肉松饼', '老婆饼', '鸡仔饼', '沙琪玛', '花生酥',
  '芝麻酥', '山药脆片', '玉米脆片', '虾条', '玉米片', '奶酪棒', '鸭脖', '鸭翅',
  '鸭锁骨', '香辣鱿鱼须', '烤冷面', '臭豆腐'
]));

module.exports = {
  version: DEFAULT_MENU_VERSION,
  schemaVersion: DEFAULT_MENU_SCHEMA_VERSION,
  createdAt: DEFAULT_CREATED_AT,
  foods: {
    meal,
    drink,
    snack
  }
};
