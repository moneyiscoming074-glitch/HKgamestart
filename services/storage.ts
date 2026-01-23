
import { User, Review, Game, SportType, Participant, Complaint, Tournament, Notification, District, ChatMessage, ChatConversation, CourtRelease, PaymentMethod } from '../types';
import { MOCK_USER, MOCK_GAMES, MOCK_TOURNAMENTS, HK_DISTRICTS_ZH } from '../constants';

const KEYS = {
  USERS: 'playo_users',
  REVIEWS: 'playo_reviews',
  GAMES: 'playo_games',
  COURT_RELEASES: 'playo_court_releases',
  COMPLAINTS: 'playo_complaints',
  CURRENT_USER: 'playo_current_user_id',
  TOURNAMENTS: 'playo_tournaments',
  NOTIFICATIONS: 'playo_notifications',
  MESSAGES: 'playo_messages',
  PASSWORDS: 'playo_user_passwords',
  TOURNAMENT_REGS: 'playo_tournament_registrations'
};

const initStorage = () => {
  if (!localStorage.getItem(KEYS.USERS)) {
    const users: User[] = [
      { ...MOCK_USER, paymentInfo: { paymeLink: '', fpsId: '' }, subscriptions: { hosts: [], districts: [] } },
      { ...MOCK_USER, id: 'u_dummy', name: 'Alice Chen', email: 'alice@test.com', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice', selfAssessedLevels: { [SportType.BADMINTON]: 'lvl_bad_4' }, rating: 4.2, gamesPlayed: 15, subscriptions: { hosts: [], districts: [] } },
      { ...MOCK_USER, id: 'h2', name: 'Sarah Wong', email: 'sarah@test.com', avatarUrl: 'https://picsum.photos/102/102', rating: 4.8, gamesHosted: 12, subscriptions: { hosts: [], districts: [] } },
      { ...MOCK_USER, id: 'h3', name: 'Mike Chen', email: 'mike@test.com', avatarUrl: 'https://picsum.photos/103/103', rating: 5.0, subscriptions: { hosts: [], districts: [] } },
      { ...MOCK_USER, id: 'h4', name: 'David Lee', email: 'david@test.com', avatarUrl: 'https://picsum.photos/104/104', rating: 4.6, subscriptions: { hosts: [], districts: [] } }
    ];
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    
    const passwords: Record<string, string> = {};
    users.forEach(u => passwords[u.email.toLowerCase()] = 'password123');
    localStorage.setItem(KEYS.PASSWORDS, JSON.stringify(passwords));
  }

  if (!localStorage.getItem(KEYS.TOURNAMENT_REGS)) {
    localStorage.setItem(KEYS.TOURNAMENT_REGS, JSON.stringify([]));
  }

  const pastGame: Game = {
    id: 'g_past_test',
    hostId: 'h2',
    host: { id: 'h2', name: 'Sarah Wong', email: 'sarah@test.com', avatarUrl: 'https://picsum.photos/102/102', rating: 4.8, gamesHosted: 12, gamesPlayed: 10 },
    title: '過往活動測試 (已結束)',
    sport: SportType.BADMINTON,
    date: '2024-01-01',
    time: '10:00 - 12:00',
    district: District.WAN_CHAI,
    location: '港灣道體育館',
    price: 60,
    paymentMethods: [PaymentMethod.FPS],
    maxPlayers: 6,
    currentPlayers: 2,
    level: 'lvl_bad_5',
    mode: 'mode_double',
    participantIds: ['u1', 'h2'] 
  };

  const pastHostedGame: Game = {
    id: 'g_past_hosted_test',
    hostId: 'u1', 
    host: MOCK_USER,
    title: '我舉辦的過往活動 (已結束)',
    sport: SportType.TENNIS,
    date: '2024-01-05',
    time: '14:00 - 16:00',
    district: District.YAU_TSIM_MONG,
    location: '京士柏網球場',
    price: 100,
    paymentMethods: [PaymentMethod.PAYME],
    maxPlayers: 4,
    currentPlayers: 2,
    level: 'lvl_tennis_30',
    mode: 'mode_single',
    participantIds: ['u1', 'u_dummy']
  };

  if (!localStorage.getItem(KEYS.GAMES)) {
    localStorage.setItem(KEYS.GAMES, JSON.stringify([...MOCK_GAMES, pastGame, pastHostedGame]));
    const pastParts: Participant[] = [
        { id: 'p_past_1', gameId: 'g_past_test', userId: 'u1', user: MOCK_USER, status: 'confirmed', paymentStatus: 'verified', joinedAt: '2023-12-30T00:00:00Z', attendance: 'present' },
        { id: 'p_past_2', gameId: 'g_past_test', userId: 'h2', user: { id: 'h2', name: 'Sarah Wong' } as any, status: 'confirmed', paymentStatus: 'verified', joinedAt: '2023-12-30T00:00:00Z' }
    ];
    const pastHostedParts: Participant[] = [
        { id: 'p_past_h1', gameId: 'g_past_hosted_test', userId: 'u1', user: MOCK_USER, status: 'confirmed', paymentStatus: 'verified', joinedAt: '2024-01-01T00:00:00Z' },
        { id: 'p_past_h2', gameId: 'g_past_hosted_test', userId: 'u_dummy', user: { id: 'u_dummy', name: 'Alice Chen', avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice' } as any, status: 'confirmed', paymentStatus: 'paid', joinedAt: '2024-01-01T00:00:00Z' }
    ];
    localStorage.setItem('playo_participants_g_past_test', JSON.stringify(pastParts));
    localStorage.setItem('playo_participants_g_past_hosted_test', JSON.stringify(pastHostedParts));
  }
  
  if (!localStorage.getItem(KEYS.COURT_RELEASES)) {
      const mockReleases: CourtRelease[] = [
          {
              id: 'cr1',
              hostId: 'h2',
              host: { id: 'h2', name: 'Sarah Wong', email: 'sarah@example.com', avatarUrl: 'https://picsum.photos/102/102', rating: 4.8, gamesPlayed: 10, gamesHosted: 12 },
              date: new Date().toISOString().split('T')[0],
              time: '18:00 - 20:00',
              district: District.WAN_CHAI,
              courtInfo: 'Tennis: Victoria Park Tennis Court - Court 3',
              venue: 'Victoria Park Tennis Court',
              courtDetail: 'Court 3',
              price: 120,
              paymentMethods: [PaymentMethod.PAYME],
              remark: 'Got an extra booking, original price release.',
              status: 'available',
              createdAt: new Date().toISOString(),
              sport: SportType.TENNIS
          }
      ];
      localStorage.setItem(KEYS.COURT_RELEASES, JSON.stringify(mockReleases));
  }

  if (!localStorage.getItem(KEYS.TOURNAMENTS)) localStorage.setItem(KEYS.TOURNAMENTS, JSON.stringify(MOCK_TOURNAMENTS));
  if (!localStorage.getItem(KEYS.REVIEWS)) localStorage.setItem(KEYS.REVIEWS, JSON.stringify([]));
  if (!localStorage.getItem(KEYS.NOTIFICATIONS)) localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify([]));
  if (!localStorage.getItem(KEYS.MESSAGES)) localStorage.setItem(KEYS.MESSAGES, JSON.stringify([]));
};

export const getUsers = (): User[] => {
  initStorage();
  return JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
};

export const getUserById = (id: string): User | undefined => {
  const users = getUsers();
  return users.find(u => u.id === id);
};

export const getUserByEmail = (email: string): User | undefined => {
  const users = getUsers();
  return users.find(u => u.email.toLowerCase() === email.toLowerCase());
};

export const saveUser = (updatedUser: User) => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === updatedUser.id);
  if (index >= 0) {
    users[index] = updatedUser;
  } else {
    users.push(updatedUser);
  }
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  
  const sessionUserJson = localStorage.getItem('playo_user');
  if (sessionUserJson) {
    const sessionUser = JSON.parse(sessionUserJson);
    if (sessionUser.id === updatedUser.id) {
      localStorage.setItem('playo_user', JSON.stringify(updatedUser));
    }
  }
};

