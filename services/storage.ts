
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
  MESSAGES: 'playo_messages'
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
  }
  if (!localStorage.getItem(KEYS.GAMES)) localStorage.setItem(KEYS.GAMES, JSON.stringify(MOCK_GAMES));
  
  if (!localStorage.getItem(KEYS.COURT_RELEASES)) {
      const mockReleases: CourtRelease[] = [
          {
              id: 'cr1',
              hostId: 'h2',
              host: { id: 'h2', name: 'Sarah Wong', email: 'sarah@example.com', avatarUrl: 'https://picsum.photos/102/102', rating: 4.8, gamesPlayed: 10, gamesHosted: 12 },
              date: new Date().toISOString().split('T')[0],
              time: '18:00 - 20:00',
              district: District.WAN_CHAI,
              courtInfo: 'Victoria Park Tennis Court - Court 3',
              venue: 'Victoria Park Tennis Court',
              courtDetail: 'Court 3',
              price: 120,
              paymentMethods: [PaymentMethod.PAYME],
              remark: 'Got an extra booking, original price release.',
              status: 'available',
              createdAt: new Date().toISOString(),
              sport: SportType.TENNIS
          },
          {
              id: 'cr2',
              hostId: 'h3',
              host: { id: 'h3', name: 'Mike Chen', email: 'mike@example.com', avatarUrl: 'https://picsum.photos/103/103', rating: 5.0, gamesPlayed: 42, gamesHosted: 15 },
              date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
              time: '20:00 - 22:00',
              district: District.YAU_TSIM_MONG,
              courtInfo: 'Fa Yuen Street Sports Centre - Main Arena',
              venue: 'Fa Yuen Street Sports Centre',
              courtDetail: 'Main Arena',
              price: 200,
              paymentMethods: [PaymentMethod.PAYME, PaymentMethod.FPS],
              remark: 'Cannot make it due to work.',
              status: 'available',
              createdAt: new Date().toISOString(),
              sport: SportType.BASKETBALL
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
  
  // Sync Session User if needed
  const sessionUser = JSON.parse(localStorage.getItem('playo_user') || 'null');
  if (sessionUser && sessionUser.id === updatedUser.id) {
    localStorage.setItem('playo_user', JSON.stringify(updatedUser));
  }
};

// ... Review Operations ...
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

// ... Notification Operations ...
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

// ... Messaging Operations ...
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
  
  const conversationMap = new Map<string, ChatMessage>(); // otherUserId -> lastMessage
  const unreadMap = new Map<string, number>();

  myMessages.forEach(msg => {
    const otherId = msg.senderId === currentUserId ? msg.receiverId : msg.senderId;
    
    // Update last message
    const currentLast = conversationMap.get(otherId);
    if (!currentLast || new Date(msg.timestamp) > new Date(currentLast.timestamp)) {
      conversationMap.set(otherId, msg);
    }

    // Count unread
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
        unreadCount: unreadMap.get(otherId) || 0
      });
    }
  });

  return conversations.sort((a, b) => new Date(b.lastMessage.timestamp).getTime() - new Date(a.lastMessage.timestamp).getTime());
};

// ... Subscription Operations ...
export const toggleHostSubscription = (userId: string, hostId: string) => {
  const user = getUserById(userId);
  if (!user) return;
  
  const subs = user.subscriptions || { hosts: [], districts: [] };
  const currentHosts = subs.hosts || [];
  
  const isFollowing = currentHosts.includes(hostId);
  
  const newHosts = isFollowing 
    ? currentHosts.filter(id => id !== hostId)
    : [...currentHosts, hostId];
    
  const updatedUser = { 
      ...user, 
      subscriptions: { 
          ...subs, 
          hosts: newHosts,
          districts: subs.districts || [] 
      } 
  };
  saveUser(updatedUser);
};

export const updateDistrictSubscriptions = (userId: string, districts: District[]) => {
  const user = getUserById(userId);
  if (!user) return;
  const subs = user.subscriptions || { hosts: [], districts: [] };
  saveUser({ ...user, subscriptions: { ...subs, districts } });
};

// ... Game Operations ...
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
  if (host) {
    saveUser({ ...host, gamesHosted: (host.gamesHosted || 0) + 1 });
  }

  const allUsers = getUsers();
  allUsers.forEach(u => {
    if (u.id === game.hostId) return;
    
    const subs = u.subscriptions || { hosts: [], districts: [] };
    const hosts = subs.hosts || [];
    const districts = subs.districts || [];
    
    let notified = false;

    if (hosts.includes(game.hostId)) {
      createNotification(
        u.id, 
        'new_game', 
        `New Game by ${game.host.name}`, 
        `${game.host.name} posted a ${game.sport} game in ${game.district}.`, 
        game.id
      );
      notified = true;
    }

    if (!notified && districts.includes(game.district)) {
      createNotification(
        u.id,
        'new_game',
        `New Game in ${game.district}`,
        `A new ${game.sport} game is available in your subscribed area.`,
        game.id
      );
    }
  });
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
    const json = localStorage.getItem(`playo_participants_${gameId}`);
    if (json) return JSON.parse(json);
    return [];
};

// ... Court Release Operations ...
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
    
    const host = getUserById(release.hostId);
    if (host) {
        saveUser({ ...host, gamesHosted: (host.gamesHosted || 0) + 1 });
    }
};

export const updateCourtRelease = (updatedRelease: CourtRelease) => {
    const releases = getCourtReleases();
    const index = releases.findIndex(r => r.id === updatedRelease.id);
    if (index >= 0) {
        releases[index] = updatedRelease;
        localStorage.setItem(KEYS.COURT_RELEASES, JSON.stringify(releases));
    }
};

// ... Complaint & Tournament ...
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
