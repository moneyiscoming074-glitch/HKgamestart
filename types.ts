
export enum SportType {
  BADMINTON = 'Badminton',
  TENNIS = 'Tennis',
  BASKETBALL = 'Basketball',
  SOCCER = 'Soccer',
  VOLLEYBALL = 'Volleyball',
  TABLE_TENNIS = 'Table Tennis',
  PICKLEBALL = 'Pickleball',
  OTHER = 'Other'
}

export enum Region {
  HK_ISLAND = 'Hong Kong Island',
  KOWLOON = 'Kowloon',
  NEW_TERRITORIES = 'New Territories',
  ISLANDS = 'Islands'
}

export enum District {
  // HK Island
  CENTRAL_WESTERN = 'Central & Western',
  WAN_CHAI = 'Wan Chai',
  EASTERN = 'Eastern',
  SOUTHERN = 'Southern',
  
  // Kowloon
  YAU_TSIM_MONG = 'Yau Tsim Mong',
  SHAM_SHUI_PO = 'Sham Shui Po',
  KOWLOON_CITY = 'Kowloon City',
  WONG_TAI_SIN = 'Wong Tai Sing',
  KWUN_TONG = 'Kwun Tong',
  
  // NT
  KWAI_TSING = 'Kwai Tsing',
  TSUEN_WAN = 'Tsuen Wan',
  TUEN_MUN = 'Tuen Mun',
  YUEN_LONG = 'Yuen Long',
  NORTH = 'North',
  TAI_PO = 'Tai Po',
  SHA_TIN = 'Sha Tin',
  SAI_KUNG = 'Sai Kung',
  
  // Islands
  ISLANDS = 'Islands'
}

export enum PaymentMethod {
  PAYME = 'PayMe',
  FPS = 'FPS',
  CASH = 'Cash'
}

export type LevelFeedback = 'too_weak' | 'match' | 'too_strong';

export interface Review {
  id: string;
  gameId: string;
  reviewerId: string;
  targetUserId: string;
  role: 'host_rating_participant' | 'participant_rating_host';
  rating: number;
  assessedLevel?: string;
  levelFeedback: LevelFeedback;
  comment?: string;
  createdAt: string;
}

export interface Complaint {
  id: string;
  gameId: string;
  reporterId: string;
  reason: string;
  evidence: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface UserPaymentInfo {
  paymeLink?: string;
  fpsId?: string;
  bankInfo?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'new_game' | 'system';
  title: string;
  message: string;
  isRead: boolean;
  relatedId?: string; // gameId
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  isRead: boolean;
}

export interface ChatConversation {
  otherUser: User;
  lastMessage: ChatMessage;
  unreadCount: number;
}

export interface UserSubscriptions {
  hosts: string[]; // User IDs of hosts followed
  districts: District[]; // Districts subscribed to
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  rating: number;
  gamesPlayed: number;
  gamesHosted: number;
  isHostVerified?: boolean;
  phoneNumber?: string;
  accountStatus?: 'active' | 'suspended' | 'banned';
  noShowCount?: number;
  lateCount?: number;
  reliabilityScore?: number;
  selfAssessedLevels?: Partial<Record<SportType, string>>;
  paymentInfo?: UserPaymentInfo;
  subscriptions?: UserSubscriptions;
}

export interface PaymentDetails {
  paymeCode?: string;
  fpsId?: string;
  bankAccount?: string;
  instructions?: string;
}

export interface Game {
  id: string;
  hostId: string;
  host: User;
  title: string;
  sport: SportType;
  date: string;
  time: string;
  district: District;
  location: string;
  price: number;
  paymentMethods: PaymentMethod[];
  paymentDetails?: PaymentDetails;
  maxPlayers: number;
  currentPlayers: number;
  level: string;
  mode?: string;
  description?: string;
  participantIds?: string[];
}

export interface CourtRelease {
  id: string;
  hostId: string;
  host: User;
  date: string;
  time: string;
  district: District;
  courtInfo: string; // Combined Venue + Detail
  venue?: string; // Specific venue name
  courtDetail?: string; // Specific court number
  price: number;
  paymentMethods: PaymentMethod[];
  remark?: string;
  status: 'available' | 'sold';
  createdAt: string;
  sport?: SportType; // Optional
}

export interface Tournament {
  id: string;
  title: string;
  sport: SportType;
  date: string;
  endDate?: string;
  time: string;
  district: District;
  location: string;
  level: string;
  mode?: string; // Added mode
  fee: number;
  maxTeams: number;
  currentTeams: number;
  status: 'open' | 'full' | 'closed';
  organizer: string;
  imageUrl?: string;
}

export interface Participant {
  id: string;
  gameId: string;
  userId: string;
  user: User;
  status: 'confirmed' | 'waitlist' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'verified';
  paymentProof?: string;
  commissionFee?: number;
  netHostAmount?: number;
  joinedAt: string;
  attendance?: 'present' | 'late' | 'no_show';
  isRated?: boolean;
  isPaid?: boolean; // New field to track Stripe payment
}

export type Language = 'en' | 'zh';
