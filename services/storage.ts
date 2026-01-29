
import { User, Review, Game, SportType, Participant, Complaint, Tournament, Notification, District, ChatMessage, ChatConversation, CourtRelease, PaymentMethod } from '../types';
import { MOCK_USER, MOCK_GAMES, MOCK_TOURNAMENTS } from '../constants';

/**
 * VFS (Virtual File System) Implementation
 * ---------------------------------------
 */
const VFS = {
  getTodayDate: () => new Date().toISOString().split('T')[0],
  
  write: (path: string, data: any) => {
    localStorage.setItem(`vfs://${path}`, JSON.stringify(data));
  },
  
  read: (path: string): any | null => {
    const item = localStorage.getItem(`vfs://${path}`);
    return item ? JSON.parse(item) : null;
  },
  
  list: (prefix: string): string[] => {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(`vfs://${prefix}`)) {
        keys.push(key.replace('vfs://', ''));
      }
    }
    return keys;
  },

  delete: (path: string) => {
    localStorage.removeItem(`vfs://${path}`);
  }
};

/**
 * Caching Layer for Today's Events
 */
class EventCache {
  private cache: Map<string, any> = new Map();
  private date: string = VFS.getTodayDate();

  get(key: string) {
    this.refreshIfDateChanged();
    return this.cache.get(key);
  }

  set(key: string, value: any) {
    this.refreshIfDateChanged();
    this.cache.set(key, value);
  }

  clear() {
    this.cache.clear();
  }

  private refreshIfDateChanged() {
    const current = VFS.getTodayDate();
    if (this.date !== current) {
      this.cache.clear();
      this.date = current;
    }
  }
}

const todayCache = new EventCache();

const KEYS = {
  USERS: 'data/users.json',
  REVIEWS: 'data/reviews.json',
  COMPLAINTS: 'data/complaints.json',
  TOURNAMENTS: 'data/tournaments.json',
  NOTIFICATIONS: 'data/notifications.json',
  MESSAGES: 'data/messages.json',
  PASSWORDS: 'data/passwords.json',
  TOURNAMENT_REGS: 'data/tournament_registrations.json'
};

const getRelativeDate = (daysOffset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
};

const initStorage = () => {
  if (!VFS.read(KEYS.USERS)) {
    const users: User[] = [
      { ...MOCK_USER, paymentInfo: { paymeLink: '', fpsId: '' }, subscriptions: { hosts: [], districts: [] } },
      { ...MOCK_USER, id: 'u_dummy', name: 'Alice Chen', email: 'alice@test.com', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice', selfAssessedLevels: { [SportType.BADMINTON]: 'lvl_bad_4' }, rating: 4.2, gamesPlayed: 15, subscriptions: { hosts: [], districts: [] } },
      { ...MOCK_USER, id: 'h2', name: 'Sarah Wong', email: 'sarah@test.com', avatarUrl: 'https://picsum.photos/102/102', rating: 4.8, gamesHosted: 12, subscriptions: { hosts: [], districts: [] } }
    ];
    VFS.write(KEYS.USERS, users);
    
    const passwords: Record<string, string> = {};
    users.forEach(u => passwords[u.email.toLowerCase()] = 'password123');
    VFS.write(KEYS.PASSWORDS, passwords);
  }

  const existingDatedGames = VFS.list('data/').filter(p => p.includes('games.json'));
  if (existingDatedGames.length === 0) {
    const dummyEvents: Game[] = [
      {
        id: 'dummy_1',
        hostId: 'h2',
        host: { id: 'h2', name: 'Sarah Wong', email: 'sarah@test.com', avatarUrl: 'https://picsum.photos/102/102', rating: 4.8, gamesHosted: 12, gamesPlayed: 15 },
        title: '羽毛球女子雙打 (中級)',
        sport: SportType.BADMINTON,
        date: getRelativeDate(1), 
        time: '18:00 - 20:00',
        district: District.WAN_CHAI,
        location: '港灣道體育館',
        price: 60,
        paymentMethods: [PaymentMethod.PAYME, PaymentMethod.FPS],
        maxPlayers: 4,
        currentPlayers: 2,
        level: 'lvl_bad_6',
        mode: 'mode_double',
        description: '歡迎各位絲打加入！',
        participantIds: ['h2', 'u_dummy']
      }
    ];

    dummyEvents.forEach(game => {
      const path = `data/${game.date}/games.json`;
      const existing = VFS.read(path) || [];
      VFS.write(path, [...existing, game]);
    });
  }

  if (!VFS.read(KEYS.TOURNAMENTS)) VFS.write(KEYS.TOURNAMENTS, MOCK_TOURNAMENTS);
  if (!VFS.read(KEYS.TOURNAMENT_REGS)) VFS.write(KEYS.TOURNAMENT_REGS, []);
  if (!VFS.read(KEYS.REVIEWS)) VFS.write(KEYS.REVIEWS, []);
  if (!VFS.read(KEYS.NOTIFICATIONS)) VFS.write(KEYS.NOTIFICATIONS, []);
  if (!VFS.read(KEYS.MESSAGES)) VFS.write(KEYS.MESSAGES, []);
  if (!VFS.read(KEYS.COMPLAINTS)) VFS.write(KEYS.COMPLAINTS, []);
};

// User Operations
export const getUsers = (): User[] => {
  initStorage();
  return VFS.read(KEYS.USERS) || [];
};

export const getUserById = (id: string): User | undefined => {
  return getUsers().find(u => u.id === id);
};

export const getUserByEmail = (email: string): User | undefined => {
  return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
};

export const saveUser = (updatedUser: User) => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === updatedUser.id);
  if (index >= 0) users[index] = updatedUser;
  else users.push(updatedUser);
  VFS.write(KEYS.USERS, users);
  
  const sessionUserJson = localStorage.getItem('playo_user');
  if (sessionUserJson) {
    const sessionUser = JSON.parse(sessionUserJson);
    if (sessionUser.id === updatedUser.id) {
      localStorage.setItem('playo_user', JSON.stringify(updatedUser));
    }
  }
};