export const updateUserPassword = (email: string, newPw: string) => {
    const passwords = JSON.parse(localStorage.getItem(KEYS.PASSWORDS) || '{}');
    passwords[email.toLowerCase()] = newPw;
    localStorage.setItem(KEYS.PASSWORDS, JSON.stringify(passwords));
};

export const checkPassword = (email: string, pw: string): boolean => {
    const passwords = JSON.parse(localStorage.getItem(KEYS.PASSWORDS) || '{}');
    return passwords[email.toLowerCase()] === pw;
};

export const getReviews = (): Review[] => {
  initStorage();
  return JSON.parse(localStorage.getItem(KEYS.REVIEWS) || '[]');
};

export const getReviewsForUser = (userId: string): Review[] => {
  const reviews = getReviews();
  return reviews.filter(r => r.targetUserId === userId);
};

export const addReview = (review: Review) => {
  const reviews = getReviews();
  reviews.push(review);
  localStorage.setItem(KEYS.REVIEWS, JSON.stringify(reviews));
};

export const getNotifications = (userId: string): Notification[] => {
  initStorage();
  const all = JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]') as Notification[];
  return all.filter(n => n.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const createNotification = (userId: string, type: 'new_game' | 'system', title: string, message: string, relatedId?: string) => {
  const all = JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]') as Notification[];
  const newNotif: Notification = {
    id: `n_${Date.now()}_${Math.random()}`,
    userId,
    type,
    title,
    message,
    isRead: false,
    relatedId,
    createdAt: new Date().toISOString()
  };
  all.push(newNotif);
  localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(all));
};

