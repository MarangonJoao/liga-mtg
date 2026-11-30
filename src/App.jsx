import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously, 
  signInWithCustomToken, 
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
  Trophy, RotateCcw, Dices, Crown, Skull, Zap, Sparkles, 
  Plus, Smartphone, LayoutGrid, Copy, Check, 
  Play, Swords, X, RefreshCw, BookOpen, BarChart3, User, 
  ExternalLink, Trash2, Edit3, Flame, Award, ArrowLeft,
  Link2, Calendar, Clock, MapPin, LogOut, ShieldCheck
} from 'lucide-react';

// ============================================================================
// INICIALIZAÇÃO DO FIREBASE (COLE SUAS CHAVES DO FIREBASE AQUI QUANDO CRIAR)
// ============================================================================
const firebaseConfig = typeof __firebase_config !== 'undefined' 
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
// CONSTANTES DE MANA E TEMAS VISUAIS (ESTILO LIFETAP)
// ============================================================================
const MANA_COLORS = [
  { id: 'W', label: 'Branco', short: 'W', badgeBg: 'bg-amber-100 text-stone-900 border-amber-300' },
  { id: 'U', label: 'Azul', short: 'U', badgeBg: 'bg-sky-500 text-white border-sky-300' },
  { id: 'B', label: 'Preto', short: 'B', badgeBg: 'bg-purple-800 text-purple-100 border-purple-500' },
  { id: 'R', label: 'Vermelho', short: 'R', badgeBg: 'bg-red-600 text-white border-red-400' },
  { id: 'G', label: 'Verde', short: 'G', badgeBg: 'bg-emerald-600 text-white border-emerald-400' },
  { id: 'C', label: 'Incolor', short: 'C', badgeBg: 'bg-slate-600 text-slate-100 border-slate-400' }
];

const MANA_THEMES = {
  W: {
    id: 'W',
    name: 'Planície (Branco)',
    bg: 'from-amber-100/90 via-stone-300/85 to-amber-200/90',
    darkOverlay: 'bg-stone-950/60',
    border: 'border-amber-200/50',
    accent: 'text-amber-200',
    artPattern: 'radial-gradient(circle at 30% 20%, rgba(254, 243, 199, 0.35), transparent 60%), radial-gradient(circle at 80% 80%, rgba(214, 211, 209, 0.3), transparent 50%)'
  },
  U: {
    id: 'U',
    name: 'Ilha (Azul)',
    bg: 'from-sky-900 via-blue-950 to-indigo-950',
    darkOverlay: 'bg-slate-950/45',
    border: 'border-sky-400/40',
    accent: 'text-sky-300',
    artPattern: 'radial-gradient(circle at 20% 30%, rgba(56, 189, 248, 0.35), transparent 55%), radial-gradient(circle at 80% 70%, rgba(99, 102, 241, 0.3), transparent 60%)'
  },
  B: {
    id: 'B',
    name: 'Pântano (Preto)',
    bg: 'from-purple-950 via-zinc-950 to-neutral-950',
    darkOverlay: 'bg-black/50',
    border: 'border-purple-500/40',
    accent: 'text-purple-300',
    artPattern: 'radial-gradient(circle at 70% 20%, rgba(168, 85, 247, 0.28), transparent 55%), radial-gradient(circle at 20% 80%, rgba(88, 28, 135, 0.35), transparent 60%)'
  },
  R: {
    id: 'R',
    name: 'Montanha (Vermelho)',
    bg: 'from-red-900 via-orange-950 to-stone-950',
    darkOverlay: 'bg-stone-950/45',
    border: 'border-orange-500/40',
    accent: 'text-orange-300',
    artPattern: 'radial-gradient(circle at 30% 75%, rgba(239, 68, 68, 0.38), transparent 55%), radial-gradient(circle at 75% 25%, rgba(249, 115, 22, 0.3), transparent 55%)'
  },
  G: {
    id: 'G',
    name: 'Floresta (Verde)',
    bg: 'from-emerald-900 via-green-950 to-teal-950',
    darkOverlay: 'bg-stone-950/45',
    border: 'border-emerald-400/40',
    accent: 'text-emerald-300',
    artPattern: 'radial-gradient(circle at 25% 25%, rgba(16, 185, 129, 0.35), transparent 55%), radial-gradient(circle at 75% 75%, rgba(20, 184, 166, 0.28), transparent 60%)'
  },
  C: {
    id: 'C',
    name: 'Ermos / Artefato (Incolor)',
    bg: 'from-slate-800 via-zinc-900 to-stone-950',
    darkOverlay: 'bg-zinc-950/45',
    border: 'border-slate-400/40',
    accent: 'text-slate-300',
    artPattern: 'radial-gradient(circle at 50% 50%, rgba(148, 163, 184, 0.25), transparent 65%)'
  }
};

// ============================================================================
// ÍCONES CUSTOMIZADOS DE MAGIC / LIFETAP (SVG)
// ============================================================================
const PhyrexianPoisonIcon = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className={className}>
    <circle cx="12" cy="12" r="7" />
    <line x1="12" y1="2" x2="12" y2="22" />
  </svg>
);

const CommanderTowerIcon = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M5 3h3v2h2V3h4v2h2V3h3v5l-2 2v9h2v2H5v-2h2v-9L5 8V3zm5 8v6h4v-6h-4z" />
  </svg>
);

const InitiativeTorchIcon = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2c1.5 2.5 4 4.2 4 7a4 4 0 0 1-8 0c0-1.5.8-3 2-4.2-.2 1.2.4 2.2 1.2 2.2.8 0 1.3-.8 1.1-2-.2-1-.3-2-.3-3zm-2 12h4l-1 8h-2l-1-8z" />
  </svg>
);

const PlaneswalkerSparkIcon = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2L9.5 9.5 3 7l4.5 6.5L4 21l8-4 8 4-3.5-7.5L21 7l-6.5 2.5L12 2z" />
  </svg>
);

const GoogleLogoIcon = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" className={className}>
    <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z" />
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z" />
    <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 12.3s.6 3.3 1.6 5.3l3.7-2.8z" />
    <path fill="#34A853" d="M12 23.6c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8c1.9 3.9 5.8 6.9 10.4 6.9z" />
  </svg>
);

// ============================================================================
// DADOS INICIAIS (TORNEIOS, DECKS E PERFIL)
// ============================================================================
const INITIAL_DECKS = [
  {
    id: 'deck_1',
    name: 'Tempestade de Artefatos',
    commander: 'Urza, Lord High Artificer',
    partner: '',
    ownerName: 'Mike',
    colors: ['U'],
    theme: 'U',
    bracket: 4,
    link: 'https://www.moxfield.com',
    wins: 3,
    seconds: 2,
    games: 7,
    points: 11
  },
  {
    id: 'deck_2',
    name: 'Fúria dos Elfos de Llanowar',
    commander: 'Lathril, Blade of the Elves',
    partner: '',
    ownerName: 'Stefan',
    colors: ['B', 'G'],
    theme: 'G',
    bracket: 3,
    link: 'https://www.moxfield.com',
    wins: 4,
    seconds: 1,
    games: 7,
    points: 13
  },
  {
    id: 'deck_3',
    name: 'Anjos de Serra & Proteção',
    commander: 'Giada, Font of Hope',
    partner: '',
    ownerName: 'David',
    colors: ['W'],
    theme: 'W',
    bracket: 2,
    link: '',
    wins: 1,
    seconds: 2,
    games: 6,
    points: 5
  },
  {
    id: 'deck_4',
    name: 'Dragões de Tarkir',
    commander: 'Miirym, Sentinel Wyrm',
    partner: '',
    ownerName: 'Dan',
    colors: ['U', 'R', 'G'],
    theme: 'R',
    bracket: 3,
    link: 'https://archidekt.com',
    wins: 2,
    seconds: 3,
    games: 7,
    points: 9
  }
];