export const updateUserPassword = (email: string, newPw: string) => {
  const passwords = VFS.read(KEYS.PASSWORDS) || {};
  passwords[email.toLowerCase()] = newPw;
  VFS.write(KEYS.PASSWORDS, passwords);
};

export const checkPassword = (email: string, pw: string): boolean => {
  const passwords = VFS.read(KEYS.PASSWORDS) || {};
  return passwords[email.toLowerCase()] === pw;
};

// Game Operations
export const getGames = (targetDate?: string): Game[] => {
  initStorage();
  const today = VFS.getTodayDate();

  if (!targetDate) {
    const paths = VFS.list('data/').filter(p => p.endsWith('games.json'));
    let all: Game[] = [];
    paths.forEach(p => {
      const games = VFS.read(p);
      if (Array.isArray(games)) all = [...all, ...games];
    });
    return all;
  }

  if (targetDate === today) {
    const cached = todayCache.get('games');
    if (cached) return cached;
    
    const games = VFS.read(`data/${targetDate}/games.json`) || [];
    todayCache.set('games', games);
    return games;
  }

  return VFS.read(`data/${targetDate}/games.json`) || [];
};

export const getGameById = (id: string): Game | undefined => {
  return getGames().find(g => g.id === id);
};

export const addGame = (game: Game) => {
  const path = `data/${game.date}/games.json`;
  const games = VFS.read(path) || [];
  games.push(game);
  VFS.write(path, games);

  if (game.date === VFS.getTodayDate()) {
    todayCache.clear();
  }

  const host = getUserById(game.hostId);
  if (host) saveUser({ ...host, gamesHosted: (host.gamesHosted || 0) + 1 });
};

export const updateGame = (updatedGame: Game) => {
  const path = `data/${updatedGame.date}/games.json`;
  const games = VFS.read(path) || [];
  const index = games.findIndex((g: Game) => g.id === updatedGame.id);
  if (index >= 0) {
    games[index] = updatedGame;
    VFS.write(path, games);
    if (updatedGame.date === VFS.getTodayDate()) todayCache.clear();
  }
};

export const deleteGame = (id: string) => {
  const game = getGameById(id);
  if (!game) return;
  const path = `data/${game.date}/games.json`;
  const games = VFS.read(path) || [];
  const updated = games.filter((g: Game) => g.id !== id);
  VFS.write(path, updated);
  VFS.delete(`data/${game.date}/participants_${id}.json`);
  if (game.date === VFS.getTodayDate()) todayCache.clear();
};

