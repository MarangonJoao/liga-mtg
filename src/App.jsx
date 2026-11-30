import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot
} from 'firebase/firestore';
import {
  Trophy,
  RotateCcw,
  Dices,
  Crown,
  Skull,
  Zap,
  Sparkles,
  Plus,
  Smartphone,
  LayoutGrid,
  Copy,
  Check,
  Play,
  Swords,
  X,
  RefreshCw,
  BookOpen,
  BarChart3,
  User,
  Trash2,
  Edit3,
  Flame,
  Award,
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  LogOut
} from 'lucide-react';

// ============================================================================
// INICIALIZAÇÃO DO FIREBASE (SUBSTITUA PELAS SUAS CHAVES REAIS DO PROJETO)
// ============================================================================
const firebaseConfig = {

  apiKey: "AIzaSyB9i9TQDw2c_v8_jGrm2w57kCpY5Wx56Nw",

  authDomain: "magic-79c11.firebaseapp.com",

  projectId: "magic-79c11",

  storageBucket: "magic-79c11.firebasestorage.app",

  messagingSenderId: "956267139431",

  appId: "1:956267139431:web:9971ee126919880102dfc2",

  measurementId: "G-78KYR0T309"

};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'mtg-commander-liga';

// ============================================================================
// CORES DE MANA E IDENTIDADE VISUAL MTG
// ============================================================================
const MANA_COLORS = [
  { id: 'Azorius', label: 'Azorius (W/U)', colors: ['#F8FAFC', '#3B82F6'], accent: '#60A5FA' },
  { id: 'Dimir', label: 'Dimir (U/B)', colors: ['#3B82F6', '#475569'], accent: '#818CF8' },
  { id: 'Rakdos', label: 'Rakdos (B/R)', colors: ['#475569', '#EF4444'], accent: '#F87171' },
  { id: 'Gruul', label: 'Gruul (R/G)', colors: ['#EF4444', '#22C55E'], accent: '#4ADE80' },
  { id: 'Selesnya', label: 'Selesnya (G/W)', colors: ['#22C55E', '#F8FAFC'], accent: '#86EFAC' },
  { id: 'Orzhov', label: 'Orzhov (W/B)', colors: ['#F8FAFC', '#475569'], accent: '#CBD5E1' },
  { id: 'Izzet', label: 'Izzet (U/R)', colors: ['#3B82F6', '#EF4444'], accent: '#38BDF8' },
  { id: 'Golgari', label: 'Golgari (B/G)', colors: ['#475569', '#22C55E'], accent: '#34D399' },
  { id: 'Boros', label: 'Boros (R/W)', colors: ['#EF4444', '#F8FAFC'], accent: '#FB923C' },
  { id: 'Simic', label: 'Simic (G/U)', colors: ['#22C55E', '#3B82F6'], accent: '#2DD4BF' },
  { id: 'WUBRG', label: 'WUBRG (5 Cores)', colors: ['#F8FAFC', '#3B82F6', '#475569', '#EF4444', '#22C55E'], accent: '#FBBF24' }
];

function ManaPip({ themeId = 'Azorius', size = 'sm' }) {
  const found = MANA_COLORS.find((m) => m.id === themeId) || MANA_COLORS[0];
  const dim = size === 'lg' ? 'w-6 h-6' : 'w-4 h-4';
  return (
    <span className="inline-flex items-center -space-x-1">
      {found.colors.slice(0, 3).map((hex, idx) => (
        <span
          key={`${found.id}-${idx}`}
          className={`${dim} rounded-full border border-black/50 shadow-sm inline-block`}
          style={{ backgroundColor: hex }}
        />
      ))}
    </span>
  );
}

function PlaneswalkerSparkIcon({ className = 'w-7 h-7' }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 2L19.4 12.6L30 16L19.4 19.4L16 30L12.6 19.4L2 16L12.6 12.6L16 2Z"
        fill="currentColor"
      />
      <circle cx="16" cy="16" r="3.5" fill="#0B0D12" />
    </svg>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Erro inesperado ao renderizar o aplicativo.'
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-[#0B0D12] text-zinc-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#141821] border border-red-500/40 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-black text-red-400">Ops! Algo quebrou na tela</h2>
            <p className="text-xs text-zinc-300 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.clear();
                } catch {
                  // ignora
                }
                window.location.reload();
              }}
              className="w-full py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-black text-xs"
            >
              Limpar cache local e recarregar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// GERADORES E UTILITÁRIOS DE LIGA E PARTIDA
// ============================================================================
function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `MTG-${suffix}`;
}

function buildSeatPlayers(names = [], profile) {
  const cleanNames = names.map((n) => (n || '').trim()).filter(Boolean);
  const baseList =
    cleanNames.length >= 2
      ? cleanNames.slice(0, 6)
      : [profile?.name || 'Jogador 1', 'Jogador 2', 'Jogador 3', 'Jogador 4'];

  return baseList.map((name, idx) => {
    const isSelf = profile?.name && name.toLowerCase() === profile.name.toLowerCase();
    return {
      id: isSelf && profile?.playerId ? profile.playerId : `seat-${idx + 1}-${Date.now()}-${name}`,
      name,
      life: 40,
      poison: 0,
      experience: 0,
      rad: 0,
      energy: 0,
      commanderTax: 0,
      customCounters: [],
      commanderDamage: {},
      theme: isSelf ? profile.favoriteTheme || 'Azorius' : MANA_COLORS[idx % MANA_COLORS.length].id,
      commander: isSelf ? profile.signatureCommander || '' : '',
      eliminated: false
    };
  });
}

function createInitialMatch(names = [], profile) {
  return {
    id: `match-${Date.now()}`,
    turn: 1,
    activePlayerIndex: 0,
    startedAt: new Date().toISOString(),
    players: buildSeatPlayers(names, profile)
  };
}

