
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

// District Names in ZH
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

// Region Mapping
export const HK_REGIONS: Record<Region, District[]> = {
  [Region.HK_ISLAND]: [District.CENTRAL_WESTERN, District.WAN_CHAI, District.EASTERN, District.SOUTHERN],
  [Region.KOWLOON]: [District.YAU_TSIM_MONG, District.SHAM_SHUI_PO, District.KOWLOON_CITY, District.WONG_TAI_SIN, District.KWUN_TONG],
  [Region.NEW_TERRITORIES]: [District.KWAI_TSING, District.TSUEN_WAN, District.TUEN_MUN, District.YUEN_LONG, District.NORTH, District.TAI_PO, District.SHA_TIN, District.SAI_KUNG],
  [Region.ISLANDS]: [District.ISLANDS]
};

// Sample LCSD Venues (Subset for MVP)
export const LCSD_VENUES: Record<string, string[]> = {
  [District.WAN_CHAI]: [
    'Victoria Park Tennis Court', 'Harbour Road Sports Centre', 'Queen Elizabeth Stadium', 'Lockhart Road Sports Centre'
  ],
  [District.CENTRAL_WESTERN]: [
    'Sun Yat Sen Memorial Park Sports Centre', 'Sheung Wan Sports Centre', 'Smithfield Sports Centre'
  ],
  [District.EASTERN]: [
    'Java Road Sports Centre', 'Quarry Bay Park', 'Chai Wan Sports Centre', 'Siu Sai Wan Sports Centre'
  ],
  [District.SOUTHERN]: [
    'Aberdeen Sports Centre', 'Ap Lei Chau Sports Centre', 'Wong Chuk Hang Recreation Ground'
  ],
  [District.YAU_TSIM_MONG]: [
    'Fa Yuen Street Sports Centre', 'Kowloon Park Sports Centre', 'Macpherson Playground', 'Boundary Street Sports Centre'
  ],
  [District.SHAM_SHUI_PO]: [
    'Pei Ho Street Sports Centre', 'Cornwall Street Park', 'Lai Chi Kok Park Sports Centre'
  ],
  [District.KOWLOON_CITY]: [
    'Ho Man Tin Sports Centre', 'To Kwa Wan Sports Centre', 'Hung Hom Municipal Services Building Sports Centre'
  ],
  [District.WONG_TAI_SIN]: [
    'Morse Park Sports Centre', 'Choi Hung Road Sports Centre', 'Po Kong Village Road Sports Centre'
  ],
  [District.KWUN_TONG]: [
    'Kwun Tong Promenade', 'Lei Yue Mun Sports Centre', 'Shun Lee Tsuen Sports Centre', 'Lam Tin South Sports Centre'
  ],
  [District.SHA_TIN]: [
    'Yuen Wo Road Sports Centre', 'Ma On Shan Sports Centre', 'Mei Lam Sports Centre', 'Hin Keng Sports Centre'
  ],
  [District.TAI_PO]: [
    'Tai Po Sports Centre', 'Fu Heng Sports Centre', 'Tai Wo Sports Centre'
  ],
  [District.TSUEN_WAN]: [
    'Tsuen Wan West Sports Centre', 'Yeung Uk Road Sports Centre', 'Wai Tsuen Sports Centre'
  ],
  [District.KWAI_TSING]: [
    'Tsing Yi Sports Centre', 'Osman Ramju Sadick Memorial Sports Centre', 'North Kwai Chung Tang Shiu Kin Sports Centre'
  ],
  [District.TUEN_MUN]: [
    'Tuen Mun Tang Shiu Kin Sports Centre', 'Yau Oi Sports Centre', 'Tai Hing Sports Centre'
  ],
  [District.YUEN_LONG]: [
    'Yuen Long Sports Centre', 'Tin Shui Wai Sports Centre', 'Fung Kam Street Sports Centre'
  ],
  [District.NORTH]: [
    'North District Sports Ground', 'Lung Sum Avenue Sports Centre', 'Wo Hing Sports Centre'
  ],
  [District.SAI_KUNG]: [
    'Hong Kong Velodrome', 'Hang Hau Sports Centre', 'Tseung Kwan O Sports Centre'
  ],
  [District.ISLANDS]: [
    'Tung Chung Man Tung Road Sports Centre', 'Cheung Chau Sports Centre', 'Praya Street Sports Centre'
  ]
};