// Participant Operations
export const saveGameParticipants = (gameId: string, participants: Participant[]) => {
  const game = getGameById(gameId);
  if (game) {
    const path = `data/${game.date}/participants_${gameId}.json`;
    VFS.write(path, participants);
    
    const pIds = participants.map(p => p.userId);
    const updated = { ...game, participantIds: pIds, currentPlayers: participants.length };
    updateGame(updated);
  }
};

export const getGameParticipants = (gameId: string): Participant[] => {
  const game = getGameById(gameId);
  if (!game) return [];
  const path = `data/${game.date}/participants_${gameId}.json`;
  return VFS.read(path) || [];
};

export const removeParticipant = (gameId: string, userId: string) => {
  const participants = getGameParticipants(gameId);
  const updated = participants.filter(p => p.userId !== userId);
  saveGameParticipants(gameId, updated);
};

// Court Release Operations
export const getCourtReleases = (targetDate?: string): CourtRelease[] => {
  initStorage();
  const today = VFS.getTodayDate();

  if (!targetDate) {
    const paths = VFS.list('data/').filter(p => p.endsWith('releases.json'));
    let all: CourtRelease[] = [];
    paths.forEach(p => {
      const releases = VFS.read(p);
      if (Array.isArray(releases)) all = [...all, ...releases];
    });
    return all;
  }

  if (targetDate === today) {
    const cached = todayCache.get('releases');
    if (cached) return cached;
    const releases = VFS.read(`data/${targetDate}/releases.json`) || [];
    todayCache.set('releases', releases);
    return releases;
  }

  return VFS.read(`data/${targetDate}/releases.json`) || [];
};

export const getCourtReleaseById = (id: string): CourtRelease | undefined => {
  return getCourtReleases().find(r => r.id === id);
};

export const addCourtRelease = (release: CourtRelease) => {
  const path = `data/${release.date}/releases.json`;
  const releases = VFS.read(path) || [];
  releases.push(release);
  VFS.write(path, releases);
  if (release.date === VFS.getTodayDate()) todayCache.clear();
};

export const updateCourtRelease = (updatedRelease: CourtRelease) => {
  const path = `data/${updatedRelease.date}/releases.json`;
  const releases = VFS.read(path) || [];
  const index = releases.findIndex((r: CourtRelease) => r.id === updatedRelease.id);
  if (index >= 0) {
    releases[index] = updatedRelease;
    VFS.write(path, releases);
    if (updatedRelease.date === VFS.getTodayDate()) todayCache.clear();
  }
};

export const deleteCourtRelease = (id: string) => {
  const release = getCourtReleaseById(id);
  if (!release) return;
  const path = `data/${release.date}/releases.json`;
  const releases = VFS.read(path) || [];
  const updated = releases.filter((r: CourtRelease) => r.id !== id);
  VFS.write(path, updated);
  if (release.date === VFS.getTodayDate()) todayCache.clear();
};

// Generic Collections
export const getReviews = (): Review[] => VFS.read(KEYS.REVIEWS) || [];
export const addReview = (review: Review) => {
  const reviews = getReviews();
  reviews.push(review);
  VFS.write(KEYS.REVIEWS, reviews);
};
export const getReviewsForUser = (userId: string): Review[] => getReviews().filter(r => r.targetUserId === userId);

