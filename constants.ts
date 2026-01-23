
import { Game, SportType, District, PaymentMethod, User, Region, Tournament } from './types';
import { Award, MapPin, Users, DollarSign, Calendar, Activity } from 'lucide-react';

export const MOCK_USER: User = {
  id: 'u1',
  name: 'Chan Tai Man',
  email: 'chan.tm@example.com',
  avatarUrl: 'https://picsum.photos/100/100',
  rating: 4.8,
  gamesPlayed: 12,
  gamesHosted: 3,
  accountStatus: 'active',
  noShowCount: 0,
  lateCount: 0,
  reliabilityScore: 100
};

export const HK_DISTRICTS_ZH: Record<District, string> = {
  [District.CENTRAL_WESTERN]: '中西區',
  [District.WAN_CHAI]: '灣仔區',
  [District.EASTERN]: '東區',
  [District.SOUTHERN]: '南區',
  [District.YAU_TSIM_MONG]: '油尖旺區',
  [District.SHAM_SHUI_PO]: '深水埗區',
  [District.KOWLOON_CITY]: '九龍城區',
  [District.WONG_TAI_SIN]: '黃大仙區',
  [District.KWUN_TONG]: '觀塘區',
  [District.KWAI_TSING]: '葵青區',
  [District.TSUEN_WAN]: '荃灣區',
  [District.TUEN_MUN]: '屯門區',
  [District.YUEN_LONG]: '元朗區',
  [District.NORTH]: '北區',
  [District.TAI_PO]: '大埔區',
  [District.SHA_TIN]: '沙田區',
  [District.SAI_KUNG]: '西貢區',
  [District.ISLANDS]: '離島區'
};

export const HK_REGIONS: Record<Region, District[]> = {
  [Region.HK_ISLAND]: [District.CENTRAL_WESTERN, District.WAN_CHAI, District.EASTERN, District.SOUTHERN],
  [Region.KOWLOON]: [District.YAU_TSIM_MONG, District.SHAM_SHUI_PO, District.KOWLOON_CITY, District.WONG_TAI_SIN, District.KWUN_TONG],
  [Region.NEW_TERRITORIES]: [District.KWAI_TSING, District.TSUEN_WAN, District.TUEN_MUN, District.YUEN_LONG, District.NORTH, District.TAI_PO, District.SHA_TIN, District.SAI_KUNG],
  [Region.ISLANDS]: [District.ISLANDS]
};

export const LCSD_VENUES: Record<string, string[]> = {
  [District.CENTRAL_WESTERN]: ['中山紀念公園體育館', '上環體育館', '石塘咀體育館', '士美非路體育館', '香港佐治五世紀念公園網球場', '西區公園體育館'],
  [District.WAN_CHAI]: ['維多利亞公園網球場', '港灣道體育館', '伊利沙伯體育館', '駱克道體育館', '黃泥涌道新月花園網球場', '摩理臣山游泳池', '黃泥涌體育館'],
  [District.EASTERN]: ['渣華道體育館', '鰂魚涌體育館', '柴灣體育館', '小西灣體育館', '港島東體育館', '鰂魚涌公園網球場', '西灣河體育館'],
  [District.SOUTHERN]: ['香港仔體育館', '鴨脷洲體育館', '黃竹坑遊樂場', '赤柱體育館', '漁光道體育館', '鴨脷洲風之塔公園'],
  [District.YAU_TSIM_MONG]: ['花園街體育館', '九龍公園體育館', '官涌體育館', '界限街體育館', '麥花臣遊樂場', '京士柏網球場', '櫻桃街公園'],
  [District.SHAM_SHUI_PO]: ['北河街體育館', '荔枝角公園體育館', '長沙灣體育館', '石硤尾公園體育館', '通州街公園網球場', '歌和老街公園', '保安道體育館'],
  [District.KOWLOON_CITY]: ['何文田體育館', '土瓜灣體育館', '紅磡市政大廈體育館', '九龍寨城公園網球場', '佛光街體育館', '馬頭圍道遊樂場', '九龍仔公園'],
  [District.WONG_TAI_SIN]: ['馬仔坑體育館', '摩士公園體育館', '彩虹道體育館', '蒲崗村道體育館', '竹園體育館', '牛池灣體育館', '慈雲山邨中央遊樂場'],
  [District.KWUN_TONG]: ['觀塘遊戲機街體育館', '鯉魚門體育館', '順利邨體育館', '藍田南體育館', '曉光街體育館', '振華道遊樂場', '翠屏道遊樂場', '瑞和街體育館'],
  [District.SHA_TIN]: ['源禾路體育館', '馬鞍山體育館', '美林體育館', '顯徑體育館', '恒安體育館', '車公廟體育館', '沙田運動場', '圓洲角體育館', '美田體育館'],
  [District.TAI_PO]: ['大埔體育館', '富亨體育館', '太和體育館', '大埔墟體育館', '大埔墟網球場', '大埔運動場', '富善體育館'],
  [District.TSUEN_WAN]: ['荃灣西約體育館', '楊屋道體育館', '蕙荃體育館', '荃景圍體育館', '城門谷體育館', '蕙荃網球場', '荃灣體育館'],
  [District.KWAI_TSING]: ['青衣體育館', '林士德體育館', '北葵涌鄧肇堅體育館', '荔景體育館', '青衣西南體育館', '楓樹窩體育館', '大窩口體育館'],
  [District.TUEN_MUN]: ['屯門鄧肇堅體育館', '友愛體育館', '大興體育館', '賽馬會屯門蝴蝶灣體育館', '良田體育館', '兆麟體育館', '賽馬會仁愛堂游泳池'],
  [District.YUEN_LONG]: ['元朗體育館', '天水圍體育館', '鳳琴街體育館', '屏山天水圍體育館', '天瑞體育館', '朗屏體育館', '元朗運動場'],
  [District.NORTH]: ['龍琛路體育館', '和興體育館', '天平體育館', '聯和墟體育館', '保榮路體育館', '粉嶺遊樂場', '祥華體育館'],
  [District.SAI_KUNG]: ['香港單車館體育館', '坑口體育館', '將軍澳體育館', '調景嶺體育館', '西貢網球場', '寶翠公園', '將軍澳運動場'],
  [District.ISLANDS]: ['東涌文東路體育館', '長洲體育館', '坪洲體育館', '梅窩體育館', '大嶼山自定義地點']
};

