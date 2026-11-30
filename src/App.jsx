import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously, 
  signOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot
} from 'firebase/firestore';
import { 
  Trophy, Dices, Crown, Skull, Zap, Sparkles, 
  Plus, Smartphone, LayoutGrid, Copy, Check, 
  Play, Swords, X, RefreshCw, BookOpen, BarChart3, User, 
  ExternalLink, Trash2, Edit3, Flame, Award,
  Link2, Calendar, Clock, MapPin, LogOut, ShieldCheck, Sliders
} from 'lucide-react';

// ============================================================================
// INICIALIZAÇÃO DO FIREBASE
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
// CORES DE MANA E COMPONENTES VISUAIS
// ============================================================================
const MANA_COLORS = {
  W: {
    id: 'W',
    name: 'Branco',
    hex: '#F8E7B9',
    bgCard: 'bg-gradient-to-br from-amber-100/20 to-stone-900',
    accentBorder: 'border-amber-200/40',
    badgeBg: 'bg-amber-200/20 border-amber-200/40 text-amber-100',
    textMain: 'text-amber-50',
    textSub: 'text-amber-200/80'
  },
  U: {
    id: 'U',
    name: 'Azul',
    hex: '#0E68AB',
    bgCard: 'bg-gradient-to-br from-sky-900/60 to-slate-950',
    accentBorder: 'border-sky-400/40',
    badgeBg: 'bg-sky-500/20 border-sky-400/40 text-sky-200',
    textMain: 'text-sky-50',
    textSub: 'text-sky-200/80'
  },
  B: {
    id: 'B',
    name: 'Preto',
    hex: '#A69F9D',
    bgCard: 'bg-gradient-to-br from-purple-950/60 to-zinc-950',
    accentBorder: 'border-purple-400/40',
    badgeBg: 'bg-purple-500/20 border-purple-400/40 text-purple-200',
    textMain: 'text-zinc-100',
    textSub: 'text-zinc-400'
  },
  R: {
    id: 'R',
    name: 'Vermelho',
    hex: '#D3202A',
    bgCard: 'bg-gradient-to-br from-rose-950/65 to-zinc-950',
    accentBorder: 'border-rose-500/40',
    badgeBg: 'bg-rose-500/20 border-rose-400/40 text-rose-200',
    textMain: 'text-rose-50',
    textSub: 'text-rose-200/80'
  },
  G: {
    id: 'G',
    name: 'Verde',
    hex: '#00733E',
    bgCard: 'bg-gradient-to-br from-emerald-950/65 to-zinc-950',
    accentBorder: 'border-emerald-500/40',
    badgeBg: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200',
    textMain: 'text-emerald-50',
    textSub: 'text-emerald-200/80'
  },
  C: {
    id: 'C',
    name: 'Incolor',
    hex: '#94A3B8',
    bgCard: 'bg-gradient-to-br from-slate-800/70 to-zinc-950',
    accentBorder: 'border-slate-400/40',
    badgeBg: 'bg-slate-500/20 border-slate-400/40 text-slate-200',
    textMain: 'text-slate-100',
    textSub: 'text-slate-300/80'
  }
};

function ManaPip({ colorKey, size = 'sm' }) {
  const c = MANA_COLORS[colorKey] || MANA_COLORS.C;
  const dims = size === 'lg' ? 'w-7 h-7 text-xs' : 'w-4 h-4 text-[9px]';
  return (
    <span
      className={`${dims} rounded-full inline-flex items-center justify-center font-black border border-black/30 shadow-sm shrink-0`}
      style={{ backgroundColor: c.hex, color: colorKey === 'W' ? '#18181B' : '#FFFFFF' }}
      title={c.name}
    >
      {c.id}
    </span>
  );
}

function PlaneswalkerSparkIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 1L9.2 9.2L1 12L9.2 14.8L12 23L14.8 14.8L23 12L14.8 9.2L12 1Z" />
    </svg>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || 'Erro inesperado na interface.' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0D12] text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/40 max-w-md space-y-2">
            <h2 className="text-lg font-black text-rose-300">Ops! Algo deu errado na tela</h2>
            <p className="text-xs text-zinc-300 font-mono break-all">{this.state.errorMsg}</p>
          </div>
          <button
            onClick={() => {
              try { localStorage.clear(); } catch {}
              window.location.reload();
            }}
            className="px-4 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-black text-xs"
          >
            Resetar Cache e Recarregar
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// REGRAS DE PONTUAÇÃO DA LIGA
// ============================================================================
const SCORING_RULES = {
  1: 3, // 1º Lugar (Vencedor da Mesa)
  2: 1, // 2º Lugar
  3: 0, // 3º Lugar
  4: 0  // 4º Lugar
};