function createTournamentObject({ title, inviteCode, profile, startDate = '', location = '' }) {
  const ownerId = profile?.playerId || `player-${Date.now()}`;
  const ownerName = (profile?.name || '').trim() || 'Planeswalker';
  const initialStandings = {
    [ownerId]: {
      playerId: ownerId,
      name: ownerName,
      points: 0,
      wins: 0,
      games: 0,
      kills: 0,
      theme: profile?.favoriteTheme || 'Azorius',
      favoriteCommander: profile?.signatureCommander || ''
    }
  };

  return {
    id: `tourney-${Date.now()}`,
    title: (title || 'Liga Commander').trim(),
    code: (inviteCode || generateInviteCode()).toUpperCase(),
    createdAt: new Date().toISOString(),
    startDate,
    location,
    standings: initialStandings,
    matchesHistory: [],
    schedule: [],
    activeMatch: createInitialMatch([ownerName], profile)
  };
}

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================
function LigaCommanderApp() {
  const [activeTab, setActiveTab] = useState('league'); // 'league' | 'table' | 'stats' | 'profile'
  const [cloudSyncStatus, setCloudSyncStatus] = useState('connecting'); // 'connecting' | 'live' | 'offline'
  const [toastMessage, setToastMessage] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  // Estado de autenticação e login com Google
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return localStorage.getItem('mtg_liga_logged_in') === 'true';
    } catch {
      return false;
    }
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [quickNameInput, setQuickNameInput] = useState('');

  // Perfil persistente do jogador com playerId estável
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('mtg_liga_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          playerId: parsed.playerId || `player-${Date.now()}`,
          name: parsed.name || '',
          email: parsed.email || '',
          photoURL: parsed.photoURL || '',
          favoriteTheme: parsed.favoriteTheme || 'Azorius',
          signatureCommander: parsed.signatureCommander || '',
          decks: Array.isArray(parsed.decks) ? parsed.decks : []
        };
      }
    } catch {
      // ignora erro de leitura
    }
    return {
      playerId: `player-${Date.now()}`,
      name: '',
      email: '',
      photoURL: '',
      favoriteTheme: 'Azorius',
      signatureCommander: '',
      decks: []
    };
  });

  // Rascunho para edição do nome sem criar entradas a cada tecla
  const [nameDraft, setNameDraft] = useState(profile.name);
  useEffect(() => {
    setNameDraft(profile.name);
  }, [profile.name]);

  // Torneios (inicia limpo sem jogadores fictícios)
  const [tournaments, setTournaments] = useState(() => {
    try {
      const saved = localStorage.getItem('mtg_liga_tournaments');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignora erro de leitura
    }
    return [];
  });

  const [selectedTournamentId, setSelectedTournamentId] = useState(() => {
    try {
      return localStorage.getItem('mtg_liga_selected_tourney') || '';
    } catch {
      return '';
    }
  });

  // Modais e formulários da aba Liga
  const [showNewTourneyModal, setShowNewTourneyModal] = useState(false);
  const [newTourneyTitle, setNewTourneyTitle] = useState('');
  const [newTourneyDate, setNewTourneyDate] = useState('');
  const [newTourneyLocation, setNewTourneyLocation] = useState('');

  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinNameInput, setJoinNameInput] = useState('');

  const [showAddScheduleModal, setShowAddScheduleModal] = useState(false);
  const [schedTitle, setSchedTitle] = useState('');
  const [schedDate, setSchedDate] = useState('');
  const [schedTime, setSchedTime] = useState('19:30');
  const [schedLocation, setSchedLocation] = useState('');

  // Modais e formulários da aba Perfil / Decks
  const [newDeckName, setNewDeckName] = useState('');
  const [newDeckCommander, setNewDeckCommander] = useState('');
  const [newDeckTheme, setNewDeckTheme] = useState('Azorius');
  const [editingDeckId, setEditingDeckId] = useState(null);

  // Controles da Mesa (40 vidas, comandante, dados, encerramento)
  const [tableOrientation, setTableOrientation] = useState('grid'); // 'grid' | 'face-to-face'
  const [diceResult, setDiceResult] = useState(null);
  const [showFinishMatchModal, setShowFinishMatchModal] = useState(false);
  const [selectedFirstPlaceId, setSelectedFirstPlaceId] = useState('');
  const [selectedSecondPlaceId, setSelectedSecondPlaceId] = useState('');
  const [commanderModalSeatId, setCommanderModalSeatId] = useState(null);
  const [countersModalSeatId, setCountersModalSeatId] = useState(null);
  const [newCounterLabel, setNewCounterLabel] = useState('');
  const [newCounterLabelBySeat, setNewCounterLabelBySeat] = useState({});

  const isRemoteUpdateRef = useRef(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    window.clearTimeout(window.__mtgToastTimer);
    window.__mtgToastTimer = window.setTimeout(() => {
      setToastMessage('');
    }, 2800);
  };

  // Salva perfil localmente
  useEffect(() => {
    try {
      localStorage.setItem('mtg_liga_profile', JSON.stringify(profile));
    } catch {
      // ignora erro
    }
  }, [profile]);

  // Salva torneios localmente
  useEffect(() => {
    try {
      localStorage.setItem('mtg_liga_tournaments', JSON.stringify(tournaments));
    } catch {
      // ignora erro
    }
  }, [tournaments]);

  useEffect(() => {
    try {
      if (selectedTournamentId) {
        localStorage.setItem('mtg_liga_selected_tourney', selectedTournamentId);
      }
    } catch {
      // ignora erro
    }
  }, [selectedTournamentId]);

  const currentTournament = useMemo(() => {
    if (!tournaments.length) return null;
    return tournaments.find((t) => t.id === selectedTournamentId) || tournaments[0];
  }, [tournaments, selectedTournamentId]);

  useEffect(() => {
    if (currentTournament && currentTournament.id !== selectedTournamentId) {
      setSelectedTournamentId(currentTournament.id);
    }
  }, [currentTournament, selectedTournamentId]);

  // Observa estado de autenticação do Firebase
  useEffect(() => {
    let unsub = () => {};
    try {
      unsub = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser && !firebaseUser.isAnonymous) {
          const firstName = firebaseUser.displayName
            ? firebaseUser.displayName.split(' ')[0]
            : profile.name || 'Planeswalker';
          setProfile((prev) => ({
            ...prev,
            playerId: prev.playerId || firebaseUser.uid,
            name: prev.name || firstName,
            email: firebaseUser.email || prev.email || '',
            photoURL: firebaseUser.photoURL || prev.photoURL || ''
          }));
          setIsAuthenticated(true);
          try {
            localStorage.setItem('mtg_liga_logged_in', 'true');
          } catch {
            // ignora
          }
        }
      });
    } catch {
      // ignora se firebase estiver em modo demo
    }
    return () => unsub();
  }, []);

  // Sincronização em tempo real do torneio ativo com Firestore
  useEffect(() => {
    if (!currentTournament?.id) {
      setCloudSyncStatus('live');
      return;
    }

    const tourneyRef = doc(db, 'artifacts', appId, 'public', 'data', 'tournaments', currentTournament.id);
    let unsubscribe = () => {};

    try {
      unsubscribe = onSnapshot(
        tourneyRef,
        (snapshot) => {
          setCloudSyncStatus('live');
          if (snapshot.exists()) {
            const remoteData = snapshot.data();
            if (remoteData && remoteData.id) {
              isRemoteUpdateRef.current = true;
              setTournaments((prev) => {
                const exists = prev.some((item) => item.id === remoteData.id);
                if (!exists) return [remoteData, ...prev];
                return prev.map((item) => (item.id === remoteData.id ? remoteData : item));
              });
            }
          }
        },
        () => {
          setCloudSyncStatus('offline');
        }
      );
    } catch {
      setCloudSyncStatus('offline');
    }

    return () => unsubscribe();
  }, [currentTournament?.id]);

  // Publica alterações do torneio ativo no Firestore
  const syncTournamentToCloud = async (updatedTourney) => {
    if (!updatedTourney?.id) return;
    try {
      const tourneyRef = doc(db, 'artifacts', appId, 'public', 'data', 'tournaments', updatedTourney.id);
      await setDoc(tourneyRef, updatedTourney, { merge: true });
      setCloudSyncStatus('live');
    } catch {
      setCloudSyncStatus('offline');
    }
  };

  const updateCurrentTournament = (updaterFn) => {
    setTournaments((prev) => {
      const targetId = selectedTournamentId || prev[0]?.id;
      if (!targetId) return prev;
      const next = prev.map((tourney) => {
        if (tourney.id !== targetId) return tourney;
        const computed = typeof updaterFn === 'function' ? updaterFn(tourney) : updaterFn;
        syncTournamentToCloud(computed);
        return computed;
      });
      return next;
    });
  };

  // Sincroniza dados do perfil com o registro único (playerId) na tabela e na mesa
  const applyProfileToLeagueAndTable = (nextProfile) => {
    const cleanName = (nextProfile.name || '').trim();
    if (!cleanName) return;

    const pid = nextProfile.playerId;
    setTournaments((prev) =>
      prev.map((tourney) => {
        const currentStandings = { ...(tourney.standings || {}) };
        let existingEntry = currentStandings[pid];

        if (!existingEntry) {
          const foundById = Object.entries(currentStandings).find(
            ([, entry]) => entry && entry.playerId === pid
          );
          if (foundById) {
            existingEntry = foundById[1];
            delete currentStandings[foundById[0]];
          }
        }

        if (existingEntry) {
          currentStandings[pid] = {
            ...existingEntry,
            playerId: pid,
            name: cleanName,
            theme: nextProfile.favoriteTheme || existingEntry.theme || 'Azorius',
            favoriteCommander:
              nextProfile.signatureCommander !== undefined
                ? nextProfile.signatureCommander
                : existingEntry.favoriteCommander || ''
          };
        }

        const updatedMatch = tourney.activeMatch
          ? {
              ...tourney.activeMatch,
              players: (tourney.activeMatch.players || []).map((seat) =>
                seat.id === pid
                  ? {
                      ...seat,
                      name: cleanName,
                      theme: nextProfile.favoriteTheme || seat.theme,
                      commander:
                        nextProfile.signatureCommander !== undefined
                          ? nextProfile.signatureCommander
                          : seat.commander
                    }
                  : seat
              )
            }
          : tourney.activeMatch;

        const updatedTourney = {
          ...tourney,
          standings: currentStandings,
          activeMatch: updatedMatch
        };
        syncTournamentToCloud(updatedTourney);
        return updatedTourney;
      })
    );
  };

  const commitNameChange = () => {
    const trimmed = (nameDraft || '').trim();
    if (!trimmed) {
      setNameDraft(profile.name);
      return;
    }
    if (trimmed === profile.name) return;
    const updated = { ...profile, name: trimmed };
    setProfile(updated);
    applyProfileToLeagueAndTable(updated);
    showToast('Nome atualizado na liga e na mesa!');
  };

  const handleProfileFieldUpdate = (field, value) => {
    const updated = { ...profile, [field]: value };
    setProfile(updated);
    applyProfileToLeagueAndTable(updated);
  };

  // Login com Conta Google
  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const googleUser = result.user;
      const firstName = googleUser.displayName
        ? googleUser.displayName.split(' ')[0]
        : 'Planeswalker';
      const nextProfile = {
        ...profile,
        playerId: profile.playerId || googleUser.uid || `player-${Date.now()}`,
        name: profile.name || firstName,
        email: googleUser.email || '',
        photoURL: googleUser.photoURL || ''
      };
      setProfile(nextProfile);
      setNameDraft(nextProfile.name);
      setIsAuthenticated(true);
      try {
        localStorage.setItem('mtg_liga_logged_in', 'true');
      } catch {
        // ignora
      }
      applyProfileToLeagueAndTable(nextProfile);
      showToast(`Bem-vindo, ${nextProfile.name}!`);
    } catch {
      setAuthError(
        'Não foi possível concluir o login com o Google agora. Verifique se o provedor Google está ativo no Firebase e o domínio autorizado, ou entre com seu nome abaixo.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleQuickNameLogin = (e) => {
    e.preventDefault();
    const trimmed = quickNameInput.trim();
    if (!trimmed) return;
    const nextProfile = {
      ...profile,
      playerId: profile.playerId || `player-${Date.now()}`,
      name: trimmed,
      photoURL: ''
    };
    setProfile(nextProfile);
    setNameDraft(trimmed);
    setIsAuthenticated(true);
    try {
      localStorage.setItem('mtg_liga_logged_in', 'true');
    } catch {
      // ignora
    }
    applyProfileToLeagueAndTable(nextProfile);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignora erro se não estiver autenticado no Firebase
    }
    setIsAuthenticated(false);
    try {
      localStorage.removeItem('mtg_liga_logged_in');
    } catch {
      // ignora
    }
  };

  // ==========================================================================
  // AÇÕES DA LIGA / TORNEIO
  // ==========================================================================
  const handleCreateTournament = (e) => {
    e.preventDefault();
    const activeName = (nameDraft || profile.name || '').trim() || 'Planeswalker';
    const baseProfile = { ...profile, name: activeName };
    if (activeName !== profile.name) {
      setProfile(baseProfile);
    }

    const created = createTournamentObject({
      title: newTourneyTitle || 'Liga Commander',
      inviteCode: generateInviteCode(),
      profile: baseProfile,
      startDate: newTourneyDate,
      location: newTourneyLocation
    });

    setTournaments((prev) => [created, ...prev]);
    setSelectedTournamentId(created.id);
    syncTournamentToCloud(created);
    setNewTourneyTitle('');
    setNewTourneyDate('');
    setNewTourneyLocation('');
    setShowNewTourneyModal(false);
    showToast(`Torneio "${created.title}" criado! Código: ${created.code}`);
  };

  const handleJoinTournament = (e) => {
    e.preventDefault();
    const cleanCode = joinCodeInput.trim().toUpperCase();
    const playerName = (joinNameInput || nameDraft || profile.name || '').trim();
    if (!cleanCode || !playerName) return;

    const pid = profile.playerId || `player-${Date.now()}`;
    const updatedProfile = {
      ...profile,
      playerId: pid,
      name: playerName
    };
    setProfile(updatedProfile);
    setNameDraft(playerName);

    const existingTourney = tournaments.find((t) => (t.code || '').toUpperCase() === cleanCode);
    const targetTourney =
      existingTourney ||
      createTournamentObject({
        title: `Liga ${cleanCode}`,
        inviteCode: cleanCode,
        profile: updatedProfile
      });

    const nextStandings = { ...(targetTourney.standings || {}) };
    if (!nextStandings[pid]) {
      nextStandings[pid] = {
        playerId: pid,
        name: playerName,
        points: 0,
        wins: 0,
        games: 0,
        kills: 0,
        theme: updatedProfile.favoriteTheme || 'Azorius',
        favoriteCommander: updatedProfile.signatureCommander || ''
      };
    } else {
      nextStandings[pid] = {
        ...nextStandings[pid],
        playerId: pid,
        name: playerName,
        theme: updatedProfile.favoriteTheme || nextStandings[pid].theme,
        favoriteCommander: updatedProfile.signatureCommander || nextStandings[pid].favoriteCommander
      };
    }

    const rosterNames = Object.values(nextStandings)
      .map((entry) => entry?.name)
      .filter(Boolean);

    const currentSeatNames = (targetTourney.activeMatch?.players || []).map((p) => p.name);
    const shouldRebuildSeats =
      !targetTourney.activeMatch ||
      (currentSeatNames.length <= 1 && rosterNames.length >= 2);

    const updatedTourney = {
      ...targetTourney,
      standings: nextStandings,
      activeMatch: shouldRebuildSeats
        ? createInitialMatch(rosterNames, updatedProfile)
        : targetTourney.activeMatch
    };

    setTournaments((prev) => {
      const hasIt = prev.some((t) => t.id === updatedTourney.id);
      return hasIt
        ? prev.map((t) => (t.id === updatedTourney.id ? updatedTourney : t))
        : [updatedTourney, ...prev];
    });
    setSelectedTournamentId(updatedTourney.id);
    syncTournamentToCloud(updatedTourney);

    setJoinCodeInput('');
    setJoinNameInput('');
    setShowJoinModal(false);
    showToast(`Você entrou em "${updatedTourney.title}"!`);
  };

  const handleCopyInviteCode = () => {
    if (!currentTournament?.code) return;
    try {
      navigator.clipboard.writeText(currentTournament.code);
    } catch {
      // ignora
    }
    setCopiedCode(true);
    showToast(`Código ${currentTournament.code} copiado!`);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleAddScheduleItem = (e) => {
    e.preventDefault();
    if (!currentTournament || !schedTitle.trim() || !schedDate) return;
    const item = {
      id: `sched-${Date.now()}`,
      title: schedTitle.trim(),
      date: schedDate,
      time: schedTime || '19:30',
      location: schedLocation.trim() || 'Mesa da Liga'
    };
    updateCurrentTournament((tourney) => ({
      ...tourney,
      schedule: [...(tourney.schedule || []), item]
    }));
    setSchedTitle('');
    setSchedDate('');
    setSchedLocation('');
    setShowAddScheduleModal(false);
    showToast('Rodada agendada!');
  };

  // ==========================================================================
  // AÇÕES DA MESA DE COMMANDER (DINÂMICA COM JOGADORES DA LIGA)
  // ==========================================================================
  const leaguePlayersList = useMemo(() => {
    if (!currentTournament?.standings) return [];
    return Object.values(currentTournament.standings).filter((entry) => entry && entry.name);
  }, [currentTournament]);

  const activeMatch = currentTournament?.activeMatch || null;

  const handleStartMatchWithLeaguePlayers = () => {
    if (!currentTournament) return;
    const names = leaguePlayersList.map((p) => p.name);
    const freshMatch = createInitialMatch(names, profile);
    updateCurrentTournament((tourney) => ({
      ...tourney,
      activeMatch: freshMatch
    }));
    setDiceResult(null);
    showToast(`Mesa iniciada com ${freshMatch.players.length} jogador(es) da liga!`);
  };

  const handleAddSeatToMatch = () => {
    if (!currentTournament || !activeMatch) return;
    const currentSeats = activeMatch.players || [];
    if (currentSeats.length >= 6) {
      showToast('Limite máximo de 6 jogadores na mesa.');
      return;
    }

    const usedNames = new Set(currentSeats.map((s) => (s.name || '').toLowerCase()));
    const availableLeaguePlayer = leaguePlayersList.find(
      (p) => !usedNames.has((p.name || '').toLowerCase())
    );
    const nextName = availableLeaguePlayer?.name || `Jogador ${currentSeats.length + 1}`;
    const idx = currentSeats.length;

    const newSeat = {
      id: availableLeaguePlayer?.playerId || `seat-${Date.now()}-${idx + 1}`,
      name: nextName,
      life: 40,
      poison: 0,
      experience: 0,
      rad: 0,
      energy: 0,
      commanderTax: 0,
      customCounters: [],
      commanderDamage: {},
      theme: availableLeaguePlayer?.theme || MANA_COLORS[idx % MANA_COLORS.length].id,
      commander: availableLeaguePlayer?.favoriteCommander || '',
      eliminated: false
    };

    updateCurrentTournament((tourney) => ({
      ...tourney,
      activeMatch: {
        ...tourney.activeMatch,
        players: [...currentSeats, newSeat]
      }
    }));
  };

  const handleRemoveSeatFromMatch = (seatId) => {
    if (!currentTournament || !activeMatch) return;
    const currentSeats = activeMatch.players || [];
    if (currentSeats.length <= 2) return;
    const filtered = currentSeats.filter((s) => s.id !== seatId);
    updateCurrentTournament((tourney) => ({
      ...tourney,
      activeMatch: {
        ...tourney.activeMatch,
        activePlayerIndex: Math.min(
          tourney.activeMatch.activePlayerIndex ?? 0,
          Math.max(0, filtered.length - 1)
        ),
        players: filtered
      }
    }));
  };

  const handleAdjustLife = (seatId, delta) => {
    if (!currentTournament || !activeMatch) return;
    updateCurrentTournament((tourney) => ({
      ...tourney,
      activeMatch: {
        ...tourney.activeMatch,
        players: (tourney.activeMatch.players || []).map((seat) => {
          if (seat.id !== seatId) return seat;
          const nextLife = Math.max(0, (seat.life ?? 40) + delta);
          return {
            ...seat,
            life: nextLife,
            eliminated: nextLife === 0 ? true : seat.eliminated
          };
        })
      }
    }));
  };

  const handleAddCustomCounter = (seatId, explicitLabel = '') => {
    if (!currentTournament || !activeMatch) return;
    const rawLabel = (explicitLabel || newCounterLabelBySeat[seatId] || '').trim();
    if (!rawLabel) return;

    updateCurrentTournament((tourney) => ({
      ...tourney,
      activeMatch: {
        ...tourney.activeMatch,
        players: (tourney.activeMatch.players || []).map((seat) => {
          if (seat.id !== seatId) return seat;
          const existingList = Array.isArray(seat.customCounters) ? seat.customCounters : [];
          const alreadyExists = existingList.some(
            (c) => (c.label || '').toLowerCase() === rawLabel.toLowerCase()
          );
          if (alreadyExists) {
            return {
              ...seat,
              customCounters: existingList.map((c) =>
                (c.label || '').toLowerCase() === rawLabel.toLowerCase()
                  ? { ...c, value: (c.value ?? 0) + 1 }
                  : c
              )
            };
          }
          return {
            ...seat,
            customCounters: [
              ...existingList,
              {
                id: `cnt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                label: rawLabel,
                value: 1
              }
            ]
          };
        })
      }
    }));

    setNewCounterLabelBySeat((prev) => ({ ...prev, [seatId]: '' }));
    if (explicitLabel) {
      setNewCounterLabel('');
    }
  };

  const handleToggleTableStatus = (seatId, statusKey) => {
    if (!currentTournament || !activeMatch) return;
    updateCurrentTournament((tourney) => ({
      ...tourney,
      activeMatch: {
        ...tourney.activeMatch,
        players: (tourney.activeMatch.players || []).map((seat) => {
          if (statusKey === 'monarch') {
            return {
              ...seat,
              monarch: seat.id === seatId ? !seat.monarch : false
            };
          }
          if (statusKey === 'initiative') {
            return {
              ...seat,
              initiative: seat.id === seatId ? !seat.initiative : false
            };
          }
          return seat;
        })
      }
    }));
  };

  const handleAdjustCounter = (seatId, field, delta) => {
    if (!currentTournament || !activeMatch) return;
    updateCurrentTournament((tourney) => ({
      ...tourney,
      activeMatch: {
        ...tourney.activeMatch,
        players: (tourney.activeMatch.players || []).map((seat) => {
          if (seat.id !== seatId) return seat;
          const currentVal = seat[field] ?? 0;
          const nextVal = Math.max(0, currentVal + delta);
          const nextEliminated = field === 'poison' && nextVal >= 10 ? true : seat.eliminated;
          return {
            ...seat,
            [field]: nextVal,
            eliminated: nextEliminated
          };
        })
      }
    }));
  };

  const handleAdjustCustomCounter = (seatId, counterId, delta) => {
    if (!currentTournament || !activeMatch) return;
    updateCurrentTournament((tourney) => ({
      ...tourney,
      activeMatch: {
        ...tourney.activeMatch,
        players: (tourney.activeMatch.players || []).map((seat) => {
          if (seat.id !== seatId) return seat;
          const existingList = Array.isArray(seat.customCounters) ? seat.customCounters : [];
          return {
            ...seat,
            customCounters: existingList.map((c) =>
              c.id === counterId ? { ...c, value: Math.max(0, (c.value ?? 0) + delta) } : c
            )
          };
        })
      }
    }));
  };

  const handleRemoveCustomCounter = (seatId, counterId) => {
    if (!currentTournament || !activeMatch) return;
    updateCurrentTournament((tourney) => ({
      ...tourney,
      activeMatch: {
        ...tourney.activeMatch,
        players: (tourney.activeMatch.players || []).map((seat) => {
          if (seat.id !== seatId) return seat;
          const existingList = Array.isArray(seat.customCounters) ? seat.customCounters : [];
          return {
            ...seat,
            customCounters: existingList.filter((c) => c.id !== counterId)
          };
        })
      }
    }));
  };

  const handleAdjustCommanderDamage = (targetSeatId, attackerSeatId, delta) => {
    if (!currentTournament || !activeMatch || targetSeatId === attackerSeatId) return;
    updateCurrentTournament((tourney) => ({
      ...tourney,
      activeMatch: {
        ...tourney.activeMatch,
        players: (tourney.activeMatch.players || []).map((seat) => {
          if (seat.id !== targetSeatId) return seat;
          const prevDmgMap = seat.commanderDamage || {};
          const currentDmg = prevDmgMap[attackerSeatId] ?? 0;
          const nextDmg = Math.max(0, currentDmg + delta);
          const dmgDelta = nextDmg - currentDmg;
          const nextLife = Math.max(0, (seat.life ?? 40) - dmgDelta);
          return {
            ...seat,
            life: nextLife,
            eliminated: nextDmg >= 21 || nextLife === 0,
            commanderDamage: {
              ...prevDmgMap,
              [attackerSeatId]: nextDmg
            }
          };
        })
      }
    }));
  };

  const handleNextTurn = () => {
    if (!currentTournament || !activeMatch) return;
    const count = (activeMatch.players || []).length || 1;
    const nextIdx = ((activeMatch.activePlayerIndex ?? 0) + 1) % count;
    const nextTurn = nextIdx === 0 ? (activeMatch.turn ?? 1) + 1 : activeMatch.turn ?? 1;

    updateCurrentTournament((tourney) => ({
      ...tourney,
      activeMatch: {
        ...tourney.activeMatch,
        activePlayerIndex: nextIdx,
        turn: nextTurn
      }
    }));
  };

  const handleRollDice = () => {
    const seats = activeMatch?.players || [];
    const roll = Math.floor(Math.random() * 20) + 1;
    const picked = seats.length ? seats[Math.floor(Math.random() * seats.length)] : null;
    setDiceResult({
      roll,
      playerName: picked?.name || 'Mesa',
      timestamp: Date.now()
    });
  };

  // ==========================================================================
  // PONTUAÇÃO OFICIAL: 1º = 3 PTS, 2º = 1 PT, 3º/4º = 0 PTS, EMPATE = +1 PT TODOS
  // ==========================================================================
  const finalizeMatchPoints = ({ isDraw = false }) => {
    if (!currentTournament || !activeMatch) return;
    const seats = activeMatch.players || [];
    if (!seats.length) return;

    const firstSeat = seats.find((s) => s.id === selectedFirstPlaceId) || seats[0];
    const secondSeat =
      !isDraw && selectedSecondPlaceId && selectedSecondPlaceId !== firstSeat?.id
        ? seats.find((s) => s.id === selectedSecondPlaceId)
        : null;

    updateCurrentTournament((tourney) => {
      const nextStandings = { ...(tourney.standings || {}) };

      const ensureStandingKey = (seat) => {
        const matchById = Object.entries(nextStandings).find(
          ([, entry]) => entry && entry.playerId === seat.id
        );
        if (matchById) return matchById[0];
        if (nextStandings[seat.id]) return seat.id;
        const matchByName = Object.entries(nextStandings).find(
          ([, entry]) =>
            entry && entry.name && entry.name.toLowerCase() === seat.name.toLowerCase()
        );
        if (matchByName) return matchByName[0];
        nextStandings[seat.id] = {
          playerId: seat.id,
          name: seat.name,
          points: 0,
          wins: 0,
          games: 0,
          kills: 0,
          theme: seat.theme || 'Azorius',
          favoriteCommander: seat.commander || ''
        };
        return seat.id;
      };

      seats.forEach((seat) => {
        const key = ensureStandingKey(seat);
        const current = nextStandings[key];
        let addedPoints = 0;
        let addedWins = 0;

        if (isDraw) {
          addedPoints = 1;
        } else if (firstSeat && seat.id === firstSeat.id) {
          addedPoints = 3;
          addedWins = 1;
        } else if (secondSeat && seat.id === secondSeat.id) {
          addedPoints = 1;
        }

        nextStandings[key] = {
          ...current,
          name: seat.name,
          points: (current.points || 0) + addedPoints,
          wins: (current.wins || 0) + addedWins,
          games: (current.games || 0) + 1
        };
      });

      const historyEntry = {
        id: `hist-${Date.now()}`,
        finishedAt: new Date().toISOString(),
        isDraw,
        winnerName: isDraw ? 'Empate na Mesa (+1 pt)' : firstSeat?.name || '',
        secondName: isDraw ? '' : secondSeat?.name || '',
        players: seats.map((s) => ({ id: s.id, name: s.name, life: s.life }))
      };

      return {
        ...tourney,
        standings: nextStandings,
        matchesHistory: [historyEntry, ...(tourney.matchesHistory || [])],
        activeMatch: createInitialMatch(
          seats.map((s) => s.name),
          profile
        )
      };
    });

    setShowFinishMatchModal(false);
    setSelectedFirstPlaceId('');
    setSelectedSecondPlaceId('');
    setActiveTab('league');
    showToast(
      isDraw
        ? 'Empate registrado (+1 pt para todos na mesa)!'
        : `Resultado salvo! 1º: ${firstSeat?.name} (+3 pts)${
            secondSeat ? ` • 2º: ${secondSeat.name} (+1 pt)` : ''
          }`
    );
  };

  // ==========================================================================
  // AÇÕES DE DECKS NO PERFIL
  // ==========================================================================
  const handleSaveDeck = (e) => {
    e.preventDefault();
    if (!newDeckName.trim()) return;
    if (editingDeckId) {
      const nextDecks = (profile.decks || []).map((d) =>
        d.id === editingDeckId
          ? {
              ...d,
              name: newDeckName.trim(),
              commander: newDeckCommander.trim(),
              theme: newDeckTheme
            }
          : d
      );
      setProfile((prev) => ({ ...prev, decks: nextDecks }));
      setEditingDeckId(null);
      showToast('Deck atualizado!');
    } else {
      const deck = {
        id: `deck-${Date.now()}`,
        name: newDeckName.trim(),
        commander: newDeckCommander.trim(),
        theme: newDeckTheme
      };
      setProfile((prev) => ({ ...prev, decks: [deck, ...(prev.decks || [])] }));
      showToast('Deck adicionado ao grimório!');
    }
    setNewDeckName('');
    setNewDeckCommander('');
    setNewDeckTheme('Azorius');
  };

  const handleDeleteDeck = (deckId) => {
    setProfile((prev) => ({
      ...prev,
      decks: (prev.decks || []).filter((d) => d.id !== deckId)
    }));
  };

  // Classificação ordenada da liga
  const sortedStandings = useMemo(() => {
    if (!currentTournament?.standings) return [];
    return Object.values(currentTournament.standings)
      .filter((item) => item && item.name)
      .sort((a, b) => {
        if ((b.points || 0) !== (a.points || 0)) return (b.points || 0) - (a.points || 0);
        if ((b.wins || 0) !== (a.wins || 0)) return (b.wins || 0) - (a.wins || 0);
        return (a.name || '').localeCompare(b.name || '');
      });
  }, [currentTournament]);

  // ==========================================================================
  // TELA DE LOGIN COM GOOGLE
  // ==========================================================================
  if (!isAuthenticated) {
    return (
      <ErrorBoundary>
        <div className="min-h-[100dvh] bg-[#0B0D12] text-zinc-100 flex flex-col items-center justify-center p-4 font-sans">
          <div className="w-full max-w-md bg-[#141821] border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center mx-auto">
                <PlaneswalkerSparkIcon className="w-9 h-9 text-amber-400" />
              </div>
              <h1 className="text-2xl font-black text-white">MTG Commander Liga</h1>
              <p className="text-xs text-zinc-400">
                Entre com sua conta Google para sincronizar perfil, liga e mesa ao vivo
              </p>
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={authLoading}
              className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-zinc-100 text-zinc-900 font-black text-sm flex items-center justify-center gap-3 shadow-lg transition disabled:opacity-60"
            >
              <span>{authLoading ? 'Conectando...' : 'Continuar com o Google'}</span>
            </button>

            {authError && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-200 text-xs">
                {authError}
              </div>
            )}

            <form onSubmit={handleQuickNameLogin} className="space-y-3 pt-2 border-t border-zinc-800">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Ou entre rápido com seu nome na mesa
              </label>
              <input
                type="text"
                placeholder="Digite seu nome (Ex: João)..."
                value={quickNameInput}
                onChange={(e) => setQuickNameInput(e.target.value)}
                className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                disabled={!quickNameInput.trim()}
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black disabled:opacity-40 transition"
              >
                Entrar na Liga
              </button>
            </form>
          </div>
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-[100dvh] bg-[#0B0D12] text-zinc-100 flex flex-col pb-24 font-sans selection:bg-amber-500/30">
        {/* CABEÇALHO SUPERIOR */}
        <header className="sticky top-0 z-30 bg-[#0B0D12]/90 backdrop-blur-md border-b border-zinc-800/80 px-4 py-3">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0">
                <PlaneswalkerSparkIcon className="w-6 h-6 text-amber-400" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-sm sm:text-base font-black text-white truncate">
                    {currentTournament ? currentTournament.title : 'MTG Commander Liga'}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      cloudSyncStatus === 'live'
                        ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                        : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        cloudSyncStatus === 'live' ? 'bg-emerald-400' : 'bg-zinc-500'
                      }`}
                    />
                    {cloudSyncStatus === 'live' ? 'Ao vivo' : 'Local'}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 truncate">
                  Jogador: <strong className="text-zinc-200">{profile.name || 'Planeswalker'}</strong>
                  {currentTournament?.code ? ` • Código: ${currentTournament.code}` : ''}
                </p>
              </div>
            </div>

            {currentTournament?.code && (
              <button
                type="button"
                onClick={handleCopyInviteCode}
                className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-black text-amber-300 flex items-center gap-1.5 shrink-0 transition"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{currentTournament.code}</span>
              </button>
            )}
          </div>
        </header>

        {/* TOAST DE NOTIFICAÇÃO */}
        {toastMessage && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-amber-500 text-zinc-950 font-black text-xs shadow-xl">
            {toastMessage}
          </div>
        )}

        {/* CONTEÚDO PRINCIPAL */}
        <main className="flex-1 max-w-4xl w-full mx-auto p-4 space-y-5">
          {/* ================================================================== */}
          {/* ABA 1: LIGA & CLASSIFICAÇÃO                                        */}
          {/* ================================================================== */}
          {activeTab === 'league' && (
            <div className="space-y-5">
              {/* Ações rápidas de Torneio */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#141821] border border-zinc-800 rounded-2xl p-4">
                <div className="space-y-1">
                  <p className="text-xs font-black text-white uppercase tracking-wider">
                    Pontuação Oficial da Liga
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    1º Lugar: <strong className="text-amber-300">3 pts</strong> • 2º Lugar:{' '}
                    <strong className="text-zinc-200">1 pt</strong> • 3º/4º: 0 pts • Empate:{' '}
                    <strong className="text-emerald-300">+1 pt para todos</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setShowJoinModal(true)}
                    className="flex-1 sm:flex-initial px-3.5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-black transition"
                  >
                    Entrar com Código
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNewTourneyModal(true)}
                    className="flex-1 sm:flex-initial px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black flex items-center justify-center gap-1.5 transition"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Novo Torneio</span>
                  </button>
                </div>
              </div>

              {/* Seletor de torneios existentes */}
              {tournaments.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {tournaments.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTournamentId(t.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap border transition ${
                        currentTournament?.id === t.id
                          ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                          : 'bg-[#141821] text-zinc-400 border-zinc-800 hover:text-zinc-200'
                      }`}
                    >
                      {t.title} ({t.code})
                    </button>
                  ))}
                </div>
              )}

              {!currentTournament ? (
                <div className="bg-[#141821] border border-dashed border-zinc-700 rounded-3xl p-8 text-center space-y-4">
                  <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
                  <h2 className="text-lg font-black text-white">Nenhum torneio ativo ainda</h2>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto">
                    Crie um novo torneio para gerar um código da liga e convidar seus amigos, ou
                    entre em um torneio existente usando o código.
                  </p>
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowNewTourneyModal(true)}
                      className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black"
                    >
                      Criar Novo Torneio
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowJoinModal(true)}
                      className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-black"
                    >
                      Entrar com Código
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* TABELA DE CLASSIFICAÇÃO */}
                  <section className="bg-[#141821] border border-zinc-800 rounded-2xl overflow-hidden">
                    <div className="px-4 py-3.5 border-b border-zinc-800 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-amber-400" />
                        <h2 className="text-sm font-black text-white">Classificação da Liga</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          handleStartMatchWithLeaguePlayers();
                          setActiveTab('table');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-black flex items-center gap-1.5 transition"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Jogar com Jogadores da Liga ({sortedStandings.length})</span>
                      </button>
                    </div>

                    {sortedStandings.length === 0 ? (
                      <div className="p-6 text-center text-xs text-zinc-400">
                        Nenhum jogador registrado neste torneio ainda.
                      </div>
                    ) : (
                      <div className="divide-y divide-zinc-800/70">
                        {sortedStandings.map((player, index) => (
                          <div
                            key={player.playerId || player.name || index}
                            className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-zinc-900/40"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                                  index === 0
                                    ? 'bg-amber-500 text-zinc-950'
                                    : index === 1
                                    ? 'bg-zinc-300 text-zinc-950'
                                    : 'bg-zinc-800 text-zinc-400'
                                }`}
                              >
                                {index + 1}º
                              </span>
                              <ManaPip themeId={player.theme} />
                              <div className="min-w-0">
                                <p className="text-sm font-black text-white truncate">
                                  {player.name}
                                  {player.playerId === profile.playerId && (
                                    <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">
                                      Você
                                    </span>
                                  )}
                                </p>
                                <p className="text-[11px] text-zinc-400 truncate">
                                  {player.favoriteCommander
                                    ? `Comandante: ${player.favoriteCommander}`
                                    : `${player.wins || 0} vitórias • ${player.games || 0} partidas`}
                                </p>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="text-base font-black text-amber-400">
                                {player.points || 0} pts
                              </span>
                              <p className="text-[10px] text-zinc-500">
                                {player.wins || 0}V / {player.games || 0}J
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* AGENDA DA LIGA */}
                  <section className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-sky-400" />
                        <h3 className="text-sm font-black text-white">Agenda de Rodadas</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAddScheduleModal(true)}
                        className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-black text-zinc-200 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Agendar</span>
                      </button>
                    </div>

                    {!(currentTournament.schedule || []).length ? (
                      <p className="text-xs text-zinc-500">
                        Nenhuma data de rodada agendada ainda.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {(currentTournament.schedule || []).map((item) => (
                          <div
                            key={item.id}
                            className="p-3 rounded-xl bg-[#0B0D12] border border-zinc-800/80 flex items-center justify-between gap-2"
                          >
                            <div>
                              <p className="text-xs font-black text-white">{item.title}</p>
                              <p className="text-[11px] text-zinc-400 flex items-center gap-3 mt-0.5">
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="w-3 h-3" /> {item.date}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> {item.time}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3 h-3" /> {item.location}
                                </span>
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>
          )}

          {/* ================================================================== */}
          {/* ABA 2: MESA DE COMMANDER (QUANTIDADE DINÂMICA DE JOGADORES)       */}
          {/* ================================================================== */}
          {activeTab === 'table' && (
            <div className="space-y-4">
              {!activeMatch ? (
                <div className="bg-[#141821] border border-zinc-800 rounded-3xl p-8 text-center space-y-4">
                  <Swords className="w-10 h-10 text-amber-400 mx-auto" />
                  <h2 className="text-base font-black text-white">Mesa pronta para iniciar</h2>
                  <p className="text-xs text-zinc-400">
                    Inicie a partida com os jogadores atualmente inscritos na liga.
                  </p>
                  <button
                    type="button"
                    onClick={handleStartMatchWithLeaguePlayers}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 text-zinc-950 text-xs font-black"
                  >
                    Iniciar Mesa
                  </button>
                </div>
              ) : (
                <>
                  {/* Barra de controle da mesa */}
                  <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-black">
                        Turno {activeMatch.turn ?? 1}
                      </span>
                      <button
                        type="button"
                        onClick={handleNextTurn}
                        className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-black text-white flex items-center gap-1"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Próximo Turno</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleRollDice}
                        className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-black text-sky-300 flex items-center gap-1"
                      >
                        <Dices className="w-3.5 h-3.5" />
                        <span>d20</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleAddSeatToMatch}
                        className="px-2.5 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-black text-emerald-300 flex items-center gap-1"
                        title="Adicionar jogador na mesa"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Assento</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setTableOrientation((prev) =>
                            prev === 'grid' ? 'face-to-face' : 'grid'
                          )
                        }
                        className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
                        title="Alternar disposição da mesa"
                      >
                        {tableOrientation === 'grid' ? (
                          <LayoutGrid className="w-4 h-4" />
                        ) : (
                          <Smartphone className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleStartMatchWithLeaguePlayers}
                        className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                        title="Reiniciar mesa com jogadores da liga"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const firstDefault =
                            activeMatch.players?.[activeMatch.activePlayerIndex ?? 0]?.id ||
                            activeMatch.players?.[0]?.id ||
                            '';
                          setSelectedFirstPlaceId(firstDefault);
                          setSelectedSecondPlaceId('');
                          setShowFinishMatchModal(true);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black"
                      >
                        Encerrar Partida
                      </button>
                    </div>
                  </div>

                  {diceResult && (
                    <div className="px-4 py-2.5 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-200 text-xs font-bold flex items-center justify-between">
                      <span>
                        Dado d20: <strong className="text-white text-sm">{diceResult.roll}</strong>{' '}
                        ({diceResult.playerName})
                      </span>
                      <button
                        type="button"
                        onClick={() => setDiceResult(null)}
                        className="text-sky-400 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Grade de assentos adaptativa à quantidade de jogadores */}
                  <div
                    className={`grid gap-3.5 ${
                      (activeMatch.players || []).length <= 2
                        ? 'grid-cols-1 sm:grid-cols-2'
                        : (activeMatch.players || []).length === 3
                        ? 'grid-cols-1 sm:grid-cols-3'
                        : 'grid-cols-1 sm:grid-cols-2'
                    }`}
                  >
                    {(activeMatch.players || []).map((seat, idx) => {
                      const isTurn = (activeMatch.activePlayerIndex ?? 0) === idx;
                      const isRotated =
                        tableOrientation === 'face-to-face' &&
                        idx < Math.ceil((activeMatch.players || []).length / 2);
                      const totalCommanderDmg = Object.values(seat.commanderDamage || {}).reduce(
                        (sum, val) => sum + (val || 0),
                        0
                      );

                      return (
                        <div
                          key={seat.id}
                          className={`bg-[#141821] rounded-2xl p-4 border space-y-3 transition ${
                            isTurn
                              ? 'border-amber-400 shadow-lg shadow-amber-500/10'
                              : 'border-zinc-800'
                          } ${isRotated ? 'sm:rotate-180' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <ManaPip themeId={seat.theme} />
                                <h3 className="text-sm font-black text-white truncate">
                                  {seat.name}
                                </h3>
                                {isTurn && (
                                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                                    Turno
                                  </span>
                                )}
                                {seat.monarch && (
                                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">
                                    ★ Monarca
                                  </span>
                                )}
                                {seat.initiative && (
                                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300">
                                    ✦ Iniciativa
                                  </span>
                                )}
                                {seat.eliminated && (
                                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-red-500/20 text-red-300">
                                    Eliminado
                                  </span>
                                )}
                              </div>
                              {seat.commander && (
                                <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                                  {seat.commander}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => setCountersModalSeatId(seat.id)}
                                className="px-2.5 py-1 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-[11px] font-black text-purple-200"
                              >
                                Counters
                              </button>
                              <button
                                type="button"
                                onClick={() => setCommanderModalSeatId(seat.id)}
                                className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-[11px] font-black text-amber-200 flex items-center gap-1"
                              >
                                <Crown className="w-3 h-3" />
                                <span>{totalCommanderDmg}</span>
                              </button>
                              {(activeMatch.players || []).length > 2 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSeatFromMatch(seat.id)}
                                  className="p-1 rounded-lg bg-zinc-800 hover:bg-red-500/20 text-zinc-400 hover:text-red-300"
                                  title="Remover assento"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Contador principal de Vida (40 inicial) */}
                          <div className="bg-[#0B0D12] border border-zinc-800/90 rounded-2xl p-3 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleAdjustLife(seat.id, -5)}
                                className="px-2.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-black text-zinc-200"
                              >
                                -5
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAdjustLife(seat.id, -1)}
                                className="w-10 h-10 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-base font-black text-red-300"
                              >
                                -1
                              </button>
                            </div>

                            <div className="text-center">
                              <span className="text-3xl font-black text-white tabular-nums">
                                {seat.life ?? 40}
                              </span>
                              <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">
                                Vida
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleAdjustLife(seat.id, 1)}
                                className="w-10 h-10 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-base font-black text-emerald-300"
                              >
                                +1
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAdjustLife(seat.id, 5)}
                                className="px-2.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-black text-zinc-200"
                              >
                                +5
                              </button>
                            </div>
                          </div>

                          {/* Contadores auxiliares: Veneno, Experiência, Energia, Taxa */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center">
                            <div className="bg-[#0B0D12] border border-zinc-800/90 rounded-xl p-1.5">
                              <div className="flex items-center justify-center gap-1 text-[10px] text-lime-400 font-bold">
                                <Skull className="w-3 h-3" />
                                <span>Veneno</span>
                              </div>
                              <div className="flex items-center justify-between mt-1 px-1">
                                <button
                                  type="button"
                                  onClick={() => handleAdjustCounter(seat.id, 'poison', -1)}
                                  className="text-xs font-black text-zinc-400 hover:text-white px-1"
                                >
                                  -
                                </button>
                                <span className="text-xs font-black text-white">
                                  {seat.poison ?? 0}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleAdjustCounter(seat.id, 'poison', 1)}
                                  className="text-xs font-black text-zinc-400 hover:text-white px-1"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            <div className="bg-[#0B0D12] border border-zinc-800/90 rounded-xl p-1.5">
                              <div className="flex items-center justify-center gap-1 text-[10px] text-purple-400 font-bold">
                                <Award className="w-3 h-3" />
                                <span>Exp</span>
                              </div>
                              <div className="flex items-center justify-between mt-1 px-1">
                                <button
                                  type="button"
                                  onClick={() => handleAdjustCounter(seat.id, 'experience', -1)}
                                  className="text-xs font-black text-zinc-400 hover:text-white px-1"
                                >
                                  -
                                </button>
                                <span className="text-xs font-black text-white">
                                  {seat.experience ?? 0}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleAdjustCounter(seat.id, 'experience', 1)}
                                  className="text-xs font-black text-zinc-400 hover:text-white px-1"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            <div className="bg-[#0B0D12] border border-zinc-800/90 rounded-xl p-1.5">
                              <div className="flex items-center justify-center gap-1 text-[10px] text-sky-400 font-bold">
                                <Zap className="w-3 h-3" />
                                <span>Energia</span>
                              </div>
                              <div className="flex items-center justify-between mt-1 px-1">
                                <button
                                  type="button"
                                  onClick={() => handleAdjustCounter(seat.id, 'energy', -1)}
                                  className="text-xs font-black text-zinc-400 hover:text-white px-1"
                                >
                                  -
                                </button>
                                <span className="text-xs font-black text-white">
                                  {seat.energy ?? 0}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleAdjustCounter(seat.id, 'energy', 1)}
                                  className="text-xs font-black text-zinc-400 hover:text-white px-1"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                            <div className="bg-[#0B0D12] border border-zinc-800/90 rounded-xl p-1.5">
                              <div className="flex items-center justify-center gap-1 text-[10px] text-amber-400 font-bold">
                                <Sparkles className="w-3 h-3" />
                                <span>Taxa</span>
                              </div>
                              <div className="flex items-center justify-between mt-1 px-1">
                                <button
                                  type="button"
                                  onClick={() => handleAdjustCounter(seat.id, 'commanderTax', -2)}
                                  className="text-xs font-black text-zinc-400 hover:text-white px-1"
                                >
                                  -
                                </button>
                                <span className="text-xs font-black text-white">
                                  {seat.commanderTax ?? 0}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleAdjustCounter(seat.id, 'commanderTax', 2)}
                                  className="text-xs font-black text-zinc-400 hover:text-white px-1"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Counters livres / personalizados do jogador */}
                          <div className="space-y-1.5 pt-1 border-t border-zinc-800/70">
                            {Array.isArray(seat.customCounters) && seat.customCounters.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {seat.customCounters.map((counter) => (
                                  <div
                                    key={counter.id}
                                    className="inline-flex items-center gap-1.5 bg-[#0B0D12] border border-zinc-800 rounded-xl px-2 py-1 text-[11px]"
                                  >
                                    <span className="font-bold text-zinc-300">{counter.label}:</span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAdjustCustomCounter(seat.id, counter.id, -1)
                                      }
                                      className="font-black text-zinc-400 hover:text-white px-0.5"
                                    >
                                      -
                                    </button>
                                    <span className="font-black text-amber-300">
                                      {counter.value ?? 0}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAdjustCustomCounter(seat.id, counter.id, 1)
                                      }
                                      className="font-black text-zinc-400 hover:text-white px-0.5"
                                    >
                                      +
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleRemoveCustomCounter(seat.id, counter.id)
                                      }
                                      className="text-zinc-500 hover:text-red-400 ml-0.5"
                                      title="Remover contador"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                placeholder="Novo counter (ex: Tesouro, +1/+1)..."
                                value={newCounterLabelBySeat[seat.id] || ''}
                                onChange={(e) =>
                                  setNewCounterLabelBySeat((prev) => ({
                                    ...prev,
                                    [seat.id]: e.target.value
                                  }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddCustomCounter(seat.id);
                                  }
                                }}
                                className="flex-1 bg-[#0B0D12] border border-zinc-800 rounded-lg px-2.5 py-1 text-[11px] text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-400/60"
                              />
                              <button
                                type="button"
                                onClick={() => handleAddCustomCounter(seat.id)}
                                className="px-2 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[11px] font-black text-amber-300"
                              >
                                + Counter
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ================================================================== */}
          {/* ABA 3: ESTATÍSTICAS & HISTÓRICO                                   */}
          {/* ================================================================== */}
          {activeTab === 'stats' && (
            <div className="space-y-4">
              <section className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-amber-400" />
                  <h2 className="text-sm font-black text-white">Desempenho na Liga</h2>
                </div>

                {sortedStandings.length === 0 ? (
                  <p className="text-xs text-zinc-400">Sem dados de partidas ainda.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {sortedStandings.map((item) => {
                      const winRate =
                        item.games > 0 ? Math.round(((item.wins || 0) / item.games) * 100) : 0;
                      return (
                        <div
                          key={item.playerId || item.name}
                          className="p-3.5 rounded-2xl bg-[#0B0D12] border border-zinc-800 flex items-center justify-between"
                        >
                          <div>
                            <p className="text-sm font-black text-white">{item.name}</p>
                            <p className="text-[11px] text-zinc-400">
                              {item.wins || 0} vitórias em {item.games || 0} jogos ({winRate}%)
                            </p>
                          </div>
                          <span className="text-sm font-black text-amber-400">
                            {item.points || 0} pts
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-black text-white">Histórico de Partidas</h3>
                </div>

                {!(currentTournament?.matchesHistory || []).length ? (
                  <p className="text-xs text-zinc-500">Nenhuma partida encerrada ainda.</p>
                ) : (
                  <div className="space-y-2">
                    {(currentTournament.matchesHistory || []).map((match) => (
                      <div
                        key={match.id}
                        className="p-3 rounded-xl bg-[#0B0D12] border border-zinc-800/80 flex items-center justify-between gap-2"
                      >
                        <div>
                          <p className="text-xs font-black text-white">
                            {match.isDraw
                              ? 'Empate na Mesa (+1 pt para todos)'
                              : `1º Lugar: ${match.winnerName}`}
                          </p>
                          {!match.isDraw && match.secondName && (
                            <p className="text-[11px] text-zinc-400">
                              2º Lugar: {match.secondName}
                            </p>
                          )}
                        </div>
                        <span className="text-[10px] text-zinc-500">
                          {new Date(match.finishedAt).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ================================================================== */}
          {/* ABA 4: PERFIL, IDENTIDADE DE MANA E DECKS                          */}
          {/* ================================================================== */}
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <section className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {profile.photoURL ? (
                      <img
                        src={profile.photoURL}
                        alt={profile.name || 'Perfil'}
                        className="w-12 h-12 rounded-2xl object-cover border border-zinc-700"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center">
                        <User className="w-6 h-6 text-amber-400" />
                      </div>
                    )}
                    <div>
                      <h2 className="text-sm font-black text-white">Seu Perfil na Liga</h2>
                      <p className="text-[11px] text-zinc-400">
                        {profile.email || 'Sincronizado com a classificação e mesa'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-xs font-black flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sair</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-400 mb-1">
                      Nome de exibição (atualiza ao sair do campo ou apertar Enter)
                    </label>
                    <input
                      type="text"
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      onBlur={commitNameChange}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          commitNameChange();
                        }
                      }}
                      className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-zinc-400 mb-1">
                      Comandante Principal
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Atraxa, Praetors' Voice"
                      value={profile.signatureCommander || ''}
                      onChange={(e) =>
                        handleProfileFieldUpdate('signatureCommander', e.target.value)
                      }
                      className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1.5">
                    Identidade de Cores
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {MANA_COLORS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleProfileFieldUpdate('favoriteTheme', m.id)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition ${
                          profile.favoriteTheme === m.id
                            ? 'bg-amber-500/20 border-amber-400 text-white'
                            : 'bg-[#0B0D12] border-zinc-800 text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        <ManaPip themeId={m.id} />
                        <span>{m.id}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {/* GRIMÓRIO DE DECKS */}
              <section className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-black text-white">Meus Decks de Commander</h3>
                </div>

                <form onSubmit={handleSaveDeck} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="Nome do deck..."
                    value={newDeckName}
                    onChange={(e) => setNewDeckName(e.target.value)}
                    className="bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Comandante..."
                    value={newDeckCommander}
                    onChange={(e) => setNewDeckCommander(e.target.value)}
                    className="bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <select
                    value={newDeckTheme}
                    onChange={(e) => setNewDeckTheme(e.target.value)}
                    className="bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {MANA_COLORS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black"
                  >
                    {editingDeckId ? 'Salvar Deck' : 'Adicionar Deck'}
                  </button>
                </form>

                {!(profile.decks || []).length ? (
                  <p className="text-xs text-zinc-500">Nenhum deck salvo ainda.</p>
                ) : (
                  <div className="space-y-2">
                    {(profile.decks || []).map((deck) => (
                      <div
                        key={deck.id}
                        className="p-3 rounded-xl bg-[#0B0D12] border border-zinc-800 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ManaPip themeId={deck.theme} />
                          <div className="min-w-0">
                            <p className="text-xs font-black text-white truncate">{deck.name}</p>
                            <p className="text-[11px] text-zinc-400 truncate">
                              {deck.commander || deck.theme}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingDeckId(deck.id);
                              setNewDeckName(deck.name);
                              setNewDeckCommander(deck.commander || '');
                              setNewDeckTheme(deck.theme || 'Azorius');
                            }}
                            className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300 hover:text-white"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDeck(deck.id)}
                            className="p-1.5 rounded-lg bg-zinc-800 text-red-400 hover:bg-red-500/20"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </main>

        {/* BARRA DE NAVEGAÇÃO INFERIOR */}
        <nav className="fixed bottom-0 inset-x-0 z-30 bg-[#0B0D12]/95 backdrop-blur-md border-t border-zinc-800/90 px-2 py-1.5">
          <div className="max-w-4xl mx-auto grid grid-cols-4 gap-1">
            {[
              { id: 'league', label: 'Liga', icon: Trophy },
              { id: 'table', label: 'Mesa', icon: Swords },
              { id: 'stats', label: 'Stats', icon: Flame },
              { id: 'profile', label: 'Perfil', icon: User }
            ].map((tab) => {
              const IconComp = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-2 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-black transition ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-300'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <IconComp className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* MODAL: NOVO TORNEIO */}
        {showNewTourneyModal && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <form
              onSubmit={handleCreateTournament}
              className="w-full max-w-md bg-[#141821] border border-zinc-800 rounded-3xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-white">Novo Torneio</h3>
                <button
                  type="button"
                  onClick={() => setShowNewTourneyModal(false)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Nome da Liga / Torneio
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Liga Commander 2026"
                    value={newTourneyTitle}
                    onChange={(e) => setNewTourneyTitle(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 mb-1">
                      Data de início
                    </label>
                    <input
                      type="date"
                      value={newTourneyDate}
                      onChange={(e) => setNewTourneyDate(e.target.value)}
                      className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 mb-1">
                      Local
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Loja / Casa"
                      value={newTourneyLocation}
                      onChange={(e) => setNewTourneyLocation(e.target.value)}
                      className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black"
              >
                Criar e Gerar Código
              </button>
            </form>
          </div>
        )}

        {/* MODAL: ENTRAR COM CÓDIGO */}
        {showJoinModal && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <form
              onSubmit={handleJoinTournament}
              className="w-full max-w-md bg-[#141821] border border-zinc-800 rounded-3xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-white">Entrar com Código</h3>
                <button
                  type="button"
                  onClick={() => setShowJoinModal(false)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Código do Torneio
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: MTG-8X2K"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                    className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Seu Nome na Liga
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={profile.name || 'Seu nome'}
                    value={joinNameInput}
                    onChange={(e) => setJoinNameInput(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black"
              >
                Entrar no Torneio
              </button>
            </form>
          </div>
        )}

        {/* MODAL: AGENDAR RODADA */}
        {showAddScheduleModal && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <form
              onSubmit={handleAddScheduleItem}
              className="w-full max-w-md bg-[#141821] border border-zinc-800 rounded-3xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-white">Agendar Rodada</h3>
                <button
                  type="button"
                  onClick={() => setShowAddScheduleModal(false)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Título da Rodada
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Rodada 2 - Commander"
                    value={schedTitle}
                    onChange={(e) => setSchedTitle(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 mb-1">Data</label>
                    <input
                      type="date"
                      required
                      value={schedDate}
                      onChange={(e) => setSchedDate(e.target.value)}
                      className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 mb-1">Horário</label>
                    <input
                      type="time"
                      value={schedTime}
                      onChange={(e) => setSchedTime(e.target.value)}
                      className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1">Local</label>
                  <input
                    type="text"
                    placeholder="Ex: Casa do João"
                    value={schedLocation}
                    onChange={(e) => setSchedLocation(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black"
              >
                Salvar na Agenda
              </button>
            </form>
          </div>
        )}

        {/* MODAL: GERENCIAR COUNTERS DO JOGADOR */}
        {countersModalSeatId && activeMatch && (() => {
          const targetSeat = (activeMatch.players || []).find((p) => p.id === countersModalSeatId);
          if (!targetSeat) return null;
          return (
            <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="w-full max-w-md bg-[#141821] border border-zinc-800 rounded-3xl p-5 space-y-4 max-h-[90dvh] overflow-y-auto">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-black text-white">Counters — {targetSeat.name}</h3>
                    <p className="text-[11px] text-zinc-400">
                      Veneno, Experiência, Energia, Taxa, Monarca e Counters livres
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCountersModalSeatId(null);
                      setNewCounterLabel('');
                    }}
                    className="text-zinc-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Status da mesa */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleTableStatus(targetSeat.id, 'monarch')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-black transition ${
                      targetSeat.monarch
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                        : 'bg-[#0B0D12] border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {targetSeat.monarch ? '★ É o Monarca' : 'Tornar Monarca'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleTableStatus(targetSeat.id, 'initiative')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-black transition ${
                      targetSeat.initiative
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                        : 'bg-[#0B0D12] border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {targetSeat.initiative ? '✦ Tem a Iniciativa' : 'Pegar Iniciativa'}
                  </button>
                </div>

                {/* Counters padrão */}
                <div className="space-y-2">
                  {[
                    { key: 'poison', label: 'Marcadores de Veneno (10 = derrota)', value: targetSeat.poison ?? 0, step: 1 },
                    { key: 'experience', label: 'Marcadores de Experiência', value: targetSeat.experience ?? 0, step: 1 },
                    { key: 'energy', label: 'Marcadores de Energia', value: targetSeat.energy ?? 0, step: 1 },
                    { key: 'commanderTax', label: 'Taxa do Comandante', value: targetSeat.commanderTax ?? 0, step: 2 }
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="p-3 rounded-xl bg-[#0B0D12] border border-zinc-800 flex items-center justify-between gap-2"
                    >
                      <span className="text-xs font-bold text-zinc-200">{item.label}</span>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleAdjustCounter(targetSeat.id, item.key, -item.step)}
                          className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-black"
                        >
                          -{item.step}
                        </button>
                        <span className="text-sm font-black text-amber-400 w-7 text-center">
                          {item.value}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAdjustCounter(targetSeat.id, item.key, item.step)}
                          className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-black"
                        >
                          +{item.step}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Criar / gerenciar counters personalizados */}
                <div className="space-y-2 pt-2 border-t border-zinc-800">
                  <label className="block text-[11px] font-bold text-zinc-400">
                    Novo Counter Personalizado (Ex: Tempestade, Radiação, Tesouro, +1/+1)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Nome do counter..."
                      value={newCounterLabel}
                      onChange={(e) => setNewCounterLabel(e.target.value)}
                      className="flex-1 bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddCustomCounter(targetSeat.id, newCounterLabel)}
                      disabled={!newCounterLabel.trim()}
                      className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black disabled:opacity-40"
                    >
                      Criar
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {['Radiação', 'Tempestade', 'Tesouro', 'Lealdade'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleAddCustomCounter(targetSeat.id, preset)}
                        className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[10px] font-bold text-zinc-300"
                      >
                        + {preset}
                      </button>
                    ))}
                  </div>

                  {(targetSeat.customCounters || []).length > 0 && (
                    <div className="space-y-1.5 pt-2">
                      {(targetSeat.customCounters || []).map((cc) => (
                        <div
                          key={cc.id}
                          className="p-2.5 rounded-xl bg-[#0B0D12] border border-zinc-800 flex items-center justify-between gap-2"
                        >
                          <span className="text-xs font-bold text-purple-200">{cc.label}</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleAdjustCustomCounter(targetSeat.id, cc.id, -1)}
                              className="w-7 h-7 rounded-lg bg-zinc-800 text-white font-black text-xs"
                            >
                              -
                            </button>
                            <span className="text-xs font-black text-white w-6 text-center">
                              {cc.value ?? 0}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAdjustCustomCounter(targetSeat.id, cc.id, 1)}
                              className="w-7 h-7 rounded-lg bg-zinc-800 text-white font-black text-xs"
                            >
                              +
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveCustomCounter(targetSeat.id, cc.id)}
                              className="p-1.5 rounded-lg bg-zinc-800 text-red-400 hover:bg-red-500/20"
                              title="Remover counter"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCountersModalSeatId(null);
                    setNewCounterLabel('');
                  }}
                  className="w-full py-2.5 rounded-xl bg-amber-500 text-zinc-950 text-xs font-black"
                >
                  Concluir
                </button>
              </div>
            </div>
          );
        })()}

        {/* MODAL: DANO DE COMANDANTE */}
        {commanderModalSeatId && activeMatch && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#141821] border border-zinc-800 rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-white">Dano de Comandante (21 = KO)</h3>
                <button
                  type="button"
                  onClick={() => setCommanderModalSeatId(null)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                {(activeMatch.players || [])
                  .filter((p) => p.id !== commanderModalSeatId)
                  .map((attacker) => {
                    const targetSeat = (activeMatch.players || []).find(
                      (p) => p.id === commanderModalSeatId
                    );
                    const dmg = targetSeat?.commanderDamage?.[attacker.id] ?? 0;
                    return (
                      <div
                        key={attacker.id}
                        className="p-3 rounded-xl bg-[#0B0D12] border border-zinc-800 flex items-center justify-between"
                      >
                        <span className="text-xs font-bold text-white">
                          De: {attacker.name}
                        </span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              handleAdjustCommanderDamage(commanderModalSeatId, attacker.id, -1)
                            }
                            className="w-8 h-8 rounded-lg bg-zinc-800 text-white font-black"
                          >
                            -
                          </button>
                          <span className="text-sm font-black text-amber-400 w-6 text-center">
                            {dmg}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleAdjustCommanderDamage(commanderModalSeatId, attacker.id, 1)
                            }
                            className="w-8 h-8 rounded-lg bg-zinc-800 text-white font-black"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>

              <button
                type="button"
                onClick={() => setCommanderModalSeatId(null)}
                className="w-full py-2.5 rounded-xl bg-amber-500 text-zinc-950 text-xs font-black"
              >
                Concluir
              </button>
            </div>
          </div>
        )}

        {/* MODAL: ENCERRAR PARTIDA E PONTUAR (1º = 3 PTS, 2º = 1 PT, EMPATE = +1 PT TODOS) */}
        {showFinishMatchModal && activeMatch && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#141821] border border-zinc-800 rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-white">Encerrar Partida</h3>
                <button
                  type="button"
                  onClick={() => setShowFinishMatchModal(false)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-amber-300 mb-1">
                    1º Lugar (+3 pontos)
                  </label>
                  <select
                    value={selectedFirstPlaceId}
                    onChange={(e) => setSelectedFirstPlaceId(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  >
                    {(activeMatch.players || []).map((seat) => (
                      <option key={seat.id} value={seat.id}>
                        {seat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    2º Lugar (+1 ponto)
                  </label>
                  <select
                    value={selectedSecondPlaceId}
                    onChange={(e) => setSelectedSecondPlaceId(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white"
                  >
                    <option value="">Nenhum / Não definido</option>
                    {(activeMatch.players || [])
                      .filter((seat) => seat.id !== selectedFirstPlaceId)
                      .map((seat) => (
                        <option key={seat.id} value={seat.id}>
                          {seat.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => finalizeMatchPoints({ isDraw: false })}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black"
                >
                  Confirmar Resultado e Pontuar
                </button>

                <button
                  type="button"
                  onClick={() => finalizeMatchPoints({ isDraw: true })}
                  className="w-full py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-black"
                >
                  Registrar Empate (+1 pt para todos na mesa)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}

export default function App() {
  return <LigaCommanderApp />;
}