export const SPORT_ICONS: Record<SportType, string> = {
  [SportType.BADMINTON]: '🏸',
  [SportType.TENNIS]: '🎾',
  [SportType.BASKETBALL]: '🏀',
  [SportType.SOCCER]: '⚽',
  [SportType.VOLLEYBALL]: '🏐',
  [SportType.TABLE_TENNIS]: '🏓',
  [SportType.PICKLEBALL]: '🎾', 
  [SportType.OTHER]: '🏅'
};

export const BADMINTON_LEVELS = ['lvl_bad_1', 'lvl_bad_2', 'lvl_bad_3', 'lvl_bad_4', 'lvl_bad_5', 'lvl_bad_6', 'lvl_bad_7', 'lvl_bad_8', 'lvl_bad_9', 'lvl_bad_10'];
export const TENNIS_LEVELS = ['lvl_tennis_15', 'lvl_tennis_20', 'lvl_tennis_25', 'lvl_tennis_30', 'lvl_tennis_35', 'lvl_tennis_40', 'lvl_tennis_45'];
export const VOLLEYBALL_LEVELS = ['lvl_vol_c', 'lvl_vol_b', 'lvl_vol_bb', 'lvl_vol_a', 'lvl_vol_aa'];
export const PICKLEBALL_LEVELS = ['lvl_pickle_10_15', 'lvl_pickle_20', 'lvl_pickle_25', 'lvl_pickle_30', 'lvl_pickle_35', 'lvl_pickle_40', 'lvl_pickle_45', 'lvl_pickle_50'];
export const GENERAL_LEVELS = ['lvl_gen_1', 'lvl_gen_2', 'lvl_gen_3'];

export const SPORT_MODES: Record<string, string[]> = {
  [SportType.BADMINTON]: ['mode_single', 'mode_double', 'mode_mixed'],
  [SportType.TENNIS]: ['mode_single', 'mode_double', 'mode_mixed'],
  [SportType.BASKETBALL]: ['mode_3v3', 'mode_full'],
  [SportType.SOCCER]: ['mode_7_hard', 'mode_11_hard', 'mode_7_grass', 'mode_11_grass'],
  [SportType.VOLLEYBALL]: ['mode_vol_6v6', 'mode_vol_2v2', 'mode_vol_mixed'],
  [SportType.TABLE_TENNIS]: ['mode_single', 'mode_double', 'mode_mixed'],
  [SportType.PICKLEBALL]: ['mode_single', 'mode_double', 'mode_mixed'],
  [SportType.OTHER]: []
};

const getRelativeDate = (daysOffset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
};

export const MOCK_GAMES: Game[] = [
  {
    id: 'g1',
    hostId: 'user_12345', 
    host: { id: 'user_12345', name: 'Jason Chan', email: 'jason@example.com', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jason', rating: 4.9, gamesPlayed: 25, gamesHosted: 8 },
    title: '羽毛球雙打 @ 花園街',
    sport: SportType.BADMINTON,
    date: getRelativeDate(0),
    time: '19:00 - 21:00',
    district: District.YAU_TSIM_MONG,
    location: '花園街體育館',
    price: 50,
    paymentMethods: [PaymentMethod.PAYME, PaymentMethod.FPS],
    paymentDetails: {
        paymeCode: 'https://payme.hsbc/jasonchan',
        fpsId: 'FPS ID: 1688888',
        instructions: '請註明日期'
    },
    maxPlayers: 6,
    currentPlayers: 4,
    level: 'lvl_bad_5',
    mode: 'mode_double'
  }
];

export const MOCK_TOURNAMENTS: Tournament[] = [
  {
    id: 't1',
    title: '全港羽毛球錦標賽 2024',
    sport: SportType.BADMINTON,
    date: '2024-08-15',
    endDate: '2024-08-20',
    time: '09:00 - 18:00',
    district: District.WAN_CHAI,
    location: '伊利沙伯體育館',
    level: 'lvl_bad_8',
    fee: 250,
    maxTeams: 32,
    currentTeams: 28,
    status: 'open',
    organizer: '香港羽毛球總會',
    imageUrl: 'https://images.unsplash.com/photo-1626224583764-847890e058f5?w=500&q=80'
  }
];

export const TECH_STACK_INFO_EN = `...`; 
export const TECH_STACK_INFO_ZH = `...`; 
export const LAUNCH_INFO_EN = `...`; 
export const LAUNCH_INFO_ZH = `...`;