export const getNotifications = (userId: string): Notification[] => {
  const all = VFS.read(KEYS.NOTIFICATIONS) || [];
  return all.filter((n: Notification) => n.userId === userId).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const createNotification = (userId: string, type: 'new_game' | 'system', title: string, message: string, relatedId?: string) => {
  const all = VFS.read(KEYS.NOTIFICATIONS) || [];
  all.push({
    id: `n_${Date.now()}`,
    userId, type, title, message, isRead: false, relatedId,
    createdAt: new Date().toISOString()
  });
  VFS.write(KEYS.NOTIFICATIONS, all);
};

export const markAllNotificationsRead = (userId: string) => {
  const all = VFS.read(KEYS.NOTIFICATIONS) || [];
  const updated = all.map((n: Notification) => n.userId === userId ? { ...n, isRead: true } : n);
  VFS.write(KEYS.NOTIFICATIONS, updated);
};

export const markNotificationRead = (id: string) => {
  const all = VFS.read(KEYS.NOTIFICATIONS) || [];
  const updated = all.map((n: Notification) => n.id === id ? { ...n, isRead: true } : n);
  VFS.write(KEYS.NOTIFICATIONS, updated);
};

// Messaging
export const getMessages = (u1: string, u2: string): ChatMessage[] => {
  const all = VFS.read(KEYS.MESSAGES) || [];
  return all.filter((m: ChatMessage) => 
    (m.senderId === u1 && m.receiverId === u2) || (m.senderId === u2 && m.receiverId === u1)
  ).sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
};

export const sendMessage = (senderId: string, receiverId: string, content: string) => {
  const all = VFS.read(KEYS.MESSAGES) || [];
  all.push({
    id: `msg_${Date.now()}`,
    senderId, receiverId, content,
    timestamp: new Date().toISOString(),
    isRead: false
  });
  VFS.write(KEYS.MESSAGES, all);
};

export const markMessagesRead = (readerId: string, senderId: string) => {
  const all = VFS.read(KEYS.MESSAGES) || [];
  const updated = all.map((m: ChatMessage) => (m.receiverId === readerId && m.senderId === senderId) ? { ...m, isRead: true } : m);
  VFS.write(KEYS.MESSAGES, updated);
};

export const getConversations = (userId: string): ChatConversation[] => {
  const all = VFS.read(KEYS.MESSAGES) || [];
  const mine = all.filter((m: ChatMessage) => m.senderId === userId || m.receiverId === userId);
  const convos = new Map<string, any>();
  
  mine.forEach((m: ChatMessage) => {
    const otherId = m.senderId === userId ? m.receiverId : m.senderId;
    const existing = convos.get(otherId);
    if (!existing || new Date(m.timestamp) > new Date(existing.lastMessage.timestamp)) {
      const user = getUserById(otherId);
      if (user) {
        convos.set(otherId, {
          otherUser: user,
          lastMessage: m,
          unreadCount: mine.filter((x: ChatMessage) => x.senderId === otherId && x.receiverId === userId && !x.isRead).length
        });
      }
    }
  });
  
  return Array.from(convos.values()).sort((a, b) => new Date(b.lastMessage.timestamp).getTime() - new Date(a.lastMessage.timestamp).getTime());
};

// Social Subscriptions
export const toggleHostSubscription = (userId: string, hostId: string) => {
  const user = getUserById(userId);
  if (!user) return;
  const hosts = user.subscriptions?.hosts || [];
  const updatedHosts = hosts.includes(hostId) ? hosts.filter(id => id !== hostId) : [...hosts, hostId];
  saveUser({ ...user, subscriptions: { ...user.subscriptions!, hosts: updatedHosts } });
};

export const updateDistrictSubscriptions = (userId: string, districts: District[]) => {
  const user = getUserById(userId);
  if (!user) return;
  saveUser({ ...user, subscriptions: { ...user.subscriptions!, districts } });
};

// Tournaments
export const getTournaments = (): Tournament[] => VFS.read(KEYS.TOURNAMENTS) || [];
export const getTournamentById = (id: string) => getTournaments().find(t => t.id === id);
export const addTournament = (t: Tournament) => {
  const all = getTournaments();
  all.push(t);
  VFS.write(KEYS.TOURNAMENTS, all);
};

export const registerTournament = (userId: string, tournamentId: string) => {
  const regs = VFS.read(KEYS.TOURNAMENT_REGS) || [];
  if (!regs.find((r: any) => r.userId === userId && r.tournamentId === tournamentId)) {
    regs.push({ userId, tournamentId, joinedAt: new Date().toISOString() });
    VFS.write(KEYS.TOURNAMENT_REGS, regs);
  }
};

export const getUserTournamentRegistrations = (userId: string): Tournament[] => {
  const regs = VFS.read(KEYS.TOURNAMENT_REGS) || [];
  const ids = regs.filter((r: any) => r.userId === userId).map((r: any) => r.tournamentId);
  return getTournaments().filter(t => ids.includes(t.id));
};

export const getComplaints = (): Complaint[] => VFS.read(KEYS.COMPLAINTS) || [];
export const addComplaint = (c: Complaint) => {
  const all = getComplaints();
  all.push(c);
  VFS.write(KEYS.COMPLAINTS, all);
};