function generateStablePlayerId() {
  return `pw-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
}

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================
function MainApp() {
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('local');
  const [activeTab, setActiveTab] = useState('league');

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

  const [profile, setProfile] = useState(() => {
    const defaultProfile = {
      id: generateStablePlayerId(),
      name: 'Planeswalker',
      email: '',
      photoURL: '',
      title: 'Planeswalker da Liga',
      favoriteTheme: 'U',
      signatureCommander: 'Meu Comandante',
      monthlyTrophies: 0
    };
    try {
      const saved = localStorage.getItem('mtg_liga_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            ...defaultProfile,
            ...parsed,
            id: parsed.id || defaultProfile.id,
            name: parsed.name || 'Planeswalker'
          };
        }
      }
    } catch {}
    return defaultProfile;
  });

  // Rascunhos locais para edição do perfil sem disparar gravações a cada letra
  const [profileDraft, setProfileDraft] = useState({
    name: profile.name,
    title: profile.title,
    signatureCommander: profile.signatureCommander
  });

  useEffect(() => {
    setProfileDraft({
      name: profile.name,
      title: profile.title,
      signatureCommander: profile.signatureCommander
    });
  }, [profile.name, profile.title, profile.signatureCommander]);

  const [decks, setDecks] = useState(() => {
    try {
      const saved = localStorage.getItem('mtg_liga_decks');
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed.filter((d) => !['deck-1', 'deck-2', 'deck-3', 'deck-4'].includes(d.id)) : [];
      }
      return [];
    } catch {
      return [];
    }
  });

  const [tournaments, setTournaments] = useState(() => {
    try {
      const saved = localStorage.getItem('mtg_liga_tournaments');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          const cleaned = { ...parsed };
          delete cleaned['LIGA-NOV'];
          return cleaned;
        }
      }
      return {};
    } catch {
      return {};
    }
  });

  const [activeTournamentCode, setActiveTournamentCode] = useState(() => {
    try {
      const saved = localStorage.getItem('mtg_liga_active_code');
      return saved && saved !== 'LIGA-NOV' ? saved : '';
    } catch {
      return '';
    }
  });

  // Partida avulsa caso o usuário jogue na aba Mesa antes de criar uma liga
  const [standaloneMatch, setStandaloneMatch] = useState(null);

  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  useEffect(() => {
    try {
      localStorage.setItem('mtg_liga_profile', JSON.stringify(profile));
      localStorage.setItem('mtg_liga_decks', JSON.stringify(decks));
      localStorage.setItem('mtg_liga_tournaments', JSON.stringify(tournaments));
      localStorage.setItem('mtg_liga_active_code', activeTournamentCode);
    } catch {}
  }, [profile, decks, tournaments, activeTournamentCode]);

  const currentTournament =
    (activeTournamentCode && tournaments[activeTournamentCode]) ||
    Object.values(tournaments)[0] ||
    null;
  const activeMatch = currentTournament ? currentTournament.activeMatch || null : standaloneMatch;

  // ==========================================================================
  // AUTENTICAÇÃO (GOOGLE + ACESSO RÁPIDO) E SINCRONIZAÇÃO DE PERFIL
  // ==========================================================================
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser || null);
      if (firebaseUser?.uid) {
        setProfile((prev) => ({
          ...prev,
          id: firebaseUser.uid
        }));
      }
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const googleUser = result.user;
      const firstName = googleUser.displayName ? googleUser.displayName.split(' ')[0] : 'Planeswalker';
      setProfile((prev) => ({
        ...prev,
        id: googleUser.uid || prev.id,
        name: firstName,
        email: googleUser.email || '',
        photoURL: googleUser.photoURL || ''
      }));
      setIsAuthenticated(true);
      try { localStorage.setItem('mtg_liga_logged_in', 'true'); } catch {}
    } catch (err) {
      setAuthError('Não foi possível conectar com o Google. Verifique suas chaves do Firebase ou use o acesso rápido abaixo.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleQuickNameLogin = async (e) => {
    e.preventDefault();
    if (!quickNameInput.trim()) return;
    setAuthLoading(true);
    let uid = profile.id || generateStablePlayerId();
    try {
      const cred = await signInAnonymously(auth).catch(() => null);
      if (cred?.user?.uid) uid = cred.user.uid;
    } finally {
      setProfile((prev) => ({
        ...prev,
        id: uid,
        name: quickNameInput.trim(),
        photoURL: ''
      }));
      setIsAuthenticated(true);
      try {
        localStorage.setItem('mtg_liga_logged_in', 'true');
      } catch {}
      setAuthLoading(false);
    }
  };

  // Salva o perfil completo e sincroniza com o MESMO registro na tabela (por playerId)
  const commitProfileChanges = (overrides = {}) => {
    const oldName = profile.name;
    const playerId = profile.id;
    const nextProfile = {
      ...profile,
      name: (overrides.name !== undefined ? overrides.name : profileDraft.name).trim() || oldName,
      title: (overrides.title !== undefined ? overrides.title : profileDraft.title).trim() || 'Planeswalker da Liga',
      signatureCommander:
        (overrides.signatureCommander !== undefined
          ? overrides.signatureCommander
          : profileDraft.signatureCommander
        ).trim() || 'Meu Comandante',
      favoriteTheme: overrides.favoriteTheme !== undefined ? overrides.favoriteTheme : profile.favoriteTheme
    };

    const nameChanged = nextProfile.name !== oldName;
    const anythingChanged =
      nameChanged ||
      nextProfile.title !== profile.title ||
      nextProfile.signatureCommander !== profile.signatureCommander ||
      nextProfile.favoriteTheme !== profile.favoriteTheme;

    if (!anythingChanged) return;

    setProfile(nextProfile);

    if (nameChanged) {
      setSetupSeats((prev) =>
        prev.map((s) =>
          s.playerId === playerId || s.playerName === oldName
            ? { ...s, playerId, playerName: nextProfile.name, theme: nextProfile.favoriteTheme }
            : s
        )
      );
      setDecks((prev) =>
        prev.map((d) =>
          d.ownerId === playerId || d.owner === oldName
            ? { ...d, ownerId: playerId, owner: nextProfile.name }
            : d
        )
      );
    }

    if (currentTournament) {
      updateCurrentTournament((t) => {
        const nextStandings = { ...(t.standings || {}) };
        // Procura registro existente pelo playerId ou pelo nome antigo para não duplicar
        const existingKey = nextStandings[playerId]
          ? playerId
          : Object.keys(nextStandings).find(
              (k) => nextStandings[k]?.playerId === playerId || k === oldName || nextStandings[k]?.name === oldName
            );

        if (existingKey) {
          const existingStats = nextStandings[existingKey];
          if (existingKey !== playerId) {
            delete nextStandings[existingKey];
          }
          nextStandings[playerId] = {
            ...existingStats,
            playerId,
            name: nextProfile.name,
            theme: nextProfile.favoriteTheme,
            favoriteCommander: nextProfile.signatureCommander
          };
        }

        return { ...t, standings: nextStandings };
      }, true);
    }

    showToast('Perfil atualizado e sincronizado com a liga!');
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch {}
    setIsAuthenticated(false);
    try {
      localStorage.removeItem('mtg_liga_logged_in');
    } catch {}
  };

  // Escuta o torneio ativo em tempo real no Firestore (sem bloquear quem entrou sem Google)
  useEffect(() => {
    const codeToWatch = currentTournament?.code || activeTournamentCode;
    if (!codeToWatch || firebaseConfig.apiKey === 'demo') return;

    setSyncStatus('connecting');
    const tourneyRef = doc(db, 'artifacts', appId, 'public', 'data', 'tournaments', codeToWatch);

    const unsubscribe = onSnapshot(
      tourneyRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const cloudData = snapshot.data();
          if (cloudData && cloudData.code) {
            setTournaments((prev) => ({
              ...prev,
              [codeToWatch]: {
                ...cloudData,
                standings: cloudData.standings || {},
                events: Array.isArray(cloudData.events) ? cloudData.events : [],
                history: Array.isArray(cloudData.history) ? cloudData.history : [],
                activeMatch: cloudData.activeMatch || null
              }
            }));
          }
        }
        setSyncStatus('synced');
      },
      () => {
        setSyncStatus('local');
      }
    );

    return () => unsubscribe();
  }, [currentTournament?.code, activeTournamentCode]);

  const updateCurrentTournament = async (updaterFn, overwriteFullDoc = false) => {
    if (!currentTournament) {
      setStandaloneMatch((prev) => {
        const res = updaterFn({ activeMatch: prev });
        return res?.activeMatch ?? null;
      });
      return;
    }

    const code = currentTournament.code;
    const updatedTourney = updaterFn(currentTournament);
    setTournaments((prev) => ({
      ...prev,
      [code]: updatedTourney
    }));

    if (firebaseConfig.apiKey !== 'demo') {
      try {
        const tourneyRef = doc(db, 'artifacts', appId, 'public', 'data', 'tournaments', code);
        if (overwriteFullDoc) {
          await setDoc(tourneyRef, updatedTourney);
        } else {
          await setDoc(tourneyRef, updatedTourney, { merge: true });
        }
      } catch {}
    }
  };

  // ==========================================================================
  // ESTADOS DE MODAIS E CONFIGURAÇÃO DE PARTIDA
  // ==========================================================================
  const [setupSeats, setSetupSeats] = useState(() => [
    { seatIndex: 0, playerId: profile.id, playerName: profile.name || 'Jogador 1', deckId: 'custom', theme: profile.favoriteTheme || 'U' }
  ]);
  const [startingLifeOption, setStartingLifeOption] = useState(40);
  const [tableOrientation, setTableOrientation] = useState('cross');

  // Sincroniza os assentos da mesa com os jogadores inscritos na liga ativa
  useEffect(() => {
    const leagueMembers = Object.entries(currentTournament?.standings || {});
    if (leagueMembers.length > 0) {
      setSetupSeats(
        leagueMembers.map(([key, stats], idx) => {
          const displayName = stats?.name || key;
          const memberId = stats?.playerId || key;
          const playerDeck = decks.find((d) => d.ownerId === memberId || d.owner === displayName);
          return {
            seatIndex: idx,
            playerId: memberId,
            playerName: displayName,
            deckId: playerDeck ? playerDeck.id : 'custom',
            theme: stats?.theme || playerDeck?.colors?.[0] || 'C'
          };
        })
      );
    } else if (profile.name) {
      setSetupSeats([
        {
          seatIndex: 0,
          playerId: profile.id,
          playerName: profile.name,
          deckId: 'custom',
          theme: profile.favoriteTheme || 'U'
        }
      ]);
    }
  }, [
    currentTournament?.code,
    JSON.stringify(currentTournament?.standings || {}),
    decks.length,
    profile.id,
    profile.name
  ]);

  const handleAddSeat = () => {
    if (setupSeats.length >= 6) {
      showToast('Máximo de 6 jogadores por mesa.');
      return;
    }
    const nextIdx = setupSeats.length;
    setSetupSeats((prev) => [
      ...prev,
      {
        seatIndex: nextIdx,
        playerId: `guest-${nextIdx}-${Date.now().toString(36)}`,
        playerName: `Jogador ${nextIdx + 1}`,
        deckId: 'custom',
        theme: 'C'
      }
    ]);
  };

  const handleRemoveSeat = (idxToRemove) => {
    if (setupSeats.length <= 2) {
      showToast('A mesa precisa de pelo menos 2 jogadores.');
      return;
    }
    setSetupSeats((prev) =>
      prev
        .filter((_, idx) => idx !== idxToRemove)
        .map((seat, idx) => ({ ...seat, seatIndex: idx }))
    );
  };

  const [diceModalOpen, setDiceModalOpen] = useState(false);
  const [diceResult, setDiceResult] = useState(null);
  const [cmdDamageModalSeat, setCmdDamageModalSeat] = useState(null);
  const [countersModalSeat, setCountersModalSeat] = useState(null);
  const [customCounterName, setCustomCounterName] = useState('');
  const [finishModalOpen, setFinishModalOpen] = useState(false);

  const [newTourneyModalOpen, setNewTourneyModalOpen] = useState(false);
  const [newTourneyName, setNewTourneyName] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState('2026-12-12');
  const [newEventTime, setNewEventTime] = useState('19:30');
  const [newEventLocation, setNewEventLocation] = useState('');

  const [deckModalOpen, setDeckModalOpen] = useState(false);
  const [editingDeckId, setEditingDeckId] = useState(null);
  const [deckForm, setDeckForm] = useState({
    name: '',
    owner: profile.name,
    colors: ['U'],
    bracket: 'Bracket 3 • Upgraded',
    link: ''
  });

  // ==========================================================================
  // LÓGICA DA PARTIDA DE COMMANDER (VIDA, DANO COMANDANTE, COUNTERS)
  // ==========================================================================
  const handleStartMatch = () => {
    const playersState = setupSeats.map((s, idx) => {
      const chosenDeck = decks.find((d) => d.id === s.deckId);
      const commanderDamageReceived = {};
      setupSeats.forEach((other) => {
        if (other.seatIndex !== s.seatIndex) {
          commanderDamageReceived[other.seatIndex] = 0;
        }
      });

      return {
        seatIndex: idx,
        playerId: s.playerId || `seat-${idx}`,
        playerName: s.playerName.trim() || `Jogador ${idx + 1}`,
        deckId: chosenDeck ? chosenDeck.id : null,
        deckName: chosenDeck ? chosenDeck.name : 'Deck Customizado',
        theme: s.theme || (chosenDeck?.colors?.[0] || 'C'),
        life: startingLifeOption,
        poison: 0,
        experience: 0,
        energy: 0,
        commanderTax: 0,
        customCounters: {},
        commanderDamage: commanderDamageReceived,
        isMonarch: false,
        hasInitiative: false,
        eliminatedOrder: null
      };
    });

    const firstTurnSeat = Math.floor(Math.random() * playersState.length);

    updateCurrentTournament((t) => ({
      ...t,
      activeMatch: {
        id: `match-${Date.now()}`,
        startedAt: new Date().toISOString(),
        startingLife: startingLifeOption,
        turnNumber: 1,
        activeSeat: firstTurnSeat,
        players: playersState
      }
    }));

    showToast(`Mesa iniciada! ${playersState[firstTurnSeat].playerName} começa jogando.`);
  };

  const adjustPlayerLife = (seatIdx, delta) => {
    if (!activeMatch) return;
    updateCurrentTournament((t) => {
      const m = t.activeMatch;
      if (!m) return t;
      const aliveCount = m.players.filter((p) => p.eliminatedOrder === null).length;

      const updatedPlayers = m.players.map((p) => {
        if (p.seatIndex !== seatIdx) return p;
        const newLife = p.life + delta;
        let eliminatedOrder = p.eliminatedOrder;
        if (newLife <= 0 && eliminatedOrder === null) {
          eliminatedOrder = aliveCount;
        } else if (newLife > 0 && eliminatedOrder !== null && p.poison < 10) {
          eliminatedOrder = null;
        }
        return { ...p, life: newLife, eliminatedOrder };
      });

      return { ...t, activeMatch: { ...m, players: updatedPlayers } };
    });
  };

  const adjustCommanderDamage = (targetSeat, sourceSeat, delta) => {
    if (!activeMatch) return;
    updateCurrentTournament((t) => {
      const m = t.activeMatch;
      if (!m) return t;
      const aliveCount = m.players.filter((p) => p.eliminatedOrder === null).length;

      const updatedPlayers = m.players.map((p) => {
        if (p.seatIndex !== targetSeat) return p;
        const prevDmg = p.commanderDamage[sourceSeat] || 0;
        const nextDmg = Math.max(0, prevDmg + delta);
        const appliedDelta = nextDmg - prevDmg;
        const newLife = p.life - appliedDelta;

        let eliminatedOrder = p.eliminatedOrder;
        if ((nextDmg >= 21 || newLife <= 0) && eliminatedOrder === null) {
          eliminatedOrder = aliveCount;
        }

        return {
          ...p,
          life: newLife,
          commanderDamage: { ...p.commanderDamage, [sourceSeat]: nextDmg },
          eliminatedOrder
        };
      });

      return { ...t, activeMatch: { ...m, players: updatedPlayers } };
    });
  };

  const adjustPoison = (seatIdx, delta) => {
    if (!activeMatch) return;
    updateCurrentTournament((t) => {
      const m = t.activeMatch;
      if (!m) return t;
      const aliveCount = m.players.filter((p) => p.eliminatedOrder === null).length;

      const updatedPlayers = m.players.map((p) => {
        if (p.seatIndex !== seatIdx) return p;
        const newPoison = Math.max(0, (p.poison || 0) + delta);
        let eliminatedOrder = p.eliminatedOrder;
        if (newPoison >= 10 && eliminatedOrder === null) {
          eliminatedOrder = aliveCount;
        } else if (newPoison < 10 && p.life > 0) {
          eliminatedOrder = null;
        }
        return { ...p, poison: newPoison, eliminatedOrder };
      });

      return { ...t, activeMatch: { ...m, players: updatedPlayers } };
    });
  };

  const adjustStandardCounter = (seatIdx, counterKey, delta) => {
    if (!activeMatch) return;
    if (counterKey === 'poison') {
      adjustPoison(seatIdx, delta);
      return;
    }
    updateCurrentTournament((t) => {
      const m = t.activeMatch;
      if (!m) return t;
      const updatedPlayers = m.players.map((p) => {
        if (p.seatIndex !== seatIdx) return p;
        const nextVal = Math.max(0, (p[counterKey] || 0) + delta);
        return { ...p, [counterKey]: nextVal };
      });
      return { ...t, activeMatch: { ...m, players: updatedPlayers } };
    });
  };

  const adjustCustomCounter = (seatIdx, label, delta) => {
    if (!activeMatch || !label.trim()) return;
    const cleanLabel = label.trim();
    updateCurrentTournament((t) => {
      const m = t.activeMatch;
      if (!m) return t;
      const updatedPlayers = m.players.map((p) => {
        if (p.seatIndex !== seatIdx) return p;
        const currentCustom = { ...(p.customCounters || {}) };
        const nextVal = Math.max(0, (currentCustom[cleanLabel] || 0) + delta);
        if (nextVal === 0 && delta < 0) {
          delete currentCustom[cleanLabel];
        } else {
          currentCustom[cleanLabel] = nextVal;
        }
        return { ...p, customCounters: currentCustom };
      });
      return { ...t, activeMatch: { ...m, players: updatedPlayers } };
    });
  };

  const toggleMonarch = (seatIdx) => {
    if (!activeMatch) return;
    updateCurrentTournament((t) => {
      const m = t.activeMatch;
      if (!m) return t;
      const updatedPlayers = m.players.map((p) => ({
        ...p,
        isMonarch: p.seatIndex === seatIdx ? !p.isMonarch : false
      }));
      return { ...t, activeMatch: { ...m, players: updatedPlayers } };
    });
  };

  const toggleInitiative = (seatIdx) => {
    if (!activeMatch) return;
    updateCurrentTournament((t) => {
      const m = t.activeMatch;
      if (!m) return t;
      const updatedPlayers = m.players.map((p) => ({
        ...p,
        hasInitiative: p.seatIndex === seatIdx ? !p.hasInitiative : false
      }));
      return { ...t, activeMatch: { ...m, players: updatedPlayers } };
    });
  };

  const handleNextTurn = () => {
    if (!activeMatch) return;
    updateCurrentTournament((t) => {
      const m = t.activeMatch;
      if (!m) return t;
      const total = m.players.length;
      let nextSeat = (m.activeSeat + 1) % total;
      let wrapped = nextSeat <= m.activeSeat;

      for (let i = 0; i < total; i++) {
        if (m.players[nextSeat].eliminatedOrder === null) break;
        nextSeat = (nextSeat + 1) % total;
        if (nextSeat === 0) wrapped = true;
      }

      return {
        ...t,
        activeMatch: {
          ...m,
          activeSeat: nextSeat,
          turnNumber: wrapped ? m.turnNumber + 1 : m.turnNumber
        }
      };
    });
  };

  const handleRollDice = (sides) => {
    if (!activeMatch) {
      const val = Math.floor(Math.random() * sides) + 1;
      setDiceResult({ sides, rolls: [{ name: profile.name, val }], winner: profile.name });
      return;
    }
    const rolls = activeMatch.players.map((p) => ({
      name: p.playerName,
      val: Math.floor(Math.random() * sides) + 1
    }));
    const sorted = [...rolls].sort((a, b) => b.val - a.val);
    setDiceResult({
      sides,
      rolls,
      winner: sorted[0].name
    });
  };

  const handleFinalizeMatch = (winnerSeatIndex, isDraw = false) => {
    if (!activeMatch) return;

    const rankedPlayers = [...activeMatch.players].sort((a, b) => {
      if (a.seatIndex === winnerSeatIndex) return -1;
      if (b.seatIndex === winnerSeatIndex) return 1;
      const orderA = a.eliminatedOrder ?? 99;
      const orderB = b.eliminatedOrder ?? 99;
      return orderB - orderA;
    });

    const winnerObj = isDraw
      ? { playerName: 'Empate na Mesa', deckName: 'Todos os Comandantes' }
      : activeMatch.players.find((p) => p.seatIndex === winnerSeatIndex) || rankedPlayers[0];

    setDecks((prev) =>
      prev.map((d) => {
        const playedThisMatch = activeMatch.players.find((p) => p.deckId === d.id);
        if (!playedThisMatch) return d;
        const won = !isDraw && playedThisMatch.seatIndex === winnerSeatIndex;
        return {
          ...d,
          gamesPlayed: d.gamesPlayed + 1,
          wins: won ? d.wins + 1 : d.wins
        };
      })
    );

    if (currentTournament) {
      updateCurrentTournament((t) => {
        const nextStandings = { ...(t.standings || {}) };

        rankedPlayers.forEach((p, idx) => {
          const place = idx + 1;
          const earnedPts = isDraw ? 1 : (SCORING_RULES[place] ?? 0);

          const existingKey = nextStandings[p.playerId]
            ? p.playerId
            : Object.keys(nextStandings).find(
                (k) =>
                  nextStandings[k]?.playerId === p.playerId ||
                  k === p.playerName ||
                  nextStandings[k]?.name === p.playerName
              ) || p.playerId;

          const prevStats = nextStandings[existingKey] || {
            playerId: p.playerId,
            name: p.playerName,
            points: 0,
            wins: 0,
            games: 0,
            kills: 0,
            theme: p.theme || 'C',
            favoriteCommander: p.deckName
          };

          if (existingKey !== p.playerId) {
            delete nextStandings[existingKey];
          }

          nextStandings[p.playerId] = {
            ...prevStats,
            playerId: p.playerId,
            name: p.playerName,
            points: prevStats.points + earnedPts,
            wins: prevStats.wins + (!isDraw && place === 1 ? 1 : 0),
            games: prevStats.games + 1,
            theme: p.theme || prevStats.theme,
            favoriteCommander: p.deckName || prevStats.favoriteCommander
          };
        });

        const newHistoryRecord = {
          id: `m-${Date.now()}`,
          date: new Date().toLocaleDateString('pt-BR'),
          winner: winnerObj.playerName,
          winnerDeck: winnerObj.deckName,
          turns: activeMatch.turnNumber,
          players: activeMatch.players.map((p) => p.playerName)
        };

        return {
          ...t,
          standings: nextStandings,
          history: [newHistoryRecord, ...(t.history || [])],
          activeMatch: null
        };
      }, true);
    } else {
      setStandaloneMatch(null);
    }

    setFinishModalOpen(false);
    setActiveTab('league');
    showToast(isDraw ? 'Empate registrado (+1 pt para todos)!' : `Vitória registrada para ${winnerObj.playerName}!`);
  };

  // ==========================================================================
  // LÓGICA DE TORNEIOS, AGENDA E DECKS (COM REGISTRO REAL DE PARTICIPANTES)
  // ==========================================================================
  const handleCreateTournament = async (e) => {
    e.preventDefault();
    if (!newTourneyName.trim()) return;
    const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    const code = `MTG-${randomPart}`;

    const newTourney = {
      code,
      name: newTourneyName.trim(),
      createdAt: new Date().toLocaleDateString('pt-BR'),
      standings: {
        [profile.id]: {
          playerId: profile.id,
          name: profile.name,
          points: 0,
          wins: 0,
          games: 0,
          kills: 0,
          theme: profile.favoriteTheme,
          favoriteCommander: profile.signatureCommander
        }
      },
      events: [],
      history: [],
      activeMatch: null
    };

    setTournaments((prev) => ({ ...prev, [code]: newTourney }));
    setActiveTournamentCode(code);
    setNewTourneyName('');
    setNewTourneyModalOpen(false);

    if (firebaseConfig.apiKey !== 'demo') {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tournaments', code), newTourney);
      } catch {}
    }

    showToast(`Torneio criado! Código de convite: ${code}`);
  };

  const handleJoinTournament = async (e) => {
    e.preventDefault();
    const code = joinCodeInput.trim().toUpperCase();
    if (!code) return;

    const registerMemberInTournament = async (tourneyData) => {
      const updatedStandings = { ...(tourneyData.standings || {}) };
      const existingKey = updatedStandings[profile.id]
        ? profile.id
        : Object.keys(updatedStandings).find(
            (k) =>
              updatedStandings[k]?.playerId === profile.id ||
              k === profile.name ||
              updatedStandings[k]?.name === profile.name
          );

      if (existingKey && existingKey !== profile.id) {
        const oldEntry = updatedStandings[existingKey];
        delete updatedStandings[existingKey];
        updatedStandings[profile.id] = {
          ...oldEntry,
          playerId: profile.id,
          name: profile.name,
          theme: profile.favoriteTheme || oldEntry.theme || 'C',
          favoriteCommander: profile.signatureCommander || oldEntry.favoriteCommander || 'Comandante'
        };
      } else if (!updatedStandings[profile.id]) {
        updatedStandings[profile.id] = {
          playerId: profile.id,
          name: profile.name,
          points: 0,
          wins: 0,
          games: 0,
          kills: 0,
          theme: profile.favoriteTheme || 'C',
          favoriteCommander: profile.signatureCommander || 'Comandante'
        };
      }

      const updatedTourney = { ...tourneyData, standings: updatedStandings };
      setTournaments((prev) => ({ ...prev, [code]: updatedTourney }));
      setActiveTournamentCode(code);
      setJoinCodeInput('');

      if (firebaseConfig.apiKey !== 'demo') {
        try {
          await setDoc(
            doc(db, 'artifacts', appId, 'public', 'data', 'tournaments', code),
            { standings: updatedStandings },
            { merge: true }
          );
        } catch {}
      }
      showToast(`Você entrou no torneio ${updatedTourney.name}!`);
    };

    if (tournaments[code]) {
      await registerMemberInTournament(tournaments[code]);
      return;
    }

    if (firebaseConfig.apiKey !== 'demo') {
      try {
        const snap = await getDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tournaments', code));
        if (snap.exists()) {
          await registerMemberInTournament(snap.data());
          return;
        }
      } catch {}
    }

    showToast(`Código "${code}" não encontrado. Verifique ou crie um novo torneio.`);
  };

  const handleCopyInviteCode = () => {
    const code = currentTournament?.code || activeTournamentCode;
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    showToast(`Código ${code} copiado! Envie no WhatsApp do grupo.`);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    const ev = {
      id: `ev-${Date.now()}`,
      title: newEventTitle.trim(),
      date: newEventDate,
      time: newEventTime,
      location: newEventLocation.trim() || 'Mesa Online / Local a definir',
      confirmed: [profile.name]
    };

    updateCurrentTournament((t) => ({
      ...t,
      events: [ev, ...(t.events || [])]
    }));

    setNewEventTitle('');
    setNewEventLocation('');
    setEventModalOpen(false);
    showToast('Sessão agendada na liga!');
  };

  const handleToggleConfirmEvent = (eventId) => {
    updateCurrentTournament((t) => ({
      ...t,
      events: (t.events || []).map((ev) => {
        if (ev.id !== eventId) return ev;
        const already = ev.confirmed.includes(profile.name);
        return {
          ...ev,
          confirmed: already
            ? ev.confirmed.filter((n) => n !== profile.name)
            : [...ev.confirmed, profile.name]
        };
      })
    }));
  };

  const openDeckModalForCreate = () => {
    setEditingDeckId(null);
    setDeckForm({
      name: '',
      owner: profile.name,
      colors: [profile.favoriteTheme || 'U'],
      bracket: 'Bracket 3 • Upgraded',
      link: ''
    });
    setDeckModalOpen(true);
  };

  const openDeckModalForEdit = (deck) => {
    setEditingDeckId(deck.id);
    setDeckForm({
      name: deck.name,
      owner: deck.owner,
      colors: deck.colors || ['C'],
      bracket: deck.bracket || 'Bracket 3 • Upgraded',
      link: deck.link || ''
    });
    setDeckModalOpen(true);
  };

  const handleSaveDeck = (e) => {
    e.preventDefault();
    if (!deckForm.name.trim()) return;

    if (editingDeckId) {
      setDecks((prev) =>
        prev.map((d) =>
          d.id === editingDeckId
            ? { ...d, ...deckForm, name: deckForm.name.trim(), owner: deckForm.owner.trim() || profile.name }
            : d
        )
      );
      showToast('Comandante atualizado!');
    } else {
      const newDeck = {
        id: `deck-${Date.now()}`,
        ownerId: profile.id,
        name: deckForm.name.trim(),
        owner: deckForm.owner.trim() || profile.name,
        colors: deckForm.colors.length > 0 ? deckForm.colors : ['C'],
        bracket: deckForm.bracket,
        link: deckForm.link.trim(),
        gamesPlayed: 0,
        wins: 0
      };
      setDecks((prev) => [newDeck, ...prev]);
      showToast('Novo Comandante adicionado ao Grimório!');
    }
    setDeckModalOpen(false);
  };

  const toggleDeckColor = (colorKey) => {
    setDeckForm((prev) => {
      const exists = prev.colors.includes(colorKey);
      if (exists && prev.colors.length === 1) return prev;
      return {
        ...prev,
        colors: exists ? prev.colors.filter((c) => c !== colorKey) : [...prev.colors, colorKey]
      };
    });
  };

  // ==========================================================================
  // DADOS CALCULADOS (RANKING E METAGAME)
  // ==========================================================================
  const sortedStandings = useMemo(() => {
    const entries = Object.entries(currentTournament?.standings || {}).map(([key, stats]) => ({
      playerId: stats?.playerId || key,
      name: stats?.name || key,
      ...stats,
      winRate: stats.games > 0 ? Math.round((stats.wins / stats.games) * 100) : 0
    }));
    return entries.sort((a, b) => b.points - a.points || b.wins - a.wins);
  }, [currentTournament]);

  const colorStats = useMemo(() => {
    const counts = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 };
    decks.forEach((d) => {
      (d.colors || []).forEach((c) => {
        if (counts[c] !== undefined) counts[c] += 1;
      });
    });
    const maxVal = Math.max(1, ...Object.values(counts));
    return Object.entries(counts).map(([key, count]) => ({
      key,
      label: MANA_COLORS[key].name,
      hex: MANA_COLORS[key].hex,
      count,
      pct: Math.round((count / maxVal) * 100)
    }));
  }, [decks]);

  const activeTheme = MANA_COLORS[profile.favoriteTheme] || MANA_COLORS.U;

  // ==========================================================================
  // TELA DE LOGIN INICIAL (CONTA GOOGLE OU ACESSO RÁPIDO NA MESA)
  // ==========================================================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-[100dvh] bg-[#0B0D12] text-zinc-100 flex flex-col items-center justify-center p-4 font-sans relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md bg-[#141821] border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative z-10">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/30 to-amber-600/10 border border-amber-400/50 flex items-center justify-center mx-auto shadow-lg">
              <PlaneswalkerSparkIcon className="w-9 h-9 text-amber-400" />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white">MTG Commander Liga</h1>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Contador de vida em mesa, ranking de torneios e grimório de comandantes sincronizado com seus amigos.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 py-1">
            {['W', 'U', 'B', 'R', 'G'].map((c) => (
              <ManaPip key={c} colorKey={c} size="lg" />
            ))}
          </div>

          <div className="space-y-3">
            <button
              onClick={handleGoogleLogin}
              disabled={authLoading}
              className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-zinc-100 active:scale-[0.99] text-zinc-900 font-black text-sm flex items-center justify-center gap-3 shadow-lg transition-all"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.23 1.18-3.26 0-6.02-2.2-7.01-5.16H.98v3.14C3.05 21.25 7.24 24 12 24Z" />
                <path fill="#FBBC05" d="M4.99 14.01c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.15H.98C.35 7.4 0 8.81 0 10.3c0 1.49.35 2.9.98 4.15l4.01-3.14Z" />
                <path fill="#EA4335" d="M12 4.75c1.79 0 3.41.62 4.68 1.82l3.51-3.51C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.75.98 6.85l4.01 3.14c.99-2.96 3.75-5.24 7.01-5.24Z" />
              </svg>
              <span>{authLoading ? 'Conectando...' : 'Continuar com o Google'}</span>
            </button>

            {authError && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-200 text-xs leading-relaxed">
                {authError}
              </div>
            )}
          </div>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-zinc-800" />
            <span className="shrink mx-3 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              Ou acesso rápido na mesa
            </span>
            <div className="flex-grow border-t border-zinc-800" />
          </div>

          <form onSubmit={handleQuickNameLogin} className="space-y-3">
            <div>
              <input
                type="text"
                placeholder="Digite seu apelido de Planeswalker..."
                value={quickNameInput}
                onChange={(e) => setQuickNameInput(e.target.value)}
                className="w-full bg-[#0B0D12] border border-zinc-700 focus:border-amber-500 rounded-xl px-3.5 py-3 text-sm text-white outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!quickNameInput.trim() || authLoading}
              className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-zinc-100 text-xs font-black tracking-wide transition-colors"
            >
              Entrar sem Conta Google
            </button>
          </form>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Seus dados ficam salvos no seu perfil</span>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDERIZAÇÃO PRINCIPAL DO APLICATIVO
  // ==========================================================================
  return (
    <div className="min-h-[100dvh] bg-[#0B0D12] text-zinc-100 flex flex-col font-sans select-none overflow-x-hidden">
      {/* NOTIFICAÇÃO FLUTUANTE (TOAST) */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md bg-zinc-900/95 border border-amber-500/60 text-amber-100 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold backdrop-blur-md">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* CABEÇALHO SUPERIOR */}
      {!(activeTab === 'play' && activeMatch) && (
        <header className="sticky top-0 z-30 bg-[#0B0D12]/90 backdrop-blur-md border-b border-zinc-800/80 px-4 py-3">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              {profile.photoURL ? (
                <img
                  src={profile.photoURL}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  className="w-10 h-10 rounded-xl border border-amber-400/60 object-cover shadow-lg"
                />
              ) : (
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg border ${activeTheme.accentBorder} ${activeTheme.bgCard}`}>
                  <PlaneswalkerSparkIcon className={`w-6 h-6 ${profile.favoriteTheme === 'W' ? 'text-amber-700' : 'text-amber-400'}`} />
                </div>
              )}
              <div>
                <h1 className="text-base font-extrabold tracking-tight text-white flex items-center gap-1.5">
                  MTG Commander Liga
                </h1>
                <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                  <span className="font-mono text-amber-400 font-bold">
                    {currentTournament?.code || activeTournamentCode || 'Sem Torneio'}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${syncStatus === 'synced' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                    {syncStatus === 'synced' ? 'Sincronizado' : 'Modo Local'}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setDiceModalOpen(true)}
              className="p-2.5 rounded-xl bg-zinc-800/90 hover:bg-zinc-700 border border-zinc-700 text-amber-300 active:scale-95 transition-all"
              title="Rolar Dados (D20 / D6)"
            >
              <Dices className="w-5 h-5" />
            </button>
          </div>
        </header>
      )}

      {/* CONTEÚDO PRINCIPAL POR ABA */}
      <main className="flex-1 w-full max-w-3xl mx-auto pb-24">
        {/* ====================================================================
            ABA 1: MESA / CONTADOR DE VIDA COMMANDER
           ==================================================================== */}
        {activeTab === 'play' && (
          <>
            {!activeMatch ? (
              <div className="p-4 space-y-5">
                <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                        <Swords className="w-5 h-5 text-amber-400" />
                        Configurar Mesa Commander
                      </h2>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Escolha os jogadores, comandantes e pontos de vida iniciais
                      </p>
                    </div>
                  </div>

                  {/* Vida Inicial e Formato */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                        Vida Inicial
                      </label>
                      <div className="grid grid-cols-3 gap-1.5 bg-[#0B0D12] p-1 rounded-xl border border-zinc-800">
                        {[40, 30, 20].map((v) => (
                          <button
                            key={v}
                            onClick={() => setStartingLifeOption(v)}
                            className={`py-2 rounded-lg text-xs font-extrabold transition-all ${
                              startingLifeOption === v
                                ? 'bg-amber-500 text-zinc-950 shadow'
                                : 'text-zinc-400 hover:text-white'
                            }`}
                          >
                            {v}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                        Orientação na Mesa
                      </label>
                      <div className="grid grid-cols-2 gap-1.5 bg-[#0B0D12] p-1 rounded-xl border border-zinc-800">
                        <button
                          type="button"
                          onClick={() => setTableOrientation('cross')}
                          className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 ${
                            tableOrientation === 'cross'
                              ? 'bg-zinc-700 text-white shadow'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          <LayoutGrid className="w-3.5 h-3.5" /> Cruz
                        </button>
                        <button
                          type="button"
                          onClick={() => setTableOrientation('forward')}
                          className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 ${
                            tableOrientation === 'forward'
                              ? 'bg-zinc-700 text-white shadow'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          <Smartphone className="w-3.5 h-3.5" /> Frente
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Assentos Dinâmicos da Mesa */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                        Jogadores na Mesa ({setupSeats.length}) • {currentTournament ? `${Object.keys(currentTournament.standings || {}).length} na liga` : 'Partida Avulsa'}
                      </label>
                      <button
                        type="button"
                        onClick={handleAddSeat}
                        className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-amber-300 text-[11px] font-bold flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Adicionar Jogador
                      </button>
                    </div>
                    {setupSeats.map((seat, idx) => (
                      <div
                        key={seat.seatIndex}
                        className="bg-[#0B0D12] border border-zinc-800/90 rounded-xl p-3 space-y-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-zinc-800 text-zinc-300 text-xs font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <input
                            type="text"
                            value={seat.playerName}
                            onChange={(e) => {
                              const val = e.target.value;
                              setSetupSeats((prev) =>
                                prev.map((s, i) => (i === idx ? { ...s, playerName: val } : s))
                              );
                            }}
                            placeholder="Nome do jogador"
                            className="flex-1 bg-zinc-900 border border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-white focus:outline-none focus:border-amber-500"
                          />
                          {setupSeats.length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveSeat(idx)}
                              title="Remover jogador da mesa"
                              className="p-1.5 rounded-lg bg-zinc-900 hover:bg-rose-950/60 border border-zinc-800 text-zinc-400 hover:text-rose-300"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <div className="flex items-center gap-1">
                            {Object.keys(MANA_COLORS).map((cKey) => (
                              <button
                                key={cKey}
                                onClick={() =>
                                  setSetupSeats((prev) =>
                                    prev.map((s, i) => (i === idx ? { ...s, theme: cKey } : s))
                                  )
                                }
                                className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform ${
                                  seat.theme === cKey ? 'scale-110 ring-2 ring-amber-400' : 'opacity-60 hover:opacity-100'
                                }`}
                              >
                                <ManaPip colorKey={cKey} />
                              </button>
                            ))}
                          </div>
                        </div>

                        <select
                          value={seat.deckId}
                          onChange={(e) => {
                            const selectedId = e.target.value;
                            const d = decks.find((item) => item.id === selectedId);
                            setSetupSeats((prev) =>
                              prev.map((s, i) =>
                                i === idx
                                  ? {
                                      ...s,
                                      deckId: selectedId,
                                      theme: d?.colors?.[0] || s.theme
                                    }
                                  : s
                              )
                            );
                          }}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-200 focus:outline-none focus:border-amber-500"
                        >
                          {decks.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} ({d.owner})
                            </option>
                          ))}
                          <option value="custom">Outro Comandante (Avulso)</option>
                        </select>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleStartMatch}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-black text-sm tracking-wide shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 active:scale-[0.99] transition-all"
                  >
                    <Play className="w-4 h-4 fill-zinc-950" />
                    INICIAR PARTIDA DE COMMANDER
                  </button>
                </div>
              </div>
            ) : (
              /* ==============================================================
                 TELA DE PARTIDA ATIVA (CONTADOR DE VIDA EM TEMPO REAL)
                 ============================================================== */
              <div className="fixed inset-0 z-40 bg-[#07090D] flex flex-col">
                <div
                  className={`grid flex-1 gap-1.5 p-1.5 ${
                    activeMatch.players.length <= 2
                      ? 'grid-cols-1 grid-rows-2 sm:grid-cols-2 sm:grid-rows-1'
                      : activeMatch.players.length <= 4
                      ? 'grid-cols-2 grid-rows-2'
                      : 'grid-cols-2 grid-rows-3'
                  }`}
                >
                  {activeMatch.players.map((player) => {
                    const theme = MANA_COLORS[player.theme] || MANA_COLORS.C;
                    const isTurn = activeMatch.activeSeat === player.seatIndex;
                    const isEliminated = player.eliminatedOrder !== null;
                    const topRowCount = Math.ceil(activeMatch.players.length / 2);
                    const rotateTopRow = tableOrientation === 'cross' && player.seatIndex < topRowCount;
                    const customEntries = Object.entries(player.customCounters || {});

                    return (
                      <div
                        key={player.seatIndex}
                        className={`relative rounded-2xl border-2 overflow-hidden flex flex-col justify-between p-2.5 sm:p-3 transition-all ${
                          theme.bgCard
                        } ${isTurn ? 'border-amber-400 shadow-lg shadow-amber-500/20' : theme.accentBorder} ${
                          rotateTopRow ? 'rotate-180' : ''
                        } ${isEliminated ? 'opacity-45 grayscale' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-1 z-10">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className={`font-black text-sm sm:text-base truncate ${theme.textMain}`}>
                                {player.playerName}
                              </span>
                              {isTurn && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-zinc-950 text-[9px] font-black uppercase">
                                  Turno
                                </span>
                              )}
                            </div>
                            <p className={`text-[10px] sm:text-xs truncate ${theme.textSub}`}>
                              {player.deckName}
                            </p>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => toggleMonarch(player.seatIndex)}
                              title="Monarca"
                              className={`p-1.5 rounded-lg border transition-all ${
                                player.isMonarch
                                  ? 'bg-amber-400 text-zinc-950 border-amber-300 shadow'
                                  : 'bg-black/25 text-white/60 border-white/10 hover:text-white'
                              }`}
                            >
                              <Crown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setCmdDamageModalSeat(player.seatIndex)}
                              title="Dano de Comandante"
                              className="p-1.5 rounded-lg bg-black/30 border border-white/15 text-white hover:bg-black/50 flex items-center gap-1 text-[10px] font-bold"
                            >
                              <Swords className="w-3.5 h-3.5 text-amber-400" />
                              <span>
                                {Object.values(player.commanderDamage || {}).reduce((a, b) => a + b, 0)}
                              </span>
                            </button>
                          </div>
                        </div>

                        {/* NÚMERO GIGANTE DE VIDA E TOQUES + / - */}
                        <div className="relative flex-1 flex items-center justify-center my-0.5">
                          <button
                            onClick={() => adjustPlayerLife(player.seatIndex, -1)}
                            onContextMenu={(e) => {
                              e.preventDefault();
                              adjustPlayerLife(player.seatIndex, -5);
                            }}
                            className="w-1/3 h-full flex items-center justify-start pl-2 text-2xl sm:text-3xl font-black opacity-50 hover:opacity-100 active:scale-90 transition-all"
                          >
                            <span className={theme.textMain}>−</span>
                          </button>

                          <div className="flex flex-col items-center justify-center">
                            {isEliminated ? (
                              <div className="flex flex-col items-center">
                                <Skull className="w-10 h-10 text-red-400 mb-0.5" />
                                <span className="text-[10px] font-black uppercase tracking-wider text-red-300">
                                  Eliminado
                                </span>
                              </div>
                            ) : (
                              <span className={`text-5xl sm:text-6xl font-black tracking-tighter tabular-nums ${theme.textMain}`}>
                                {player.life}
                              </span>
                            )}

                            {/* RESUMO COMPACTO DE COUNTERS ATIVOS NO CARD */}
                            {((player.experience || 0) > 0 ||
                              (player.energy || 0) > 0 ||
                              (player.commanderTax || 0) > 0 ||
                              player.hasInitiative ||
                              customEntries.length > 0) && (
                              <div className="flex flex-wrap items-center justify-center gap-1 mt-1 max-w-[160px]">
                                {(player.experience || 0) > 0 && (
                                  <span className="px-1.5 py-0.2 rounded bg-sky-500/30 border border-sky-400/40 text-[9px] font-black text-sky-100">
                                    EXP {player.experience}
                                  </span>
                                )}
                                {(player.energy || 0) > 0 && (
                                  <span className="px-1.5 py-0.2 rounded bg-amber-500/30 border border-amber-400/40 text-[9px] font-black text-amber-100">
                                    ⚡ {player.energy}
                                  </span>
                                )}
                                {(player.commanderTax || 0) > 0 && (
                                  <span className="px-1.5 py-0.2 rounded bg-purple-500/30 border border-purple-400/40 text-[9px] font-black text-purple-100">
                                    Taxa +{player.commanderTax * 2}
                                  </span>
                                )}
                                {player.hasInitiative && (
                                  <span className="px-1.5 py-0.2 rounded bg-emerald-500/30 border border-emerald-400/40 text-[9px] font-black text-emerald-100">
                                    Iniciativa
                                  </span>
                                )}
                                {customEntries.map(([label, val]) => (
                                  <span
                                    key={label}
                                    className="px-1.5 py-0.2 rounded bg-white/15 border border-white/20 text-[9px] font-bold text-white"
                                  >
                                    {label}: {val}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <button
                            onClick={() => adjustPlayerLife(player.seatIndex, 1)}
                            onContextMenu={(e) => {
                              e.preventDefault();
                              adjustPlayerLife(player.seatIndex, 5);
                            }}
                            className="w-1/3 h-full flex items-center justify-end pr-2 text-2xl sm:text-3xl font-black opacity-50 hover:opacity-100 active:scale-90 transition-all"
                          >
                            <span className={theme.textMain}>+</span>
                          </button>
                        </div>

                        {/* BARRA INFERIOR DO JOGADOR: ATALHOS -5/+5, VENENO E COUNTERS */}
                        <div className="flex items-center justify-between gap-1 z-10">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => adjustPlayerLife(player.seatIndex, -5)}
                              className="px-2 py-1 rounded-lg bg-black/30 hover:bg-black/50 border border-white/10 text-[11px] font-extrabold text-rose-300"
                            >
                              -5
                            </button>
                            <button
                              onClick={() => adjustPlayerLife(player.seatIndex, 5)}
                              className="px-2 py-1 rounded-lg bg-black/30 hover:bg-black/50 border border-white/10 text-[11px] font-extrabold text-emerald-300"
                            >
                              +5
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            <div className="flex items-center gap-0.5 bg-black/35 border border-white/10 rounded-lg px-1.5 py-0.5">
                              <button
                                onClick={() => adjustPoison(player.seatIndex, -1)}
                                className="text-xs font-bold text-zinc-300 px-1"
                              >
                                -
                              </button>
                              <span
                                className="text-[11px] font-extrabold text-lime-300 flex items-center gap-0.5"
                                title="Marcadores de Veneno"
                              >
                                <Zap className="w-3 h-3" /> {player.poison || 0}
                              </span>
                              <button
                                onClick={() => adjustPoison(player.seatIndex, 1)}
                                className="text-xs font-bold text-zinc-300 px-1"
                              >
                                +
                              </button>
                            </div>

                            <button
                              onClick={() => {
                                setCustomCounterName('');
                                setCountersModalSeat(player.seatIndex);
                              }}
                              title="Experiência, Energia, Taxa e Outros Counters"
                              className="px-2 py-1 rounded-lg bg-black/40 hover:bg-black/60 border border-white/15 text-[10px] font-extrabold text-sky-200 flex items-center gap-1"
                            >
                              <Sliders className="w-3 h-3 text-sky-400" />
                              <span className="hidden sm:inline">Counters</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* BARRA CENTRAL DE CONTROLE DA MESA */}
                <div className="bg-[#11151E] border-t border-zinc-800 px-3 py-2.5 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setDiceModalOpen(true)}
                    className="p-2.5 rounded-xl bg-zinc-800 text-amber-300 border border-zinc-700"
                    title="Dados"
                  >
                    <Dices className="w-5 h-5" />
                  </button>

                  <button
                    onClick={handleNextTurn}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-extrabold text-xs flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                    <span>Turno {activeMatch.turnNumber} • Próximo</span>
                  </button>

                  <button
                    onClick={() => setFinishModalOpen(true)}
                    className="py-2.5 px-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs flex items-center gap-1.5 shadow-lg"
                  >
                    <Trophy className="w-4 h-4" />
                    <span>Encerrar</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ====================================================================
            ABA 2: TORNEIO, RANKING E AGENDA DA LIGA
           ==================================================================== */}
        {activeTab === 'league' && (
          <div className="p-4 space-y-5">
            {/* Seletor / Convite do Torneio */}
            <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-3 shadow-lg">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                    Torneio Ativo
                  </span>
                  <h2 className="text-base font-black text-white">
                    {currentTournament ? currentTournament.name : 'Nenhum torneio ativo'}
                  </h2>
                </div>

                {currentTournament && (
                  <button
                    onClick={handleCopyInviteCode}
                    className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold flex items-center gap-1.5 hover:bg-amber-500/25"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {currentTournament.code}
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {Object.values(tournaments).length > 0 && (
                  <select
                    value={currentTournament?.code || activeTournamentCode}
                    onChange={(e) => setActiveTournamentCode(e.target.value)}
                    className="flex-1 min-w-[160px] bg-[#0B0D12] border border-zinc-800 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-200"
                  >
                    {Object.values(tournaments).map((t) => (
                      <option key={t.code} value={t.code}>
                        {t.name} ({t.code})
                      </option>
                    ))}
                  </select>
                )}

                <button
                  onClick={() => setNewTourneyModalOpen(true)}
                  className="px-3 py-2 rounded-xl bg-amber-500 text-zinc-950 text-xs font-black flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Novo Torneio
                </button>
              </div>

              <form onSubmit={handleJoinTournament} className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Colar código de amigo (ex: MTG-8X2K)"
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value)}
                  className="flex-1 bg-[#0B0D12] border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-500"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 flex items-center gap-1"
                >
                  <Link2 className="w-3.5 h-3.5 text-amber-400" /> Entrar
                </button>
              </form>
            </div>

            {currentTournament && (
              <>
                {/* Tabela de Classificação Geral */}
                <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-3 shadow-lg">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-white flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-amber-400" />
                      Classificação Geral ({sortedStandings.length} jogadores)
                    </h3>
                    <span className="text-[11px] text-zinc-400">1º: 3pts • 2º: 1pt • Empate: 1pt</span>
                  </div>

                  <div className="space-y-2">
                    {sortedStandings.map((player, index) => {
                      const isFirst = index === 0;
                      return (
                        <div
                          key={player.playerId || player.name}
                          className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                            isFirst
                              ? 'bg-gradient-to-r from-amber-500/15 to-transparent border-amber-500/40'
                              : 'bg-[#0B0D12] border-zinc-800/90'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center shrink-0 ${
                                index === 0
                                  ? 'bg-amber-400 text-zinc-950'
                                  : index === 1
                                  ? 'bg-zinc-300 text-zinc-950'
                                  : index === 2
                                  ? 'bg-amber-700 text-white'
                                  : 'bg-zinc-800 text-zinc-400'
                              }`}
                            >
                              {index + 1}º
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-sm text-white truncate">{player.name}</span>
                                <ManaPip colorKey={player.theme || 'C'} />
                              </div>
                              <p className="text-[11px] text-zinc-400 truncate">
                                {player.favoriteCommander} • {player.wins}V / {player.games}J ({player.winRate}%)
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-lg font-black text-amber-400">{player.points}</span>
                            <span className="block text-[10px] font-bold uppercase text-zinc-500">pts</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Agenda de Próximas Jogatinas */}
                <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-3 shadow-lg">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-white flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-sky-400" />
                      Agenda de Mesas
                    </h3>
                    <button
                      onClick={() => setEventModalOpen(true)}
                      className="px-2.5 py-1.5 rounded-lg bg-sky-500/15 border border-sky-500/40 text-sky-300 text-xs font-bold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Agendar Mesa
                    </button>
                  </div>

                  {(currentTournament.events || []).length === 0 ? (
                    <p className="text-xs text-zinc-500 text-center py-4">
                      Nenhuma sessão agendada ainda. Marque a próxima jogatina do grupo!
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {currentTournament.events.map((ev) => {
                        const isConfirmed = ev.confirmed.includes(profile.name);
                        return (
                          <div key={ev.id} className="bg-[#0B0D12] border border-zinc-800 rounded-xl p-3 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-bold text-sm text-white">{ev.title}</h4>
                                <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-400 mt-1">
                                  <span className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3 text-amber-400" /> {ev.date}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-amber-400" /> {ev.time}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-rose-400" /> {ev.location}
                                  </span>
                                </div>
                              </div>

                              <button
                                onClick={() => handleToggleConfirmEvent(ev.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition-all ${
                                  isConfirmed
                                    ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
                                    : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                                }`}
                              >
                                {isConfirmed ? 'Confirmado ✓' : 'Confirmar'}
                              </button>
                            </div>

                            <div className="flex items-center gap-1.5 flex-wrap pt-1">
                              <span className="text-[10px] text-zinc-500 font-bold">Na mesa:</span>
                              {ev.confirmed.map((person) => (
                                <span
                                  key={person}
                                  className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-200 text-[10px] font-semibold"
                                >
                                  {person}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* ====================================================================
            ABA 3: GRIMÓRIO DE DECKS & COMANDANTES
           ==================================================================== */}
        {activeTab === 'decks' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-400" />
                  Grimório de Comandantes
                </h2>
                <p className="text-xs text-zinc-400">Decks cadastrados pelos jogadores da liga</p>
              </div>
              <button
                onClick={openDeckModalForCreate}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs flex items-center gap-1.5 shadow-lg"
              >
                <Plus className="w-4 h-4" /> Novo Deck
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {decks.map((deck) => {
                const primaryColor = MANA_COLORS[deck.colors?.[0] || 'C'] || MANA_COLORS.C;
                const wr = deck.gamesPlayed > 0 ? Math.round((deck.wins / deck.gamesPlayed) * 100) : 0;

                return (
                  <div
                    key={deck.id}
                    className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 shadow-lg ${primaryColor.bgCard} ${primaryColor.accentBorder}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                          {(deck.colors || ['C']).map((c) => (
                            <ManaPip key={c} colorKey={c} />
                          ))}
                        </div>
                        <h3 className={`font-black text-base leading-snug ${primaryColor.textMain}`}>
                          {deck.name}
                        </h3>
                        <p className={`text-xs font-semibold mt-0.5 ${primaryColor.textSub}`}>
                          Piloto: {deck.owner}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openDeckModalForEdit(deck)}
                          className="p-1.5 rounded-lg bg-black/25 hover:bg-black/45 text-white/80"
                          title="Editar Deck"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDecks((prev) => prev.filter((item) => item.id !== deck.id))}
                          className="p-1.5 rounded-lg bg-black/25 hover:bg-rose-950/80 text-rose-300"
                          title="Excluir Deck"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/15">
                      <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${primaryColor.badgeBg}`}>
                        {deck.bracket}
                      </span>

                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-extrabold ${primaryColor.textMain}`}>
                          {deck.wins}V / {deck.gamesPlayed}J ({wr}%)
                        </span>
                        {deck.link && (
                          <a
                            href={deck.link}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg bg-black/30 hover:bg-black/50 text-white"
                            title="Abrir Lista (Moxfield/LigaMagic)"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ====================================================================
            ABA 4: ESTATÍSTICAS E HISTÓRICO DE PARTIDAS
           ==================================================================== */}
        {activeTab === 'stats' && (
          <div className="p-4 space-y-5">
            <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-4 shadow-lg">
              <h2 className="text-base font-black text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-amber-400" />
                Metagame por Identidade de Mana
              </h2>

              <div className="space-y-3">
                {colorStats.map((item) => (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-bold text-zinc-200">
                        <ManaPip colorKey={item.key} />
                        {item.label}
                      </span>
                      <span className="font-mono text-zinc-400">{item.count} decks</span>
                    </div>
                    <div className="w-full h-2.5 bg-[#0B0D12] rounded-full overflow-hidden border border-zinc-800">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${item.pct}%`, backgroundColor: item.hex }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-3 shadow-lg">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-rose-400" />
                Histórico de Batalhas Recentes
              </h3>

              {(currentTournament?.history || []).length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-4">
                  Nenhuma partida encerrada nesta temporada ainda.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {currentTournament.history.map((match) => (
                    <div
                      key={match.id}
                      className="bg-[#0B0D12] border border-zinc-800 rounded-xl p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                          <span className="font-bold text-sm text-white truncate">
                            {match.winner}
                          </span>
                          <span className="text-[10px] text-zinc-500">• {match.date}</span>
                        </div>
                        <p className="text-xs text-zinc-400 truncate mt-0.5">
                          Comandante: <span className="text-amber-300 font-semibold">{match.winnerDeck}</span>
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-zinc-800 text-[11px] font-bold text-zinc-300 shrink-0">
                        {match.turns} turnos
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================================
            ABA 5: PERFIL DO PLANESWALKER
           ==================================================================== */}
        {activeTab === 'profile' && (
          <div className="p-4 space-y-5">
            <div className={`rounded-2xl border p-5 shadow-xl space-y-4 ${activeTheme.bgCard} ${activeTheme.accentBorder}`}>
              <div className="flex items-center gap-4">
                {profile.photoURL ? (
                  <img
                    src={profile.photoURL}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    className="w-16 h-16 rounded-2xl border-2 border-amber-400 object-cover shrink-0 shadow-lg"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-black/30 border border-white/20 flex items-center justify-center shrink-0">
                    <PlaneswalkerSparkIcon className="w-9 h-9 text-amber-400" />
                  </div>
                )}
                <div className="min-w-0">
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${activeTheme.badgeBg}`}>
                    {profile.title}
                  </span>
                  <h2 className={`text-xl font-black mt-1 truncate ${activeTheme.textMain}`}>
                    {profile.name}
                  </h2>
                  {profile.email && (
                    <p className={`text-[11px] truncate ${activeTheme.textSub}`}>{profile.email}</p>
                  )}
                  <p className={`text-xs truncate ${activeTheme.textSub}`}>
                    Comandante Assinatura: {profile.signatureCommander}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-4 shadow-lg">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                Personalizar Identidade na Liga
              </h3>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">Nome na Mesa</label>
                  <input
                    type="text"
                    value={profileDraft.name}
                    onChange={(e) => setProfileDraft((prev) => ({ ...prev, name: e.target.value }))}
                    onBlur={() => commitProfileChanges()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.currentTarget.blur();
                      }
                    }}
                    className="w-full bg-[#0B0D12] border border-zinc-800 focus:border-amber-500 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">Título de Planeswalker</label>
                  <input
                    type="text"
                    value={profileDraft.title}
                    onChange={(e) => setProfileDraft((prev) => ({ ...prev, title: e.target.value }))}
                    onBlur={() => commitProfileChanges()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.currentTarget.blur();
                      }
                    }}
                    className="w-full bg-[#0B0D12] border border-zinc-800 focus:border-amber-500 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">Comandante Assinatura</label>
                  <input
                    type="text"
                    value={profileDraft.signatureCommander}
                    onChange={(e) => setProfileDraft((prev) => ({ ...prev, signatureCommander: e.target.value }))}
                    onBlur={() => commitProfileChanges()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.currentTarget.blur();
                      }
                    }}
                    className="w-full bg-[#0B0D12] border border-zinc-800 focus:border-amber-500 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1.5">Cor de Mana Favorita</label>
                  <div className="grid grid-cols-6 gap-2">
                    {Object.values(MANA_COLORS).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => commitProfileChanges({ favoriteTheme: c.id })}
                        className={`py-2.5 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                          profile.favoriteTheme === c.id
                            ? 'bg-zinc-800 border-amber-400 scale-105'
                            : 'bg-[#0B0D12] border-zinc-800 opacity-70'
                        }`}
                      >
                        <ManaPip colorKey={c.id} />
                        <span className="text-[10px] font-bold text-zinc-300">{c.id}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => commitProfileChanges()}
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black transition-colors"
                >
                  Salvar Perfil na Liga
                </button>
              </div>

              <div className="pt-3 border-t border-zinc-800">
                <button
                  onClick={handleLogout}
                  className="w-full py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-black flex items-center justify-center gap-2 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sair da Conta / Trocar Jogador
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ======================================================================
          MODAIS INTERATIVOS (DADOS, DANO COMANDANTE, COUNTERS, ENCERRAR, TORNEIO, DECK)
         ====================================================================== */}
      {/* Modal Rolar Dados */}
      {diceModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#141821] border border-zinc-700 rounded-2xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-white flex items-center gap-2">
                <Dices className="w-5 h-5 text-amber-400" /> Rolar Dados da Mesa
              </h3>
              <button onClick={() => setDiceModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[20, 6, 2].map((sides) => (
                <button
                  key={sides}
                  onClick={() => handleRollDice(sides)}
                  className="py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-sm shadow"
                >
                  {sides === 2 ? 'Moeda' : `D${sides}`}
                </button>
              ))}
            </div>

            {diceResult && (
              <div className="bg-[#0B0D12] border border-zinc-800 rounded-xl p-3 space-y-2">
                <p className="text-xs font-bold text-amber-400 text-center">
                  Maior resultado: {diceResult.winner}
                </p>
                <div className="space-y-1">
                  {diceResult.rolls.map((r, i) => (
                    <div key={i} className="flex justify-between text-xs px-2 py-1 rounded bg-zinc-900">
                      <span className="text-zinc-300">{r.name}</span>
                      <span className="font-mono font-black text-white">{r.val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Dano de Comandante */}
      {cmdDamageModalSeat !== null && activeMatch && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#141821] border border-zinc-700 rounded-2xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-black text-white text-base">Dano de Comandante</h3>
                <p className="text-xs text-zinc-400">
                  Recebido por <span className="text-amber-400 font-bold">{activeMatch.players[cmdDamageModalSeat]?.playerName}</span> (21 = Letal)
                </p>
              </div>
              <button onClick={() => setCmdDamageModalSeat(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {activeMatch.players
                .filter((p) => p.seatIndex !== cmdDamageModalSeat)
                .map((attacker) => {
                  const target = activeMatch.players[cmdDamageModalSeat];
                  const dmg = target?.commanderDamage?.[attacker.seatIndex] || 0;
                  return (
                    <div
                      key={attacker.seatIndex}
                      className="bg-[#0B0D12] border border-zinc-800 rounded-xl p-3 flex items-center justify-between"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-bold text-sm text-white truncate">{attacker.playerName}</p>
                        <p className="text-[10px] text-zinc-400 truncate">{attacker.deckName}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => adjustCommanderDamage(cmdDamageModalSeat, attacker.seatIndex, -1)}
                          className="w-8 h-8 rounded-lg bg-zinc-800 font-black text-white"
                        >
                          -
                        </button>
                        <span className={`w-8 text-center font-black text-lg ${dmg >= 21 ? 'text-rose-400' : 'text-amber-400'}`}>
                          {dmg}
                        </span>
                        <button
                          onClick={() => adjustCommanderDamage(cmdDamageModalSeat, attacker.seatIndex, 1)}
                          className="w-8 h-8 rounded-lg bg-amber-500 text-zinc-950 font-black"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Modal Counters (Veneno, Experiência, Energia, Taxa, Iniciativa e Customizados) */}
      {countersModalSeat !== null && activeMatch && (() => {
        const targetPlayer = activeMatch.players[countersModalSeat];
        if (!targetPlayer) return null;
        const standardCounters = [
          { key: 'poison', label: 'Veneno (10 = Letal)', val: targetPlayer.poison || 0, accent: 'text-lime-400' },
          { key: 'experience', label: 'Experiência', val: targetPlayer.experience || 0, accent: 'text-sky-400' },
          { key: 'energy', label: 'Energia', val: targetPlayer.energy || 0, accent: 'text-amber-400' },
          { key: 'commanderTax', label: `Taxa Comandante (+${(targetPlayer.commanderTax || 0) * 2} mana)`, val: targetPlayer.commanderTax || 0, accent: 'text-purple-400' }
        ];
        const customCountersList = Object.entries(targetPlayer.customCounters || {});

        return (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-[#141821] border border-zinc-700 rounded-2xl p-5 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-black text-white text-base">Marcadores e Counters</h3>
                  <p className="text-xs text-zinc-400">
                    Jogador: <span className="text-amber-400 font-bold">{targetPlayer.playerName}</span>
                  </p>
                </div>
                <button onClick={() => setCountersModalSeat(null)} className="text-zinc-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                {standardCounters.map((c) => (
                  <div
                    key={c.key}
                    className="bg-[#0B0D12] border border-zinc-800 rounded-xl px-3 py-2.5 flex items-center justify-between"
                  >
                    <span className="text-xs font-bold text-zinc-200">{c.label}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => adjustStandardCounter(countersModalSeat, c.key, -1)}
                        className="w-8 h-8 rounded-lg bg-zinc-800 font-black text-white"
                      >
                        -
                      </button>
                      <span className={`w-7 text-center font-black text-base ${c.accent}`}>{c.val}</span>
                      <button
                        onClick={() => adjustStandardCounter(countersModalSeat, c.key, 1)}
                        className="w-8 h-8 rounded-lg bg-amber-500 text-zinc-950 font-black"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}

                <div className="bg-[#0B0D12] border border-zinc-800 rounded-xl px-3 py-2.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-200">Tomar a Iniciativa</span>
                  <button
                    onClick={() => toggleInitiative(countersModalSeat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black ${
                      targetPlayer.hasInitiative
                        ? 'bg-emerald-500 text-zinc-950'
                        : 'bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    {targetPlayer.hasInitiative ? 'Ativa ✓' : 'Ativar'}
                  </button>
                </div>
              </div>

              {/* Counters Customizados */}
              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Counters Personalizados (Radiação, Tempestade, etc.)
                </label>

                {customCountersList.map(([label, val]) => (
                  <div
                    key={label}
                    className="bg-[#0B0D12] border border-zinc-800 rounded-xl px-3 py-2 flex items-center justify-between"
                  >
                    <span className="text-xs font-bold text-zinc-200 truncate pr-2">{label}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => adjustCustomCounter(countersModalSeat, label, -1)}
                        className="w-7 h-7 rounded-lg bg-zinc-800 font-black text-white text-xs"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-black text-sm text-amber-400">{val}</span>
                      <button
                        onClick={() => adjustCustomCounter(countersModalSeat, label, 1)}
                        className="w-7 h-7 rounded-lg bg-amber-500 text-zinc-950 font-black text-xs"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!customCounterName.trim()) return;
                    adjustCustomCounter(countersModalSeat, customCounterName, 1);
                    setCustomCounterName('');
                  }}
                  className="flex items-center gap-2 pt-1"
                >
                  <input
                    type="text"
                    placeholder="Ex: Radiação, Tesouro, Tempestade..."
                    value={customCounterName}
                    onChange={(e) => setCustomCounterName(e.target.value)}
                    className="flex-1 bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-sky-500 text-zinc-950 font-black text-xs"
                  >
                    + Add
                  </button>
                </form>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal Encerrar Partida e Salvar Pontos */}
      {finishModalOpen && activeMatch && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#141821] border border-zinc-700 rounded-2xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" /> Quem venceu a mesa?
              </h3>
              <button onClick={() => setFinishModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              {activeMatch.players.map((p) => (
                <button
                  key={p.seatIndex}
                  onClick={() => handleFinalizeMatch(p.seatIndex, false)}
                  className="w-full p-3 rounded-xl bg-[#0B0D12] hover:bg-amber-500/20 border border-zinc-800 hover:border-amber-500/50 flex items-center justify-between text-left transition-all"
                >
                  <div>
                    <p className="font-bold text-sm text-white">{p.playerName}</p>
                    <p className="text-[11px] text-zinc-400">{p.deckName}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-zinc-950 font-black text-xs">
                    +3 pts
                  </span>
                </button>
              ))}
            </div>

            <button
              onClick={() => handleFinalizeMatch(null, true)}
              className="w-full py-2.5 rounded-xl bg-sky-500/20 border border-sky-500/40 text-xs font-black text-sky-300 hover:bg-sky-500/30"
            >
              Empate na Mesa (+1 pt para todos)
            </button>

            <button
              onClick={() => {
                updateCurrentTournament((t) => ({ ...t, activeMatch: null }));
                setFinishModalOpen(false);
                showToast('Partida cancelada sem alterar pontuação.');
              }}
              className="w-full py-2.5 rounded-xl bg-zinc-800 text-xs font-bold text-rose-300 hover:bg-zinc-700"
            >
              Descartar Partida sem Salvar
            </button>
          </div>
        </div>
      )}

      {/* Modal Criar Novo Torneio */}
      {newTourneyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateTournament}
            className="w-full max-w-sm bg-[#141821] border border-zinc-700 rounded-2xl p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-black text-white">Novo Torneio / Liga</h3>
              <button type="button" onClick={() => setNewTourneyModalOpen(false)} className="text-zinc-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Ex: Liga Commander Dezembro"
              value={newTourneyName}
              onChange={(e) => setNewTourneyName(e.target.value)}
              className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-amber-500 text-zinc-950 font-black text-xs"
            >
              Criar e Gerar Código
            </button>
          </form>
        </div>
      )}

      {/* Modal Agendar Sessão */}
      {eventModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddEvent}
            className="w-full max-w-sm bg-[#141821] border border-zinc-700 rounded-2xl p-5 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-black text-white">Agendar Jogatina</h3>
              <button type="button" onClick={() => setEventModalOpen(false)} className="text-zinc-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Título (Ex: Rodada Sexta-feira)"
              value={newEventTitle}
              onChange={(e) => setNewEventTitle(e.target.value)}
              className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={newEventDate}
                onChange={(e) => setNewEventDate(e.target.value)}
                className="bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="time"
                value={newEventTime}
                onChange={(e) => setNewEventTime(e.target.value)}
                className="bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <input
              type="text"
              placeholder="Local (Ex: Loja / Casa do João / SpellTable)"
              value={newEventLocation}
              onChange={(e) => setNewEventLocation(e.target.value)}
              className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-sky-500 text-zinc-950 font-black text-xs"
            >
              Salvar na Agenda
            </button>
          </form>
        </div>
      )}

      {/* Modal Adicionar / Editar Deck */}
      {deckModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveDeck}
            className="w-full max-w-sm bg-[#141821] border border-zinc-700 rounded-2xl p-5 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-black text-white">
                {editingDeckId ? 'Editar Comandante' : 'Cadastrar Comandante'}
              </h3>
              <button type="button" onClick={() => setDeckModalOpen(false)} className="text-zinc-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="text"
              required
              placeholder="Nome do Comandante"
              value={deckForm.name}
              onChange={(e) => setDeckForm((prev) => ({ ...prev, name: e.target.value }))}
              className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
            />

            <input
              type="text"
              placeholder="Dono / Piloto"
              value={deckForm.owner}
              onChange={(e) => setDeckForm((prev) => ({ ...prev, owner: e.target.value }))}
              className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
            />

            <div>
              <label className="block text-[11px] font-bold text-zinc-400 mb-1.5">Identidade de Cor</label>
              <div className="flex items-center gap-2">
                {Object.keys(MANA_COLORS).map((cKey) => {
                  const active = deckForm.colors.includes(cKey);
                  return (
                    <button
                      type="button"
                      key={cKey}
                      onClick={() => toggleDeckColor(cKey)}
                      className={`p-2 rounded-xl border transition-all ${
                        active ? 'bg-zinc-800 border-amber-400 scale-105' : 'bg-[#0B0D12] border-zinc-800 opacity-50'
                      }`}
                    >
                      <ManaPip colorKey={cKey} />
                    </button>
                  );
                })}
              </div>
            </div>

            <select
              value={deckForm.bracket}
              onChange={(e) => setDeckForm((prev) => ({ ...prev, bracket: e.target.value }))}
              className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="Bracket 1 • Exhibition">Bracket 1 • Exhibition</option>
              <option value="Bracket 2 • Core / Precon">Bracket 2 • Core / Precon</option>
              <option value="Bracket 3 • Upgraded">Bracket 3 • Upgraded</option>
              <option value="Bracket 4 • Otimizado">Bracket 4 • Otimizado</option>
              <option value="Bracket 5 • cEDH">Bracket 5 • cEDH</option>
            </select>

            <input
              type="url"
              placeholder="Link Moxfield / Archidekt / LigaMagic (opcional)"
              value={deckForm.link}
              onChange={(e) => setDeckForm((prev) => ({ ...prev, link: e.target.value }))}
              className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
            />

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-amber-500 text-zinc-950 font-black text-xs"
            >
              Salvar Comandante
            </button>
          </form>
        </div>
      )}

      {/* ======================================================================
          BARRA DE NAVEGAÇÃO INFERIOR (5 ABAS ESTILO APP NATIVO)
         ====================================================================== */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-[#0F1219]/95 backdrop-blur-md border-t border-zinc-800/90 px-2 py-1.5">
        <div className="max-w-3xl mx-auto grid grid-cols-5 gap-1">
          <button
            onClick={() => setActiveTab('play')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              activeTab === 'play' ? 'text-amber-400 bg-amber-500/10' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Swords className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Mesa</span>
          </button>

          <button
            onClick={() => setActiveTab('league')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              activeTab === 'league' ? 'text-amber-400 bg-amber-500/10' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Trophy className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Liga</span>
          </button>

          <button
            onClick={() => setActiveTab('decks')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              activeTab === 'decks' ? 'text-amber-400 bg-amber-500/10' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Decks</span>
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              activeTab === 'stats' ? 'text-amber-400 bg-amber-500/10' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Stats</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              activeTab === 'profile' ? 'text-amber-400 bg-amber-500/10' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Perfil</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}