export const markAllNotificationsRead = (userId: string) => {
  const all = JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]') as Notification[];
  const updated = all.map(n => n.userId === userId ? { ...n, isRead: true } : n);
  localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(updated));
};

export const markNotificationRead = (id: string) => {
  const all = JSON.parse(localStorage.getItem(KEYS.NOTIFICATIONS) || '[]') as Notification[];
  const updated = all.map(n => n.id === id ? { ...n, isRead: true } : n);
  localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(updated));
};

export const getMessages = (currentUserId: string, otherUserId: string): ChatMessage[] => {
  initStorage();
  const allMessages = JSON.parse(localStorage.getItem(KEYS.MESSAGES) || '[]') as ChatMessage[];
  
  return allMessages.filter(m => 
    (m.senderId === currentUserId && m.receiverId === otherUserId) ||
    (m.senderId === otherUserId && m.receiverId === currentUserId)
  ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
};

export const sendMessage = (senderId: string, receiverId: string, content: string) => {
  const allMessages = JSON.parse(localStorage.getItem(KEYS.MESSAGES) || '[]') as ChatMessage[];
  const newMessage: ChatMessage = {
    id: `msg_${Date.now()}_${Math.random()}`,
    senderId,
    receiverId,
    content,
    timestamp: new Date().toISOString(),
    isRead: false
  };
  allMessages.push(newMessage);
  localStorage.setItem(KEYS.MESSAGES, JSON.stringify(allMessages));
};

export const markMessagesRead = (currentUserId: string, senderId: string) => {
  const allMessages = JSON.parse(localStorage.getItem(KEYS.MESSAGES) || '[]') as ChatMessage[];
  const updated = allMessages.map(m => 
    (m.receiverId === currentUserId && m.senderId === senderId && !m.isRead)
      ? { ...m, isRead: true } 
      : m
  );
  localStorage.setItem(KEYS.MESSAGES, JSON.stringify(updated));
};

export const getConversations = (currentUserId: string): ChatConversation[] => {
  initStorage();
  const allMessages = JSON.parse(localStorage.getItem(KEYS.MESSAGES) || '[]') as ChatMessage[];
  const myMessages = allMessages.filter(m => m.senderId === currentUserId || m.receiverId === currentUserId);
  
  const conversationMap = new Map<string, ChatMessage>(); 
  const unreadMap = new Map<string, number>();

  myMessages.forEach(msg => {
    const otherId = msg.senderId === currentUserId ? msg.receiverId : msg.senderId;
    const currentLast = conversationMap.get(otherId);
    if (!currentLast || new Date(msg.timestamp) > new Date(currentLast.timestamp)) {
      conversationMap.set(otherId, msg);
    }
    if (msg.receiverId === currentUserId && !msg.isRead) {
      unreadMap.set(otherId, (unreadMap.get(otherId) || 0) + 1);
    }
  });

  const conversations: ChatConversation[] = [];
  conversationMap.forEach((lastMsg, otherId) => {
    const user = getUserById(otherId);
    if (user) {
      conversations.push({
        otherUser: user,
        lastMessage: lastMsg,
        unreadCount: unreadCountMap.get(otherId) || 0
      });
    }
  });

  return conversations.sort((a, b) => new Date(b.lastMessage.timestamp).getTime() - new Date(a.lastMessage.timestamp).getTime());
};

const unreadCountMap = new Map<string, number>(); // helper for unread counts

export const toggleHostSubscription = (userId: string, hostId: string) => {
  const user = getUserById(userId);
  if (!user) return;
  const subs = user.subscriptions || { hosts: [], districts: [] };
  const currentHosts = subs.hosts || [];
  const isFollowing = currentHosts.includes(hostId);
  const newHosts = isFollowing ? currentHosts.filter(id => id !== hostId) : [...currentHosts, hostId];
  saveUser({ ...user, subscriptions: { ...subs, hosts: newHosts } });
};

export const updateDistrictSubscriptions = (userId: string, districts: District[]) => {
  const user = getUserById(userId);
  if (!user) return;
  const subs = user.subscriptions || { hosts: [], districts: [] };
  saveUser({ ...user, subscriptions: { ...subs, districts } });
};

export const getGames = (): Game[] => {
  initStorage();
  return JSON.parse(localStorage.getItem(KEYS.GAMES) || '[]');
};

export const getGameById = (id: string): Game | undefined => {
  const games = getGames();
  return games.find(g => g.id === id);
};

export const addGame = (game: Game) => {
  const games = getGames();
  games.push(game);
  localStorage.setItem(KEYS.GAMES, JSON.stringify(games));
  const host = getUserById(game.hostId);
  if (host) saveUser({ ...host, gamesHosted: (host.gamesHosted || 0) + 1 });
};

export const updateGame = (updatedGame: Game) => {
  const games = getGames();
  const index = games.findIndex(g => g.id === updatedGame.id);
  if (index >= 0) {
    games[index] = updatedGame;
    localStorage.setItem(KEYS.GAMES, JSON.stringify(games));
  }
};

export const saveGameParticipants = (gameId: string, participants: Participant[]) => {
   const game = getGameById(gameId);
   if (game) {
     const pIds = participants.map(p => p.userId);
     const updated = { ...game, participantIds: pIds, currentPlayers: participants.length };
     localStorage.setItem(`playo_participants_${gameId}`, JSON.stringify(participants));
     updateGame(updated);
   }
};

export const getGameParticipants = (gameId: string): Participant[] => {
    initStorage();
    const json = localStorage.getItem(`playo_participants_${gameId}`);
    if (json) return JSON.parse(json);
    return [];
};

export const getCourtReleases = (): CourtRelease[] => {
    initStorage();
    return JSON.parse(localStorage.getItem(KEYS.COURT_RELEASES) || '[]');
};

export const getCourtReleaseById = (id: string): CourtRelease | undefined => {
    const releases = getCourtReleases();
    return releases.find(r => r.id === id);
};

export const addCourtRelease = (release: CourtRelease) => {
    const releases = getCourtReleases();
    releases.push(release);
    localStorage.setItem(KEYS.COURT_RELEASES, JSON.stringify(releases));
};

export const updateCourtRelease = (updatedRelease: CourtRelease) => {
    const releases = getCourtReleases();
    const index = releases.findIndex(r => r.id === updatedRelease.id);
    if (index >= 0) {
        releases[index] = updatedRelease;
        localStorage.setItem(KEYS.COURT_RELEASES, JSON.stringify(releases));
    }
};

export const getComplaints = (): Complaint[] => {
  return JSON.parse(localStorage.getItem(KEYS.COMPLAINTS) || '[]');
};

export const addComplaint = (complaint: Complaint) => {
  const complaints = getComplaints();
  complaints.push(complaint);
  localStorage.setItem(KEYS.COMPLAINTS, JSON.stringify(complaints));
};

export const getTournaments = (): Tournament[] => {
  initStorage();
  return JSON.parse(localStorage.getItem(KEYS.TOURNAMENTS) || '[]');
};

export const getTournamentById = (id: string): Tournament | undefined => {
  const tournaments = getTournaments();
  return tournaments.find(t => t.id === id);
};

export const addTournament = (tournament: Tournament) => {
  const tournaments = getTournaments();
  tournaments.push(tournament);
  localStorage.setItem(KEYS.TOURNAMENTS, JSON.stringify(tournaments));
};

export const registerTournament = (userId: string, tournamentId: string) => {
  const regs = JSON.parse(localStorage.getItem(KEYS.TOURNAMENT_REGS) || '[]');
  if (!regs.find((r: any) => r.userId === userId && r.tournamentId === tournamentId)) {
    regs.push({ userId, tournamentId, joinedAt: new Date().toISOString() });
    localStorage.setItem(KEYS.TOURNAMENT_REGS, JSON.stringify(regs));
  }
};

export const getUserTournamentRegistrations = (userId: string): Tournament[] => {
  const regs = JSON.parse(localStorage.getItem(KEYS.TOURNAMENT_REGS) || '[]');
  const myRegIds = regs.filter((r: any) => r.userId === userId).map((r: any) => r.tournamentId);
  const allTournaments = getTournaments();
  return allTournaments.filter(t => myRegIds.includes(t.id));
};