export const SPORT_ICONS: Record<SportType, string> = {
  [SportType.BADMINTON]: '🏸',
  [SportType.TENNIS]: '🎾',
  [SportType.BASKETBALL]: '🏀',
  [SportType.SOCCER]: '⚽',
  [SportType.TABLE_TENNIS]: '🏓',
  [SportType.PICKLEBALL]: '🎾',
  [SportType.OTHER]: '🏅'
};

// Level Definitions
export const BADMINTON_LEVELS = [
  'lvl_bad_1', // 撲蝶
  'lvl_bad_2', // 快樂
  'lvl_bad_3', // 初
  'lvl_bad_4', // 近初中
  'lvl_bad_5', // 初中
  'lvl_bad_6', // 初中近初高
  'lvl_bad_7', // 初高
  'lvl_bad_8', // 中級
  'lvl_bad_9', // 中高
  'lvl_bad_10' // 高級
];

export const TENNIS_LEVELS = [
  'lvl_tennis_15', // 1.5
  'lvl_tennis_20', // 2.0
  'lvl_tennis_25', // 2.5
  'lvl_tennis_30', // 3.0
  'lvl_tennis_35', // 3.5
  'lvl_tennis_40', // 4.0
  'lvl_tennis_45', // 4.5
];

export const GENERAL_LEVELS = [
  'lvl_gen_1', // 低級(快樂)
  'lvl_gen_2', // 中級(業餘)
  'lvl_gen_3', // 高級(專業)
];

// Game Modes
export const SPORT_MODES: Record<string, string[]> = {
  [SportType.BADMINTON]: ['mode_single', 'mode_double', 'mode_mixed'],
  [SportType.TENNIS]: ['mode_single', 'mode_double', 'mode_mixed'],
  [SportType.BASKETBALL]: ['mode_3v3', 'mode_full'],
  [SportType.SOCCER]: ['mode_7_hard', 'mode_11_hard', 'mode_7_grass', 'mode_11_grass'],
  [SportType.TABLE_TENNIS]: ['mode_single', 'mode_double', 'mode_mixed'],
  [SportType.PICKLEBALL]: ['mode_single', 'mode_double', 'mode_mixed'],
  [SportType.OTHER]: []
};