const INITIAL_TOURNAMENTS = {
  'LIGA-NOV': {
    code: 'LIGA-NOV',
    name: 'Torneio Mensal — Novembro',
    format: 'Commander (EDH)',
    startingLife: 40,
    createdAt: '01/11/2026',
    members: ['Mike', 'Stefan', 'David', 'Dan'],
    standings: {
      'Stefan': { name: 'Stefan', points: 7, wins: 2, seconds: 1, games: 3, commanderDamageDealt: 34, eliminations: 5 },
      'Mike': { name: 'Mike', points: 4, wins: 1, seconds: 1, games: 3, commanderDamageDealt: 27, eliminations: 4 },
      'Dan': { name: 'Dan', points: 1, wins: 0, seconds: 1, games: 3, commanderDamageDealt: 19, eliminations: 1 },
      'David': { name: 'David', points: 0, wins: 0, seconds: 0, games: 3, commanderDamageDealt: 11, eliminations: 0 }
    },
    events: [
      {
        id: 'evt_1',
        title: 'Rodada Mensal #4 — Valendo a Liderança',
        date: '2026-12-05',
        time: '19:30',
        location: 'Casa do Mike',
        createdBy: 'Mike',
        rsvps: {
          'Mike': 'going',
          'Stefan': 'going',
          'Dan': 'going',
          'David': 'maybe'
        }
      }
    ],
    history: [
      {
        id: 'm3',
        matchNumber: 3,
        date: 'Ontem, 21:45',
        duration: '58 min',
        totalPlayers: 4,
        rankings: [
          { rank: 1, name: 'Stefan', deckId: 'deck_2', deckName: 'Fúria dos Elfos de Llanowar', commander: 'Lathril, Blade of the Elves', colors: ['B', 'G'], points: 3, reason: 'Último sobrevivente' },
          { rank: 2, name: 'Mike', deckId: 'deck_1', deckName: 'Tempestade de Artefatos', commander: 'Urza, Lord High Artificer', colors: ['U'], points: 1, reason: 'Dano de Comandante (21)' },
          { rank: 3, name: 'Dan', deckId: 'deck_4', deckName: 'Dragões de Tarkir', commander: 'Miirym, Sentinel Wyrm', colors: ['U', 'R', 'G'], points: 0, reason: 'Vida zerada (≤ 0)' },
          { rank: 4, name: 'David', deckId: 'deck_3', deckName: 'Anjos de Serra & Proteção', commander: 'Giada, Font of Hope', colors: ['W'], points: 0, reason: 'Marcadores de Veneno (10)' }
        ]
      }
    ],
    activeMatch: null
  }
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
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

  const [syncStatus, setSyncStatus] = useState('local');
  const [activeTab, setActiveTab] = useState('tournaments');

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('mtg_liga_profile');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      name: 'Mike',
      email: '',
      photoURL: '',
      title: 'Arquimago de Tolaria',
      favoriteTheme: 'U',
      signatureCommander: 'Urza, Lord High Artificer',
      monthlyTrophies: 2
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem('mtg_liga_profile', JSON.stringify(profile));
    } catch {}
  }, [profile]);

  const [tournaments, setTournaments] = useState(INITIAL_TOURNAMENTS);
  const [activeTournamentCode, setActiveTournamentCode] = useState('LIGA-NOV');
  const [decks, setDecks] = useState(INITIAL_DECKS);

  const [subTabTournament, setSubTabTournament] = useState('overview');
  const [showMatchSetupModal, setShowMatchSetupModal] = useState(false);
  const [showCreateTournamentModal, setShowCreateTournamentModal] = useState(false);
  const [showJoinTournamentModal, setShowJoinTournamentModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [eventForm, setEventForm] = useState({
    title: 'Sessão Mensal de Commander',
    date: '2026-12-12',
    time: '20:00',
    location: 'Casa do Mike'
  });

  const [matchLineup, setMatchLineup] = useState([
    { playerName: 'Mike', deckId: 'deck_1', enabled: true },
    { playerName: 'Stefan', deckId: 'deck_2', enabled: true },
    { playerName: 'David', deckId: 'deck_3', enabled: true },
    { playerName: 'Dan', deckId: 'deck_4', enabled: true }
  ]);
  const [newGuestName, setNewGuestName] = useState('');

  const [createTourneyForm, setCreateTourneyForm] = useState({
    name: 'Torneio Mensal — Dezembro',
    startingLife: 40,
    members: ['Mike', 'Stefan', 'David', 'Dan']
  });
  const [newMemberInput, setNewMemberInput] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinError, setJoinError] = useState('');

  const [showDeckModal, setShowDeckModal] = useState(false);
  const [editingDeckId, setEditingDeckId] = useState(null);
  const [deckFilterOwner, setDeckFilterOwner] = useState('ALL');
  const [deckForm, setDeckForm] = useState({
    name: '',
    commander: '',
    partner: '',
    ownerName: profile.name || 'Mike',
    colors: ['U'],
    theme: 'U',
    bracket: 3,
    link: ''
  });

  const [statsScope, setStatsScope] = useState('current');

  const [counterViewMode, setCounterViewMode] = useState('table');
  const [myCounterPlayerId, setMyCounterPlayerId] = useState('p1');
  const [selectedCounterPlayerId, setSelectedCounterPlayerId] = useState(null);
  const [counterModal, setCounterModal] = useState(null);
  const [diceResult, setDiceResult] = useState(null);
  const [isRolling, setIsRolling] = useState(false);
  const [lifeDeltas, setLifeDeltas] = useState({});
  const deltaTimersRef = useRef({});

  const currentTournament = tournaments[activeTournamentCode] || Object.values(tournaments)[0];
  const activeMatch = currentTournament?.activeMatch || null;

  // ==========================================================================
  // AUTENTICAÇÃO GOOGLE E SINCRONIZAÇÃO FIREBASE
  // ==========================================================================
  useEffect(() => {
    const initTokenAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        }
      } catch (err) {
        console.warn(err);
      }
    };
    initTokenAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setSyncStatus('synced');
        if (!currentUser.isAnonymous && currentUser.displayName) {
          const firstName = currentUser.displayName.split(' ')[0];
          setProfile((prev) => ({
            ...prev,
            name: firstName,
            email: currentUser.email || prev.email,
            photoURL: currentUser.photoURL || prev.photoURL
          }));
          setIsAuthenticated(true);
          try {
            localStorage.setItem('mtg_liga_logged_in', 'true');
          } catch {}
        }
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
        name: firstName,
        email: googleUser.email || '',
        photoURL: googleUser.photoURL || ''
      }));
      setIsAuthenticated(true);
      try {
        localStorage.setItem('mtg_liga_logged_in', 'true');
      } catch {}
    } catch (err) {
      if (firebaseConfig.apiKey === 'demo') {
        setAuthError('O Firebase ainda está no modo "demo". Cole suas chaves do Firebase no topo do App.jsx e ative o Login com Google no console do Firebase — ou entre pelo acesso rápido abaixo!');
      } else if (err.code === 'auth/popup-closed-by-user') {
        setAuthError('A janela de login do Google foi fechada antes de concluir.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setAuthError('Ative o provedor "Google" em Authentication > Sign-in method no painel do Firebase.');
      } else {
        setAuthError(`Não foi possível entrar com Google (${err.code || 'erro de rede'}). Tente novamente ou use o acesso rápido abaixo.`);
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleQuickNameLogin = async (e) => {
    e.preventDefault();
    const chosenName = quickNameInput.trim();
    if (!chosenName) return;

    setProfile((prev) => ({
      ...prev,
      name: chosenName,
      photoURL: ''
    }));
    setIsAuthenticated(true);
    try {
      localStorage.setItem('mtg_liga_logged_in', 'true');
    } catch {}

    try {
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }
    } catch {}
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

  useEffect(() => {
    if (!user || !activeTournamentCode) return;

    setSyncStatus('connecting');
    const tourneyRef = doc(db, 'artifacts', appId, 'public', 'data', 'tournaments', activeTournamentCode);

    const unsubscribe = onSnapshot(
      tourneyRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const cloudData = snapshot.data();
          setTournaments((prev) => ({
            ...prev,
            [activeTournamentCode]: cloudData
          }));
        }
        setSyncStatus('synced');
      },
      () => {
        setSyncStatus('local');
      }
    );

    return () => unsubscribe();
  }, [user, activeTournamentCode]);

  const updateCurrentTournament = async (updaterFn) => {
    if (!currentTournament) return;
    const code = currentTournament.code;
    const updatedTourney = updaterFn(currentTournament);

    setTournaments((prev) => ({
      ...prev,
      [code]: updatedTourney
    }));

    if (user) {
      try {
        const tourneyRef = doc(db, 'artifacts', appId, 'public', 'data', 'tournaments', code);
        await setDoc(tourneyRef, updatedTourney, { merge: true });
      } catch (err) {
        console.warn("Falha ao salvar torneio na nuvem:", err);
      }
    }
  };

  // ==========================================================================
  // TELA DE LOGIN (GOOGLE + ACESSO RÁPIDO)
  // ==========================================================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-[100dvh] bg-[#0B0D12] text-zinc-100 flex flex-col items-center justify-center p-4 font-sans relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-60"
          style={{
            backgroundImage: 'radial-gradient(circle at 25% 20%, rgba(245, 158, 11, 0.16), transparent 50%), radial-gradient(circle at 80% 80%, rgba(14, 165, 233, 0.16), transparent 55%)'
          }}
        />

        <div className="relative z-10 w-full max-w-md bg-[#141821] border border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/25 via-sky-500/20 to-purple-500/25 border border-amber-400/50 flex items-center justify-center mx-auto shadow-lg">
              <PlaneswalkerSparkIcon className="w-9 h-9 text-amber-400" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">MTG Commander Liga</h1>
            <p className="text-xs text-zinc-400">
              Contador estilo Lifetap, ranking mensal automático e agenda do seu grupo de Magic.
            </p>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleGoogleLogin}
              disabled={authLoading}
              className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-zinc-100 active:scale-[0.99] text-zinc-900 font-black text-sm flex items-center justify-center gap-3 shadow-lg transition-all disabled:opacity-60"
            >
              {authLoading ? (
                <RefreshCw className="w-5 h-5 animate-spin text-zinc-700" />
              ) : (
                <GoogleLogoIcon className="w-5 h-5" />
              )}
              <span>{authLoading ? 'Conectando ao Google...' : 'Continuar com o Google'}</span>
            </button>

            {authError && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-200 text-xs leading-relaxed">
                {authError}
              </div>
            )}
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-zinc-800 w-full" />
            <span className="bg-[#141821] px-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500 shrink-0">
              ou entre com seu nome
            </span>
            <div className="border-t border-zinc-800 w-full" />
          </div>

          <form onSubmit={handleQuickNameLogin} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-zinc-400 mb-1.5">
                Como você quer ser chamado na mesa?
              </label>
              <input
                type="text"
                placeholder="Ex: João, Pedro, Lucas..."
                value={quickNameInput}
                onChange={(e) => setQuickNameInput(e.target.value)}
                className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3.5 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-400"
              />
            </div>
            <button
              type="submit"
              disabled={!quickNameInput.trim()}
              className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-white text-xs font-black transition-colors"
            >
              Entrar na Liga sem Google
            </button>
          </form>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Seu nome e foto ficam salvos automaticamente no aparelho</span>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // INICIAR PARTIDA
  // ==========================================================================
  const handleStartMatch = () => {
    const activeSlots = matchLineup.filter(m => m.enabled && m.playerName.trim());
    if (activeSlots.length < 2 || !currentTournament) return;

    const startingLife = currentTournament.startingLife || 40;
    const playerIds = activeSlots.map((_, idx) => `p${idx + 1}`);

    const players = activeSlots.map((slot, idx) => {
      const deck = decks.find(d => d.id === slot.deckId);
      const cmdMap = {};
      playerIds.forEach(id => { cmdMap[id] = 0; });

      return {
        id: `p${idx + 1}`,
        name: slot.playerName.trim(),
        deckId: deck?.id || '',
        deckName: deck?.name || 'Deck Livre',
        commander: deck?.commander || 'Comandante',
        colors: deck?.colors || ['C'],
        theme: deck?.theme || MANA_COLORS[idx % MANA_COLORS.length].id,
        life: startingLife,
        poison: 0,
        energy: 0,
        experience: 0,
        commanderTax: 0,
        commanderDamage: cmdMap,
        eliminated: false,
        eliminationOrder: null,
        eliminationReason: null
      };
    });

    const newMatch = {
      id: `active_${Date.now()}`,
      matchNumber: (currentTournament.history?.length || 0) + 1,
      startingLife,
      startedAt: Date.now(),
      monarchId: null,
      initiativeId: null,
      finished: false,
      summary: null,
      players
    };

    const meOnTable = players.find(p => p.name.toLowerCase() === profile.name.toLowerCase());
    setMyCounterPlayerId(meOnTable ? meOnTable.id : players[0].id);
    setShowMatchSetupModal(false);
    setCounterModal(null);

    updateCurrentTournament((prev) => ({
      ...prev,
      activeMatch: newMatch
    }));
  };

  // ==========================================================================
  // MOTOR DE REGRAS & PONTUAÇÃO AUTOMÁTICA (1º = 3 PTS | 2º = 1 PT | 3º+ = 0)
  // ==========================================================================
  const evaluateActiveMatchState = (draftTournament) => {
    const match = draftTournament.activeMatch;
    if (!match) return draftTournament;

    const players = match.players.map(p => ({ ...p }));
    const totalPlayers = players.length;
    let maxOrder = players.reduce((max, p) => Math.max(max, p.eliminationOrder || 0), 0);

    players.forEach((p) => {
      if (p.eliminated) return;

      let reason = null;
      if (p.life <= 0) {
        reason = 'Vida zerada (≤ 0)';
      } else if (p.poison >= 10) {
        reason = 'Marcadores de Veneno (≥ 10)';
      } else {
        const lethalCmd = Object.entries(p.commanderDamage || {}).find(
          ([sourceId, dmg]) => sourceId !== p.id && dmg >= 21
        );
        if (lethalCmd) {
          const attacker = players.find(pl => pl.id === lethalCmd[0]);
          reason = `21+ Dano de Comandante (${attacker ? attacker.name : 'Oponente'})`;
        }
      }

      if (reason) {
        maxOrder += 1;
        p.eliminated = true;
        p.eliminationOrder = maxOrder;
        p.eliminationReason = reason;
      }
    });

    const survivors = players.filter(p => !p.eliminated);

    if (survivors.length <= 1 && totalPlayers >= 2 && !match.finished) {
      const winner = survivors[0] || null;
      const rankings = [];

      if (winner) {
        rankings.push({
          rank: 1,
          playerId: winner.id,
          name: winner.name,
          deckId: winner.deckId,
          deckName: winner.deckName,
          commander: winner.commander,
          colors: winner.colors,
          points: 3,
          reason: 'Último sobrevivente na mesa'
        });
      }

      const eliminatedSorted = players
        .filter(p => p.eliminated)
        .sort((a, b) => (b.eliminationOrder || 0) - (a.eliminationOrder || 0));

      eliminatedSorted.forEach((p, idx) => {
        const rank = (winner ? 2 : 1) + idx;
        const points = rank === 1 ? 3 : rank === 2 ? 1 : 0;
        rankings.push({
          rank,
          playerId: p.id,
          name: p.name,
          deckId: p.deckId,
          deckName: p.deckName,
          commander: p.commander,
          colors: p.colors,
          points,
          reason: p.eliminationReason || 'Eliminado'
        });
      });

      const cmdDealtMap = {};
      players.forEach(target => {
        Object.entries(target.commanderDamage || {}).forEach(([attackerId, dmg]) => {
          if (attackerId !== target.id && dmg > 0) {
            const attacker = players.find(pl => pl.id === attackerId);
            if (attacker) {
              cmdDealtMap[attacker.name] = (cmdDealtMap[attacker.name] || 0) + dmg;
            }
          }
        });
      });

      const nextStandings = { ...(draftTournament.standings || {}) };
      rankings.forEach((r) => {
        const current = nextStandings[r.name] || {
          name: r.name,
          points: 0,
          wins: 0,
          seconds: 0,
          games: 0,
          commanderDamageDealt: 0,
          eliminations: 0
        };
        nextStandings[r.name] = {
          ...current,
          points: current.points + r.points,
          wins: current.wins + (r.rank === 1 ? 1 : 0),
          seconds: current.seconds + (r.rank === 2 ? 1 : 0),
          games: current.games + 1,
          commanderDamageDealt: (current.commanderDamageDealt || 0) + (cmdDealtMap[r.name] || 0),
          eliminations: (current.eliminations || 0) + (r.rank === 1 ? totalPlayers - 1 : 0)
        };
      });

      setDecks((prevDecks) =>
        prevDecks.map((d) => {
          const participated = rankings.find(r => r.deckId === d.id);
          if (!participated) return d;
          return {
            ...d,
            games: (d.games || 0) + 1,
            wins: (d.wins || 0) + (participated.rank === 1 ? 1 : 0),
            seconds: (d.seconds || 0) + (participated.rank === 2 ? 1 : 0),
            points: (d.points || 0) + participated.points
          };
        })
      );

      const elapsedMins = Math.max(1, Math.round((Date.now() - (match.startedAt || Date.now())) / 60000));
      const now = new Date();
      const dateStr = `Hoje, ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;

      const matchRecord = {
        id: `match_${Date.now()}`,
        matchNumber: match.matchNumber || 1,
        date: dateStr,
        duration: `${elapsedMins} min`,
        totalPlayers,
        rankings
      };

      setCounterModal('matchResult');

      return {
        ...draftTournament,
        standings: nextStandings,
        history: [matchRecord, ...(draftTournament.history || [])],
        activeMatch: {
          ...match,
          players,
          finished: true,
          summary: matchRecord
        }
      };
    }

    return {
      ...draftTournament,
      activeMatch: {
        ...match,
        players
      }
    };
  };

  // ==========================================================================
  // CONTROLES DE VIDA E MARCADORES
  // ==========================================================================
  const registerLifeDeltaFeedback = (playerId, amount) => {
    setLifeDeltas((prev) => ({
      ...prev,
      [playerId]: (prev[playerId] || 0) + amount
    }));
    if (deltaTimersRef.current[playerId]) {
      clearTimeout(deltaTimersRef.current[playerId]);
    }
    deltaTimersRef.current[playerId] = setTimeout(() => {
      setLifeDeltas((prev) => {
        const copy = { ...prev };
        delete copy[playerId];
        return copy;
      });
    }, 1600);
  };

  const changeLife = (playerId, delta) => {
    registerLifeDeltaFeedback(playerId, delta);
    updateCurrentTournament((prev) => {
      if (!prev.activeMatch || prev.activeMatch.finished) return prev;
      const updatedPlayers = prev.activeMatch.players.map((p) =>
        p.id === playerId ? { ...p, life: p.life + delta } : p
      );
      return evaluateActiveMatchState({
        ...prev,
        activeMatch: { ...prev.activeMatch, players: updatedPlayers }
      });
    });
  };

  const changeCommanderDamage = (targetPlayerId, sourcePlayerId, delta) => {
    if (targetPlayerId === sourcePlayerId) return;
    updateCurrentTournament((prev) => {
      if (!prev.activeMatch || prev.activeMatch.finished) return prev;
      const updatedPlayers = prev.activeMatch.players.map((p) => {
        if (p.id !== targetPlayerId) return p;
        const currentDmg = p.commanderDamage?.[sourcePlayerId] || 0;
        const nextDmg = Math.max(0, currentDmg + delta);
        const actualDiff = nextDmg - currentDmg;
        if (actualDiff !== 0) registerLifeDeltaFeedback(targetPlayerId, -actualDiff);
        return {
          ...p,
          life: p.life - actualDiff,
          commanderDamage: {
            ...(p.commanderDamage || {}),
            [sourcePlayerId]: nextDmg
          }
        };
      });
      return evaluateActiveMatchState({
        ...prev,
        activeMatch: { ...prev.activeMatch, players: updatedPlayers }
      });
    });
  };

  const changeCounter = (playerId, field, delta) => {
    updateCurrentTournament((prev) => {
      if (!prev.activeMatch || prev.activeMatch.finished) return prev;
      const updatedPlayers = prev.activeMatch.players.map((p) => {
        if (p.id !== playerId) return p;
        return { ...p, [field]: Math.max(0, (p[field] || 0) + delta) };
      });
      return evaluateActiveMatchState({
        ...prev,
        activeMatch: { ...prev.activeMatch, players: updatedPlayers }
      });
    });
  };

  const toggleStatusBadge = (playerId, statusKey) => {
    updateCurrentTournament((prev) => {
      if (!prev.activeMatch) return prev;
      return {
        ...prev,
        activeMatch: {
          ...prev.activeMatch,
          [statusKey]: prev.activeMatch[statusKey] === playerId ? null : playerId
        }
      };
    });
  };

  const changePlayerTheme = (playerId, themeKey) => {
    updateCurrentTournament((prev) => {
      if (!prev.activeMatch) return prev;
      return {
        ...prev,
        activeMatch: {
          ...prev.activeMatch,
          players: prev.activeMatch.players.map(p => p.id === playerId ? { ...p, theme: themeKey } : p)
        }
      };
    });
  };

  const toggleManualElimination = (playerId, reason = 'Concedeu / Vitória Alternativa') => {
    updateCurrentTournament((prev) => {
      if (!prev.activeMatch || prev.activeMatch.finished) return prev;
      let maxOrder = prev.activeMatch.players.reduce((max, p) => Math.max(max, p.eliminationOrder || 0), 0);
      const updatedPlayers = prev.activeMatch.players.map((p) => {
        if (p.id !== playerId) return p;
        if (p.eliminated) {
          return { ...p, eliminated: false, eliminationOrder: null, eliminationReason: null };
        } else {
          maxOrder += 1;
          return { ...p, eliminated: true, eliminationOrder: maxOrder, eliminationReason: reason };
        }
      });
      return evaluateActiveMatchState({
        ...prev,
        activeMatch: { ...prev.activeMatch, players: updatedPlayers }
      });
    });
  };

  const resetCurrentActiveMatch = () => {
    updateCurrentTournament((prev) => {
      if (!prev.activeMatch) return prev;
      const startingLife = prev.activeMatch.startingLife || 40;
      const resetPlayers = prev.activeMatch.players.map((p) => {
        const cmdMap = {};
        prev.activeMatch.players.forEach(other => { cmdMap[other.id] = 0; });
        return {
          ...p,
          life: startingLife,
          poison: 0,
          energy: 0,
          experience: 0,
          commanderTax: 0,
          commanderDamage: cmdMap,
          eliminated: false,
          eliminationOrder: null,
          eliminationReason: null
        };
      });
      return {
        ...prev,
        activeMatch: {
          ...prev.activeMatch,
          monarchId: null,
          initiativeId: null,
          finished: false,
          summary: null,
          players: resetPlayers
        }
      };
    });
    setCounterModal(null);
  };

  const closeActiveMatchToLobby = () => {
    updateCurrentTournament((prev) => ({
      ...prev,
      activeMatch: null
    }));
    setCounterModal(null);
    setSubTabTournament('overview');
  };

  // ==========================================================================
  // TORNEIOS (CRIAR / ENTRAR) & AGENDA
  // ==========================================================================
  const handleCreateTournament = async () => {
    const validMembers = createTourneyForm.members.map(m => m.trim()).filter(Boolean);
    if (!createTourneyForm.name.trim() || validMembers.length < 2) return;

    const code = `MTG-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const initialStandings = {};
    validMembers.forEach(m => {
      initialStandings[m] = {
        name: m,
        points: 0,
        wins: 0,
        seconds: 0,
        games: 0,
        commanderDamageDealt: 0,
        eliminations: 0
      };
    });

    const newTourney = {
      code,
      name: createTourneyForm.name.trim(),
      format: 'Commander (EDH)',
      startingLife: createTourneyForm.startingLife,
      createdAt: new Date().toLocaleDateString('pt-BR'),
      members: validMembers,
      standings: initialStandings,
      events: [],
      history: [],
      activeMatch: null
    };

    setTournaments((prev) => ({ ...prev, [code]: newTourney }));
    setActiveTournamentCode(code);
    setShowCreateTournamentModal(false);

    if (user) {
      try {
        const ref = doc(db, 'artifacts', appId, 'public', 'data', 'tournaments', code);
        await setDoc(ref, newTourney);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleJoinTournament = async () => {
    setJoinError('');
    const code = joinCodeInput.trim().toUpperCase();
    if (!code) {
      setJoinError('Digite o código do torneio.');
      return;
    }

    if (tournaments[code]) {
      setActiveTournamentCode(code);
      setShowJoinTournamentModal(false);
      setJoinCodeInput('');
      return;
    }

    if (!user) {
      setJoinError('Conectando ao servidor, tente novamente em instantes.');
      return;
    }

    try {
      const ref = doc(db, 'artifacts', appId, 'public', 'data', 'tournaments', code);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        setJoinError(`Torneio "${code}" não encontrado.`);
        return;
      }
      const data = snap.data();
      setTournaments((prev) => ({ ...prev, [code]: data }));
      setActiveTournamentCode(code);
      setShowJoinTournamentModal(false);
      setJoinCodeInput('');
    } catch (err) {
      setJoinError('Erro ao buscar torneio.');
    }
  };

  const handleCreateEvent = () => {
    if (!eventForm.title.trim() || !eventForm.date || !eventForm.time) return;

    const newEvent = {
      id: `evt_${Date.now()}`,
      title: eventForm.title.trim(),
      date: eventForm.date,
      time: eventForm.time,
      location: eventForm.location.trim() || 'Local a definir',
      createdBy: profile.name,
      rsvps: {
        [profile.name]: 'going'
      }
    };

    updateCurrentTournament((prev) => ({
      ...prev,
      events: [newEvent, ...(prev.events || [])]
    }));

    setShowEventModal(false);
  };

  const handleRsvpChange = (eventId, status) => {
    updateCurrentTournament((prev) => ({
      ...prev,
      events: (prev.events || []).map((ev) => {
        if (ev.id !== eventId) return ev;
        return {
          ...ev,
          rsvps: {
            ...(ev.rsvps || {}),
            [profile.name]: status
          }
        };
      })
    }));
  };

  const handleDeleteEvent = (eventId) => {
    updateCurrentTournament((prev) => ({
      ...prev,
      events: (prev.events || []).filter((ev) => ev.id !== eventId)
    }));
  };

  // ==========================================================================
  // CRUD DE DECKS
  // ==========================================================================
  const openNewDeckModal = () => {
    setEditingDeckId(null);
    setDeckForm({
      name: '',
      commander: '',
      partner: '',
      ownerName: profile.name,
      colors: [profile.favoriteTheme || 'U'],
      theme: profile.favoriteTheme || 'U',
      bracket: 3,
      link: ''
    });
    setShowDeckModal(true);
  };

  const openEditDeckModal = (deck) => {
    setEditingDeckId(deck.id);
    setDeckForm({
      name: deck.name,
      commander: deck.commander,
      partner: deck.partner || '',
      ownerName: deck.ownerName,
      colors: deck.colors || ['C'],
      theme: deck.theme || 'C',
      bracket: deck.bracket || 3,
      link: deck.link || ''
    });
    setShowDeckModal(true);
  };

  const handleSaveDeck = () => {
    if (!deckForm.name.trim() || !deckForm.commander.trim()) return;
    const normalizedColors = deckForm.colors.length > 0 ? deckForm.colors : ['C'];

    if (editingDeckId) {
      setDecks((prev) =>
        prev.map((d) =>
          d.id === editingDeckId
            ? { ...d, ...deckForm, colors: normalizedColors }
            : d
        )
      );
    } else {
      const newDeck = {
        id: `deck_${Date.now()}`,
        ...deckForm,
        colors: normalizedColors,
        wins: 0,
        seconds: 0,
        games: 0,
        points: 0
      };
      setDecks((prev) => [newDeck, ...prev]);
    }
    setShowDeckModal(false);
  };

  const handleDeleteDeck = (deckId) => {
    setDecks((prev) => prev.filter(d => d.id !== deckId));
  };

  const toggleDeckColor = (colorId) => {
    setDeckForm((prev) => {
      let nextColors;
      if (colorId === 'C') {
        nextColors = ['C'];
      } else {
        const withoutC = prev.colors.filter(c => c !== 'C');
        if (withoutC.includes(colorId)) {
          nextColors = withoutC.filter(c => c !== colorId);
        } else {
          nextColors = [...withoutC, colorId];
        }
      }
      return {
        ...prev,
        colors: nextColors,
        theme: nextColors[0] || 'C'
      };
    });
  };

  // ==========================================================================
  // DADOS & SORTEIO
  // ==========================================================================
  const rollDice = (sides) => {
    setIsRolling(true);
    setDiceResult(null);
    setTimeout(() => {
      const value = Math.floor(Math.random() * sides) + 1;
      setDiceResult({ type: `D${sides}`, value });
      setIsRolling(false);
    }, 400);
  };

  const pickRandomStarter = () => {
    if (!activeMatch) return;
    setIsRolling(true);
    setDiceResult(null);
    setTimeout(() => {
      const alive = activeMatch.players.filter(p => !p.eliminated);
      const chosen = alive[Math.floor(Math.random() * alive.length)];
      setDiceResult({ type: 'Começa o Jogo', value: chosen?.name || 'Jogador 1' });
      setIsRolling(false);
    }, 450);
  };

  // ==========================================================================
  // ESTATÍSTICAS E CLASSIFICAÇÃO
  // ==========================================================================
  const sortedTournamentStandings = useMemo(() => {
    const list = Object.values(currentTournament?.standings || {});
    return list.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.wins !== a.wins) return b.wins - a.wins;
      return b.seconds - a.seconds;
    });
  }, [currentTournament]);

  const analyticsData = useMemo(() => {
    const sourceTournaments = statsScope === 'current'
      ? [currentTournament]
      : Object.values(tournaments);

    const playerAgg = {};
    const colorWins = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 };
    let totalMatchesCount = 0;

    sourceTournaments.forEach((t) => {
      if (!t) return;
      Object.values(t.standings || {}).forEach((st) => {
        if (!playerAgg[st.name]) {
          playerAgg[st.name] = {
            name: st.name,
            points: 0,
            wins: 0,
            seconds: 0,
            games: 0,
            commanderDamageDealt: 0,
            eliminations: 0
          };
        }
        playerAgg[st.name].points += st.points || 0;
        playerAgg[st.name].wins += st.wins || 0;
        playerAgg[st.name].seconds += st.seconds || 0;
        playerAgg[st.name].games += st.games || 0;
        playerAgg[st.name].commanderDamageDealt += st.commanderDamageDealt || 0;
        playerAgg[st.name].eliminations += st.eliminations || 0;
      });

      (t.history || []).forEach((m) => {
        totalMatchesCount += 1;
        const winner = m.rankings?.find(r => r.rank === 1);
        if (winner && winner.colors) {
          winner.colors.forEach(c => {
            if (colorWins[c] !== undefined) colorWins[c] += 1;
          });
        }
      });
    });

    const playersList = Object.values(playerAgg).map(p => ({
      ...p,
      winrate: p.games > 0 ? Math.round((p.wins / p.games) * 100) : 0
    }));

    return {
      totalMatchesCount,
      playersList: playersList.sort((a, b) => b.points - a.points),
      bestWinratePlayer: [...playersList].sort((a, b) => b.winrate - a.winrate || b.wins - a.wins)[0] || null,
      secondPlaceKing: [...playersList].sort((a, b) => b.seconds - a.seconds)[0] || null,
      topCommanderSlayer: [...playersList].sort((a, b) => b.commanderDamageDealt - a.commanderDamageDealt)[0] || null,
      mostLethalDeck: [...decks].sort((a, b) => b.wins - a.wins || b.points - a.points)[0] || null,
      colorWins
    };
  }, [statsScope, currentTournament, tournaments, decks]);

  const careerStats = useMemo(() => {
    let points = 0, wins = 0, seconds = 0, games = 0;
    Object.values(tournaments).forEach((t) => {
      const me = t.standings?.[profile.name];
      if (me) {
        points += me.points || 0;
        wins += me.wins || 0;
        seconds += me.seconds || 0;
        games += me.games || 0;
      }
    });
    return {
      points,
      wins,
      seconds,
      games,
      winrate: games > 0 ? Math.round((wins / games) * 100) : 0
    };
  }, [tournaments, profile.name]);

  // ==========================================================================
  // RENDERIZAÇÃO DO QUADRANTE DE VIDA (ESTILO LIFETAP)
  // ==========================================================================
  const getTableQuadrantConfig = (index, total) => {
    if (total === 2) return index === 0 ? { rotation: 'rotate-180' } : { rotation: 'rotate-0' };
    if (total === 3) {
      if (index === 0) return { rotation: 'rotate-90' };
      if (index === 1) return { rotation: '-rotate-90' };
      return { rotation: 'rotate-0' };
    }
    return { rotation: index % 2 === 0 ? 'rotate-90' : '-rotate-90' };
  };

  const renderLifetapCard = (player, index, isSharedTable) => {
    const theme = MANA_THEMES[player.theme] || MANA_THEMES.C;
    const isMonarch = activeMatch?.monarchId === player.id;
    const isInitiative = activeMatch?.initiativeId === player.id;
    const delta = lifeDeltas[player.id];
    const { rotation } = isSharedTable
      ? getTableQuadrantConfig(index, activeMatch.players.length)
      : { rotation: 'rotate-0' };

    return (
      <div
        key={player.id}
        className={`relative overflow-hidden rounded-2xl border ${theme.border} bg-gradient-to-br ${theme.bg} select-none shadow-2xl transition-all duration-300 flex flex-col justify-between`}
      >
        <div className="absolute inset-0 pointer-events-none opacity-85" style={{ backgroundImage: theme.artPattern }} />
        <div className={`absolute inset-0 ${theme.darkOverlay} pointer-events-none`} />

        {player.eliminated && (
          <div className="absolute inset-0 z-30 bg-black/85 backdrop-blur-xs flex flex-col items-center justify-center p-3 text-center">
            <Skull className="w-9 h-9 text-red-500 mb-1 animate-pulse" />
            <span className="text-white font-black uppercase tracking-wider text-xs sm:text-sm">
              Eliminado ({player.eliminationOrder}º)
            </span>
            <span className="text-[11px] text-zinc-300 mt-0.5 max-w-[170px]">{player.eliminationReason}</span>
            {!activeMatch.finished && (
              <button
                onClick={(e) => { e.stopPropagation(); toggleManualElimination(player.id); }}
                className="mt-2.5 px-3 py-1 rounded-full bg-zinc-800 hover:bg-zinc-700 text-[11px] text-zinc-200 border border-zinc-600"
              >
                Desfazer
              </button>
            )}
          </div>
        )}

        <button
          onClick={() => changeLife(player.id, -1)}
          className="absolute inset-y-0 left-0 w-1/2 z-10 active:bg-red-500/20 transition-colors flex items-center justify-start pl-3.5"
        >
          <span className="text-white/45 font-bold text-2xl pointer-events-none">−</span>
        </button>
        <button
          onClick={() => changeLife(player.id, 1)}
          className="absolute inset-y-0 right-0 w-1/2 z-10 active:bg-emerald-500/20 transition-colors flex items-center justify-end pr-3.5"
        >
          <span className="text-white/45 font-bold text-2xl pointer-events-none">+</span>
        </button>

        <div className={`relative z-20 w-full h-full flex flex-col items-center justify-between p-2.5 pointer-events-none ${isSharedTable ? rotation : ''}`}>
          <div className="flex flex-col items-center gap-0.5 pointer-events-auto">
            <button
              onClick={() => { setSelectedCounterPlayerId(player.id); setCounterModal('playerDetail'); }}
              className="px-3 py-1 rounded-full bg-black/75 hover:bg-black/90 border border-white/15 text-white text-xs sm:text-sm font-bold tracking-wide flex items-center gap-1.5 shadow-lg backdrop-blur-md active:scale-95 transition-transform"
            >
              {isMonarch && <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />}
              {isInitiative && <InitiativeTorchIcon className="w-3.5 h-3.5 text-orange-400" />}
              <span className="truncate max-w-[100px]">{player.name}</span>
            </button>
            <span className="text-[10px] text-white/75 font-medium truncate max-w-[130px] drop-shadow">
              {player.commander}
            </span>
          </div>

          <div className="relative flex items-center justify-center my-auto">
            <span
              className="font-black text-white tracking-tighter drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)]"
              style={{ fontSize: isSharedTable ? 'clamp(2.75rem, 6.5vw, 4.4rem)' : '5.2rem', lineHeight: 1 }}
            >
              {player.life}
            </span>
            {delta !== undefined && delta !== 0 && (
              <span className={`absolute -top-5 -right-7 px-1.5 py-0.5 rounded-md text-xs font-black shadow-md ${delta > 0 ? 'bg-emerald-500 text-zinc-950' : 'bg-red-500 text-white'}`}>
                {delta > 0 ? `+${delta}` : delta}
              </span>
            )}
          </div>

          <div
            onClick={() => { setSelectedCounterPlayerId(player.id); setCounterModal('playerDetail'); }}
            className="pointer-events-auto cursor-pointer bg-black/75 hover:bg-black/90 border border-white/15 rounded-xl px-2 py-1.5 flex items-center gap-2 shadow-lg backdrop-blur-md active:scale-95 transition-transform"
          >
            <div className="grid grid-cols-2 gap-0.5 bg-white/10 p-0.5 rounded-md">
              {activeMatch.players.slice(0, 4).map((sourceP) => {
                const isMe = sourceP.id === player.id;
                const dmg = player.commanderDamage?.[sourceP.id] || 0;
                const isDanger = dmg >= 15;
                return (
                  <div
                    key={sourceP.id}
                    className={`w-6 h-4 rounded-[3px] flex items-center justify-center text-[10px] font-bold leading-none ${
                      isMe ? 'bg-zinc-200 text-zinc-950 font-black' : isDanger ? 'bg-red-600 text-white' : dmg > 0 ? 'bg-amber-500/85 text-zinc-950' : 'bg-zinc-800/90 text-zinc-300'
                    }`}
                  >
                    {isMe ? 'me' : dmg}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-white">
              {player.poison > 0 && (
                <div className="flex items-center gap-0.5 text-lime-400">
                  <PhyrexianPoisonIcon className="w-3.5 h-3.5" />
                  <span>{player.poison}</span>
                </div>
              )}
              {player.energy > 0 && (
                <div className="flex items-center gap-0.5 text-cyan-300">
                  <Zap className="w-3.5 h-3.5" />
                  <span>{player.energy}</span>
                </div>
              )}
              {player.experience > 0 && (
                <div className="flex items-center gap-0.5 text-purple-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{player.experience}</span>
                </div>
              )}
              <div className="flex items-center gap-0.5 text-zinc-200">
                <CommanderTowerIcon className="w-3.5 h-3.5 text-amber-300" />
                <span>{player.commanderTax || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // MODO 1: CONTADOR DE VIDA EM TELA CHEIA (PARTIDA EM ANDAMENTO)
  // ==========================================================================
  if (activeMatch) {
    const selectedCounterPlayer = activeMatch.players.find(p => p.id === selectedCounterPlayerId) || null;
    const myCounterPlayer = activeMatch.players.find(p => p.id === myCounterPlayerId) || activeMatch.players[0];

    return (
      <div className="min-h-[100dvh] h-[100dvh] w-full bg-[#0B0D12] text-zinc-100 flex flex-col overflow-hidden font-sans">
        <header className="h-11 px-3 bg-[#141821] border-b border-zinc-800/90 flex items-center justify-between shrink-0 z-30">
          <button
            onClick={() => setCounterModal('exitConfirm')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-xs font-bold text-zinc-200"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-amber-400" />
            <span>Torneio</span>
          </button>

          <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Partida #{activeMatch.matchNumber}</span>
          </div>

          <div className="flex bg-zinc-900 p-0.5 rounded-lg border border-zinc-800">
            <button
              onClick={() => setCounterViewMode('table')}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold transition-all ${
                counterViewMode === 'table' ? 'bg-amber-500 text-zinc-950 shadow' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Mesa</span>
            </button>
            <button
              onClick={() => setCounterViewMode('phone')}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold transition-all ${
                counterViewMode === 'phone' ? 'bg-amber-500 text-zinc-950 shadow' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Celular</span>
            </button>
          </div>
        </header>

        <main className="flex-1 relative flex flex-col p-2 gap-2 overflow-hidden">
          {counterViewMode === 'table' ? (
            <div className="relative flex-1 w-full h-full flex flex-col justify-between gap-2">
              <div className={`grid gap-2 flex-1 ${activeMatch.players.length === 2 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {activeMatch.players
                  .slice(0, activeMatch.players.length === 2 ? 1 : 2)
                  .map((player, idx) => renderLifetapCard(player, idx, true))}
              </div>

              <div className="h-12 bg-[#141821]/95 border border-zinc-800 rounded-2xl px-4 flex items-center justify-between shadow-2xl shrink-0 z-20">
                <button onClick={() => setCounterModal('resetConfirm')} className="p-2 rounded-full text-zinc-300 hover:text-white hover:bg-zinc-800">
                  <RotateCcw className="w-5 h-5" />
                </button>
                <div className="w-8 h-8 rounded-full border-2 border-sky-400 text-sky-300 font-extrabold text-xs flex items-center justify-center">
                  {activeMatch.players.length}
                </div>
                <button
                  onClick={() => setCounterModal('exitConfirm')}
                  className="w-10 h-10 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-amber-500/40 text-amber-400 flex items-center justify-center shadow-lg"
                >
                  <PlaneswalkerSparkIcon className="w-5 h-5" />
                </button>
                <div className="grid grid-cols-3 gap-0.5 w-5 h-5 place-items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-200" />
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="w-1.5 h-1.5 rounded-full border border-zinc-400" />
                </div>
                <button onClick={() => setCounterModal('dice')} className="p-2 rounded-full text-zinc-300 hover:text-white hover:bg-zinc-800">
                  <Dices className="w-5 h-5" />
                </button>
              </div>

              <div className={`grid gap-2 flex-1 ${activeMatch.players.length <= 3 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {activeMatch.players
                  .slice(activeMatch.players.length === 2 ? 1 : 2)
                  .map((player, idx) => renderLifetapCard(player, idx + (activeMatch.players.length === 2 ? 1 : 2), true))}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col gap-2.5 overflow-hidden">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0">
                <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold mr-1 shrink-0">Você:</span>
                {activeMatch.players.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setMyCounterPlayerId(p.id)}
                    className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                      myCounterPlayer?.id === p.id ? 'bg-amber-500 text-zinc-950 shadow' : 'bg-[#141821] text-zinc-300 border border-zinc-800'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>

              {myCounterPlayer && <div className="flex-1 min-h-[210px]">{renderLifetapCard(myCounterPlayer, 0, false)}</div>}

              <div className="flex items-center justify-between bg-[#141821] border border-zinc-800 rounded-xl px-3 py-2 shrink-0">
                <button
                  onClick={() => { setSelectedCounterPlayerId(myCounterPlayer.id); setCounterModal('playerDetail'); }}
                  className="flex items-center gap-1.5 text-xs font-bold text-amber-400"
                >
                  <Swords className="w-4 h-4" />
                  <span>Dano Comandante / Marcadores</span>
                </button>
                <div className="flex items-center gap-2">
                  <button onClick={() => setCounterModal('dice')} className="p-1.5 rounded-lg bg-zinc-800 text-zinc-200"><Dices className="w-4 h-4" /></button>
                  <button onClick={() => setCounterModal('resetConfirm')} className="p-1.5 rounded-lg bg-zinc-800 text-zinc-200"><RotateCcw className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[38%] overflow-y-auto">
                {activeMatch.players.filter((p) => p.id !== myCounterPlayer?.id).map((opp) => {
                  const oppTheme = MANA_THEMES[opp.theme] || MANA_THEMES.C;
                  return (
                    <div key={opp.id} className={`relative rounded-xl border ${oppTheme.border} bg-gradient-to-r ${oppTheme.bg} p-2.5 flex items-center justify-between overflow-hidden`}>
                      <div className="absolute inset-0 bg-black/60 pointer-events-none" />
                      <div onClick={() => { setSelectedCounterPlayerId(opp.id); setCounterModal('playerDetail'); }} className="relative z-10 flex flex-col cursor-pointer">
                        <div className="flex items-center gap-1.5">
                          {activeMatch.monarchId === opp.id && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                          <span className="font-bold text-sm text-white">{opp.name}</span>
                          {opp.eliminated && <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-600 text-white font-bold">KO</span>}
                        </div>
                        <span className="text-[11px] text-zinc-300">Dano Cmd em você: {myCounterPlayer?.commanderDamage?.[opp.id] || 0}</span>
                      </div>
                      <div className="relative z-10 flex items-center gap-2">
                        <button onClick={() => changeLife(opp.id, -1)} className="w-8 h-8 rounded-lg bg-black/60 border border-white/15 flex items-center justify-center font-bold">-</button>
                        <span className="text-2xl font-black text-white w-10 text-center">{opp.life}</span>
                        <button onClick={() => changeLife(opp.id, 1)} className="w-8 h-8 rounded-lg bg-black/60 border border-white/15 flex items-center justify-center font-bold">+</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>

        {counterModal === 'playerDetail' && selectedCounterPlayer && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-4">
            <div className="w-full max-w-md bg-[#141821] border border-zinc-700 rounded-2xl overflow-hidden shadow-2xl">
              <div className="px-4 py-3 bg-[#0B0D12] border-b border-zinc-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-white">{selectedCounterPlayer.name}</h3>
                  <p className="text-[11px] text-amber-400">{selectedCounterPlayer.commander}</p>
                </div>
                <button onClick={() => setCounterModal(null)} className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-4 space-y-4 max-h-[78dvh] overflow-y-auto">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2 flex items-center gap-1.5">
                    <Swords className="w-3.5 h-3.5 text-amber-400" /> Dano de Comandante Recebido (21 = KO)
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {activeMatch.players.filter((p) => p.id !== selectedCounterPlayer.id).map((attacker) => {
                      const dmg = selectedCounterPlayer.commanderDamage?.[attacker.id] || 0;
                      return (
                        <div key={attacker.id} className="bg-[#0B0D12] border border-zinc-800 rounded-xl p-2.5 flex items-center justify-between">
                          <div className="truncate pr-1">
                            <div className="text-xs font-bold text-zinc-200 truncate">{attacker.name}</div>
                            <div className="text-[10px] text-zinc-500 truncate">{attacker.commander}</div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => changeCommanderDamage(selectedCounterPlayer.id, attacker.id, -1)} className="w-7 h-7 rounded-lg bg-zinc-800 font-bold">-</button>
                            <span className={`w-6 text-center font-black text-sm ${dmg >= 21 ? 'text-red-500' : dmg >= 15 ? 'text-amber-400' : 'text-white'}`}>{dmg}</span>
                            <button onClick={() => changeCommanderDamage(selectedCounterPlayer.id, attacker.id, 1)} className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">+</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Marcadores Especiais</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { key: 'poison', label: 'Veneno (10)', icon: <PhyrexianPoisonIcon className="w-4 h-4 text-lime-400" /> },
                      { key: 'commanderTax', label: 'Taxa Cmd', icon: <CommanderTowerIcon className="w-4 h-4 text-amber-400" /> },
                      { key: 'energy', label: 'Energia', icon: <Zap className="w-4 h-4 text-cyan-400" /> },
                      { key: 'experience', label: 'Experiência', icon: <Sparkles className="w-4 h-4 text-purple-400" /> }
                    ].map((item) => (
                      <div key={item.key} className="bg-[#0B0D12] border border-zinc-800 rounded-xl p-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">{item.icon}<span className="text-xs font-semibold text-zinc-200">{item.label}</span></div>
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => changeCounter(selectedCounterPlayer.id, item.key, -1)} className="w-7 h-7 rounded-lg bg-zinc-800 font-bold">-</button>
                          <span className="w-5 text-center font-bold text-sm">{selectedCounterPlayer[item.key] || 0}</span>
                          <button onClick={() => changeCounter(selectedCounterPlayer.id, item.key, 1)} className="w-7 h-7 rounded-lg bg-zinc-800 font-bold">+</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => toggleStatusBadge(selectedCounterPlayer.id, 'monarchId')}
                    className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold ${
                      activeMatch.monarchId === selectedCounterPlayer.id ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'bg-[#0B0D12] border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <Crown className="w-4 h-4" /><span>Monarca</span>
                  </button>
                  <button
                    onClick={() => toggleStatusBadge(selectedCounterPlayer.id, 'initiativeId')}
                    className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold ${
                      activeMatch.initiativeId === selectedCounterPlayer.id ? 'bg-orange-500/20 border-orange-400 text-orange-300' : 'bg-[#0B0D12] border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <InitiativeTorchIcon className="w-4 h-4" /><span>Iniciativa</span>
                  </button>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">Cor de Fundo do Card</h4>
                  <div className="flex gap-2">
                    {Object.values(MANA_THEMES).map((m) => (
                      <button
                        key={m.id}
                        onClick={() => changePlayerTheme(selectedCounterPlayer.id, m.id)}
                        className={`flex-1 py-2 rounded-xl border text-xs font-black ${
                          selectedCounterPlayer.theme === m.id ? 'border-white ring-2 ring-amber-400' : 'border-zinc-700 opacity-75'
                        } bg-gradient-to-br ${m.bg}`}
                      >
                        {m.id}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => { toggleManualElimination(selectedCounterPlayer.id, 'Concedeu / Vitória Alternativa'); setCounterModal(null); }}
                  className="w-full py-2.5 rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-700/60 text-red-200 text-xs font-bold flex items-center justify-center gap-2"
                >
                  <Skull className="w-4 h-4" />
                  <span>{selectedCounterPlayer.eliminated ? 'Reativar Jogador' : 'Eliminar Jogador (Conceder / Combo)'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {counterModal === 'matchResult' && activeMatch.summary && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#141821] border border-amber-500/50 rounded-2xl overflow-hidden shadow-2xl">
              <div className="p-5 bg-gradient-to-br from-amber-500/20 via-[#141821] to-[#0B0D12] border-b border-zinc-800 text-center">
                <div className="w-12 h-12 rounded-full bg-amber-500/20 border border-amber-400 flex items-center justify-center mx-auto mb-2">
                  <Trophy className="w-6 h-6 text-amber-400" />
                </div>
                <h2 className="text-lg font-black text-white">Partida #{activeMatch.summary.matchNumber} Registrada!</h2>
                <p className="text-xs text-zinc-400 mt-0.5">Placar do torneio e estatísticas atualizados</p>
              </div>
              <div className="p-4 space-y-2">
                {activeMatch.summary.rankings.map((r) => (
                  <div key={r.name} className={`p-3 rounded-xl border flex items-center justify-between ${r.rank === 1 ? 'bg-amber-500/15 border-amber-400/50' : r.rank === 2 ? 'bg-zinc-800/80 border-zinc-600' : 'bg-[#0B0D12] border-zinc-800/80 opacity-80'}`}>
                    <div className="flex items-center gap-3">
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs ${r.rank === 1 ? 'bg-amber-400 text-zinc-950' : r.rank === 2 ? 'bg-zinc-300 text-zinc-950' : 'bg-zinc-800 text-zinc-400'}`}>
                        {r.rank}º
                      </span>
                      <div>
                        <div className="font-bold text-sm text-white">{r.name}</div>
                        <div className="text-[11px] text-amber-300/90">{r.deckName}</div>
                        <div className="text-[10px] text-zinc-400">{r.reason}</div>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg font-black text-xs ${r.points > 0 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-zinc-800 text-zinc-400'}`}>
                      +{r.points} pts
                    </span>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-[#0B0D12] border-t border-zinc-800">
                <button onClick={closeActiveMatchToLobby} className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black flex items-center justify-center gap-2 shadow-lg">
                  <Trophy className="w-4 h-4" /><span>Concluir & Ver Placar do Torneio</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {counterModal === 'dice' && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-[#141821] border border-zinc-700 rounded-2xl p-5 text-center space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase text-zinc-300">Dados & Sorteio</h3>
                <button onClick={() => setCounterModal(null)} className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300"><X className="w-4 h-4" /></button>
              </div>
              <div className="h-24 rounded-2xl bg-[#0B0D12] border border-zinc-800 flex flex-col items-center justify-center">
                {isRolling ? <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" /> : diceResult ? (
                  <>
                    <span className="text-[11px] uppercase text-zinc-400 font-bold">{diceResult.type}</span>
                    <span className="text-3xl font-black text-amber-400 mt-0.5">{diceResult.value}</span>
                  </>
                ) : <span className="text-xs text-zinc-500">Toque para rolar</span>}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={() => rollDice(6)} className="py-3 rounded-xl bg-zinc-800 font-black text-sm">D6</button>
                <button onClick={() => rollDice(20)} className="py-3 rounded-xl bg-zinc-800 font-black text-sm">D20</button>
                <button onClick={pickRandomStarter} className="py-3 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-black text-xs">1º a Jogar</button>
              </div>
            </div>
          </div>
        )}

        {counterModal === 'resetConfirm' && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-xs bg-[#141821] border border-zinc-700 rounded-2xl p-5 text-center space-y-4">
              <RotateCcw className="w-8 h-8 text-amber-400 mx-auto" />
              <div>
                <h3 className="text-base font-black text-white">Reiniciar Vidas?</h3>
                <p className="text-xs text-zinc-400 mt-1">Todos voltam para {activeMatch.startingLife} de vida.</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setCounterModal(null)} className="flex-1 py-2 rounded-xl bg-zinc-800 text-xs font-bold">Cancelar</button>
                <button onClick={resetCurrentActiveMatch} className="flex-1 py-2 rounded-xl bg-amber-500 text-zinc-950 text-xs font-black">Reiniciar</button>
              </div>
            </div>
          </div>
        )}

        {counterModal === 'exitConfirm' && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-xs bg-[#141821] border border-zinc-700 rounded-2xl p-5 text-center space-y-4">
              <ArrowLeft className="w-8 h-8 text-amber-400 mx-auto" />
              <div>
                <h3 className="text-base font-black text-white">Voltar ao Lobby do Torneio?</h3>
                <p className="text-xs text-zinc-400 mt-1">A partida atual será cancelada sem pontuar.</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setCounterModal(null)} className="flex-1 py-2 rounded-xl bg-zinc-800 text-xs font-bold">Continuar</button>
                <button onClick={closeActiveMatchToLobby} className="flex-1 py-2 rounded-xl bg-red-600 text-white text-xs font-black">Sair da Mesa</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================================================
  // MODO 2: HUB DO APLICATIVO (TORNEIOS, AGENDA, DECKS, ESTATÍSTICAS, PERFIL)
  // ==========================================================================
  return (
    <div className="min-h-[100dvh] bg-[#0B0D12] text-zinc-100 flex flex-col font-sans pb-20">
      <header className="sticky top-0 z-30 bg-[#0B0D12]/90 backdrop-blur-md border-b border-zinc-800/80 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {profile.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.name}
                className="w-10 h-10 rounded-xl border border-amber-400/60 object-cover shadow-lg"
              />
            ) : (
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${MANA_THEMES[profile.favoriteTheme]?.bg || MANA_THEMES.U.bg} border border-amber-400/50 flex items-center justify-center shadow-lg`}>
                <PlaneswalkerSparkIcon className="w-5 h-5 text-amber-300" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-zinc-400">Olá,</span>
                <span className="text-sm font-black text-white">{profile.name}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold">
                  {careerStats.points} pts
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 truncate max-w-[180px] sm:max-w-xs">
                {profile.email || profile.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#141821] border border-zinc-800 text-[11px]">
            <span className={`w-2 h-2 rounded-full ${syncStatus === 'synced' ? 'bg-emerald-400 animate-pulse' : 'bg-sky-400'}`} />
            <span className="text-zinc-300 font-semibold">{syncStatus === 'synced' ? 'Ao Vivo' : 'Liga'}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-4 space-y-5">
        {activeTab === 'tournaments' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setShowCreateTournamentModal(true)}
                className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/20 to-[#141821] hover:from-amber-500/30 border border-amber-500/40 flex items-center gap-3 text-left transition-all active:scale-[0.99]"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-zinc-950 flex items-center justify-center shrink-0 shadow">
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <div className="text-xs font-black text-white">Novo Torneio</div>
                  <div className="text-[11px] text-zinc-400">Criar liga mensal</div>
                </div>
              </button>

              <button
                onClick={() => setShowJoinTournamentModal(true)}
                className="p-3.5 rounded-2xl bg-[#141821] hover:bg-zinc-900 border border-zinc-800 flex items-center gap-3 text-left transition-all active:scale-[0.99]"
              >
                <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-500/40 text-sky-300 flex items-center justify-center shrink-0">
                  <Link2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-black text-white">Entrar com Código</div>
                  <div className="text-[11px] text-zinc-400">Conectar ao grupo</div>
                </div>
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Seus Torneios</span>
                <span className="text-[11px] text-zinc-500">{Object.keys(tournaments).length} registrados</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {Object.values(tournaments).map((t) => {
                  const isSelected = t.code === currentTournament?.code;
                  return (
                    <button
                      key={t.code}
                      onClick={() => setActiveTournamentCode(t.code)}
                      className={`px-3.5 py-2 rounded-xl border text-left shrink-0 transition-all ${
                        isSelected ? 'bg-[#141821] border-amber-400/70 shadow-lg' : 'bg-[#141821]/50 border-zinc-800/80 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <div className="text-xs font-black text-white">{t.name}</div>
                      <div className="flex items-center gap-2 text-[10px] text-zinc-400 mt-0.5">
                        <span className="font-mono text-amber-400">{t.code}</span>
                        <span>•</span>
                        <span>{t.history?.length || 0} partidas</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {currentTournament && (
              <div className="rounded-2xl bg-[#141821] border border-zinc-800 overflow-hidden shadow-xl">
                <div className="p-4 sm:p-5 bg-gradient-to-br from-amber-500/15 via-[#141821] to-[#141821] border-b border-zinc-800/80">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                        <Trophy className="w-3 h-3" /> {currentTournament.format}
                      </span>
                      <h1 className="text-lg sm:text-xl font-black text-white">{currentTournament.name}</h1>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        1º Lugar: <strong className="text-amber-300">3 pts</strong> • 2º Lugar: <strong className="text-sky-300">1 pt</strong> • Demais: 0 pts
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(currentTournament.code);
                        setCopiedCode(true);
                        setTimeout(() => setCopiedCode(false), 2000);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-[#0B0D12] hover:bg-zinc-900 border border-zinc-700 text-xs font-mono font-bold text-amber-400 flex items-center gap-1.5 shrink-0"
                    >
                      <span>{currentTournament.code}</span>
                      {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-zinc-400" />}
                    </button>
                  </div>

                  <button
                    onClick={() => setShowMatchSetupModal(true)}
                    className="mt-4 w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-zinc-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-[0.99] transition-all"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    <span>Iniciar Nova Partida (Abrir Contador)</span>
                  </button>
                </div>

                <div className="flex border-b border-zinc-800 bg-[#0B0D12]/50 px-2 pt-2 gap-1">
                  <button
                    onClick={() => setSubTabTournament('overview')}
                    className={`flex-1 py-2 text-xs font-bold rounded-t-lg border-b-2 transition-colors ${
                      subTabTournament === 'overview' ? 'border-amber-400 text-amber-300 bg-[#141821]' : 'border-transparent text-zinc-400'
                    }`}
                  >
                    Placar
                  </button>
                  <button
                    onClick={() => setSubTabTournament('history')}
                    className={`flex-1 py-2 text-xs font-bold rounded-t-lg border-b-2 transition-colors ${
                      subTabTournament === 'history' ? 'border-amber-400 text-amber-300 bg-[#141821]' : 'border-transparent text-zinc-400'
                    }`}
                  >
                    Partidas ({currentTournament.history?.length || 0})
                  </button>
                </div>

                {subTabTournament === 'overview' ? (
                  <div className="p-4">
                    <div className="bg-[#0B0D12] border border-zinc-800/90 rounded-xl overflow-hidden">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-zinc-800 text-[10px] text-zinc-400 uppercase">
                            <th className="py-2.5 px-3">#</th>
                            <th className="py-2.5 px-3">Jogador</th>
                            <th className="py-2.5 px-2 text-center">1º</th>
                            <th className="py-2.5 px-2 text-center">2º</th>
                            <th className="py-2.5 px-2 text-center">Win%</th>
                            <th className="py-2.5 px-3 text-right">Pts</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/60 text-xs sm:text-sm">
                          {sortedTournamentStandings.map((st, idx) => {
                            const winrate = st.games > 0 ? Math.round((st.wins / st.games) * 100) : 0;
                            return (
                              <tr key={st.name} className={idx === 0 ? 'bg-amber-500/10' : ''}>
                                <td className="py-3 px-3 font-black text-xs">
                                  {idx === 0 ? (
                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-400 text-zinc-950">1</span>
                                  ) : idx === 1 ? (
                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-zinc-300 text-zinc-950">2</span>
                                  ) : idx === 2 ? (
                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-800 text-amber-100">3</span>
                                  ) : <span className="text-zinc-500 pl-2">{idx + 1}</span>}
                                </td>
                                <td className="py-3 px-3 font-bold text-white">
                                  <div className="flex items-center gap-1.5">
                                    <span>{st.name}</span>
                                    {idx === 0 && <Crown className="w-3.5 h-3.5 text-amber-400" />}
                                  </div>
                                  <div className="text-[10px] text-zinc-500">{st.games} partidas</div>
                                </td>
                                <td className="py-3 px-2 text-center font-bold text-emerald-400 text-xs">{st.wins}</td>
                                <td className="py-3 px-2 text-center font-bold text-sky-300 text-xs">{st.seconds}</td>
                                <td className="py-3 px-2 text-center text-zinc-400 text-xs">{winrate}%</td>
                                <td className="py-3 px-3 text-right font-black text-amber-400 text-base">{st.points}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 space-y-3">
                    {(!currentTournament.history || currentTournament.history.length === 0) ? (
                      <div className="text-center py-8 text-zinc-500 text-xs">Nenhuma partida finalizada ainda.</div>
                    ) : (
                      currentTournament.history.map((match) => (
                        <div key={match.id} className="bg-[#0B0D12] border border-zinc-800 rounded-xl p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-xs font-black">Partida #{match.matchNumber}</span>
                              <span className="text-[11px] text-zinc-400">{match.duration}</span>
                            </div>
                            <span className="text-[11px] text-zinc-500">{match.date}</span>
                          </div>
                          <div className="space-y-1.5">
                            {match.rankings.map((r) => (
                              <div key={`${match.id}_${r.name}_${r.rank}`} className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-[#141821]/70">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${r.rank === 1 ? 'bg-amber-400 text-zinc-950' : r.rank === 2 ? 'bg-zinc-300 text-zinc-950' : 'bg-zinc-800 text-zinc-400'}`}>
                                    {r.rank}º
                                  </span>
                                  <div className="truncate">
                                    <span className="font-bold text-white">{r.name}</span>
                                    <span className="text-zinc-400"> • {r.commander || r.deckName}</span>
                                  </div>
                                </div>
                                <span className={`font-black text-[11px] shrink-0 ml-2 ${r.points > 0 ? 'text-emerald-400' : 'text-zinc-500'}`}>+{r.points} pts</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'calendar' && currentTournament && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-lg font-black text-white">Agenda de Sessões</h1>
                <p className="text-xs text-zinc-400">Torneio: {currentTournament.name}</p>
              </div>
              <button
                onClick={() => setShowEventModal(true)}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black flex items-center gap-1.5 shadow-lg"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" /><span>Marcar Dia</span>
              </button>
            </div>

            {(!currentTournament.events || currentTournament.events.length === 0) ? (
              <div className="text-center py-12 bg-[#141821] border border-zinc-800 rounded-2xl text-zinc-500 text-xs px-4">
                Nenhum dia marcado ainda neste torneio. Clique em <strong className="text-zinc-300">"Marcar Dia"</strong> para agendar a próxima jogatina!
              </div>
            ) : (
              <div className="space-y-3">
                {currentTournament.events.map((ev) => {
                  const myStatus = ev.rsvps?.[profile.name] || 'pending';
                  const formattedDate = ev.date ? ev.date.split('-').reverse().join('/') : '';
                  const allMembers = Array.from(new Set([...(currentTournament.members || []), ...Object.keys(ev.rsvps || {})]));
                  const goingCount = allMembers.filter(m => ev.rsvps?.[m] === 'going').length;

                  return (
                    <div key={ev.id} className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-3.5 shadow-lg">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-amber-400 mb-1.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30">
                              <Calendar className="w-3.5 h-3.5" /> {formattedDate}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/30 text-sky-300">
                              <Clock className="w-3.5 h-3.5" /> {ev.time}
                            </span>
                          </div>
                          <h3 className="text-base font-black text-white">{ev.title}</h3>
                          <div className="flex items-center gap-1.5 text-xs text-zinc-400 mt-1">
                            <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                            <span>{ev.location}</span>
                          </div>
                        </div>
                        <button onClick={() => handleDeleteEvent(ev.id)} className="p-2 rounded-xl bg-[#0B0D12] hover:bg-red-950/60 border border-zinc-800 text-zinc-500 hover:text-red-400" title="Remover evento">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <button
                          onClick={() => handleRsvpChange(ev.id, 'going')}
                          className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                            myStatus === 'going'
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow'
                              : 'bg-[#0B0D12] border-zinc-800 text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          Eu Vou
                        </button>
                        <button
                          onClick={() => handleRsvpChange(ev.id, 'maybe')}
                          className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                            myStatus === 'maybe'
                              ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow'
                              : 'bg-[#0B0D12] border-zinc-800 text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          Talvez
                        </button>
                        <button
                          onClick={() => handleRsvpChange(ev.id, 'declined')}
                          className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                            myStatus === 'declined'
                              ? 'bg-red-500/20 border-red-400 text-red-300 shadow'
                              : 'bg-[#0B0D12] border-zinc-800 text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          Não Vou
                        </button>
                      </div>

                      <div className="pt-2.5 border-t border-zinc-800/80 space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-zinc-400">
                          <span>Confirmações ({goingCount}/{allMembers.length} confirmados)</span>
                          <span className="text-[10px] text-zinc-500">Marcado por {ev.createdBy}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {allMembers.map((member) => {
                            const st = ev.rsvps?.[member] || 'pending';
                            const badgeStyle = st === 'going'
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                              : st === 'maybe'
                              ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                              : st === 'declined'
                              ? 'bg-red-500/15 border-red-500/40 text-red-300 line-through opacity-75'
                              : 'bg-[#0B0D12] border-zinc-800 text-zinc-400';
                            const icon = st === 'going' ? '✓' : st === 'maybe' ? '?' : st === 'declined' ? '✕' : '•';

                            return (
                              <span key={member} className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${badgeStyle}`}>
                                {icon} {member}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'decks' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-lg font-black text-white">Grimório de Decks</h1>
                <p className="text-xs text-zinc-400">Cadastre seus comandantes e escolha-os antes da partida</p>
              </div>
              <button onClick={openNewDeckModal} className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black flex items-center gap-1.5 shadow-lg">
                <Plus className="w-4 h-4 stroke-[2.5]" /><span>Novo Deck</span>
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {['ALL', ...Array.from(new Set(decks.map(d => d.ownerName)))].map((owner) => (
                <button
                  key={owner}
                  onClick={() => setDeckFilterOwner(owner)}
                  className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                    deckFilterOwner === owner ? 'bg-amber-500 text-zinc-950' : 'bg-[#141821] text-zinc-400 border border-zinc-800'
                  }`}
                >
                  {owner === 'ALL' ? 'Todos os Decks' : owner}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {decks.filter(d => deckFilterOwner === 'ALL' || d.ownerName === deckFilterOwner).map((deck) => {
                const theme = MANA_THEMES[deck.theme] || MANA_THEMES.C;
                const winrate = deck.games > 0 ? Math.round((deck.wins / deck.games) * 100) : 0;
                return (
                  <div key={deck.id} className={`rounded-2xl border ${theme.border} bg-[#141821] overflow-hidden shadow-lg flex flex-col justify-between`}>
                    <div className={`h-2 w-full bg-gradient-to-r ${theme.bg}`} />
                    <div className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 mb-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">Piloto: {deck.ownerName}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">Bracket {deck.bracket || 3}</span>
                          </div>
                          <h3 className="text-base font-black text-white leading-snug">{deck.name}</h3>
                          <p className="text-xs text-amber-300/90 font-medium mt-0.5">{deck.commander}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEditDeckModal(deck)} className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300"><Edit3 className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDeleteDeck(deck.id)} className="p-1.5 rounded-lg bg-zinc-800 hover:bg-red-900/60 text-zinc-400 hover:text-red-300"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {(deck.colors || ['C']).map((cId) => {
                            const cInfo = MANA_COLORS.find(mc => mc.id === cId) || MANA_COLORS[5];
                            return (
                              <span key={cId} className={`w-6 h-6 rounded-full border text-[11px] font-black flex items-center justify-center ${cInfo.badgeBg}`}>
                                {cInfo.short}
                              </span>
                            );
                          })}
                        </div>
                        {deck.link && (
                          <a href={deck.link} target="_blank" rel="noreferrer" className="text-[11px] text-sky-400 hover:underline flex items-center gap-1">
                            <span>Decklist</span><ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>

                      <div className="grid grid-cols-4 gap-1.5 bg-[#0B0D12] border border-zinc-800/80 rounded-xl p-2 text-center">
                        <div><div className="text-[10px] text-zinc-500">Partidas</div><div className="text-xs font-black text-white">{deck.games || 0}</div></div>
                        <div><div className="text-[10px] text-zinc-500">Vitórias</div><div className="text-xs font-black text-emerald-400">{deck.wins || 0}</div></div>
                        <div><div className="text-[10px] text-zinc-500">Winrate</div><div className="text-xs font-black text-sky-300">{winrate}%</div></div>
                        <div><div className="text-[10px] text-zinc-500">Pontos</div><div className="text-xs font-black text-amber-400">{deck.points || 0}</div></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-lg font-black text-white">Estatísticas da Liga</h1>
                <p className="text-xs text-zinc-400">Desempenho de jogadores, decks e cores</p>
              </div>
              <div className="flex bg-[#141821] p-1 rounded-xl border border-zinc-800 text-xs">
                <button
                  onClick={() => setStatsScope('current')}
                  className={`px-2.5 py-1 rounded-lg font-bold ${statsScope === 'current' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400'}`}
                >
                  Torneio Atual
                </button>
                <button
                  onClick={() => setStatsScope('all')}
                  className={`px-2.5 py-1 rounded-lg font-bold ${statsScope === 'all' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400'}`}
                >
                  Geral
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-bold mb-1"><Trophy className="w-3.5 h-3.5" /><span>Maior Winrate</span></div>
                <div className="text-base font-black text-white">{analyticsData.bestWinratePlayer?.name || '—'}</div>
                <div className="text-xs text-zinc-400">{analyticsData.bestWinratePlayer ? `${analyticsData.bestWinratePlayer.winrate}% (${analyticsData.bestWinratePlayer.wins}V/${analyticsData.bestWinratePlayer.games}J)` : 'Sem dados'}</div>
              </div>
              <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-amber-400 font-bold mb-1"><Flame className="w-3.5 h-3.5" /><span>Deck Mais Letal</span></div>
                <div className="text-sm font-black text-white truncate">{analyticsData.mostLethalDeck?.commander || '—'}</div>
                <div className="text-xs text-zinc-400">{analyticsData.mostLethalDeck ? `${analyticsData.mostLethalDeck.wins} vitórias (${analyticsData.mostLethalDeck.ownerName})` : 'Sem dados'}</div>
              </div>
              <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-sky-400 font-bold mb-1"><Award className="w-3.5 h-3.5" /><span>Rei do 2º Lugar</span></div>
                <div className="text-base font-black text-white">{analyticsData.secondPlaceKing?.name || '—'}</div>
                <div className="text-xs text-zinc-400">{analyticsData.secondPlaceKing ? `${analyticsData.secondPlaceKing.seconds} vice-lideranças` : 'Sem dados'}</div>
              </div>
              <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-red-400 font-bold mb-1"><Swords className="w-3.5 h-3.5" /><span>Dano de Comandante</span></div>
                <div className="text-base font-black text-white">{analyticsData.topCommanderSlayer?.name || '—'}</div>
                <div className="text-xs text-zinc-400">{analyticsData.topCommanderSlayer ? `${analyticsData.topCommanderSlayer.commanderDamageDealt} de dano causado` : 'Sem dados'}</div>
              </div>
            </div>

            <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Pontos por Jogador</h2>
              {analyticsData.playersList.map((p) => {
                const maxPts = Math.max(1, ...analyticsData.playersList.map(x => x.points));
                const pct = Math.round((p.points / maxPts) * 100);
                return (
                  <div key={p.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{p.name}</span>
                      <span className="text-zinc-400"><strong className="text-amber-400">{p.points} pts</strong> • {p.wins}V / {p.seconds}S ({p.winrate}%)</span>
                    </div>
                    <div className="h-2.5 w-full bg-[#0B0D12] rounded-full overflow-hidden border border-zinc-800">
                      <div className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all duration-500" style={{ width: `${Math.max(6, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Vitórias por Cor de Mana (WUBRG)</h2>
              <div className="grid grid-cols-6 gap-2 text-center">
                {MANA_COLORS.map((mc) => (
                  <div key={mc.id} className="bg-[#0B0D12] border border-zinc-800 rounded-xl p-2 flex flex-col items-center gap-1">
                    <span className={`w-7 h-7 rounded-full border text-xs font-black flex items-center justify-center ${mc.badgeBg}`}>{mc.short}</span>
                    <span className="text-sm font-black text-white">{analyticsData.colorWins[mc.id] || 0}</span>
                    <span className="text-[9px] text-zinc-500">vitórias</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="space-y-5">
            <div className={`rounded-2xl border border-amber-500/40 bg-gradient-to-br ${MANA_THEMES[profile.favoriteTheme]?.bg || MANA_THEMES.U.bg} p-5 relative overflow-hidden shadow-xl`}>
              <div className="absolute inset-0 bg-black/55 pointer-events-none" />
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-4">
                  {profile.photoURL ? (
                    <img
                      src={profile.photoURL}
                      alt={profile.name}
                      className="w-16 h-16 rounded-2xl border-2 border-amber-400 object-cover shrink-0 shadow-lg"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-black/60 border-2 border-amber-400 flex items-center justify-center shrink-0 shadow-lg">
                      <PlaneswalkerSparkIcon className="w-8 h-8 text-amber-300" />
                    </div>
                  )}
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-amber-400 text-zinc-950">Planeswalker</span>
                    <h1 className="text-xl font-black text-white mt-1">{profile.name}</h1>
                    <p className="text-xs text-zinc-300">{profile.email || profile.title}</p>
                    <p className="text-[11px] text-amber-300 mt-0.5">Assinatura: {profile.signatureCommander}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-3">
                <div className="text-[10px] text-zinc-400">Pontos</div>
                <div className="text-lg font-black text-amber-400">{careerStats.points}</div>
              </div>
              <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-3">
                <div className="text-[10px] text-zinc-400">Vitórias</div>
                <div className="text-lg font-black text-emerald-400">{careerStats.wins}</div>
              </div>
              <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-3">
                <div className="text-[10px] text-zinc-400">Winrate</div>
                <div className="text-lg font-black text-sky-300">{careerStats.winrate}%</div>
              </div>
              <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-3">
                <div className="text-[10px] text-zinc-400">Troféus</div>
                <div className="text-lg font-black text-amber-300">{profile.monthlyTrophies}</div>
              </div>
            </div>

            <div className="bg-[#141821] border border-zinc-800 rounded-2xl p-4 space-y-3.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Editar Perfil</h2>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Seu Nome na Mesa (usado para vincular sua pontuação)</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Título de Planeswalker</label>
                <input
                  type="text"
                  value={profile.title}
                  onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                  className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Comandante Assinatura</label>
                <input
                  type="text"
                  value={profile.signatureCommander}
                  onChange={(e) => setProfile({ ...profile, signatureCommander: e.target.value })}
                  className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1.5">Cor Favorita do Perfil</label>
                <div className="flex gap-2">
                  {Object.values(MANA_THEMES).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setProfile({ ...profile, favoriteTheme: m.id })}
                      className={`flex-1 py-2 rounded-xl border text-xs font-black ${
                        profile.favoriteTheme === m.id ? 'border-white ring-2 ring-amber-400' : 'border-zinc-700 opacity-70'
                      } bg-gradient-to-br ${m.bg}`}
                    >
                      {m.id}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-3.5 rounded-2xl bg-red-950/60 hover:bg-red-900/70 border border-red-800/60 text-red-200 text-xs font-black flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair da Conta / Trocar Jogador</span>
            </button>
          </div>
        )}
      </main>

      {/* ====================================================================
          MODAL: CONFIGURAR MESA ANTES DE ABRIR O CONTADOR
      ==================================================================== */}
      {showMatchSetupModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-4">
          <div className="w-full max-w-lg bg-[#141821] border border-zinc-700 rounded-2xl overflow-hidden shadow-2xl">
            <div className="px-4 py-3.5 bg-[#0B0D12] border-b border-zinc-800 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-black text-white">Configurar Mesa da Partida</h2>
                <p className="text-[11px] text-zinc-400">Selecione quem vai jogar e o deck de cada jogador (2 a 6)</p>
              </div>
              <button onClick={() => setShowMatchSetupModal(false)} className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-4 space-y-3 max-h-[68dvh] overflow-y-auto">
              {matchLineup.map((slot, idx) => (
                <div key={idx} className={`p-3 rounded-xl border transition-all ${slot.enabled ? 'bg-[#0B0D12] border-zinc-700' : 'bg-[#0B0D12]/40 border-zinc-800/60 opacity-50'}`}>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={slot.enabled}
                        onChange={(e) => {
                          const next = [...matchLineup];
                          next[idx] = { ...slot, enabled: e.target.checked };
                          setMatchLineup(next);
                        }}
                        className="w-4 h-4 accent-amber-500 rounded"
                      />
                      <span className="text-xs font-black text-white">{slot.playerName}</span>
                    </label>
                    <span className="text-[10px] text-zinc-500">Assento {idx + 1}</span>
                  </div>

                  {slot.enabled && (
                    <select
                      value={slot.deckId}
                      onChange={(e) => {
                        const next = [...matchLineup];
                        next[idx] = { ...slot, deckId: e.target.value };
                        setMatchLineup(next);
                      }}
                      className="w-full bg-[#141821] border border-zinc-700 rounded-lg px-2.5 py-2 text-xs text-zinc-200 focus:outline-none focus:border-amber-400"
                    >
                      <option value="">-- Deck Livre / Não registrado --</option>
                      {decks.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.commander}) — [{d.ownerName}]
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ))}

              {matchLineup.length < 6 && (
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Adicionar jogador convidado na mesa..."
                    value={newGuestName}
                    onChange={(e) => setNewGuestName(e.target.value)}
                    className="flex-1 bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                  <button
                    onClick={() => {
                      if (!newGuestName.trim()) return;
                      setMatchLineup([...matchLineup, { playerName: newGuestName.trim(), deckId: '', enabled: true }]);
                      setNewGuestName('');
                    }}
                    className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white"
                  >
                    + Adicionar
                  </button>
                </div>
              )}
            </div>

            <div className="p-4 bg-[#0B0D12] border-t border-zinc-800 flex items-center justify-between gap-3">
              <span className="text-xs text-zinc-400">
                <strong className="text-white">{matchLineup.filter(m => m.enabled).length}</strong> jogadores na mesa
              </span>
              <button
                disabled={matchLineup.filter(m => m.enabled).length < 2}
                onClick={handleStartMatch}
                className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 font-black text-xs flex items-center gap-2 shadow-lg"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Começar Partida!</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: CRIAR NOVO TORNEIO MENSAL
      ==================================================================== */}
      {showCreateTournamentModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#141821] border border-zinc-700 rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-white">Criar Novo Torneio Mensal</h2>
              <button onClick={() => setShowCreateTournamentModal(false)} className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300"><X className="w-4 h-4" /></button>
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Nome do Torneio</label>
              <input
                type="text"
                value={createTourneyForm.name}
                onChange={(e) => setCreateTourneyForm({ ...createTourneyForm, name: e.target.value })}
                className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Participantes do Grupo</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {createTourneyForm.members.map((m, idx) => (
                  <span key={idx} className="px-2.5 py-1 rounded-full bg-zinc-800 text-xs font-bold flex items-center gap-1.5">
                    {m}
                    <button onClick={() => setCreateTourneyForm({ ...createTourneyForm, members: createTourneyForm.members.filter((_, i) => i !== idx) })} className="text-zinc-400 hover:text-red-400">×</button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Nome do amigo..."
                  value={newMemberInput}
                  onChange={(e) => setNewMemberInput(e.target.value)}
                  className="flex-1 bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                />
                <button
                  onClick={() => {
                    if (!newMemberInput.trim()) return;
                    setCreateTourneyForm({ ...createTourneyForm, members: [...createTourneyForm.members, newMemberInput.trim()] });
                    setNewMemberInput('');
                  }}
                  className="px-3 py-2 rounded-xl bg-zinc-800 text-xs font-bold"
                >
                  Adicionar
                </button>
              </div>
            </div>
            <button onClick={handleCreateTournament} className="w-full py-3 rounded-xl bg-amber-500 text-zinc-950 text-xs font-black">
              Criar Torneio e Gerar Código
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: ENTRAR EM TORNEIO COM CÓDIGO
      ==================================================================== */}
      {showJoinTournamentModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#141821] border border-zinc-700 rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-white">Entrar em um Torneio</h2>
              <button onClick={() => setShowJoinTournamentModal(false)} className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300"><X className="w-4 h-4" /></button>
            </div>
            <p className="text-xs text-zinc-400">Digite o código compartilhado pelo organizador para sincronizar os celulares.</p>
            <input
              type="text"
              placeholder="Ex: LIGA-NOV"
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
              className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2.5 text-center font-mono text-base font-black text-amber-400 uppercase"
            />
            {joinError && <p className="text-xs text-red-400 text-center">{joinError}</p>}
            <button onClick={handleJoinTournament} className="w-full py-3 rounded-xl bg-sky-500 text-zinc-950 text-xs font-black">
              Conectar ao Torneio
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: MARCAR NOVO DIA / SESSÃO NA AGENDA
      ==================================================================== */}
      {showEventModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#141821] border border-zinc-700 rounded-2xl p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-white">Marcar Sessão de Commander</h2>
              <button onClick={() => setShowEventModal(false)} className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300"><X className="w-4 h-4" /></button>
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Título do Encontro</label>
              <input
                type="text"
                placeholder="Ex: Rodada Mensal #4"
                value={eventForm.title}
                onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Data</label>
                <input
                  type="date"
                  value={eventForm.date}
                  onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                  className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Horário</label>
                <input
                  type="time"
                  value={eventForm.time}
                  onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                  className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Local</label>
              <input
                type="text"
                placeholder="Ex: Casa do Mike / Loja Local"
                value={eventForm.location}
                onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
            <button onClick={handleCreateEvent} className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black">
              Publicar na Agenda do Torneio
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL: CADASTRAR / EDITAR DECK
      ==================================================================== */}
      {showDeckModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#141821] border border-zinc-700 rounded-2xl p-4 space-y-3 max-h-[88dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-white">{editingDeckId ? 'Editar Deck' : 'Cadastrar Novo Deck'}</h2>
              <button onClick={() => setShowDeckModal(false)} className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-2.5">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Nome do Deck</label>
                <input
                  type="text"
                  placeholder="Ex: Tempestade de Artefatos"
                  value={deckForm.name}
                  onChange={(e) => setDeckForm({ ...deckForm, name: e.target.value })}
                  className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Comandante Principal</label>
                <input
                  type="text"
                  placeholder="Ex: Urza, Lord High Artificer"
                  value={deckForm.commander}
                  onChange={(e) => setDeckForm({ ...deckForm, commander: e.target.value })}
                  className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Dono / Piloto</label>
                  <input
                    type="text"
                    value={deckForm.ownerName}
                    onChange={(e) => setDeckForm({ ...deckForm, ownerName: e.target.value })}
                    className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Nível / Bracket (1-5)</label>
                  <select
                    value={deckForm.bracket}
                    onChange={(e) => setDeckForm({ ...deckForm, bracket: Number(e.target.value) })}
                    className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value={1}>Bracket 1 (Exibição)</option>
                    <option value={2}>Bracket 2 (Precon)</option>
                    <option value={3}>Bracket 3 (Otimizado)</option>
                    <option value={4}>Bracket 4 (High Power)</option>
                    <option value={5}>Bracket 5 (cEDH)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Identidade de Cor (WUBRG)</label>
                <div className="flex gap-1.5">
                  {MANA_COLORS.map((mc) => {
                    const active = deckForm.colors.includes(mc.id);
                    return (
                      <button
                        key={mc.id}
                        type="button"
                        onClick={() => toggleDeckColor(mc.id)}
                        className={`flex-1 py-2 rounded-xl border text-xs font-black transition-all ${
                          active ? 'ring-2 ring-amber-400 scale-105' : 'opacity-50'
                        } ${mc.badgeBg}`}
                      >
                        {mc.short}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Link Moxfield / Archidekt (opcional)</label>
                <input
                  type="url"
                  placeholder="https://www.moxfield.com/decks/..."
                  value={deckForm.link}
                  onChange={(e) => setDeckForm({ ...deckForm, link: e.target.value })}
                  className="w-full bg-[#0B0D12] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
            <button onClick={handleSaveDeck} className="w-full py-3 rounded-xl bg-amber-500 text-zinc-950 text-xs font-black">
              Salvar Deck no Grimório
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          BARRA DE NAVEGAÇÃO INFERIOR FIXA
      ==================================================================== */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-[#141821]/95 backdrop-blur-md border-t border-zinc-800 px-2 py-1.5">
        <div className="max-w-3xl mx-auto grid grid-cols-5 gap-1">
          <button
            onClick={() => setActiveTab('tournaments')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              activeTab === 'tournaments' ? 'text-amber-400 bg-amber-500/10' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Trophy className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Torneio</span>
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
              activeTab === 'calendar' ? 'text-amber-400 bg-amber-500/10' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Agenda</span>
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