// Helper to get dates relative to today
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
    title: 'Happy Friday Badminton',
    sport: SportType.BADMINTON,
    date: getRelativeDate(0), // Today
    time: '19:00 - 21:00',
    district: District.YAU_TSIM_MONG,
    location: 'Fa Yuen Street Sports Centre',
    price: 50,
    paymentMethods: [PaymentMethod.PAYME, PaymentMethod.FPS],
    paymentDetails: {
        paymeCode: 'https://payme.hsbc/jasonchan',
        fpsId: 'FPS ID: 1688888',
        instructions: 'Please specify game date in remarks.'
    },
    maxPlayers: 6,
    currentPlayers: 4,
    level: 'lvl_bad_5', // 初中
    mode: 'mode_double'
  },
  {
    id: 'g2',
    hostId: 'h2',
    host: { id: 'h2', name: 'Sarah Wong', email: 'sarah@example.com', avatarUrl: 'https://picsum.photos/102/102', rating: 4.5, gamesPlayed: 10, gamesHosted: 2 },
    title: 'Sunday Morning Tennis',
    sport: SportType.TENNIS,
    date: getRelativeDate(2), // 2 days later
    time: '09:00 - 11:00',
    district: District.WAN_CHAI,
    location: 'Victoria Park',
    price: 60,
    paymentMethods: [PaymentMethod.PAYME],
    paymentDetails: {
        paymeCode: 'https://payme.hsbc/sarahwong'
    },
    maxPlayers: 4,
    currentPlayers: 2,
    level: 'lvl_tennis_30', // 3.0
    mode: 'mode_single'
  },
  {
    id: 'g3',
    hostId: 'h3',
    host: { id: 'h3', name: 'Mike Chen', email: 'mike@example.com', avatarUrl: 'https://picsum.photos/103/103', rating: 5.0, gamesPlayed: 42, gamesHosted: 15 },
    title: '3v3 Street Basketball',
    sport: SportType.BASKETBALL,
    date: getRelativeDate(1), // Tomorrow
    time: '16:00 - 18:00',
    district: District.KWUN_TONG,
    location: 'Kwun Tong Promenade',
    price: 0,
    paymentMethods: [PaymentMethod.CASH],
    maxPlayers: 12,
    currentPlayers: 8,
    level: 'lvl_gen_2', // Amateur
    mode: 'mode_3v3'
  },
  {
    id: 'g4',
    hostId: 'h4',
    host: { id: 'h4', name: 'David Lee', email: 'david@example.com', avatarUrl: 'https://picsum.photos/104/104', rating: 4.7, gamesPlayed: 30, gamesHosted: 5 },
    title: 'After Work Soccer',
    sport: SportType.SOCCER,
    date: getRelativeDate(0), // Today
    time: '20:00 - 22:00',
    district: District.WONG_TAI_SIN,
    location: 'Morse Park',
    price: 40,
    paymentMethods: [PaymentMethod.PAYME],
    maxPlayers: 14,
    currentPlayers: 10,
    level: 'lvl_gen_1', // Recreational
    mode: 'mode_7_hard'
  }
];

export const MOCK_TOURNAMENTS: Tournament[] = [
  {
    id: 't1',
    title: 'HK Open Badminton Championship 2024',
    sport: SportType.BADMINTON,
    date: '2024-08-15',
    endDate: '2024-08-20',
    time: '09:00 - 18:00',
    district: District.WAN_CHAI,
    location: 'Queen Elizabeth Stadium',
    level: 'lvl_bad_8', // Advanced
    fee: 250,
    maxTeams: 32,
    currentTeams: 28,
    status: 'open',
    organizer: 'HK Badminton Association',
    imageUrl: 'https://images.unsplash.com/photo-1626224583764-847890e058f5?w=500&q=80'
  },
  {
    id: 't2',
    title: 'Kowloon 3v3 Basketball League',
    sport: SportType.BASKETBALL,
    date: '2024-07-20',
    time: '14:00 - 20:00',
    district: District.KWUN_TONG,
    location: 'Kwun Tong Promenade',
    level: 'lvl_gen_2', // Amateur
    fee: 500,
    maxTeams: 16,
    currentTeams: 16,
    status: 'full',
    organizer: 'Street Ball HK',
    imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ad0?w=500&q=80'
  },
  {
    id: 't3',
    title: 'Summer Tennis Cup',
    sport: SportType.TENNIS,
    date: '2024-09-01',
    time: '08:00 - 17:00',
    district: District.SAI_KUNG,
    location: 'HK Sports Institute',
    level: 'lvl_tennis_35', // 3.5+
    fee: 300,
    maxTeams: 64,
    currentTeams: 12,
    status: 'open',
    organizer: 'Pro Tennis Club',
    imageUrl: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=500&q=80'
  }
];

export const TECH_STACK_INFO_EN = `...`; 
export const TECH_STACK_INFO_ZH = `...`; 
export const LAUNCH_INFO_EN = `...`; 
export const LAUNCH_INFO_ZH = `...`;
