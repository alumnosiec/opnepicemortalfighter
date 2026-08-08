/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { 
  Play, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Swords, 
  Award, 
  Zap, 
  Sparkles, 
  Info,
  Shield,
  Activity,
  UserCheck,
  Map,
  Lock,
  Unlock,
  BookOpen,
  Trophy,
  Compass,
  Smartphone
} from "lucide-react";
import { Fighter } from "./utils/fighter";
import { FighterState, Particle, ARENA_OBSTACLES, STAGE_WIDTH, LARGE_STAGE_WIDTH, LARGE_ARENA_OBSTACLES, Obstacle, FighterId, STORY_STAGES, StoryStage, WeaponOnGround } from "./types";
import { sounds } from "./utils/sound";
import { ChatWidget } from "./components/ChatWidget";

export const ALL_CHARACTERS = [
  { id: "LUFFY" as const, name: "Luffi", title: "Capitán del Sombrero de Paja", borderClass: "border-red-400/90 shadow-[0_0_12px_rgba(239,68,68,0.2)]", activeClass: "bg-red-500/15 text-red-400 border-red-500", stats: { vel: "8", pwr: "8", hak: "8" } },
  { id: "ZORO" as const, name: "Zori", title: "El Espadachín de Tres Espadas", borderClass: "border-[#2ecc71]/90 shadow-[0_0_12px_rgba(46,204,113,0.2)]", activeClass: "bg-[#2ecc71]/15 text-[#2ecc71] border-emerald-500", stats: { vel: "8", pwr: "9", hak: "9" } },
  { id: "SANJI" as const, name: "Sangi", title: "Pierna Negra - El Cocinero Guerrero", borderClass: "border-amber-500/90 shadow-[0_0_12px_rgba(245,158,11,0.2)]", activeClass: "bg-amber-500/15 text-amber-400 border-amber-500", stats: { vel: "9", pwr: "8", hak: "8" } },
  { id: "CHOPPER" as const, name: "Choper", title: "Médico Reno Guerrero", borderClass: "border-pink-400/90 shadow-[0_0_12px_rgba(244,63,94,0.2)]", activeClass: "bg-pink-500/15 text-pink-400 border-pink-400", stats: { vel: "8", pwr: "7", hak: "6" } },
  { id: "NAMI" as const, name: "Namy", title: "La Ladrona del Clima", borderClass: "border-orange-400/90 shadow-[0_0_12px_rgba(251,146,60,0.2)]", activeClass: "bg-orange-500/15 text-orange-400 border-orange-500", stats: { vel: "8", pwr: "6", hak: "7" } },
  { id: "USOPP" as const, name: "Usop", title: "El Gran Tirador de la Tripulación", borderClass: "border-emerald-400/90 shadow-[0_0_12px_rgba(74,222,128,0.2)]", activeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500", stats: { vel: "7", pwr: "6", hak: "6" } },
  { id: "ROBIN" as const, name: "Nico Robim", title: "Arqueóloga de Mil Brazos", borderClass: "border-fuchsia-400/90 shadow-[0_0_12px_rgba(232,121,249,0.2)]", activeClass: "bg-fuchsia-500/15 text-fuchsia-400 border-fuchsia-500", stats: { vel: "6", pwr: "8", hak: "7" } },
  { id: "FRANKY" as const, name: "Franki", title: "El Robot Cyborg de Hierro", borderClass: "border-cyan-400/90 shadow-[0_0_12px_rgba(34,211,238,0.2)]", activeClass: "bg-cyan-500/15 text-cyan-400 border-cyan-500", stats: { vel: "5", pwr: "9", hak: "7" } },
  { id: "BROOK" as const, name: "Brok", title: "Músico Esqueleto de los Huesos", borderClass: "border-purple-400/90 shadow-[0_0_12px_rgba(192,132,252,0.2)]", activeClass: "bg-purple-500/15 text-purple-400 border-purple-400", stats: { vel: "9", pwr: "7", hak: "7" } },
  { id: "JINBE" as const, name: "Jimbe", title: "Caballero Tiburón Karateca del Mar", borderClass: "border-blue-400/90 shadow-[0_0_12px_rgba(96,165,250,0.2)]", activeClass: "bg-blue-500/15 text-blue-400 border-blue-500", stats: { vel: "6", pwr: "9", hak: "8" } },
  { id: "BUGGY" as const, name: "Bugy", title: "El Payaso Emperador del Caos", borderClass: "border-sky-400/90 shadow-[0_0_12px_rgba(14,165,233,0.2)]", activeClass: "bg-sky-500/15 text-sky-400 border-sky-450", stats: { vel: "7", pwr: "7", hak: "4" } },
  { id: "G4" as const, name: "Luffi Gear 4", title: "Modo Gorila Rebotador", borderClass: "border-[#ff3c69]/90 shadow-[0_0_12px_rgba(255,60,105,0.2)]", activeClass: "bg-[#ff1a40]/15 text-[#ff3c69] border-[#ff1a40]", stats: { vel: "7", pwr: "10", hak: "10" } },
  { id: "G5" as const, name: "Luffi Gear 5", title: "Dios del Sol de la Risa", borderClass: "border-[#ffe680]/90 shadow-[0_0_12px_rgba(255,230,128,0.2)]", activeClass: "bg-[#ffd700]/15 text-[#ffe680] border-[#ffa600]", stats: { vel: "10", pwr: "8", hak: "9" } },
  { id: "DEKU" as const, name: "Deki", title: "Portador de los Nueve Poderes", borderClass: "border-emerald-400/90 shadow-[0_0_12px_rgba(16,185,129,0.25)]", activeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500", stats: { vel: "9", pwr: "9", hak: "8" } },
  { id: "GOKU" as const, name: "Goki", title: "El Guerrero Saiyan Dorado", borderClass: "border-amber-400/90 shadow-[0_0_12px_rgba(245,158,11,0.3)]", activeClass: "bg-amber-500/15 text-amber-450 border-amber-500", stats: { vel: "10", pwr: "10", hak: "10" } },
  { id: "ASTA" as const, name: "Astu", title: "Caballero Mágico de la Antimagia", borderClass: "border-zinc-400/90 shadow-[0_0_12px_rgba(113,113,122,0.25)]", activeClass: "bg-zinc-500/15 text-zinc-400 border-zinc-500", stats: { vel: "8", pwr: "9", hak: "8" } },
  { id: "KORO" as const, name: "Koro-sensai", title: "Profesor Amarillo Mach 20", borderClass: "border-yellow-300/90 shadow-[0_0_12px_rgba(253,224,71,0.3)]", activeClass: "bg-yellow-500/15 text-yellow-400 border-yellow-400", stats: { vel: "10", pwr: "7", hak: "9" } },
  { id: "ACE" as const, name: "Aci", title: "Comandante Puño de Fuego", borderClass: "border-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.3)]", activeClass: "bg-orange-500/15 text-orange-400 border-orange-500", stats: { vel: "8", pwr: "9", hak: "8" } },
  { id: "SHANKS" as const, name: "Shanki", title: "El Gran Emperador Pelirrojo", borderClass: "border-rose-600 shadow-[0_0_12px_rgba(225,29,72,0.3)]", activeClass: "bg-rose-500/15 text-rose-400 border-rose-500", stats: { vel: "9", pwr: "10", hak: "10" } },
  { id: "VADER" as const, name: "Darth Vadr", title: "Señor Oscuro de la Fuerza", borderClass: "border-red-600 shadow-[0_0_12px_rgba(220,38,38,0.35)]", activeClass: "bg-red-950/20 text-red-500 border-red-600 animate-pulse", stats: { vel: "7", pwr: "10", hak: "9" } },
  { id: "SCORPION" as const, name: "Skorpion", title: "Ninja Vengador de las Llamas", borderClass: "border-yellow-500 shadow-[0_0_12px_rgba(234,179,8,0.35)]", activeClass: "bg-yellow-500/15 text-yellow-400 border-yellow-500", stats: { vel: "9", pwr: "9", hak: "8" } },
  { id: "SUBZERO" as const, name: "Sub-Cero", title: "Gran Maestro Criomante Ninja", borderClass: "border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.35)]", activeClass: "bg-cyan-500/15 text-cyan-400 border-cyan-400", stats: { vel: "8", pwr: "8", hak: "9" } },
  { id: "REPTILE" as const, name: "Reptil", title: "Ninja Verde Camaleón Invisible", borderClass: "border-green-500 shadow-[0_0_12px_rgba(34,197,94,0.35)]", activeClass: "bg-green-500/15 text-green-400 border-green-500", stats: { vel: "9", pwr: "7", hak: "8" } },
  { id: "CYRAX" as const, name: "Cyrak", title: "Robot Ninja Cíborg LK", borderClass: "border-yellow-600 shadow-[0_0_12px_rgba(202,138,4,0.35)]", activeClass: "bg-yellow-600/15 text-yellow-500 border-yellow-600", stats: { vel: "8", pwr: "9", hak: "8" } },
  { id: "FLOYD" as const, name: "Floid", title: "Ninja Rosa Legendario Secreto", borderClass: "border-pink-500 shadow-[0_0_12px_rgba(236,72,153,0.35)]", activeClass: "bg-pink-500/15 text-pink-400 border-pink-500", stats: { vel: "9", pwr: "9", hak: "9" } },
  { id: "HINATA" as const, name: "Hinati", title: "El Cuervo Volador - Remate de Vóley Sónico", borderClass: "border-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.35)]", activeClass: "bg-orange-500/15 text-orange-400 border-orange-500", stats: { vel: "10", pwr: "8", hak: "8" } },
  { id: "SHENRON" as const, name: "Shenlon", title: "El Dragón Sagrado de las Esferas del Deseo", borderClass: "border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]", activeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500", stats: { vel: "8", pwr: "10", hak: "10" } },
  { id: "SPIDERMAN" as const, name: "Spiderman", title: "El Hombre Araña - Redes & Sentido Arácnido", borderClass: "border-red-500 shadow-[0_0_12px_rgba(239,68,68,0.4)]", activeClass: "bg-red-500/15 text-red-400 border-red-500", stats: { vel: "10", pwr: "8", hak: "9" } },
  { id: "JONESY" as const, name: "Jonesy", title: "Agente de Fortnite - Construcción, Pico & Escudo", borderClass: "border-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.4)]", activeClass: "bg-amber-500/15 text-amber-400 border-amber-500", stats: { vel: "8", pwr: "9", hak: "9" } }
];

export const getHenchmanInfo = (stageId: number, bossName: string, count: number, playerCharId?: FighterId) => {
  let skins: FighterId[] = ["SECUAS", "BUGGY", "LUFFY", "ZORO", "SANJI", "CHOPPER", "USOPP", "NAMI", "FRANKY", "BROOK", "JINBE"];
  if (playerCharId) {
    // Evitar que el esbirro sea el mismo personaje que el jugador está utilizando
    skins = skins.filter(s => s !== playerCharId);
  }
  const skinId = skins[(stageId + count) % skins.length];
  
  // Nombres temáticos para los 25 combates individuales por episodio
  const stageHenchmenNames: Record<number, string[]> = {
    1: [
      "Recluta Payaso Novato", "Zancudo de Orange Town", "Malabarista Saltador", "Domador Aprendiz", "Lanzador de Cuchillas",
      "Payaso Acróbata", "Rebelde de Orange", "Bufón de Combate", "Guardia de la Carpa Buggy", "Artillero de Balas Muggy",
      "Acróbata Espadachín", "Payaso Monociclista", "Domador de Bestias Feroz", "Pirata Malabarista", "Mago de Cartas Explosivas",
      "Teniente Acróbata", "Lanzador de Dagas", "Gigante Cabezón Payaso", "Esbirro de Nariz Roja", "Bufón Sanguinario",
      "Estratega de Flota Buggy", "Capitán de Artillería Buggy", "Domador Jefe de la Selva", "Acróbata Veterano de Orange", "Comandante de Elite de Buggy"
    ],
    2: [
      "Cocinero Desertor", "Esbirro con Arpón", "Pirata Hambriento", "Matón de la Flota de Acero", "Tripulante de Krieg",
      "Combatiente de Vanguardia", "Gatillero Escurridizo", "Centinela Marino", "Cocina de Resistencia", "Incursor del Sable Duro",
      "Pirata de Krieg Acorazado", "Pesadilla del Grand Line", "Oficial Armada de Hierro", "Líder de Vanguardia de Krieg", "Artillero de Gas Venenoso",
      "Vengador del Baratie", "Cocinero Renegado", "Espadachín de Mar Sombrío", "Pirata del Cuchillo Oxidado", "Agresor de la Cubierta",
      "Comandante Blindado Krieg", "Sub-Jefe Armada Acero", "Veterano del Baratie Rebelde", "Destructor de Barcos", "Mano Derecha de Armada Krieg"
    ],
    3: [
      "Soldado Glacial Drum", "Comandante de Trineos", "Zorro de Nieve Salvaje", "Guardia Real de Wapol", "Incursor de la Ventisca",
      "Artillero del Glaciar", "Guardián de las Montañas", "Médico Charlatán Rebelde", "Guerrero de Drum Escarchado", "Defensor del Trono Vacío",
      "Mercenario de Drum Island", "Cazador de Osos de Drum", "Sargento del Viento Ártico", "Oficial de Infantería Drum", "Bribón del Yeti Blanco",
      "Centinela del Castillo Drum", "Heraldo de la Nieve", "Incursor de Picos Helados", "Lanzador de Bolas Explosivas", "Comandante de Trineos Reales",
      "Guardián de la Flor de Nieve", "Sub-Oficial de Wapol", "Caballero de la Ventisca", "Campeón de Drum Island", "Estratega Real de Drum"
    ],
    4: [
      "Agente de Baroque Works", "Soldado del Desierto Yuba", "Cazador de Billions", "Combatiente del Rain Dinner", "Mercenario de la Arena",
      "Espía de Baroque Works", "Gatillero Millions", "Infiltrado Baroque", "Guerrero de las Dunas", "Guerrero Rebelde de Alabasta",
      "Incursor de la Arena", "Mercenario de las Pirámides", "Guardia de Tumba Real", "Oficial de Millones", "Agente de Frontera Baroque",
      "Asesino de Ocurrencias", "Bribón del Oasis", "Líder Agente Millions", "Jinete del Desierto", "Espadachín de la Arena",
      "Oficial Superior Baroque Works", "Estratega del Desierto Real", "Comandante de Billions", "Elite de Baroque Works", "Mano Derecha de Nico Robin"
    ],
    5: [
      "Desmantelador Galley-La", "Carpintero Rebelde", "Pandillero del Muelle", "Bribón con Gafas de Sol", "Atacante Metalúrgico",
      "Incursor de Galley-La", "Diseñador de Barcos Agitado", "Guerrero del Puente", "Socio de la Franky Family", "Aplastador de Quillas",
      "Compañero de Franky", "Herrero Chiflado", "Guardián de Canales", "Atacante de Cuerda y Ancla", "Buzo Salvaje de Water 7",
      "Matón del Astillero", "Carpintero de Combate", "Gigante de la Grúa", "Atacante Pesado de Canales", "Líder de Desmantelamiento Family",
      "Oficial Maestro de Galley-La", "Estratega de la Franky Family", "Contramaestre del Canotaje", "Destructor de Astilleros", "Vanguardia de Elite de Franky"
    ],
    6: [
      "Zombi Sombra Novato", "Zombi Animal Salvaje", "Espectro del Mástil", "Guardia de la Niebla", "Zombi de la Tumba No. 4",
      "Zombi Soldado", "Zombi Pintura Viviente", "Caballero sin Sombra", "Esqueleto Centinela", "Ánima del Thriller Bark",
      "Guerrero de Peluche Poseído", "Zombi de Armadura Oxidada", "Momia Salvaje", "Incursor Nocturno Thriller", "Sombra Fugitiva del Pantano",
      "Sargento del Cementerio", "Espadachín de Sombra Escarlata", "Guerrero Esqueleto", "Zombi de Elite Thriller", "Acróbata Esfinge",
      "Oficial General Zombi", "Estratega de Sombras Moria", "Zombi Gigante de Asalto", "General Zombi Purpúreo", "Comandante de Huesos de Brook"
    ],
    7: [
      "Pirata Tritón Novato", "Tritón Tiburón Sierra", "Tritón de las Profundidades", "Arponero Escualo", "Esbirro de Nueva Alianza",
      "Pisciano Luchador", "Sargento Tiburón", "Incursor Tritón Coral", "Guerrero de Agua Dulce", "Atacante de Burbujas Pesadas",
      "Pirata Tritón del Arrecife", "Cangrejo Boxeador", "Centinela del Distrito Tritón", "Arponero del Abismo", "Anguila Eléctrica Hostil",
      "Tritón de Lanza Cortante", "Atacante Turbulencia", "Sargento de Nueva Alianza Tritón", "Gigante Marino del Coral", "Pirata Tritón Veterano",
      "Oficial de Distrito de Hody", "Estratega Submarino", "Tritón Tiburón Ballena Novato", "Sub-Jefe de los Piratas Tritón", "General de Elite del Distrito Kyojin"
    ],
    8: [
      "Esbirro Armada Juguete", "Coliseo Gladiador Fugitivo", "Agente de Familia Donquixote", "Incursor SMILE", "Combatiente de Dressrosa",
      "Oficial de Acero Donquixote", "Luchador del Bloque B Coliseo", "Soldado de Plomo Rebelde", "Agente de Distrito", "Bribón de Flores",
      "Espadachín del Coliseo", "Juguete de Hojalata Salvaje", "Artillero de la Juguetería", "Estratega de Gladiadores", "Gladiador del Bloque C",
      "Lanzador de Hachas del Coliseo", "Soldado de Donquixote Acorazado", "Oficial de Fábrica Rebelde", "Guerrero Enano Engañado", "Campeón de Combate Coliseo",
      "Comandante de Flota Donquixote", "Elite del Coliseo Corrida", "Sub-Líder de Fábrica", "Héroe del Coliseo Legendario", "Mano Derecha de Réplica Doflamingo"
    ],
    9: [
      "Pirata Bestia (Waiter)", "Pirata Bestia (Pleasure)", "Pirata Bestia (Gifters)", "Samurái Traidor de Wano", "Guerrero Ninja de Onigashima",
      "Incursor de la Plaga", "Artillero del Fuego de Wano", "Cazador de la Luna de Wano", "Mercenario de las Sombras de Kaido", "Centinela del Domo de Calavera",
      "Pirata Bestias con Fruta Smile", "Gigante Acuchillador", "Guerrero Shinobi Oscuro", "Comandante de Onigashima", "Sargento de Infantería de Kaido",
      "Guerrero Animal de Wano", "Cazador de Demonios", "Artillero de Balas de Plaga", "Samurái del Filo Envenenado", "Elite Gifters Onigashima",
      "Sub-Oficial de los Piratas de Kaido", "General samurái Traidor", "Líder Gifters de Alto Rango", "Campeón de Onigashima", "Fuerza de Elite de las Tres Plagas"
    ]
  };

  const defaultList = [
    "Rebelde de Grand Line Novato", "Forajido de los Mares", "Espadachín Errante", "Tirador Forajido", "Pirata Veterano"
  ];

  const nameList = stageHenchmenNames[stageId] || defaultList;
  const chosenName = nameList[count % nameList.length];

  return {
    id: skinId,
    name: skinId === "SECUAS" ? `⚔️ Secuas (${count + 1}/25)` : `⚔️ ${chosenName} (${count + 1}/25)`
  };
};

export default function App() {
  // Configuración de Pantallas del juego
  const [currentScreen, setCurrentScreen] = useState<"start" | "battle" | "gameover">("start");
  const [winner, setWinner] = useState<Fighter | null>(null);
  const [battleTimer, setBattleTimer] = useState<number>(99);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isMusicOn, setIsMusicOn] = useState<boolean>(false);
  const [playerCharacter, setPlayerCharacter] = useState<FighterId>("LUFFY");
  const [aiCharacter, setAiCharacter] = useState<FighterId>("BUGGY");
  const [customPlayerName, setCustomPlayerName] = useState<string>("");

  // --- STORY MODE HENCHMEN / SECUACES STATE ---
  const [defeatedHenchmenCount, setDefeatedHenchmenCount] = useState<number>(0);
  const [isBossSpawned, setIsBossSpawned] = useState<boolean>(false);
  const defeatedHenchmenCountRef = useRef<number>(0);
  const isBossSpawnedRef = useRef<boolean>(false);

  // --- STORY MODE & STRAW HAT UNLOCKS STATE ---
  const [gameMode, setGameMode] = useState<"arcade" | "story">("story"); // Default to story mode to show off the maps!
  const [selectedStageId, setSelectedStageId] = useState<number>(1);
  const [unlockedCharacters, setUnlockedCharacters] = useState<FighterId[]>(() => {
    try {
      const saved = localStorage.getItem("onepiece_unlocked_chars");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return ["LUFFY", "ZORO", "ACE", "SHANKS"]; // Luffy, Zoro, Ace and Shanks unlocked from start
  });
  const [completedStageIds, setCompletedStageIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem("onepiece_completed_stages");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });

  // --- DIFICULTAD DEL COMBATE CONTRA IA ---
  const [difficulty, setDifficulty] = useState<"very_easy" | "easy" | "normal" | "hard" | "expert">(() => {
    try {
      const saved = localStorage.getItem("onepiece_difficulty");
      if (saved && ["very_easy", "easy", "normal", "hard", "expert"].includes(saved)) {
        return saved as any;
      }
    } catch (e) {}
    return "normal";
  });

  // --- ADAPTACIÓN MÓVIL (CONTROLES TÁCTILES) ---
  const [showMobileControls, setShowMobileControls] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("onepiece_show_mobile_controls");
      if (saved) return saved === "true";
      
      if (typeof window !== "undefined") {
        return /Mobi|Android|iPhone|iPad|Macintosh/i.test(navigator.userAgent) || window.innerWidth < 1024 || ('ontouchstart' in window);
      }
    } catch (e) {}
    return false;
  });
  const [isWeaponNearby, setIsWeaponNearby] = useState<boolean>(false);
  const [hasEquippedWeaponState, setHasEquippedWeaponState] = useState<boolean>(false);

  // --- CONFIRMACIONES DE REINICIAR (REEMPLAZO DE WINDOW.CONFIRM/ALERT DEBIDO AL IFRAME) ---
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showResetSuccess, setShowResetSuccess] = useState(false);

  // --- PROGRESS CARDS AND CHECKS FOR THE 25 LEVEL TRANSITIONS ---
  const [storySubProgress, setStorySubProgress] = useState<Record<number, number>>(() => {
    try {
      const saved = localStorage.getItem("onepiece_story_subprogress");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (e) {}
    return { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1 };
  });

  const [lastVictoryWasHenchmanMatch, setLastVictoryWasHenchmanMatch] = useState<boolean>(false);
  const [justCompletedSubProgress, setJustCompletedSubProgress] = useState<number>(0);

  // --- ONLINE MULTIPLAYER STATES & REFERENCES ---
  const [onlineMatchState, setOnlineMatchState] = useState<{
    isMultiplayer: boolean;
    myPlayerNumber: number; // 1P o 2P
    lobbyCode: string;
    opponentName: string;
    opponentCharId: FighterId;
    isWaitingForOpponent: boolean;
    errorMsg: string;
    teamSize?: number;
    myTeam?: FighterId[];
    opponentTeam?: FighterId[];
    activeMyIndex?: number;
    activeOpponentIndex?: number;
    isCoop?: boolean;
    simultaneous?: boolean;
  } | null>(null);

  const [onlineTeamSize, setOnlineTeamSize] = useState<number>(3); // Default 3v3, allows 1 to 5
  const [onlinePlayerTeam, setOnlinePlayerTeam] = useState<FighterId[]>(["LUFFY", "ZORO", "SANJI", "BUGGY", "CHOPPER"]);
  const [onlineTeamBots, setOnlineTeamBots] = useState<boolean[]>([false, false, false, false, false]); // Array para saber si un slot de tripulación es un bot
  const [onlineIsCoop, setOnlineIsCoop] = useState<boolean>(false); // Cooperativo o PVP con tu amigo
  const [onlineSimultaneous, setOnlineSimultaneous] = useState<boolean>(true); // Batalla simultánea (todos a la vez)
  const [activeSlotIndex, setActiveSlotIndex] = useState<number>(0);

  // Auxiliares para batallas simultáneas
  const alliesRef = useRef<Fighter[]>([]);
  const enemiesRef = useRef<Fighter[]>([]);

  const [chatMessages, setChatMessages] = useState<{
    id: string;
    sender: string;
    text: string;
    time: string;
    isMe: boolean;
  }[]>([]);

  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [chatInput, setChatInput] = useState<string>("");

  const [enteredLobbyCode, setEnteredLobbyCode] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"local" | "online">("local");
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const socketRef = useRef<WebSocket | null>(null);

  const [justUnlocked, setJustUnlocked] = useState<FighterId[]>([]);
  const [showUnlockModal, setShowUnlockModal] = useState<boolean>(false);
  
  // HUD states para re-renderizado instantáneo de React
  const [playerHealth, setPlayerHealth] = useState(100);
  const [playerEnergy, setPlayerEnergy] = useState(0);
  const [aiHealth, setAiHealth] = useState(100);
  const [aiEnergy, setAiEnergy] = useState(0);
  
  // Contadores de combate
  const [comboCount, setComboCount] = useState<number>(0);
  const [comboLabel, setComboLabel] = useState<string>("");
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [totalDamageDealt, setTotalDamageDealt] = useState<number>(0);

  // Referencias primarias
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gameLoopRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<any>(null);

  // Instancias de Luchadores persistentes por referencia (ahora en la arena extendida)
  const playerRef = useRef<Fighter>(new Fighter("G5", 350, 480));
  const aiRef = useRef<Fighter>(new Fighter("G4", 1450, 480));

  // Entradas de teclado activas de forma segura
  const keysPressedRef = useRef<{ [key: string]: boolean }>({});

  // Partículas y efectos especiales de energía
  const particlesRef = useRef<Particle[]>([]);
  const nextParticleIdRef = useRef<number>(0);
  const cameraShakeRef = useRef<number>(0);
  const screenFlashRef = useRef<number>(0); // 0 a 1 para destello celestial

  // --- WEAPONS ON THE FIELD AND EQUIPPED ---
  const weaponsRef = useRef<WeaponOnGround[]>([]);
  const equippedWeaponRef = useRef<WeaponOnGround | null>(null);
  const [equippedWeapon, setEquippedWeapon] = useState<WeaponOnGround | null>(null);

  // --- FINISH THEM & FATALITY STATES ---
  const [finishThemTimeLeft, setFinishThemTimeLeft] = useState<number>(0);
  const [fatalityActive, setFatalityActive] = useState<boolean>(false);
  const [fatalityMessage, setFatalityMessage] = useState<string>("");
  const [fatalityAttackerId, setFatalityAttackerId] = useState<FighterId | null>(null);
  const fatalityActiveRef = useRef<boolean>(false);
  const fatalityAttackerIsPlayerRef = useRef<boolean>(true);
  const fatalityTimerRef = useRef<number>(0);
  const hadInitialWeaponSpawnRef = useRef(false);
  const playerSpikeCooldownRef = useRef(0);
  const aiSpikeCooldownRef = useRef(0);

  // --- CONTROL DE AUDIO ---
  const toggleSound = () => {
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    if (!nextState) {
      sounds.stopMusic();
      setIsMusicOn(false);
    } else {
      sounds.startMusic();
      setIsMusicOn(true);
    }
  };

  const handleStartBattle = (overrideMode?: "arcade" | "story", customStageId?: number) => {
    // Inicializar Audio Context en el primer clic real del usuario
    sounds.playStart();
    if (soundEnabled) {
      sounds.startMusic();
      setIsMusicOn(true);
    }

    const activeMode = overrideMode || gameMode;
    const activeStageId = customStageId || selectedStageId;

    let pChar = playerCharacter;
    let aChar = aiCharacter;
    let startingAiHealth = 100;

    if (activeMode === "story") {
      const stage = STORY_STAGES.find(s => s.id === activeStageId);
      if (stage) {
        aChar = stage.opponentId;
        // Si el personaje del player no está disponible, le damos Luffy sombrerito
        if (!unlockedCharacters.includes(pChar)) {
          pChar = "LUFFY";
        }
      }
    }

    const isLarge = activeMode === "arcade";
    const center = isLarge ? 1400 : 900;

    // Resetear luchadores con fresh states en posiciones distribuidas del escenario gigante (centrados)
    playerRef.current = new Fighter(pChar, center - 150, 480);
    playerRef.current.maxHealth = 100;
    
    if (activeMode === "story") {
      const stage = STORY_STAGES.find(s => s.id === activeStageId);
      const subProg = storySubProgress[activeStageId] || 1;
      
      if (subProg <= 8) {
        // Combates de Secuaces 1 a 8
        defeatedHenchmenCountRef.current = subProg;
        setDefeatedHenchmenCount(subProg);
        isBossSpawnedRef.current = false;
        setIsBossSpawned(false);

        if (stage) {
          const hInfo = getHenchmanInfo(activeStageId, stage.opponentName, subProg - 1, pChar);
          aiRef.current = new Fighter(hInfo.id, center + 150, 480);
          aiRef.current.name = hInfo.name;
          aiRef.current.isHenchman = true; // Habilitar la paleta de colores alternativa para el secuaz
          
          // La dificultad/HP del secuaz escala gradualmente del combate 1 al 8 de forma ascendente
          const hHealth = Math.min(100, 60 + Math.round((subProg - 1) * 5));
          startingAiHealth = hHealth;
          aiRef.current.health = hHealth;
        } else {
          aiRef.current = new Fighter(aChar, center + 150, 480);
        }
      } else {
        // Combate Final de Boss (Combate #9)
        defeatedHenchmenCountRef.current = 9;
        setDefeatedHenchmenCount(9);
        isBossSpawnedRef.current = true;
        setIsBossSpawned(true);

        if (stage) {
          aiRef.current = new Fighter(stage.opponentId, center + 150, 480);
          aiRef.current.name = `👑 ${stage.opponentName} [JEFE COMBATE FINAL]`;
          startingAiHealth = 100;
          aiRef.current.health = 100;
        } else {
          aiRef.current = new Fighter(aChar, center + 150, 480);
        }
      }
    } else {
      aiRef.current = new Fighter(aChar, center + 150, 480);
    }

    // Aplicar escalado de IA según nivel de dificultad
    let aiSpeedMult = 1.0;
    let aiHealthMult = 1.0;
    if (difficulty === "very_easy") {
      aiSpeedMult = 0.75;
      aiHealthMult = 0.60;
    } else if (difficulty === "easy") {
      aiSpeedMult = 0.90;
      aiHealthMult = 0.80;
    } else if (difficulty === "normal") {
      aiSpeedMult = 1.0;
      aiHealthMult = 1.0;
    } else if (difficulty === "hard") {
      aiSpeedMult = 1.15;
      aiHealthMult = 1.25;
    } else if (difficulty === "expert") {
      aiSpeedMult = 1.30;
      aiHealthMult = 1.55;
    }

    if (aiRef.current) {
      aiRef.current.speed = Math.max(2.0, aiRef.current.speed * aiSpeedMult);
      const adjustedAIHP = Math.max(15, Math.round(aiRef.current.health * aiHealthMult));
      aiRef.current.health = adjustedAIHP;
      aiRef.current.maxHealth = adjustedAIHP;
      startingAiHealth = adjustedAIHP;
    }
    
    if (customPlayerName.trim() !== "") {
      playerRef.current.name = customPlayerName.trim();
    }
    
    setPlayerHealth(100);
    setPlayerEnergy(0);
    setAiHealth(startingAiHealth);
    setAiEnergy(0);
    setComboCount(0);
    setComboLabel("");
    setMaxCombo(0);
    setTotalDamageDealt(0);
    setBattleTimer(99);
    setWinner(null);
    particlesRef.current = [];
    weaponsRef.current = [];
    hadInitialWeaponSpawnRef.current = false;
    equippedWeaponRef.current = null;
    setEquippedWeapon(null);

    // Cambiar de pantalla
    setCurrentScreen("battle");
  };

  // --- CREACIÓN DE PARTÍCULAS ---
  const createExplosion = (x: number, y: number, color: string, count: number, type: Particle["type"]) => {
    for (let i = 0; i < count; i++) {
      let angle = Math.random() * Math.PI * 2;
      let speed = 2 + Math.random() * 8;
      let particleColor = color;
      let radius = type === "smoke" ? 10 + Math.random() * 15 : 2 + Math.random() * 4;
      let maxLife = type === "smoke" ? 30 + Math.random() * 20 : 15 + Math.random() * 15;
      let vx = Math.cos(angle) * speed;
      let vy = Math.sin(angle) * speed - (type === "smoke" ? 1 : 0);

      if (type === "blood") {
        // Spray de sangre realista hacia arriba y hacia afuera (salpicadura)
        angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7; // Ángulo ascendente
        speed = 3 + Math.random() * 7;
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
        // Tamaños variados para gotas finas y gruesas
        radius = 1.5 + Math.random() * 3.5;
        // Variación orgánica de tonos rojos y carmesí para dar sensación de profundidad
        const bloodColors = ["#8b0000", "#a30000", "#b22222", "#9e1b1b", "#d01c1c"];
        particleColor = bloodColors[Math.floor(Math.random() * bloodColors.length)];
        // Más tiempo de vida para que puedan caer al suelo antes de desvanecerse
        maxLife = 35 + Math.random() * 25;
      }

      particlesRef.current.push({
        id: nextParticleIdRef.current++,
        x,
        y,
        vx,
        vy,
        radius,
        color: particleColor,
        alpha: 1,
        life: 0,
        maxLife,
        type
      });
    }
  };

  // --- EFECTOS DE IMPACTO EXPLOSIVO ---
  const spawnHitEffects = (x: number, y: number, attackerId: string, isBlocked: boolean) => {
    // Agitar pantalla
    cameraShakeRef.current = isBlocked ? 6 : 14;

    if (isBlocked) {
      // Destello circular amarillo/metalizado
      createExplosion(x, y, "#ffe680", 12, "spark");
      createExplosion(x, y, "rgba(255,255,255,0.8)", 6, "smoke");
      return;
    }

    // SIEMPRE generar partículas de sangre salpicando con física si el golpe conecta y no se bloquea
    createExplosion(x, y, "#d01c1c", 16, "blood");

    if (attackerId === "G5") {
      // Gear 5: Rayos dorados divinos, nubes cómicas y chispas de luz celestial
      createExplosion(x, y, "#fffae6", 16, "spark");
      createExplosion(x, y, "#ffd700", 12, "lightning");
      createExplosion(x, y, "rgba(255,255,255,0.9)", 8, "smoke");
    } else if (attackerId === "G4") {
      // Gear 4: Rayos de Haki de Conquistador negros y crimson oscuros abrasadores
      createExplosion(x, y, "#ff1a40", 16, "spark");
      createExplosion(x, y, "#000000", 10, "haki");
      createExplosion(x, y, "rgba(100,5,20,0.6)", 8, "smoke");
    } else if (attackerId === "ZORO") {
      // Zoro: Slashes de luz azul-verde y chispas de katanas
      createExplosion(x, y, "#2ecc71", 16, "spark");
      createExplosion(x, y, "#00ff88", 12, "lightning");
      createExplosion(x, y, "rgba(255,255,255,0.9)", 8, "smoke");
    } else if (attackerId === "BUGGY") {
      // Buggy: Confetis polares multicolor de payaso
      createExplosion(x, y, "#ff3c69", 8, "spark");
      createExplosion(x, y, "#3cb3ff", 8, "spark");
      createExplosion(x, y, "#ffd700", 8, "spark");
      createExplosion(x, y, "rgba(255,255,255,0.8)", 6, "smoke");
    } else if (attackerId === "CHOPPER") {
      // Chopper: Pétalos de cerezo suaves y copos de nieve
      createExplosion(x, y, "#ffb6c1", 12, "spark");
      createExplosion(x, y, "#ffffff", 10, "spark");
      createExplosion(x, y, "rgba(255,192,203,0.5)", 6, "smoke");
    } else if (attackerId === "SANJI") {
      // Sanji: Diable Jambe explosión ardiente
      createExplosion(x, y, "#ff4500", 18, "spark");
      createExplosion(x, y, "#ffd700", 12, "lightning");
      createExplosion(x, y, "rgba(255,100,0,0.5)", 8, "smoke");
    } else if (attackerId === "LUFFY") {
      // Luffy: Impacto rosado de goma elástica
      createExplosion(x, y, "#fbc5c5", 14, "spark");
      createExplosion(x, y, "#ff3c69", 10, "spark");
      createExplosion(x, y, "rgba(244,63,94,0.35)", 8, "smoke");
    } else if (attackerId === "DEKU") {
      // Deku: Rayos verdes de One For All Full Cowl y ráfagas de aire cyan
      createExplosion(x, y, "#10b981", 16, "lightning");
      createExplosion(x, y, "#06b6d4", 12, "spark");
      createExplosion(x, y, "rgba(16,185,129,0.35)", 8, "smoke");
    } else if (attackerId === "GOKU") {
      // Goku: Aura de ki dorada Súper Saiyajin y ráfagas azules de Kamehameha
      createExplosion(x, y, "#f59e0b", 16, "spark");
      createExplosion(x, y, "#3b82f6", 12, "lightning");
      createExplosion(x, y, "rgba(245,158,11,0.4)", 8, "smoke");
    } else if (attackerId === "ASTA") {
      // Asta: Chispas negras de antimagia de la espada Danma y fuego carmesí
      createExplosion(x, y, "#000000", 16, "haki");
      createExplosion(x, y, "#ef4444", 12, "spark");
      createExplosion(x, y, "rgba(30,30,30,0.75)", 8, "smoke");
    } else if (attackerId === "KORO") {
      // Koro-sensei: Tentáculos amarillos juguetones y destellos de velocidad de Mach 20
      createExplosion(x, y, "#eab308", 18, "spark");
      createExplosion(x, y, "#ffffff", 10, "spark");
      createExplosion(x, y, "rgba(234,179,8,0.3)", 8, "smoke");
    } else if (attackerId === "ACE") {
      // Ace: Destellos de fuego ardiente y humo negro
      createExplosion(x, y, "#e67e22", 16, "spark");
      createExplosion(x, y, "#f1c40f", 12, "spark");
      createExplosion(x, y, "rgba(80,80,80,0.7)", 8, "smoke");
    } else if (attackerId === "SHANKS") {
      // Shanks: Rayos de Haki de Conquistador carmesí y negro
      createExplosion(x, y, "#ff1a40", 18, "spark");
      createExplosion(x, y, "#000000", 12, "haki");
      createExplosion(x, y, "rgba(40,10,20,0.6)", 8, "smoke");
    } else {
      // General: Destellos y humo para cualquier otro atacante
      createExplosion(x, y, "#eab308", 14, "spark");
      createExplosion(x, y, "rgba(255,255,255,0.7)", 6, "smoke");
    }
  };

  // --- EFECTO DE IMPACTO ESPECIAL CELESTIAL ---
  const triggerSpecialFlash = () => {
    screenFlashRef.current = 0.85; // Destello de pantalla temporal
  };

  // --- SECUENCIA DE FATALITY ESPECIAL ---
  const triggerFatalitySequence = (attackerIsPlayer: boolean = true) => {
    const player = playerRef.current;
    const ai = aiRef.current;
    
    const attacker = attackerIsPlayer ? player : ai;
    const victim = attackerIsPlayer ? ai : player;
    
    if (!victim.isFinishThemDizzy || fatalityActiveRef.current) return;
    
    fatalityActiveRef.current = true;
    fatalityAttackerIsPlayerRef.current = attackerIsPlayer;
    setFatalityActive(true);
    fatalityTimerRef.current = 180; // 3 segundos a 60 FPS
    
    // Guardar posiciones anteriores para efectos visuales de teletransporte
    const prevPlayerX = player.x;
    const prevPlayerY = player.y;
    const prevAiX = ai.x;
    const prevAiY = ai.y;

    const isLargeStage = !!(onlineMatchState?.isMultiplayer || gameMode === "arcade");
    const currentStageWidth = isLargeStage ? LARGE_STAGE_WIDTH : STAGE_WIDTH;
    const centerX = currentStageWidth / 2;

    // Teletransportar a ambos luchadores al centro de la arena de cara a cara
    if (attackerIsPlayer) {
      player.x = centerX - 80;
      ai.x = centerX + 80;
      player.facing = "right";
      ai.facing = "left";
    } else {
      ai.x = centerX - 80;
      player.x = centerX + 80;
      ai.facing = "right";
      player.facing = "left";
    }
    player.y = 480;
    ai.y = 480;

    // Detener cualquier velocidad
    player.vx = 0;
    player.vy = 0;
    ai.vx = 0;
    ai.vy = 0;

    // Efectos de humo/rayos en las posiciones anteriores (desvanecimiento)
    createExplosion(prevPlayerX, prevPlayerY - 50, "#ffffff", 15, "smoke");
    createExplosion(prevPlayerX, prevPlayerY - 50, "#00ccff", 10, "lightning");
    createExplosion(prevAiX, prevAiY - 50, "#ffffff", 15, "smoke");
    createExplosion(prevAiX, prevAiY - 50, "#ff3300", 10, "lightning");

    // Efectos de humo/rayos en las nuevas posiciones en el centro (aparición)
    createExplosion(player.x, player.y - 50, "#ffffff", 20, "smoke");
    createExplosion(player.x, player.y - 50, "#00ccff", 15, "lightning");
    createExplosion(ai.x, ai.y - 50, "#ffffff", 20, "smoke");
    createExplosion(ai.x, ai.y - 50, "#ff3300", 15, "lightning");
    
    // Configurar mensajes épicos por personaje
    let msg = "¡FATALITY SUPREMO!";
    if (attacker.id === "G5") {
      msg = "¡FATALITY DIVINA! GOMU GOMU NO GIGANT BLAST ⚡️";
    } else if (attacker.id === "G4") {
      msg = "¡FATALITY COLOSAL! GOMU GOMU NO KING COBRA 🐍";
    } else if (attacker.id === "LUFFY") {
      msg = "¡FATALITY DE GOMA! GOMU GOMU NO JET GATLING ☄️";
    } else if (attacker.id === "ZORO") {
      msg = "¡FATALITY DEL REY DEL INFIERNO! TRIPLE CORTE CELESTIAL ENMA ⚔️";
    } else if (attacker.id === "SANJI") {
      msg = "¡FATALITY DE FUEGO! DIABLE JAMBE: CONCASSÉ INFERNAL 🔥";
    } else if (attacker.id === "CHOPPER") {
      msg = "¡FATALITY MÉDICO! IMPACTO DE CEREZO DE RUNDOWN 🌸";
    } else if (attacker.id === "NAMI") {
      msg = "¡FATALITY DE TRUENOS! GRAN TORMENTA DE ZEUS ⚡️";
    } else if (attacker.id === "USOPP") {
      msg = "¡FATALITY DE FRANCOTIRADOR! ESTRELLA VERDE RAPTOR INFERNAL 🌱";
    } else if (attacker.id === "ROBIN") {
      msg = "¡FATALITY DE MIL FLORES! MIL FLEUR GIGANTE GIGA SLAM 🧤";
    } else if (attacker.id === "FRANKY") {
      msg = "¡FATALITY DE COLA! RADICAL DESTRUCTOR BEAM 🦾";
    } else if (attacker.id === "BROOK") {
      msg = "¡FATALITY MUSICAL! CANCIÓN DE LOS TRES PASOS AL ACORDE SOLITARIO 🎻";
    } else if (attacker.id === "JINBE") {
      msg = "¡FATALITY GYOJIN! PUÑO DE AGUA DE LA ARENA COMPLETA 🌊";
    } else if (attacker.id === "ACE") {
      msg = "¡FATALITY ARDIENTE! GRAN COMETA DE FUEGO DAISHINKI 🔥";
    } else if (attacker.id === "SHANKS") {
      msg = "¡FATALITY DE EMPERADOR! TAJO EXTENSO HAKI DE CONQUISTADOR 👑";
    } else if (attacker.id === "DEKU") {
      msg = "¡FATALITY HEROICO! DETROIT SMASH AL 100% 💥";
    } else if (attacker.id === "GOKU") {
      msg = "¡FATALITY SAIYAN! SUPREMO KAMEHAMEHA DIVINO 🌌";
    } else if (attacker.id === "ASTA") {
      msg = "¡FATALITY ANTIMAGIA! CORTE DEL CAZADOR DE DEMONIOS EXTREMO 🛡️";
    } else if (attacker.id === "KORO") {
      msg = "¡FATALITY DE MACH 20! SALVA DE TENTÁCULOS DE ALTA VELOCIDAD 👨‍🏫";
    }
    
    setFatalityMessage(msg);
    setFatalityAttackerId(attacker.id);
    
    // Sonidos devastadores y flashes continuos
    sounds.playSpecial();
    sounds.playHit();
    screenFlashRef.current = 1.0;
    cameraShakeRef.current = 30;
    
    // Primera explosión masiva
    const tx = victim.x;
    const ty = victim.y - 70;
    createExplosion(tx, ty, "#d01c1c", 100, "blood");
    createExplosion(tx, ty, "#ff1a40", 40, "spark");
    createExplosion(tx, ty, "rgba(20,20,20,0.8)", 30, "smoke");
  };

  // --- COMBOS SISTEMA ---
  let comboResetTimer = 0;
  const registerPlayerHit = (damage: number) => {
    setTotalDamageDealt(prev => prev + damage);
    
    // Incrementar combo
    setComboCount(prev => {
      const nextCombo = prev + 1;
      if (nextCombo > maxCombo) {
        setMaxCombo(nextCombo);
      }
      
      // Mensajes de combo locos en base a los clásicos ataques de Luffy
      if (nextCombo === 2) setComboLabel("GOMU GOMU NO...");
      else if (nextCombo === 3) setComboLabel("STRETCH HIT!");
      else if (nextCombo === 4) setComboLabel("GEAR ATTACK!");
      else if (nextCombo === 5) setComboLabel("COMBO LIBERADOR!");
      else if (nextCombo >= 6) setComboLabel("¡GODLIKE NIKA STRIKE!");
      
      return nextCombo;
    });

    comboResetTimer = 90; // 1.5 segundos para reiniciar el combo
  };

  // --- CONTROL DE TECLADO ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
        return;
      }
      const key = e.key.toLowerCase();
      const code = e.code;
      
      // Controlar barra espaciadora por separado para bloqueo
      if (code === "Space") {
        e.preventDefault();
        keysPressedRef.current["space"] = true;
      } else {
        keysPressedRef.current[key] = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
        return;
      }
      const key = e.key.toLowerCase();
      const code = e.code;
      
      if (code === "Space") {
        keysPressedRef.current["space"] = false;
      } else {
        keysPressedRef.current[key] = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // --- RELOJ DEL TEMPORIZADOR DE LA PELEA ---
  useEffect(() => {
    if (currentScreen === "battle") {
      timerIntervalRef.current = setInterval(() => {
        setBattleTimer(prev => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            // El tiempo terminó: comparar barra de vida
            const p = playerRef.current;
            const a = aiRef.current;
            if (p.health > a.health) {
              handleGameOver(p);
            } else if (a.health > p.health) {
              handleGameOver(a);
            } else {
              // Empate (victoria al player por defecto en arcade!)
              handleGameOver(p);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [currentScreen]);

  // --- FIN DE LA PARTIDA ---
  const handleGameOver = (winnerFighter: Fighter) => {
    setWinner(winnerFighter);
    
    // Reproducir fanfarria según resultado
    const isPlayerWin = winnerFighter.id === playerCharacter;
    if (isPlayerWin) {
      sounds.playVictory();

      // REGISTRAR PROGRESO DEL MODO HISTORIA
      if (gameMode === "story") {
        const currentSubProgress = storySubProgress[selectedStageId] || 1;
        
        if (currentSubProgress <= 8) {
          // El jugador venció a un secuaz de nivel
          const nextSub = currentSubProgress + 1;
          const nextProgress = { ...storySubProgress, [selectedStageId]: nextSub };
          setStorySubProgress(nextProgress);
          localStorage.setItem("onepiece_story_subprogress", JSON.stringify(nextProgress));
          
          setLastVictoryWasHenchmanMatch(true);
          setJustCompletedSubProgress(currentSubProgress);
        } else {
          // El jugador venció al Jefe del Capítulo (Combate #9)
          setLastVictoryWasHenchmanMatch(false);
          setJustCompletedSubProgress(9);

          const stage = STORY_STAGES.find(s => s.id === selectedStageId);
          if (stage) {
            // Guardar nivel de historia como completado
            let nextCompletedList = [...completedStageIds];
            if (!nextCompletedList.includes(selectedStageId)) {
              nextCompletedList.push(selectedStageId);
              setCompletedStageIds(nextCompletedList);
              localStorage.setItem("onepiece_completed_stages", JSON.stringify(nextCompletedList));
            }

            // Desbloquear personajes de recompensa
            let nextUnlockedList = [...unlockedCharacters];
            let newlyUnlocked: FighterId[] = [];
            
            stage.unlocks.forEach(charId => {
              if (!nextUnlockedList.includes(charId)) {
                nextUnlockedList.push(charId);
                newlyUnlocked.push(charId);
              }
            });

            if (newlyUnlocked.length > 0) {
              setUnlockedCharacters(nextUnlockedList);
              localStorage.setItem("onepiece_unlocked_chars", JSON.stringify(nextUnlockedList));
              setJustUnlocked(newlyUnlocked);
              setShowUnlockModal(true);
            }
          }
        }
      } else {
        setLastVictoryWasHenchmanMatch(false);
      }
    } else {
      sounds.playDefeat();
      setLastVictoryWasHenchmanMatch(false);
    }

    sounds.stopMusic();
    setIsMusicOn(false);
    setCurrentScreen("gameover");
    
    if (gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current);
      gameLoopRef.current = null;
    }
  };

  // --- CONTROL DE MULTIPLAYER ONLINE POR WEBSOCKET ---
  const handleLeaveOnlineLobby = () => {
    if (socketRef.current) {
      try {
        socketRef.current.send(JSON.stringify({ type: "leave_room" }));
      } catch (e) {}
      socketRef.current.close();
      socketRef.current = null;
    }
    setOnlineMatchState(null);
  };

  const initOnlineSocket = (mode: "create" | "join", codeToJoin?: string, forceCoop?: boolean) => {
    if (forceCoop !== undefined) {
      setOnlineIsCoop(forceCoop);
    }
    // Inicializar estado de carga de sala
    setChatMessages([]);
    setOnlineMatchState({
      isMultiplayer: true,
      myPlayerNumber: 1,
      lobbyCode: "",
      opponentName: "Espera...",
      opponentCharId: "BUGGY",
      isWaitingForOpponent: true,
      errorMsg: ""
    });

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/ws`;
    
    let ws: WebSocket;
    try {
      ws = new WebSocket(wsUrl);
      socketRef.current = ws;
    } catch (err) {
      setOnlineMatchState(prev => prev ? {
        ...prev,
        errorMsg: "Error de red: No se pudo instanciar el socket en /ws."
      } : null);
      return;
    }

    ws.onopen = () => {
      try {
        if (mode === "create") {
          ws.send(JSON.stringify({
            type: "create_room",
            payload: {
              name: customPlayerName || "Pirata Local",
              charId: onlinePlayerTeam[0] || playerCharacter,
              team: onlinePlayerTeam.slice(0, onlineTeamSize),
              teamSize: onlineTeamSize,
              isCoop: forceCoop !== undefined ? forceCoop : onlineIsCoop,
              simultaneous: onlineSimultaneous
            }
          }));
        } else {
          ws.send(JSON.stringify({
            type: "join_room",
            payload: {
              code: codeToJoin ? codeToJoin.trim().toUpperCase() : "",
              name: customPlayerName || "Pirata Invitado",
              charId: onlinePlayerTeam[0] || playerCharacter,
              team: onlinePlayerTeam.slice(0, onlineTeamSize)
            }
          }));
        }
      } catch (e) {
        setOnlineMatchState(prev => prev ? {
          ...prev,
          errorMsg: "Error al transmitir datos de sala por red."
        } : null);
      }
    };

    ws.onmessage = (event) => {
      try {
        const packet = JSON.parse(event.data);
        const { type, payload } = packet;

        switch (type) {
          case "room_created": {
            setOnlineMatchState(prev => prev ? {
              ...prev,
              myPlayerNumber: 1,
              lobbyCode: payload.code,
              teamSize: payload.teamSize || 1,
              isCoop: payload.isCoop,
              simultaneous: payload.simultaneous,
              isWaitingForOpponent: true,
              errorMsg: ""
            } : null);
            break;
          }

          case "room_joined": {
            setOnlineMatchState(prev => prev ? {
              ...prev,
              myPlayerNumber: 2,
              lobbyCode: payload.code,
              opponentName: payload.opponent.name,
              opponentCharId: payload.opponent.charId as FighterId,
              teamSize: payload.teamSize || 1,
              isCoop: payload.isCoop,
              simultaneous: payload.simultaneous,
              isWaitingForOpponent: false,
              errorMsg: ""
            } : null);
            break;
          }

          case "room_ready": {
            sounds.playStart();
            setOnlineMatchState(prev => prev ? {
              ...prev,
              opponentName: payload.opponent.name,
              opponentCharId: payload.opponent.charId as FighterId,
              teamSize: payload.teamSize || 1,
              isCoop: payload.isCoop,
              simultaneous: payload.simultaneous,
              isWaitingForOpponent: false,
              errorMsg: ""
            } : null);
            break;
          }

          case "start_match": {
            sounds.playStart();
            const isP1 = mode === "create";
            const myNum = isP1 ? 1 : 2;
            const myInfo = isP1 ? payload.players[0] : payload.players[1];
            const oppInfo = isP1 ? payload.players[1] : payload.players[0];

            const matchTeamSize = payload.teamSize || 1;
            const myTeam = (myInfo.team || [myInfo.charId]).slice(0, matchTeamSize) as FighterId[];
            const opponentTeam = (oppInfo.team || [oppInfo.charId]).slice(0, matchTeamSize) as FighterId[];

            const pChar = myTeam[0] || playerCharacter;
            const aChar = opponentTeam[0] || (oppInfo.charId as FighterId);
            
            const isCoop = !!payload.isCoop;
            const simultaneous = payload.simultaneous !== undefined ? !!payload.simultaneous : true;

            // Re-inicializamos de forma sincronizada bilateralmente (centrados en la arena gigante)
            if (isCoop) {
              // En cooperativo, ambos jugadores aparecen en el lado izquierdo-centro de la arena como aliados, uno al lado del otro
              if (myNum === 1) {
                playerRef.current = new Fighter(pChar, 1150, 480);
                aiRef.current = new Fighter(aChar, 1300, 480);
              } else {
                playerRef.current = new Fighter(pChar, 1300, 480);
                aiRef.current = new Fighter(aChar, 1150, 480);
              }
              playerRef.current.facing = "right";
              aiRef.current.facing = "right";
            } else {
              // En PvP, aparecen frente a frente en el centro de la arena
              if (myNum === 1) {
                playerRef.current = new Fighter(pChar, 1250, 480);
                aiRef.current = new Fighter(aChar, 1550, 480);
              } else {
                playerRef.current = new Fighter(pChar, 1550, 480);
                aiRef.current = new Fighter(aChar, 1250, 480);
              }
            }

            aiRef.current.name = oppInfo.name;
            if (customPlayerName.trim() !== "") {
              const isBot = !!onlineTeamBots[0];
              const baseName = customPlayerName.trim();
              playerRef.current.name = isBot ? `${baseName} (BOT 🤖)` : baseName;
            }

            // Inicializar aliados y enemigos auxiliares si simultaneous es true
            alliesRef.current = [];
            enemiesRef.current = [];

            if (isCoop) {
              // Co-op mode: Player 1 and Player 2 are allies.
              // Allies include remaining myTeam (starting from index 1)
              if (simultaneous && matchTeamSize > 1) {
                for (let i = 1; i < matchTeamSize; i++) {
                  const allyChar = myTeam[i];
                  if (allyChar) {
                    const spawnX = (myNum === 1) ? 1150 - 150 * i : 1300 + 150 * i;
                    const allyFighter = new Fighter(allyChar, spawnX, 480);
                    allyFighter.name = `${allyFighter.name} (BOT 🤖)`;
                    allyFighter.facing = "right";
                    alliesRef.current.push(allyFighter);
                  }
                }
              }
              // Enemies are the bosses from bossTeam!
              const bosses = (payload.bossTeam && payload.bossTeam.length > 0) ? payload.bossTeam : ["BUGGY"];
              for (let i = 0; i < bosses.length; i++) {
                const enemyChar = bosses[i];
                if (enemyChar) {
                  const spawnX = 1600 + 150 * i;
                  const enemyFighter = new Fighter(enemyChar as FighterId, spawnX, 480);
                  const charName = ALL_CHARACTERS.find(c => c.id === enemyChar)?.name || "Boss";
                  enemyFighter.name = `👑 Boss ${charName} (CPU 🤖)`;
                  enemyFighter.facing = "left";
                  enemiesRef.current.push(enemyFighter);
                }
              }
            } else {
              // PVP mode
              if (simultaneous && matchTeamSize > 1) {
                for (let i = 1; i < matchTeamSize; i++) {
                  const allyChar = myTeam[i];
                  if (allyChar) {
                    const spawnX = (myNum === 1) ? 1250 - 150 * i : 1550 + 150 * i;
                    const allyFighter = new Fighter(allyChar, spawnX, 480);
                    allyFighter.name = `${allyFighter.name} (BOT 🤖)`;
                    alliesRef.current.push(allyFighter);
                  }
                }
                for (let i = 1; i < matchTeamSize; i++) {
                  const enemyChar = opponentTeam[i];
                  if (enemyChar) {
                    const spawnX = (myNum === 1) ? 1550 + 150 * i : 1250 - 150 * i;
                    const enemyFighter = new Fighter(enemyChar, spawnX, 480);
                    enemyFighter.name = `${enemyFighter.name} (BOT 🤖)`;
                    enemiesRef.current.push(enemyFighter);
                  }
                }
              }
            }

            setOnlineMatchState({
              isMultiplayer: true,
              myPlayerNumber: myNum,
              lobbyCode: payload.code || "",
              opponentName: oppInfo.name,
              opponentCharId: aChar,
              isWaitingForOpponent: false,
              errorMsg: "",
              teamSize: matchTeamSize,
              myTeam,
              opponentTeam,
              activeMyIndex: 0,
              activeOpponentIndex: 0,
              isCoop,
              simultaneous
            });

            setPlayerHealth(100);
            setPlayerEnergy(0);
            setAiHealth(100);
            setAiEnergy(0);
            setComboCount(0);
            setComboLabel("");
            setMaxCombo(0);
            setTotalDamageDealt(0);
            setBattleTimer(99);
            setWinner(null);
            particlesRef.current = [];
            weaponsRef.current = [];
            hadInitialWeaponSpawnRef.current = false;
            equippedWeaponRef.current = null;
            setEquippedWeapon(null);

            // Disparar pantalla combate
            setCurrentScreen("battle");
            break;
          }

          case "opponent_sync": {
            const opp = aiRef.current;
            if (opp) {
              const oldState = opp.state;

              // Actualización dinámica de personaje en sincronización de equipo
              if (payload.charId && opp.id !== payload.charId) {
                opp.id = payload.charId;
                const tempFighter = new Fighter(payload.charId as FighterId, opp.x, opp.y);
                opp.name = payload.name || tempFighter.name;
                opp.baseHeight = tempFighter.baseHeight;
                opp.width = tempFighter.width;
                opp.speed = tempFighter.speed;
                opp.jumpForce = tempFighter.jumpForce;

                // Alerta flotante
                setComboLabel(`¡Rival sacó a ${tempFighter.name}!`);
                setComboCount(1);
                setTimeout(() => {
                  setComboCount(0);
                  setComboLabel("");
                }, 3000);
              }

              if (payload.activeMyIndex !== undefined && payload.activeMyIndex !== onlineMatchState?.activeOpponentIndex) {
                setOnlineMatchState(prev => prev ? {
                  ...prev,
                  activeOpponentIndex: payload.activeMyIndex
                } : null);
              }

              opp.x = payload.x;
              opp.y = payload.y;
              opp.state = payload.state;
              opp.health = payload.health;
              opp.energy = payload.energy;
              opp.facing = payload.facing;
              opp.animationFrame = payload.animationFrame;
              opp.hitstun = payload.hitstun;
              opp.equippedWeapon = payload.equippedWeapon;
              opp.equippedWeaponDamageBonus = payload.equippedWeaponDamageBonus;

              // Determinar si el oponente ya no está atacando para resetear hasDeliveredHit
              const isAttackingState = 
                payload.state === FighterState.HITTING_FAST || 
                payload.state === FighterState.HITTING_KICK || 
                payload.state === FighterState.HITTING_SPECIAL;

              if (!isAttackingState) {
                opp.hasDeliveredHit = false;
              } else if (payload.state !== oldState) {
                // Si transiciona a un estado de ataque diferente, resetear hasDeliveredHit
                opp.hasDeliveredHit = false;
              }

              // @ts-ignore
              if (payload.attackTriggered) {
                // @ts-ignore
                if (payload.attackTriggered !== opp.lastAttackTriggered) {
                  // @ts-ignore
                  opp.lastAttackTriggered = payload.attackTriggered;
                  opp.hasDeliveredHit = false; // Resetear para el nuevo ataque registrado
                  if (payload.attackTriggered === "special") {
                    sounds.playSpecial();
                  } else {
                    sounds.playSwish();
                  }
                }
              } else {
                // @ts-ignore
                opp.lastAttackTriggered = null;
              }

              // Si es Co-op, sincronizar enemigos de Player 1 a Player 2
              if (payload.enemies && Array.isArray(payload.enemies)) {
                payload.enemies.forEach((enemyData: any, idx: number) => {
                  const enemy = enemiesRef.current[idx];
                  if (enemy) {
                    enemy.x = enemyData.x;
                    enemy.y = enemyData.y;
                    enemy.state = enemyData.state;
                    enemy.health = enemyData.health;
                    enemy.energy = enemyData.energy;
                    enemy.facing = enemyData.facing;
                    enemy.animationFrame = enemyData.animationFrame;
                    enemy.hitstun = enemyData.hitstun;
                    enemy.equippedWeapon = enemyData.equippedWeapon;
                    enemy.equippedWeaponDamageBonus = enemyData.equippedWeaponDamageBonus;
                    
                    const isAttacking = 
                      enemyData.state === FighterState.HITTING_FAST || 
                      enemyData.state === FighterState.HITTING_KICK || 
                      enemyData.state === FighterState.HITTING_SPECIAL;

                    if (!isAttacking) {
                      enemy.hasDeliveredHit = false;
                    }
                  }
                });
              }
            }
            break;
          }

          case "coop_damage_apply": {
            const { enemyIndex, damage, attackerX, impactX, impactY, attackerId, blocked } = payload;
            const enemy = enemiesRef.current[enemyIndex];
            if (enemy && enemy.state !== FighterState.KO) {
              const res = enemy.takeDamage(
                { damage, hitstun: 15, knockback: 6 },
                attackerX,
                () => sounds.playHit(),
                () => sounds.playBlock()
              );
              if (impactX && impactY) {
                spawnHitEffects(impactX, impactY, attackerId || "LUFFY", blocked !== undefined ? blocked : res.blocked);
              }
            }
            break;
          }

          case "opponent_effect": {
            createExplosion(payload.x, payload.y, payload.color, payload.count, payload.type);
            break;
          }

          case "received_chat": {
            const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            setChatMessages(prev => [
              ...prev,
              {
                id: Math.random().toString(36).substring(2, 9),
                sender: payload.senderName || "Pirata",
                text: payload.text,
                time: timeStr,
                isMe: payload.senderName === (customPlayerName || "Pirata Local")
              }
            ]);
            setIsChatOpen(currentIsOpen => {
              if (!currentIsOpen) {
                setUnreadCount(p => p + 1);
              }
              return currentIsOpen;
            });
            break;
          }

          case "opponent_disconnected": {
            sounds.playDefeat();
            setOnlineMatchState(prev => prev ? {
              ...prev,
              errorMsg: "El oponente se ha desconectado de la sala.",
              isWaitingForOpponent: true,
              opponentName: "",
              opponentCharId: undefined,
              opponentTeam: undefined
            } : null);
            setCurrentScreen("start");
            break;
          }

          case "error": {
            let userFriendlyErr = "No se pudo acceder a la sala.";
            if (payload === "sala_no_existe") {
              userFriendlyErr = "El código ingresado no existe o venció.";
            } else if (payload === "sala_llena") {
              userFriendlyErr = "La sala especificada ya consta de 2 combatientes.";
            }
            setOnlineMatchState(prev => prev ? {
              ...prev,
              errorMsg: userFriendlyErr
            } : null);
            break;
          }
        }
      } catch (err) {
        console.error("Error leyendo ws pack:", err);
      }
    };

    ws.onerror = (err) => {
      console.error("WebSocket Error:", err);
      setOnlineMatchState(prev => prev ? {
        ...prev,
        errorMsg: "Error de red: No se pudo conectar al servidor de batalla en esta URL."
      } : null);
    };

    ws.onclose = (event) => {
      console.warn("WebSocket Closed:", event);
      setOnlineMatchState(prev => {
        if (prev && (prev.isWaitingForOpponent || !prev.errorMsg)) {
          return {
            ...prev,
            errorMsg: `Desconectado del servidor de batalla (Cód: ${event.code || '1006'}). Asegúrate de estar en una conexión estable.`
          };
        }
        return prev;
      });
    };
  };

  const sendChatMessage = (text: string) => {
    if (!text.trim()) return;
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: "send_chat",
        payload: { text }
      }));
    }
  };

  // Asegurar liberación de WebSocket al desmontar el componente general
  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, []);

  // --- LOOP PRINCIPAL DEL JUEGO (60 FPS CANVAS) ---
  useEffect(() => {
    if (currentScreen !== "battle") return;

    const mainCanvas = canvasRef.current;
    if (!mainCanvas) return;
    const mainCtx = mainCanvas.getContext("2d");
    if (!mainCtx) return;

    // Crear el lienzo fuera de pantalla principal (1024x576) para mantener toda la lógica de dibujo intacta
    const offscreenCanvas = document.createElement("canvas");
    offscreenCanvas.width = 1024;
    offscreenCanvas.height = 576;
    const ctx = offscreenCanvas.getContext("2d");
    if (!ctx) return;

    // Crear el lienzo de pixelación de baja resolución (384x216) para dar un efecto retro pixel art real
    const pixelationCanvas = document.createElement("canvas");
    pixelationCanvas.width = 384; // 16:9 retro resolution (384x216)
    pixelationCanvas.height = 216;
    const pixelationCtx = pixelationCanvas.getContext("2d");
    if (!pixelationCtx) return;

    // Redefinimos localmente la variable 'canvas' para que apunte al offscreenCanvas
    // de forma que las llamadas a canvas.width y canvas.height sigan operando a 1024x576 sin romper físicas ni cámara
    const canvas = offscreenCanvas;

    const player = playerRef.current;
    const ai = aiRef.current;
    const groundY = 480;

    const spawnRandomWeapon = (forcedX?: number) => {
      const weaponTypes: Array<{
        name: string;
        type: "sandai" | "climatact" | "shusui" | "gryphon" | "kusanagi" | "pistol" | "axe" | "hammer";
        glowColor: string;
        damageBonus: number;
        color: string;
      }> = [
        { name: "Sandai Kitetsu ⚔️", type: "sandai", glowColor: "rgba(239, 68, 68, 0.8)", damageBonus: 1.35, color: "#ef4444" },
        { name: "Clima-Tact 🌩️", type: "climatact", glowColor: "rgba(34, 211, 238, 0.8)", damageBonus: 1.15, color: "#22d3ee" },
        { name: "Shusui ⚔️", type: "shusui", glowColor: "rgba(168, 85, 247, 0.8)", damageBonus: 1.25, color: "#a855f7" },
        { name: "Gryphon 👑", type: "gryphon", glowColor: "rgba(250, 204, 21, 0.8)", damageBonus: 1.40, color: "#eab308" },
        { name: "Kusanagi 🗡️", type: "kusanagi", glowColor: "rgba(59, 130, 246, 0.8)", damageBonus: 1.30, color: "#3b82f6" },
        { name: "Flintlock Pirata 🔫", type: "pistol", glowColor: "rgba(249, 115, 22, 0.8)", damageBonus: 1.22, color: "#f97316" },
        { name: "Hacha de Batalla 🪓", type: "axe", glowColor: "rgba(16, 185, 129, 0.8)", damageBonus: 1.32, color: "#10b981" },
        { name: "Martillo Cósmico 🔨", type: "hammer", glowColor: "rgba(232, 121, 249, 0.8)", damageBonus: 1.28, color: "#e879f9" }
      ];

      const template = weaponTypes[Math.floor(Math.random() * weaponTypes.length)];
      const isLarge = !!(onlineMatchState?.isMultiplayer || gameMode === "arcade");
      const currentWidth = isLarge ? LARGE_STAGE_WIDTH : STAGE_WIDTH;
      const randomX = forcedX !== undefined ? forcedX : (150 + Math.random() * (currentWidth - 300));

      const newWeapon: WeaponOnGround = {
        id: `wpn_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        name: template.name,
        type: template.type,
        x: randomX,
        y: 480,
        floatY: 0,
        glowColor: template.glowColor,
        damageBonus: template.damageBonus,
        color: template.color,
        spawnTick: player.tick
      };

      weaponsRef.current.push(newWeapon);
    };

    const drawWeaponsOnGround = (ctx: CanvasRenderingContext2D) => {
      const weapons = weaponsRef.current;
      weapons.forEach(wpn => {
        const bounce = Math.sin(player.tick * 0.08) * 6;
        
        ctx.save();
        ctx.translate(wpn.x, wpn.y - 12 + bounce);
        
        // 1. Aura circular resplandeciente pulsante
        ctx.shadowColor = wpn.glowColor;
        ctx.shadowBlur = 15 + Math.sin(player.tick * 0.1) * 8;
        
        const auraGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
        auraGrad.addColorStop(0, wpn.glowColor);
        auraGrad.addColorStop(1, "transparent");
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 28, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0; // Apagar sombras para dibujar los vectores nítidamente
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        
        if (wpn.type === "sandai" || wpn.type === "shusui" || wpn.type === "kusanagi" || wpn.type === "gryphon") {
          // Espada/Katana
          ctx.strokeStyle = wpn.type === "sandai" ? "#7f1d1d" : wpn.type === "shusui" ? "#4c1d95" : wpn.type === "kusanagi" ? "#1e3a8a" : "#451a03";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-16, 12);
          ctx.lineTo(-8, 4);
          ctx.stroke();
          
          // Guardia globular
          ctx.fillStyle = wpn.type === "gryphon" ? "#fbbf24" : wpn.type === "kusanagi" ? "#93c5fd" : "#d97706";
          ctx.beginPath();
          ctx.arc(-8, 4, 4.5, 0, Math.PI * 2);
          ctx.fill();
          
          // Hoja principal de acero templado
          ctx.strokeStyle = wpn.type === "shusui" ? "#1c1917" : "#f1f5f9";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-8, 4);
          ctx.lineTo(16, -20);
          ctx.stroke();
          
          // Filo energético resplandeciente
          ctx.strokeStyle = wpn.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-8, 4);
          ctx.lineTo(16, -20);
          ctx.stroke();
        } else if (wpn.type === "climatact") {
          // Bastón climático de Nami
          ctx.strokeStyle = "#0891b2";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-16, 16);
          ctx.lineTo(16, -16);
          ctx.stroke();
          
          ctx.fillStyle = "#22d3ee";
          ctx.beginPath();
          ctx.arc(-10, 10, 4.5, 0, Math.PI * 2);
          ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
          ctx.arc(10, -10, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (wpn.type === "pistol") {
          // Pistola en el suelo
          ctx.strokeStyle = "#78350f"; // Madera
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(-8, 8);
          ctx.lineTo(2, 0);
          ctx.stroke();

          ctx.fillStyle = "#475569"; // Metal cañón
          ctx.fillRect(0, -6, 16, 6);

          ctx.fillStyle = "#f97316"; // Pólvora / Detalle de brillo
          ctx.beginPath();
          ctx.arc(16, -3, 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (wpn.type === "axe") {
          // Hacha en el suelo
          ctx.strokeStyle = "#451a03";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(-12, 12);
          ctx.lineTo(10, -10);
          ctx.stroke();

          // Doble hoja del hacha
          ctx.fillStyle = "#64748b";
          ctx.strokeStyle = "#10b981";
          ctx.lineWidth = 1.5;
          
          // Hoja derecha
          ctx.beginPath();
          ctx.moveTo(8, -8);
          ctx.bezierCurveTo(18, -18, 20, -5, 10, 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Hoja izquierda
          ctx.beginPath();
          ctx.moveTo(8, -8);
          ctx.bezierCurveTo(-2, -18, -4, -5, 6, 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (wpn.type === "hammer") {
          // Martillo en el suelo
          ctx.strokeStyle = "#27272a";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-10, 10);
          ctx.lineTo(6, -6);
          ctx.stroke();

          // Bloque del mazo
          ctx.save();
          ctx.translate(6, -6);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = "#3f3f46";
          ctx.strokeStyle = "#e879f9";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(-6, -10, 12, 20, 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        
        ctx.restore();
        
        // 3. Etiqueta flotante de agarre
        const dist = Math.abs(wpn.x - player.x);
        if (dist < 100) {
          ctx.save();
          // Caja de texto
          ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
          ctx.strokeStyle = wpn.color;
          ctx.lineWidth = 1.5;
          ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
          ctx.shadowBlur = 4;
          
          const label = `Equipar ${wpn.name} (Presiona M)`;
          ctx.font = "bold 13px system-ui, sans-serif";
          const measure = ctx.measureText(label);
          const bgW = measure.width + 24;
          const bgH = 26;
          
          ctx.beginPath();
          ctx.roundRect(wpn.x - bgW / 2, wpn.y - 58 + bounce, bgW, bgH, 6);
          ctx.fill();
          ctx.stroke();
          
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#f8fafc";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, wpn.x, wpn.y - 45 + bounce);
          ctx.restore();
        } else {
          ctx.save();
          ctx.fillStyle = "#f1f5f9";
          ctx.font = "bold 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
          ctx.shadowBlur = 4;
          ctx.fillText(wpn.name, wpn.x, wpn.y - 32 + bounce);
          ctx.restore();
        }
      });
    };

    const gameLoop = () => {
      // Variables de alcance superior para evitar errores de ámbito en modo Fatality cinematográfico
      let currentStageWidth = STAGE_WIDTH;
      let isCoop = false;
      let team1: Fighter[] = [];
      let team2: Fighter[] = [];

      // Helper para IA de aliados y enemigos secundarios
      const updateBotAI = (bot: Fighter, target: Fighter) => {
        if (bot.state === FighterState.KO || target.state === FighterState.KO || bot.hitstun > 0) {
          bot.setBlocking(false);
          return;
        }
        const targetDistance = Math.abs(target.x - bot.x);
        
        const isTargetHitting = 
          target.state === FighterState.HITTING_FAST || 
          target.state === FighterState.HITTING_KICK || 
          target.state === FighterState.HITTING_SPECIAL;

        if (isTargetHitting && targetDistance < 180 && Math.random() < 0.3) {
          bot.setBlocking(true);
        } else {
          bot.setBlocking(false);

          if (bot.energy >= 35 && targetDistance < 280 && Math.random() < 0.05) {
            bot.stopMoving();
            bot.triggerAttack("special", (sType) => {
              sounds.playSpecial();
            });
          }
          else if (targetDistance > 110) {
            if (target.x < bot.x) {
              bot.moveLeft();
            } else {
              bot.moveRight();
            }
            if (!target.isGrounded && bot.isGrounded && Math.random() < 0.02) {
              bot.jump(() => sounds.playRubber());
            }
          }
          else {
            bot.stopMoving();
            const canStrike = bot.state === FighterState.IDLE || bot.state === FighterState.WALKING;
            if (canStrike && (bot.tick % 30 === 0 || Math.random() < 0.08)) {
              const rand = Math.random();
              if (rand < 0.45) {
                bot.triggerAttack("fast", () => sounds.playSwish());
              } else if (rand < 0.85) {
                bot.triggerAttack("kick", () => sounds.playSwish());
              } else {
                if (bot.energy >= 35) {
                  bot.triggerAttack("special", () => {
                    sounds.playSpecial();
                  });
                } else {
                  bot.triggerAttack("fast", () => sounds.playSwish());
                }
              }
            }
          }
        }
      };

      if (!fatalityActiveRef.current) {
        // 1. MANEJAR ENTRADAS DEL JUGADOR O LÓGICA DE BOT PARA EL JUGADOR
        const activeIdx = onlineMatchState?.activeMyIndex || 0;
      const isPlayerBot = !!(onlineMatchState?.isMultiplayer && onlineTeamBots[activeIdx]);

      if (isPlayerBot) {
        // Ejecutar comportamiento de bot (I.A.) para el jugador local
        if (player.state !== FighterState.KO && ai.state !== FighterState.KO && player.hitstun === 0) {
          const targetDistance = Math.abs(ai.x - player.x);
          
          // Posibilidad de bloquear si el oponente está atacando
          const isAiHitting = 
            ai.state === FighterState.HITTING_FAST || 
            ai.state === FighterState.HITTING_KICK || 
            ai.state === FighterState.HITTING_SPECIAL;

          let blockChance = 0.45;
          let specialChance = 0.06;
          let attackChance = 0.08;
          let jumpChance = 0.03;
          let attackInterval = 45;

          if (isAiHitting && Math.random() < blockChance) {
            player.setBlocking(true);
          } else {
            player.setBlocking(false);
          }

          if (player.energy >= 35 && Math.random() < specialChance && 
              player.state !== FighterState.HITTING_SPECIAL && 
              player.state !== FighterState.HITTING_FAST && 
              player.state !== FighterState.HITTING_KICK) {
            player.stopMoving();
            player.triggerAttack("special", (sType) => {
              triggerSpecialFlash();
              sounds.playSpecial();
            });
          } else if (targetDistance > 110) {
            // Acercarse
            if (ai.x < player.x) {
              player.moveLeft();
            } else {
              player.moveRight();
            }
            if (!ai.isGrounded && player.isGrounded && Math.random() < jumpChance) {
              player.jump(() => sounds.playRubber());
            }
          } else {
            // Distancia corta: atacar
            player.stopMoving();
            const canTriggerStrike = player.state === FighterState.IDLE || player.state === FighterState.WALKING;
            if (canTriggerStrike && (player.tick % attackInterval === 0 || Math.random() < attackChance)) {
              const r = Math.random();
              if (r < 0.45) {
                player.triggerAttack("fast", () => sounds.playSwish());
              } else if (r < 0.85) {
                player.triggerAttack("kick", () => sounds.playSwish());
              } else {
                if (player.energy >= 35) {
                  player.triggerAttack("special", (sType) => {
                    triggerSpecialFlash();
                    sounds.playSpecial();
                  });
                } else {
                  player.triggerAttack("fast", () => sounds.playSwish());
                }
              }
            } else if (player.state === FighterState.IDLE && Math.random() < 0.05) {
              player.setBlocking(true);
            }
          }
        }

        // Lógica de recoger armas automática para el bot del jugador
        if (!player.equippedWeapon && player.state !== FighterState.KO) {
          const nearbyWeaponIndex = weaponsRef.current.findIndex(wpn => Math.abs(wpn.x - player.x) < 80);
          if (nearbyWeaponIndex !== -1) {
            const wpn = weaponsRef.current[nearbyWeaponIndex];
            player.equippedWeapon = wpn.type;
            player.equippedWeaponDamageBonus = wpn.damageBonus;
            setEquippedWeapon(wpn);
            equippedWeaponRef.current = wpn;
            weaponsRef.current.splice(nearbyWeaponIndex, 1);
            sounds.playStart();
            createExplosion(player.x, player.y - 65, wpn.color, 24, "spark");
            createExplosion(player.x, player.y - 65, "rgba(255,255,255,0.7)", 10, "smoke");
          }
        }

      } else {
        // Entrada normal manual por teclado
        const keys = keysPressedRef.current;

        // Lógica de Fatality con tecla Q si el oponente está mareado
        if (keys["q"]) {
          if (ai.isFinishThemDizzy) {
            triggerFatalitySequence();
          }
          keys["q"] = false;
        }

        // Movimiento horizontal
        if (keys["a"]) {
          player.moveLeft();
        } else if (keys["d"]) {
          player.moveRight();
        } else {
          player.stopMoving();
        }

        // Salto
        if (keys["w"]) {
          player.jump(() => {
            sounds.playRubber();
          });
        }

        // Agacharse
        if (keys["s"]) {
          player.crouch(true);
        } else {
          player.crouch(false);
        }

        // Bloqueo (Espacio)
        if (keys["space"]) {
          player.setBlocking(true);
        } else {
          player.setBlocking(false);
        }

        // Lógica de armas de mano para el jugador (Recoger con M, Soltar con N, Usar con H)
        // Recoger arma cercana con la tecla M
        if (keys["m"]) {
          const nearbyWeaponIndex = weaponsRef.current.findIndex(wpn => Math.abs(wpn.x - player.x) < 80);
          if (nearbyWeaponIndex !== -1) {
            const wpn = weaponsRef.current[nearbyWeaponIndex];
            
            // Si ya tenía un arma equipada, primero la soltamos al suelo en lugar de perderla
            if (equippedWeaponRef.current) {
              const oldWpn = { ...equippedWeaponRef.current };
              oldWpn.x = player.x;
              oldWpn.y = 480;
              weaponsRef.current.push(oldWpn);
            }

            // Equipar la arma en la instancia física o el combate
            player.equippedWeapon = wpn.type;
            player.equippedWeaponDamageBonus = wpn.damageBonus;
            
            // Guardar referencia en el estado táctico
            equippedWeaponRef.current = wpn;
            setEquippedWeapon(wpn);
            
            // Eliminar del suelo
            weaponsRef.current.splice(nearbyWeaponIndex, 1);
            
            // Efectos especiales y sonidos
            sounds.playSpecial();
            createExplosion(player.x, player.y - 65, wpn.color, 24, "spark");
            createExplosion(player.x, player.y - 65, "rgba(255,255,255,0.7)", 10, "smoke");
          }
          keys["m"] = false; // Consumir entrada de tecla
        }

        // Soltar arma con la tecla N
        if (keys["n"]) {
          if (player.equippedWeapon && equippedWeaponRef.current) {
            const wpn = { ...equippedWeaponRef.current };
            wpn.x = player.x;
            wpn.y = 480;
            weaponsRef.current.push(wpn);

            // Desequipar del jugador
            player.equippedWeapon = null;
            player.equippedWeaponDamageBonus = 1.0;
            equippedWeaponRef.current = null;
            setEquippedWeapon(null);

            // Sonidos y explosión de humo al soltar
            sounds.playSwish();
            createExplosion(player.x, player.y - 30, "#94a3b8", 12, "smoke");
          }
          keys["n"] = false; // Consumir
        }

        // Usar arma con la tecla H
        if (keys["h"]) {
          if (player.equippedWeapon) {
            // Ataca ejecutando el ataque único de la propia arma equipada
            const triggered = player.triggerAttack("weapon", () => {
              sounds.playSpecial(); // Sonido más potente para armas legendarias
            });
            if (triggered) {
              const wType = player.equippedWeapon;
              const wColor = equippedWeaponRef.current?.color || "#ffffff";
              const tx = player.x + (player.facingRight ? 75 : -75);
              const ty = player.y - 65;
              
              if (wType === "sandai") {
                createExplosion(tx, ty, wColor, 18, "spark");
                createExplosion(tx, ty, "#000000", 12, "haki");
              } else if (wType === "climatact") {
                createExplosion(tx, ty, wColor, 15, "spark");
                createExplosion(tx, ty, "#ffd700", 12, "lightning");
              } else if (wType === "shusui") {
                createExplosion(tx, ty, wColor, 16, "spark");
                createExplosion(tx, ty, "#1e1b4b", 10, "haki");
              } else if (wType === "gryphon") {
                createExplosion(tx, ty, wColor, 20, "spark");
                createExplosion(tx, ty, "#f59e0b", 14, "haki");
              } else if (wType === "kusanagi") {
                createExplosion(tx, ty, "#ffffff", 14, "spark");
                createExplosion(tx, ty, wColor, 12, "lightning");
              } else if (wType === "pistol") {
                createExplosion(tx, ty, wColor, 16, "spark");
                createExplosion(tx, ty, "rgba(255,255,255,0.7)", 12, "smoke");
              } else if (wType === "axe") {
                createExplosion(tx, ty, wColor, 15, "spark");
                createExplosion(tx, ty, "rgba(100,255,150,0.5)", 8, "smoke");
              } else if (wType === "hammer") {
                createExplosion(tx, ty, wColor, 22, "spark");
                createExplosion(tx, ty, "#ffffff", 8, "star");
              } else {
                createExplosion(tx, ty, wColor, 16, "spark");
              }
            }
          }
          keys["h"] = false; // Consumir entrada de tecla
        }

        // Ataque Rápido J
        if (keys["j"]) {
          const triggered = player.triggerAttack("fast", (sType) => {
            if (sType === "special") {
              sounds.playSpecial();
            } else {
              sounds.playSwish();
            }
          });
          if (triggered) {
            keys["j"] = false; // Evitar disparos repetidos automáticos sostenidos
          }
        }

        // Patada elástica K
        if (keys["k"]) {
          const triggered = player.triggerAttack("kick", () => {
            sounds.playSwish();
          });
          if (triggered) {
            keys["k"] = false;
          }
        }

        // Ataque especial L: Lightning Grab / Culverin
        if (keys["l"]) {
          const triggered = player.triggerAttack("special", (sType) => {
            if (sType === "special") {
              triggerSpecialFlash();
              sounds.playSpecial();
            } else {
              sounds.playSwish();
            }
          });
          if (triggered) {
            keys["l"] = false;
          }
        }
      }

      // --- 2. LÓGICA DE IA INTELIGENTE (EL RIVAL SE ADAPTA DINÁMICAMENTE RUMBO AL BOSS, DESACTIVADA EN TRANSMISIÓN MULTIJUGADOR) ---
      if (!onlineMatchState?.isMultiplayer && ai.state !== FighterState.KO && player.state !== FighterState.KO && ai.hitstun === 0) {
        // Lógica de Fatality para la IA si el jugador está mareado
        if (player.isFinishThemDizzy && !fatalityActiveRef.current) {
          const targetDistance = Math.abs(player.x - ai.x);
          if (targetDistance > 130) {
            if (player.x < ai.x) {
              ai.moveLeft();
            } else {
              ai.moveRight();
            }
          } else {
            ai.stopMoving();
            triggerFatalitySequence(false); // La IA ejecuta la Fatality (attackerIsPlayer = false)
          }
          return;
        }

        const targetDistance = Math.abs(player.x - ai.x);
        
        // La IA responde de forma inteligente
        // 1. Si el jugador está atacando, la IA tiene una posibilidad de bloquear automáticamente
        const isPlayerHitting = 
          player.state === FighterState.HITTING_FAST || 
          player.state === FighterState.HITTING_KICK || 
          player.state === FighterState.HITTING_SPECIAL;

        // La IA definitiva es mucho más defensiva e ingeniosa
        const isHardAi = gameMode === "arcade" || isBossSpawnedRef.current;
        
        let blockChance = isHardAi ? 0.52 : 0.38;
        let specialChance = isHardAi ? 0.08 : 0.05;
        let jumpChance = isHardAi ? 0.06 : 0.03;
        let attackInterval = isHardAi ? 14 : 18;
        let attackChance = isHardAi ? 0.15 : 0.09;

        if (difficulty === "very_easy") {
          blockChance = 0.10;
          specialChance = 0.02;
          jumpChance = 0.02;
          attackInterval = 32;
          attackChance = 0.03;
        } else if (difficulty === "easy") {
          blockChance = 0.22;
          specialChance = 0.04;
          jumpChance = 0.03;
          attackInterval = 24;
          attackChance = 0.06;
        } else if (difficulty === "normal") {
          blockChance = isHardAi ? 0.48 : 0.32;
          specialChance = isHardAi ? 0.07 : 0.04;
          jumpChance = isHardAi ? 0.05 : 0.03;
          attackInterval = isHardAi ? 15 : 20;
          attackChance = isHardAi ? 0.12 : 0.07;
        } else if (difficulty === "hard") {
          blockChance = isHardAi ? 0.58 : 0.45;
          specialChance = isHardAi ? 0.11 : 0.07;
          jumpChance = isHardAi ? 0.07 : 0.05;
          attackInterval = isHardAi ? 12 : 16;
          attackChance = isHardAi ? 0.18 : 0.11;
        } else if (difficulty === "expert") {
          blockChance = isHardAi ? 0.74 : 0.65;
          specialChance = isHardAi ? 0.18 : 0.12;
          jumpChance = isHardAi ? 0.12 : 0.08;
          attackInterval = isHardAi ? 8 : 11;
          attackChance = isHardAi ? 0.25 : 0.18;
        }

        if (isPlayerHitting && targetDistance < 220 && Math.random() < blockChance) {
          ai.setBlocking(true);
        } else {
          ai.setBlocking(false);

          // Si tiene energía para Ataque Especial y el jugador está dentro de su rango (320px)
          if (
            ai.energy >= 35 && 
            targetDistance < 320 && 
            Math.random() < specialChance && 
            ai.state !== FighterState.HITTING_SPECIAL && 
            ai.state !== FighterState.HITTING_FAST && 
            ai.state !== FighterState.HITTING_KICK
          ) {
            ai.stopMoving();
            ai.triggerAttack("special", (sType) => {
              if (sType === "special") {
                triggerSpecialFlash();
                sounds.playSpecial();
              }
            });
          }
          // Comportamientos de IA generales
          else if (targetDistance > 140) {
            // Perseguir
            if (player.x < ai.x) {
              ai.moveLeft();
            } else {
              ai.moveRight();
            }

            // Pequeña chance de saltar si el jugador saltó
            if (!player.isGrounded && ai.isGrounded && Math.random() < jumpChance) {
              ai.jump(() => sounds.playRubber());
            }
          } else {
            // Cerca: parar de caminar y atacar ferozmente con intervalos cortos
            ai.stopMoving();

            // La IA ataca si está lista (Idle/Walking) de forma más agresiva
            const canTriggerAIStrike = ai.state === FighterState.IDLE || ai.state === FighterState.WALKING;
            if (canTriggerAIStrike && (ai.tick % attackInterval === 0 || Math.random() < attackChance)) {
              const randAction = Math.random();
              if (randAction < 0.40) {
                // Golpe rápido
                ai.triggerAttack("fast", () => sounds.playSwish());
              } else if (randAction < 0.75) {
                // Patada / Pisotón
                ai.triggerAttack("kick", () => sounds.playSwish());
              } else {
                // Ataque especial si tiene suficiente energía
                if (ai.energy >= 35) {
                  ai.triggerAttack("special", (sType) => {
                    if (sType === "special") {
                      triggerSpecialFlash();
                      sounds.playSpecial();
                    }
                  });
                } else {
                  ai.triggerAttack("fast", () => sounds.playSwish());
                }
              }
            } else if (ai.state === FighterState.IDLE && Math.random() < 0.05) {
              // Ocasionalmente activar defensa proactiva rápida corta
              ai.setBlocking(true);
            }
          }
        }
      }

      // --- 3. ACTUALIZAR FÍSICA Y ESTADOS ---
      const isLargeStage = !!(onlineMatchState?.isMultiplayer || gameMode === "arcade");
      currentStageWidth = isLargeStage ? LARGE_STAGE_WIDTH : STAGE_WIDTH;
      const currentObstacles = isLargeStage ? LARGE_ARENA_OBSTACLES : ARENA_OBSTACLES;

      player.update(groundY, ai, currentObstacles, currentStageWidth);
      if (onlineMatchState?.isMultiplayer) {
        // En multijugador online, la posición del oponente remoto viene dada estrictamente por el socket.
        // No permitimos que física local mueva al oponente, pero sí corremos animaciones y enfriamientos.
        const prevX = ai.x;
        const prevY = ai.y;
        ai.update(groundY, player, currentObstacles, currentStageWidth);
        ai.x = prevX;
        ai.y = prevY;
      } else {
        ai.update(groundY, player, currentObstacles, currentStageWidth);
      }

      // Actualizar IA de los luchadores aliados auxiliares
      alliesRef.current.forEach(ally => {
        if (ally.state !== FighterState.KO) {
          // Encontrar el enemigo más cercano para apuntar
          let closestEnemy = ai;
          let minDist = Math.abs(ai.x - ally.x);
          enemiesRef.current.forEach(enemy => {
            if (enemy.state !== FighterState.KO) {
              const d = Math.abs(enemy.x - ally.x);
              if (d < minDist) {
                minDist = d;
                closestEnemy = enemy;
              }
            }
          });
          
          updateBotAI(ally, closestEnemy);
          ally.update(groundY, closestEnemy, currentObstacles, currentStageWidth);
        }
      });

      // Actualizar IA de los luchadores enemigos auxiliares
      enemiesRef.current.forEach(enemy => {
        if (enemy.state !== FighterState.KO) {
          if (onlineMatchState?.isCoop && onlineMatchState.myPlayerNumber === 2) {
            // Player 2: No corremos IA local, la posición viene de Player 1.
            // Corremos update sólo para actualizar cooldowns y animaciones de forma segura.
            const prevX = enemy.x;
            const prevY = enemy.y;
            enemy.update(groundY, player, currentObstacles, currentStageWidth);
            enemy.x = prevX;
            enemy.y = prevY;
          } else {
            // Encontrar el aliado más cercano para apuntar
            let closestAlly = player;
            let minDist = Math.abs(player.x - enemy.x);
            if (onlineMatchState?.isCoop && ai.state !== FighterState.KO) {
              const d = Math.abs(ai.x - enemy.x);
              if (d < minDist) {
                minDist = d;
                closestAlly = ai;
              }
            }
            alliesRef.current.forEach(ally => {
              if (ally.state !== FighterState.KO) {
                const d = Math.abs(ally.x - enemy.x);
                if (d < minDist) {
                  minDist = d;
                  closestAlly = ally;
                }
              }
            });

            updateBotAI(enemy, closestAlly);
            enemy.update(groundY, closestAlly, currentObstacles, currentStageWidth);
          }
        }
      });

      // --- 3.5 DECREMENTAR COOLDOWNS DE PINCHOS ---
      if (playerSpikeCooldownRef.current > 0) playerSpikeCooldownRef.current--;
      if (aiSpikeCooldownRef.current > 0) aiSpikeCooldownRef.current--;

      // --- LÓGICA DE COLISIÓN DE PINCHOS ---
      if (isLargeStage) {
        // Colisión jugador con pinchos
        if (player.state !== FighterState.KO && playerSpikeCooldownRef.current === 0) {
          if (player.x <= 125) {
            player.health = Math.max(0, player.health - 10);
            setPlayerHealth(player.health);
            playerSpikeCooldownRef.current = 45; // 0.75 seg de cooldown
            player.vx = 14; // Empuje a la derecha
            player.vy = -6; // Salto
            player.state = FighterState.HITSTUN;
            player.hitstun = 20;
            sounds.playHit();
            createExplosion(player.x, player.y - 45, "#ff1a40", 20, "blood");
            cameraShakeRef.current = 12;
            setComboLabel("⚡ ¡DAÑO POR PINCHOS! ⚡");
            setComboCount(1);
            setTimeout(() => {
              setComboCount(0);
              setComboLabel("");
            }, 1500);
          } else if (player.x >= 2675) {
            player.health = Math.max(0, player.health - 10);
            setPlayerHealth(player.health);
            playerSpikeCooldownRef.current = 45;
            player.vx = -14; // Empuje a la izquierda
            player.vy = -6;
            player.state = FighterState.HITSTUN;
            player.hitstun = 20;
            sounds.playHit();
            createExplosion(player.x, player.y - 45, "#ff1a40", 20, "blood");
            cameraShakeRef.current = 12;
            setComboLabel("⚡ ¡DAÑO POR PINCHOS! ⚡");
            setComboCount(1);
            setTimeout(() => {
              setComboCount(0);
              setComboLabel("");
            }, 1500);
          }
        }

        // Colisión oponente IA con pinchos (solo local, en online viene sincronizado)
        if (ai.state !== FighterState.KO && aiSpikeCooldownRef.current === 0 && !onlineMatchState?.isMultiplayer) {
          if (ai.x <= 125) {
            ai.health = Math.max(0, ai.health - 10);
            setAiHealth(ai.health);
            aiSpikeCooldownRef.current = 45;
            ai.vx = 14;
            ai.vy = -6;
            ai.state = FighterState.HITSTUN;
            ai.hitstun = 20;
            sounds.playHit();
            createExplosion(ai.x, ai.y - 45, "#ff1a40", 20, "blood");
            cameraShakeRef.current = 12;
            setComboLabel("⚡ ¡RIVAL TOCÓ PINCHOS! ⚡");
            setComboCount(1);
            setTimeout(() => {
              setComboCount(0);
              setComboLabel("");
            }, 1500);
          } else if (ai.x >= 2675) {
            ai.health = Math.max(0, ai.health - 10);
            setAiHealth(ai.health);
            aiSpikeCooldownRef.current = 45;
            ai.vx = -14;
            ai.vy = -6;
            ai.state = FighterState.HITSTUN;
            ai.hitstun = 20;
            sounds.playHit();
            createExplosion(ai.x, ai.y - 45, "#ff1a40", 20, "blood");
            cameraShakeRef.current = 12;
            setComboLabel("⚡ ¡RIVAL TOCÓ PINCHOS! ⚡");
            setComboCount(1);
            setTimeout(() => {
              setComboCount(0);
              setComboLabel("");
            }, 1500);
          }
        }

        // Colisión aliados y enemigos auxiliares con pinchos
        alliesRef.current.forEach(ally => {
          if (ally.state !== FighterState.KO && (ally.x <= 125 || ally.x >= currentStageWidth - 125)) {
            ally.health = Math.max(0, ally.health - 10);
            ally.vx = (ally.x <= 125) ? 14 : -14;
            ally.vy = -6;
            ally.state = FighterState.HITSTUN;
            ally.hitstun = 20;
            sounds.playHit();
            createExplosion(ally.x, ally.y - 45, "#ff1a40", 20, "blood");
          }
        });
        enemiesRef.current.forEach(enemy => {
          if (enemy.state !== FighterState.KO && (enemy.x <= 125 || enemy.x >= currentStageWidth - 125)) {
            enemy.health = Math.max(0, enemy.health - 10);
            enemy.vx = (enemy.x <= 125) ? 14 : -14;
            enemy.vy = -6;
            enemy.state = FighterState.HITSTUN;
            enemy.hitstun = 20;
            sounds.playHit();
            createExplosion(enemy.x, enemy.y - 45, "#ff1a40", 20, "blood");
          }
        });
      }

      // TRANSMITIR COORDENADAS LOCALES POR WEBSOCKET (60 FPS)
      if (onlineMatchState && socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        const p = player;
        const enemiesPayload = (onlineMatchState.isCoop && onlineMatchState.myPlayerNumber === 1) ? 
          enemiesRef.current.map(e => ({
            x: e.x,
            y: e.y,
            state: e.state,
            health: e.health,
            energy: e.energy,
            facing: e.facing,
            animationFrame: e.animationFrame,
            hitstun: e.hitstun,
            equippedWeapon: e.equippedWeapon,
            equippedWeaponDamageBonus: e.equippedWeaponDamageBonus,
            charId: e.id,
            name: e.name
          })) : undefined;

        socketRef.current.send(JSON.stringify({
          type: "game_sync",
          payload: {
            x: p.x,
            y: p.y,
            state: p.state,
            health: p.health,
            energy: p.energy,
            facing: p.facing,
            animationFrame: p.animationFrame,
            hitstun: p.hitstun,
            equippedWeapon: p.equippedWeapon,
            equippedWeaponDamageBonus: p.equippedWeaponDamageBonus,
            attackTriggered: p.state === FighterState.HITTING_FAST ? "fast" : p.state === FighterState.HITTING_KICK ? "kick" : p.state === FighterState.HITTING_SPECIAL ? "special" : null,
            charId: p.id,
            name: p.name,
            activeMyIndex: onlineMatchState.activeMyIndex,
            enemies: enemiesPayload
          }
        }));
      }

      // Decrementar combo timer
      if (comboResetTimer > 0) {
        comboResetTimer--;
        if (comboResetTimer === 0) {
          setComboCount(0);
          setComboLabel("");
        }
      }

      // --- 4. DETECCIÓN DE COLISIONES DE ATAQUES (HITBOXES) EN EQUIPO ---
      isCoop = !!onlineMatchState?.isCoop;
      team1 = [player];
      if (isCoop && ai.state !== FighterState.KO) {
        team1.push(ai);
      }
      alliesRef.current.forEach(ally => {
        if (ally.state !== FighterState.KO) {
          team1.push(ally);
        }
      });

      team2 = [];
      if (!isCoop && ai.state !== FighterState.KO) {
        team2.push(ai);
      }
      enemiesRef.current.forEach(enemy => {
        if (enemy.state !== FighterState.KO) {
          team2.push(enemy);
        }
      });

      // Equipo 1 atacando a Equipo 2
      team1.forEach(attacker => {
        const attack = attacker.getActiveAttackHitbox();
        if (attack && !attacker.hasDeliveredHit) {
          team2.forEach(defender => {
            if (defender.state !== FighterState.KO) {
              const defBox = {
                x: defender.x - defender.width / 2,
                y: defender.y - defender.baseHeight,
                w: defender.width,
                h: defender.baseHeight
              };

              if (
                attack.x < defBox.x + defBox.w &&
                attack.x + attack.w > defBox.x &&
                attack.y < defBox.y + defBox.h &&
                attack.y + attack.h > defBox.y
              ) {
                // Golpe conectado!
                let attackData = { ...attack.data };
                if (attacker === player && equippedWeaponRef.current) {
                  attackData.damage = Math.round(attackData.damage * equippedWeaponRef.current.damageBonus);
                } else if (attacker.equippedWeaponDamageBonus) {
                  attackData.damage = Math.round(attackData.damage * attacker.equippedWeaponDamageBonus);
                }

                const { blocked } = defender.takeDamage(
                  attackData, 
                  attacker.x, 
                  () => sounds.playHit(), 
                  () => sounds.playBlock()
                );

                const impactX = (attack.x + attack.w / 2 + defender.x) / 2;
                const impactY = attack.y + attack.h / 2;
                spawnHitEffects(impactX, impactY, attacker.id, blocked);

                attacker.hasDeliveredHit = true;

                if (!blocked && attacker === player) {
                  registerPlayerHit(attackData.damage);
                }

                // Si es modo Co-op, y somos Player 2 (guest), avisar a Player 1 (host) que golpeamos al enemigo
                if (onlineMatchState?.isCoop && onlineMatchState.myPlayerNumber === 2 && attacker === player) {
                  const enemyIndex = enemiesRef.current.indexOf(defender);
                  if (enemyIndex !== -1 && socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
                    socketRef.current.send(JSON.stringify({
                      type: "coop_damage",
                      payload: {
                        enemyIndex,
                        damage: attackData.damage,
                        attackerX: attacker.x,
                        impactX,
                        impactY,
                        attackerId: attacker.id,
                        blocked
                      }
                    }));
                  }
                }
                
                // Actualizar vidas del oponente si es el principal
                if (defender === ai) {
                  setAiHealth(ai.health);
                }
              }
            }
          });
        }
      });

      // Equipo 2 atacando a Equipo 1
      team2.forEach(attacker => {
        const attack = attacker.getActiveAttackHitbox();
        if (attack && !attacker.hasDeliveredHit) {
          team1.forEach(defender => {
            if (defender.state !== FighterState.KO) {
              const defBox = {
                x: defender.x - defender.width / 2,
                y: defender.y - defender.baseHeight,
                w: defender.width,
                h: defender.baseHeight
              };

              if (
                attack.x < defBox.x + defBox.w &&
                attack.x + attack.w > defBox.x &&
                attack.y < defBox.y + defBox.h &&
                attack.y + attack.h > defBox.y
              ) {
                // Golpe conectado!
                let aiDamageMult = 1.0;
                if (difficulty === "very_easy") aiDamageMult = 0.50;
                else if (difficulty === "easy") aiDamageMult = 0.75;
                else if (difficulty === "normal") aiDamageMult = 1.0;
                else if (difficulty === "hard") aiDamageMult = 1.25;
                else if (difficulty === "expert") aiDamageMult = 1.60;

                const scaledAttackData = {
                  ...attack.data,
                  damage: Math.round(attack.data.damage * aiDamageMult * attacker.equippedWeaponDamageBonus)
                };

                const { blocked } = defender.takeDamage(
                  scaledAttackData, 
                  attacker.x, 
                  () => sounds.playHit(), 
                  () => sounds.playBlock()
                );

                const impactX = (attack.x + attack.w / 2 + defender.x) / 2;
                const impactY = attack.y + attack.h / 2;
                spawnHitEffects(impactX, impactY, attacker.id, blocked);

                attacker.hasDeliveredHit = true;

                if (!blocked && defender === player) {
                  setComboCount(0);
                  setComboLabel("");
                }

                // Actualizar vidas del jugador si es el principal
                if (defender === player) {
                  setPlayerHealth(player.health);
                }
              }
            }
          });
        }
      });

      // --- ACTUALIZAR RESPUESTAS Y CONTROLES DE ARMAS ---
      // Spawn inicial al comenzar la partida
      if (!hadInitialWeaponSpawnRef.current && weaponsRef.current.length === 0) {
        hadInitialWeaponSpawnRef.current = true;
        const isLarge = !!(onlineMatchState?.isMultiplayer || gameMode === "arcade");
        if (isLarge) {
          spawnRandomWeapon(1300); // Arma en el centro-izq de 2800px
          spawnRandomWeapon(1400); // Arma en el centro exacto
          spawnRandomWeapon(1500); // Arma en el centro-der
        } else {
          spawnRandomWeapon(900); // 900 es el centro exacto de STAGE_WIDTH (1800)
          spawnRandomWeapon();    // Spawn secundario aleatorio
        }
      }

      // Spawn periódico cada 720 ticks (aproximadamente 12 segundos a 60fps)
      if (Math.floor(player.tick) > 20 && Math.floor(player.tick) % 720 === 0 && weaponsRef.current.length < 3) {
        spawnRandomWeapon();
      }

      // LÓGICA DE RECOGIDA DE ARMAS PARA CUALQUIER PERSONAJE CONTROLADO POR LA IA
      if (!ai.equippedWeapon && ai.state !== FighterState.KO) {
        const nearbyWeaponIndex = weaponsRef.current.findIndex(wpn => Math.abs(wpn.x - ai.x) < 80);
        if (nearbyWeaponIndex !== -1) {
          const wpn = weaponsRef.current[nearbyWeaponIndex];
          
          // Equipar la arma en la instancia física del rival IA
          ai.equippedWeapon = wpn.type;
          ai.equippedWeaponDamageBonus = wpn.damageBonus;
          
          // Eliminar del suelo
          weaponsRef.current.splice(nearbyWeaponIndex, 1);
          
          // Efectos especiales y sonidos para el rival equipándose
          sounds.playSpecial();
          createExplosion(ai.x, ai.y - 65, wpn.color, 24, "spark");
          createExplosion(ai.x, ai.y - 65, "rgba(255,255,255,0.7)", 10, "smoke");
        }
      }
      } else {
        const victim = fatalityAttackerIsPlayerRef.current ? ai : player;
        const attacker = fatalityAttackerIsPlayerRef.current ? player : ai;

        // En modo Fatality cinematográfico, inmovilizar a los personajes y saltarse controles e IA normales
        player.vx = 0;
        player.vy = 0;
        player.stopMoving();
        ai.vx = 0;
        ai.vy = 0;
        ai.stopMoving();
        
        player.tick++;
        ai.tick++;
        
        // Cada 15 frames, simular un golpe brutal con sonidos y efectos masivos de sangre y chispas
        if (fatalityTimerRef.current % 15 === 0) {
          sounds.playHit();
          cameraShakeRef.current = 18;
          screenFlashRef.current = 0.25;
          const fx = victim.x + (Math.random() - 0.5) * 30;
          const fy = victim.y - 70 + (Math.random() - 0.5) * 40;
          createExplosion(fx, fy, "#d01c1c", 22, "blood");
          createExplosion(fx, fy, "#ffea00", 12, "spark");
        }
        
        fatalityTimerRef.current--;
        
        if (fatalityTimerRef.current <= 0) {
          fatalityActiveRef.current = false;
          setFatalityActive(false);
          victim.state = FighterState.KO;
          victim.isFinishThemDizzy = false;
          victim.isExploded = true; // El perdedor ha explotado y no se dibujará

          // ¡EXPLOSIÓN DEVASTADORA FINAL!
          sounds.playSpecial();
          sounds.playHit();
          cameraShakeRef.current = 50;
          screenFlashRef.current = 1.0;

          // Generar una tormenta masiva de partículas en la posición del enemigo derrotado
          createExplosion(victim.x, victim.y - 70, "#d01c1c", 180, "blood");       // Sangre brutal
          createExplosion(victim.x, victim.y - 70, "#ff5500", 75, "spark");        // Fuego ardiente
          createExplosion(victim.x, victim.y - 70, "rgba(45,45,45,0.9)", 50, "smoke"); // Humo denso
          createExplosion(victim.x, victim.y - 70, "#ffd700", 25, "lightning");    // Destellos finales

          handleGameOver(attacker);
          return;
        }
      }

      // --- 5. ACTUALIZAR PARTÍCULAS ---
      particlesRef.current = particlesRef.current.filter(p => {
        if (p.type === "blood") {
          // Gravedad real para las partículas de sangre para que caigan en arco
          p.vy += 0.35;
          // Resistencia del aire horizontal
          p.vx *= 0.98;
          // Si toca el nivel del suelo, salpica y se desliza
          if (p.y >= 480) {
            p.y = 480;
            p.vy = 0;
            p.vx *= 0.7; // Fricción muy alta al impactar el suelo
          }
        }
        p.x += p.vx;
        p.y += p.vy;
        p.life++;
        p.alpha = 1 - p.life / p.maxLife;
        return p.life < p.maxLife;
      });

      // --- 6. RENDERIZACIÓN GRÁFICA COMPLETA ---
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();

      // Cálculo de la cámara con deslizamiento horizontal centrado en los luchadores
      const midX = (player.x + ai.x) / 2;
      let camX = midX - canvas.width / 2;
      camX = Math.max(0, Math.min(currentStageWidth - canvas.width, camX));

      // Aplicar vibración de cámara si existe
      if (cameraShakeRef.current > 0) {
        const shake = cameraShakeRef.current;
        const dx = (Math.random() - 0.5) * shake;
        const dy = (Math.random() - 0.5) * shake;
        ctx.translate(dx, dy);
        cameraShakeRef.current = Math.max(0, shake - 0.7);
      }

      // RENDERIZAR CAPAS DE TRASFONDO CON PARALLAX (Cielo y Luna estáticos)
      drawSkyAndMoon(ctx, canvas.width, canvas.height, player.tick);

      // Montañas lejanas en Parallax lento (0.15)
      ctx.save();
      ctx.translate(-camX * 0.15, 0);
      drawMountains(ctx, currentStageWidth, canvas.height);
      ctx.restore();

      // Mar de Wano en Parallax medio (0.32)
      ctx.save();
      ctx.translate(-camX * 0.32, 0);
      drawSea(ctx, currentStageWidth, canvas.height, player.tick);
      ctx.restore();

      // --- RENDERIZAR ENTIDADES DEL MUNDO 1:1 CON CÁMARA ---
      ctx.save();
      ctx.translate(-camX, 0);

      // 1. Suelo / Techo de Onigashima extendido
      drawOnigashimaFloor(ctx, currentStageWidth, canvas.height, player.tick);

      // 2. Obstáculos Interactivos del Escenario
      drawObstacles(ctx);

      // 2.5 Armas en el Terreno
      drawWeaponsOnGround(ctx);

      // 3. Partículas de combate en movimiento
      drawParticles(ctx);

      // 4. Combatientes (Jugador, IA, Aliados y Enemigos)
      const drawHealthBarAboveHead = (f: Fighter) => {
        if (f.state === FighterState.KO) return;
        ctx.save();
        const barW = 60;
        const barH = 5;
        const bx = f.x - barW / 2;
        const by = f.y - f.baseHeight - 15;

        // Background
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(bx, by, barW, barH);

        // Fill
        const pct = Math.max(0, f.health / f.maxHealth);
        const isAlly = f === player || (onlineMatchState?.isCoop && f === ai) || alliesRef.current.includes(f);
        ctx.fillStyle = isAlly ? "#4ade80" : "#ef4444";
        ctx.fillRect(bx, by, barW * pct, barH);

        // Border
        ctx.strokeStyle = "rgba(255,255,255,0.4)";
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, barW, barH);
        ctx.restore();
      };

      player.draw(ctx);
      drawHealthBarAboveHead(player);

      if (ai.state !== FighterState.KO || isCoop) {
        ai.draw(ctx);
        drawHealthBarAboveHead(ai);
      }

      alliesRef.current.forEach(ally => {
        if (ally.state !== FighterState.KO) {
          ally.draw(ctx);
          drawHealthBarAboveHead(ally);
        }
      });

      enemiesRef.current.forEach(enemy => {
        if (enemy.state !== FighterState.KO) {
          enemy.draw(ctx);
          drawHealthBarAboveHead(enemy);
        }
      });

      // 5. Antorchas extendidas en el primer plano
      drawFrontArenaPropsExtended(ctx, currentStageWidth, canvas.height, player.tick);

      ctx.restore(); // Termina desplazamiento de cámara

      // Aplicar destello celestial (para ataques especiales de goma divina)
      if (screenFlashRef.current > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${screenFlashRef.current})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        screenFlashRef.current = Math.max(0, screenFlashRef.current - 0.05);
      }

      ctx.restore();

      // --- 6.5 ACOPLAR EFECTO PIXEL ART RETRO ---
      // 1. Limpiar el lienzo de pixelación de baja resolución
      pixelationCtx.clearRect(0, 0, pixelationCanvas.width, pixelationCanvas.height);
      // 2. Dibujar la pantalla de alta resolución (1024x576) reducida al tamaño retro (384x216), aplastando los píxeles
      pixelationCtx.drawImage(offscreenCanvas, 0, 0, pixelationCanvas.width, pixelationCanvas.height);
      // 3. Dibujar el lienzo reducido de vuelta en el canvas visible principal (1024x576) con suavizado desactivado para pixelado nítido
      mainCtx.imageSmoothingEnabled = false;
      // @ts-ignore
      mainCtx.mozImageSmoothingEnabled = false;
      // @ts-ignore
      mainCtx.webkitImageSmoothingEnabled = false;
      // @ts-ignore
      mainCtx.msImageSmoothingEnabled = false;
      
      mainCtx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);
      mainCtx.drawImage(pixelationCanvas, 0, 0, mainCanvas.width, mainCanvas.height);

      // --- 7. SINCRONIZAR HUD CON ESTADO REACTIVO ---
      // Evitamos re-renders totales de React a 60 FPS actualizando solo elementos puntuales
      setPlayerHealth(player.health);
      setPlayerEnergy(player.energy);
      setAiHealth(ai.health);
      setAiEnergy(ai.energy);

      const nearbyWeapon = weaponsRef.current.some(wpn => Math.abs(wpn.x - player.x) < 80);
      setIsWeaponNearby(prev => (prev !== nearbyWeapon ? nearbyWeapon : prev));

      const hasEquipped = !!player.equippedWeapon;
      setHasEquippedWeaponState(prev => (prev !== hasEquipped ? hasEquipped : prev));

      if (ai.isFinishThemDizzy) {
        setFinishThemTimeLeft(Math.ceil(ai.hitstun / 60));
      } else {
        setFinishThemTimeLeft(0);
      }

      // Verificar KO
      const simultaneous = !!onlineMatchState?.simultaneous;
      if (simultaneous && onlineMatchState?.teamSize && onlineMatchState.teamSize > 1) {
        // En batalla simultánea, el juego termina si todos los de un equipo están KO
        const allTeam1Ko = team1.every(f => f.state === FighterState.KO);
        const allTeam2Ko = team2.every(f => f.state === FighterState.KO);

        if (allTeam1Ko) {
          handleGameOver(ai);
          return;
        } else if (allTeam2Ko) {
          handleGameOver(player);
          return;
        }
      } else {
        // Lógica secuencial (tag-team por relevos original)
        if (player.state === FighterState.KO) {
          if (onlineMatchState?.isMultiplayer && onlineMatchState.teamSize && onlineMatchState.teamSize > 1) {
            const nextIndex = (onlineMatchState.activeMyIndex || 0) + 1;
            if (nextIndex < onlineMatchState.teamSize) {
              const nextChar = onlineMatchState.myTeam?.[nextIndex];
              if (nextChar) {
                sounds.playRubber();
                const isP1 = onlineMatchState.myPlayerNumber === 1;
                const spawnX = isP1 ? 1250 : 1550;
                
                const tempFighter = new Fighter(nextChar as FighterId, spawnX, 480);
                const isBot = !!onlineTeamBots[nextIndex];
                const baseName = customPlayerName.trim() || `Pirata ${onlineMatchState.myPlayerNumber}P`;
                tempFighter.name = isBot ? `${baseName} (BOT 🤖)` : baseName;
                playerRef.current = tempFighter;
                
                setEquippedWeapon(null);
                equippedWeaponRef.current = null;
                
                setOnlineMatchState(prev => prev ? {
                  ...prev,
                  activeMyIndex: nextIndex
                } : null);

                setComboLabel(`¡${tempFighter.name} entra a la batalla!`);
                setComboCount(1);
                setTimeout(() => {
                  setComboCount(0);
                  setComboLabel("");
                }, 3000);
                
                gameLoopRef.current = requestAnimationFrame(gameLoop);
                return;
              }
            }
          }
          handleGameOver(ai);
          return;
        } else if (ai.state === FighterState.KO) {
          if (onlineMatchState?.isMultiplayer && onlineMatchState.teamSize && onlineMatchState.teamSize > 1) {
            const nextOppIndex = (onlineMatchState.activeOpponentIndex || 0) + 1;
            if (nextOppIndex < onlineMatchState.teamSize) {
              const nextOppChar = onlineMatchState.opponentTeam?.[nextOppIndex];
              if (nextOppChar) {
                sounds.playStart();
                const isP1 = onlineMatchState.myPlayerNumber === 1;
                const spawnX = isP1 ? 1550 : 1250;
                
                const tempFighter = new Fighter(nextOppChar as FighterId, spawnX, 480);
                tempFighter.name = onlineMatchState.opponentName;
                aiRef.current = tempFighter;
                
                setOnlineMatchState(prev => prev ? {
                  ...prev,
                  activeOpponentIndex: nextOppIndex
                } : null);

                setComboLabel(`¡Próximo pirata rival entra!`);
                setComboCount(1);
                setTimeout(() => {
                  setComboCount(0);
                  setComboLabel("");
                }, 3000);

                gameLoopRef.current = requestAnimationFrame(gameLoop);
                return;
              }
            }
          }
          handleGameOver(player);
          return;
        }
      }

      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };

    gameLoopRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [currentScreen]);

  // --- DIBUJADO DE LA ARENA PASO A PASO CON PARALLAX ---

  // 1. Cielo y Luna (Estables / Estáticos de fondo)
  const drawSkyAndMoon = (ctx: CanvasRenderingContext2D, w: number, h: number, tick: number) => {
    const stage = gameMode === "story" ? STORY_STAGES.find(s => s.id === selectedStageId) : null;
    const skyStart = stage ? stage.bgGradient.skyStart : "#0c061a";
    const skyEnd = stage ? stage.bgGradient.skyEnd : "#1f103b";

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, skyStart);
    skyGrad.addColorStop(0.5, skyEnd);
    skyGrad.addColorStop(1, skyEnd);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Estrellas centelleantes
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    for (let i = 0; i < 30; i++) {
      const starX = (i * 137) % w;
      const starY = (i * 83) % (h - 200);
      const twinkle = Math.abs(Math.sin(tick * 0.03 + i)) * 1.5;
      ctx.beginPath();
      ctx.arc(starX, starY, 1 + twinkle, 0, Math.PI * 2);
      ctx.fill();
    }

    // Luna de Gear 5 / Nika Absoluta
    ctx.save();
    const moonX = w / 2;
    const moonY = h / 2 - 80;
    const moonRadius = 110;
    
    const moonGlow = ctx.createRadialGradient(moonX, moonY, moonRadius * 0.7, moonX, moonY, moonRadius * 2);
    moonGlow.addColorStop(0, "rgba(255, 255, 255, 1)");
    moonGlow.addColorStop(0.2, "rgba(235, 245, 255, 0.9)");
    moonGlow.addColorStop(0.6, "rgba(224, 236, 255, 0.25)");
    moonGlow.addColorStop(1, "rgba(224, 236, 255, 0)");
    
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f0f5fa"; // Cráteres de la Luna
    ctx.beginPath();
    ctx.arc(moonX - 40, moonY - 30, 25, 0, Math.PI * 2);
    ctx.arc(moonX + 30, moonY + 40, 18, 0, Math.PI * 2);
    ctx.arc(moonX - 10, moonY + 50, 22, 0, Math.PI * 2);
    ctx.arc(moonX + 50, moonY - 10, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // 2. Montañas lejanas (Extendidas sobre el Stage de 1800px)
  const drawMountains = (ctx: CanvasRenderingContext2D, totalW: number, h: number) => {
    ctx.fillStyle = "#1e0b30";
    ctx.beginPath();
    ctx.moveTo(0, h - 180);
    ctx.lineTo(200, h - 280);
    ctx.lineTo(450, h - 210);
    ctx.lineTo(800, h - 310); // Pico 1
    ctx.lineTo(1100, h - 220);
    ctx.lineTo(1400, h - 325); // Pico 2 (Adicional por fondo más grande)
    ctx.lineTo(1650, h - 240);
    ctx.lineTo(totalW, h - 260);
    ctx.lineTo(totalW, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
  };

  // 3. Mar de Wano (Ondas con reflejo lunar)
  const drawSea = (ctx: CanvasRenderingContext2D, totalW: number, h: number, tick: number) => {
    ctx.fillStyle = "#130621";
    ctx.fillRect(0, h - 170, totalW, h);
    
    ctx.strokeStyle = "rgba(255,255,250,0.15)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      const lineY = h - 165 + i * 15;
      const waveShift = Math.sin(tick * 0.05 + i) * 20;
      ctx.beginPath();
      ctx.moveTo(0, lineY);
      ctx.quadraticCurveTo(totalW / 4 + waveShift, lineY - 6, totalW / 2, lineY);
      ctx.quadraticCurveTo(3 * totalW / 4 - waveShift, lineY + 6, totalW, lineY);
      ctx.stroke();
    }
  };

  // 4. El Suelo de Combate
  const drawOnigashimaFloor = (ctx: CanvasRenderingContext2D, totalW: number, h: number, tick: number) => {
    const floorY = 480;
    
    const stage = gameMode === "story" ? STORY_STAGES.find(s => s.id === selectedStageId) : null;
    const floorStart = stage ? stage.bgGradient.floorStart : "#2c334d";
    const floorEnd = stage ? stage.bgGradient.floorEnd : "#121526";

    // Degradado del suelo
    const roofGrad = ctx.createLinearGradient(0, floorY, 0, h);
    roofGrad.addColorStop(0, floorStart);
    roofGrad.addColorStop(1, floorEnd);
    ctx.fillStyle = roofGrad;
    ctx.fillRect(0, floorY, totalW, h - floorY);

    // Dibujar diseño de baldosas tradicionales (cuadrícula diagonal de castillo antiguo)
    ctx.strokeStyle = "rgba(10, 15, 30, 0.4)";
    ctx.lineWidth = 2.5;
    
    // Líneas encontradas en perspectiva longitudinal
    const spacing = 80;
    const linesCount = Math.ceil(totalW / spacing) + 5;
    for (let i = -5; i <= linesCount; i++) {
      const startX = i * spacing;
      const endX = i * (spacing + 15) - 100;
      ctx.beginPath();
      ctx.moveTo(startX, floorY);
      ctx.lineTo(endX, h);
      ctx.stroke();
    }

    // Dibujar baldosas horizontales divosoras continuas
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 4;
    for (let iy = floorY; iy < h; iy += 22) {
      ctx.beginPath();
      ctx.moveTo(0, iy);
      ctx.lineTo(totalW, iy);
      ctx.stroke();
    }

    // Borde de madera del tejado tradicional
    ctx.fillStyle = "#180c05";
    ctx.fillRect(0, floorY, totalW, 8);
    ctx.fillStyle = "#cca300"; // Detalle dorado
    ctx.fillRect(0, floorY + 4, totalW, 2.5);
  };

  // 5. Dibujar Obstáculos Interactivos del Escenario
  const drawObstacles = (ctx: CanvasRenderingContext2D) => {
    const isLarge = !!(onlineMatchState?.isMultiplayer || gameMode === "arcade");
    const obsList = isLarge ? LARGE_ARENA_OBSTACLES : ARENA_OBSTACLES;

    obsList.forEach(obs => {
      ctx.save();
      
      // Sombra proyectada del obstáculo en el suelo (si es sólido lateral alto)
      if (obs.type === "stone") {
        const shadowGrad = ctx.createLinearGradient(obs.x, 480, obs.x + obs.width, 480);
        shadowGrad.addColorStop(0, "rgba(5, 3, 10, 0.4)");
        shadowGrad.addColorStop(1, "rgba(5, 3, 10, 0.6)");
        ctx.fillStyle = shadowGrad;
        ctx.fillRect(obs.x - 10, 480, obs.width + 20, 8);
      }

      if (obs.type === "stone") {
        // --- ESTILO PIEDRA RUINAS ONIGASHIMA ---
        const blockGrad = ctx.createLinearGradient(obs.x, obs.y, obs.x, obs.y + obs.height);
        blockGrad.addColorStop(0, "#2c243a");
        blockGrad.addColorStop(0.5, "#1f182b");
        blockGrad.addColorStop(1, "#110b1a");
        ctx.fillStyle = blockGrad;
        
        ctx.strokeStyle = "#4e3b61";
        ctx.lineWidth = 3;
        
        // Rectángulo principal
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
        
        // Grietas y texturas de batalla grabadas
        ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        // Grieta 1
        ctx.moveTo(obs.x + 25, obs.y);
        ctx.lineTo(obs.x + 40, obs.y + 35);
        ctx.lineTo(obs.x + 30, obs.y + 60);
        // Grieta 2
        ctx.moveTo(obs.x + obs.width - 30, obs.y + obs.height);
        ctx.lineTo(obs.x + obs.width - 45, obs.y + obs.height - 40);
        ctx.stroke();

        // Resplandor de energía de Haki agrietado púrpura en los bordes
        ctx.strokeStyle = "rgba(168, 85, 247, 0.35)";
        ctx.shadowColor = "rgba(168, 85, 247, 0.8)";
        ctx.shadowBlur = 8;
        ctx.lineWidth = 1;
        ctx.strokeRect(obs.x + 1, obs.y + 1, obs.width - 2, obs.height - 2);

        // Nombre del Obstáculo centrado discreto
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(255, 224, 130, 0.3)";
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.fillText(obs.title, obs.x + obs.width / 2, obs.y + obs.height / 2 + 3);

      } else if (obs.type === "wooden_platform") {
        // --- ESTILO MULTI-TABLÓN DEL ANDAMIO ---
        // Postes de soporte de madera clavados en el tejado
        ctx.fillStyle = "#1c0d06";
        ctx.fillRect(obs.x + 25, obs.y, 10, 480 - obs.y);
        ctx.fillRect(obs.x + obs.width - 35, obs.y, 10, 480 - obs.y);

        // Tablones principales de madera flotante
        const woodGrad = ctx.createLinearGradient(obs.x, obs.y, obs.x, obs.y + obs.height);
        woodGrad.addColorStop(0, "#8a4f21");
        woodGrad.addColorStop(1, "#4d280b");
        ctx.fillStyle = woodGrad;
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

        // Línea de separación de tablones en el andamio
        ctx.strokeStyle = "#271203";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);

        // Clavos y detalles dorados en las esquinas
        ctx.fillStyle = "#cca300";
        ctx.beginPath();
        ctx.arc(obs.x + 12, obs.y + obs.height / 2, 2.5, 0, Math.PI * 2);
        ctx.arc(obs.x + obs.width - 12, obs.y + obs.height / 2, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Nombre decorativo
        ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
        ctx.font = "bold 9px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(obs.title.toUpperCase(), obs.x + obs.width / 2, obs.y + obs.height + 11);

      } else if (obs.type === "shrine") {
        // --- ESTILO TEMPLO TORII SAGRADO DE WANO ---
        // Columnas bermellón talladas
        ctx.fillStyle = "#a81e1e";
        ctx.fillRect(obs.x + 35, obs.y, 16, 480 - obs.y);
        ctx.fillRect(obs.x + obs.width - 51, obs.y, 16, 480 - obs.y);
        // Base de piedra negra
        ctx.fillStyle = "#121212";
        ctx.fillRect(obs.x + 31, 470, 24, 10);
        ctx.fillRect(obs.x + obs.width - 55, 470, 24, 10);

        // Viga principal bermellón
        const shrineGrad = ctx.createLinearGradient(obs.x, obs.y, obs.x, obs.y + obs.height);
        shrineGrad.addColorStop(0, "#bf2626");
        shrineGrad.addColorStop(1, "#7b1313");
        ctx.fillStyle = shrineGrad;
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

        // Teja arqueada negra en el tope
        ctx.fillStyle = "#1a1a1a";
        ctx.fillRect(obs.x - 10, obs.y - 7, obs.width + 20, 7);
        
        // Cúpulas ornamentales doradas a los costados
        ctx.fillStyle = "#d4af37";
        ctx.fillRect(obs.x - 10, obs.y - 7, 6, 7);
        ctx.fillRect(obs.x + obs.width + 4, obs.y - 7, 6, 7);

        // Nombre
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        ctx.font = "italic 9px serif";
        ctx.textAlign = "center";
        ctx.fillText(obs.title, obs.x + obs.width / 2, obs.y + obs.height + 12);
      } else if (obs.type === "spikes") {
        // --- PARED DE PINCHOS DE HIERRO/MADERA CON PINCHOS SANGRIENTOS ---
        const baseGrad = ctx.createLinearGradient(obs.x, obs.y, obs.x + obs.width, obs.y);
        baseGrad.addColorStop(0, "#221414");
        baseGrad.addColorStop(0.5, "#3b1e1e");
        baseGrad.addColorStop(1, "#150b0b");
        ctx.fillStyle = baseGrad;
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

        ctx.strokeStyle = "#ff4d4d";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);

        // Dibujamos los pinchos de hierro/hueso a lo largo del borde interior
        const isLeftWall = obs.x < 100;
        ctx.fillStyle = "#ff224c"; // Color de pinchos ensangrentados
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;

        const spikeHeight = 18;
        const spikeWidth = 24;
        const spikeCount = Math.floor(obs.height / spikeWidth);

        for (let i = 0; i < spikeCount; i++) {
          const sy = obs.y + i * spikeWidth + 4;
          ctx.beginPath();
          if (isLeftWall) {
            // Pinchos hacia la derecha
            const startX = obs.x + obs.width;
            ctx.moveTo(startX, sy);
            ctx.lineTo(startX + spikeHeight, sy + spikeWidth / 2);
            ctx.lineTo(startX, sy + spikeWidth);
          } else {
            // Pinchos hacia la izquierda
            const startX = obs.x;
            ctx.moveTo(startX, sy);
            ctx.lineTo(startX - spikeHeight, sy + spikeWidth / 2);
            ctx.lineTo(startX, sy + spikeWidth);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Título de peligro
        ctx.fillStyle = "#ff3c69";
        ctx.font = "black 9px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("⚠️ PELIGRO ⚠️", obs.x + obs.width / 2, obs.y + 24);
      }

      ctx.restore();
    });
  };

  // --- ANTENAS Y ANTORCHAS DISTRIBUIDAS EN LA ARENA GIGANTE ---
  const drawFrontArenaPropsExtended = (ctx: CanvasRenderingContext2D, totalW: number, h: number, tick: number) => {
    const drawTorch = (tx: number) => {
      ctx.save();
      // Poste de madera
      ctx.fillStyle = "#150901";
      ctx.fillRect(tx - 5, 400, 10, 80);
      
      // Copa metálica
      ctx.fillStyle = "#333333";
      ctx.beginPath();
      ctx.moveTo(tx - 12, 400);
      ctx.lineTo(tx + 12, 400);
      ctx.lineTo(tx + 6, 412);
      ctx.lineTo(tx - 6, 412);
      ctx.closePath();
      ctx.fill();

      // Fuego místico de Wano (violeta y magenta parpadeante)
      const fireCycles = Math.sin(tick * 0.15 + tx) * 4;
      const fireW = 18 + fireCycles;
      const fireH = 28 + Math.cos(tick * 0.2 + tx) * 5;

      const fireGrad = ctx.createLinearGradient(tx, 370, tx, 400);
      fireGrad.addColorStop(0, "rgba(255, 230, 255, 0.9)");
      fireGrad.addColorStop(0.4, "rgba(212, 40, 255, 0.75)");
      fireGrad.addColorStop(1, "rgba(75, 0, 130, 0)");

      ctx.fillStyle = fireGrad;
      ctx.shadowColor = "rgba(212, 40, 255, 1)";
      ctx.shadowBlur = 20;

      ctx.beginPath();
      ctx.moveTo(tx, 400 - fireH);
      ctx.quadraticCurveTo(tx - fireW, 400 - fireH * 0.4, tx, 400);
      ctx.quadraticCurveTo(tx + fireW, 400 - fireH * 0.4, tx, 400 - fireH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    // Distribuimos 4 antorchas a lo largo de los 1800px del escenario
    drawTorch(80);
    drawTorch(550);
    drawTorch(1250);
    drawTorch(totalW - 80);
  };

  // --- DIBUJADO DE PARTÍCULAS ---
  const drawParticles = (ctx: CanvasRenderingContext2D) => {
    ctx.save();
    particlesRef.current.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.shadowColor = p.color;
      
      if (p.type === "lightning" || p.type === "haki") {
        ctx.shadowBlur = 15;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.radius;
        // Dibujar un rayo pequeñito en zigzag
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + (Math.random() - 0.5) * 20, p.y + (Math.random() - 0.5) * 20);
        ctx.lineTo(p.x + (Math.random() - 0.5) * 20, p.y + (Math.random() - 0.5) * 20);
        ctx.stroke();
      } else if (p.type === "smoke") {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === "blood") {
        ctx.fillStyle = p.color;
        ctx.shadowColor = "rgba(100, 0, 0, 0.6)";
        ctx.shadowBlur = p.radius * 1.5;
        ctx.beginPath();
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (speed > 1.2) {
          // Dibujar la gota estirada en la dirección del movimiento para dar sensación de velocidad cinematográfica
          const angle = Math.atan2(p.vy, p.vx);
          ctx.ellipse(p.x, p.y, p.radius * 1.8, p.radius * 0.85, angle, 0, Math.PI * 2);
        } else {
          // En reposo o deslizamiento lento, dibujar una mancha salpicada circular en el suelo
          ctx.arc(p.x, p.y, p.radius * 1.2, 0, Math.PI * 2);
        }
        ctx.fill();
      } else {
        // Chispas o estrellas normales
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
    ctx.restore();
  }

  // --- METODOS DE COMBATE EN PANTALLA ---
  const handleVirtualButton = (action: "fast" | "kick" | "special" | "block_start" | "block_end" | "jump" | "left" | "right" | "stop" | "crouch_start" | "crouch_end" | "pickup" | "drop" | "weapon" | "fatality") => {
    const keys = keysPressedRef.current;
    
    if (action === "left") {
      keys["a"] = true;
      keys["d"] = false;
    } else if (action === "right") {
      keys["d"] = true;
      keys["a"] = false;
    } else if (action === "stop") {
      keys["a"] = false;
      keys["d"] = false;
    } else if (action === "jump") {
      keys["w"] = true;
      setTimeout(() => { keys["w"] = false; }, 80);
    } else if (action === "crouch_start") {
      keys["s"] = true;
    } else if (action === "crouch_end") {
      keys["s"] = false;
    } else if (action === "block_start") {
      keys["space"] = true;
    } else if (action === "block_end") {
      keys["space"] = false;
    } else if (action === "fast") {
      keys["j"] = true;
      setTimeout(() => { keys["j"] = false; }, 80);
    } else if (action === "kick") {
      keys["k"] = true;
      setTimeout(() => { keys["k"] = false; }, 80);
    } else if (action === "special") {
      keys["l"] = true;
      setTimeout(() => { keys["l"] = false; }, 80);
    } else if (action === "pickup") {
      keys["m"] = true;
      setTimeout(() => { keys["m"] = false; }, 80);
    } else if (action === "drop") {
      keys["n"] = true;
      setTimeout(() => { keys["n"] = false; }, 80);
    } else if (action === "weapon") {
      keys["h"] = true;
      setTimeout(() => { keys["h"] = false; }, 80);
    } else if (action === "fatality") {
      if (aiRef.current?.isFinishThemDizzy) {
        triggerFatalitySequence();
      } else if (playerRef.current?.isFinishThemDizzy) {
        triggerFatalitySequence(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#070312] text-white flex flex-col justify-between font-sans selection:bg-[#ff0055]">
      
      {/* HEADER DE LA APLICACIÓN */}
      {currentScreen !== "battle" && (
        <header className="px-6 py-4 bg-gradient-to-b from-[#110822] to-[#070312] border-b border-[#2d1b4e] flex items-center justify-between shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#ffffff]/10 rounded-lg border border-[#ffe680]/30 shadow-inner">
              <Swords className="w-7 h-7 text-[#ffe680] animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white via-[#ffe680] to-white uppercase">
                One Piece: Gods of Liberation
              </h1>
              <p className="text-xs text-[#a090c0] font-mono">BATTLE OF GEARES: GEAR 5 VS GEAR 4</p>
            </div>
          </div>

          {/* CONTROLES DE AUDIO FLOTANTES */}
          <div className="flex items-center gap-3">
            <button 
              onClick={toggleSound}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono border transition-all duration-300 ${
                soundEnabled 
                  ? "bg-[#6c1aff]/25 border-[#a166ff] text-[#e6d6ff] hover:bg-[#6c1aff]/40" 
                  : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
              }`}
              title="Activar o desactivar sonido y música sintetizada"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-[#ffe680]" /> : <VolumeX className="w-4 h-4 text-white/30" />}
              <span className="hidden sm:inline">
                MÚSICA & FX: {soundEnabled ? "ENCENDIDO" : "MUTADO"}
              </span>
            </button>
          </div>
        </header>
      )}

      {/* CONTENIDO PRINCIPAL SEGÚN PANTALLA */}
      <main className="flex-grow flex flex-col items-center justify-center p-4">
        
        {/* PANTALLA DE INICIO (PÁGINA DE PRE-COMBATE) */}
        {currentScreen === "start" && (
          <div className="max-w-6xl w-full bg-gradient-to-br from-[#120a23] via-[#0b0515] to-[#120a23] rounded-3xl border-2 border-[#ffc400]/25 shadow-[0_0_50px_rgba(110,30,250,0.15)] overflow-hidden flex flex-col p-5 md:p-7 gap-6 relative animate-[fadeIn_0.5s_ease-out]">
            
            {/* Efectos decorativos de fondo */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#ffe680]/5 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-red-600/5 rounded-full blur-[80px] pointer-events-none" />
            
            {/* Selector de Modo en el Cabezal */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-[#2d1b4e] pb-5 z-10">
              <div className="text-left">
                <span className="px-3 py-1 bg-[#ffe680]/10 text-[#ffe680] text-[10px] font-mono font-bold tracking-widest rounded-full border border-[#ffe680]/20 shadow-inner">
                  GRAND LINE BRAWL ENGINE
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white mt-1">
                  ONE PIECE <span className="text-[#ffe680]">MORTAL FIGHTR 1</span>
                </h2>
              </div>

              {/* Botonera de Alternancia de Modos */}
              <div className="flex gap-2.5 bg-black/40 p-1 rounded-xl border border-white/5">
                <button
                  type="button"
                  onClick={() => {
                    setGameMode("story");
                    sounds.playRubber();
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold font-mono tracking-wider transition-all duration-300 cursor-pointer ${
                    gameMode === "story"
                      ? "bg-gradient-to-r from-[#ffe680] to-[#ffb300] text-[#120524] shadow-[0_0_12px_rgba(255,230,128,0.3)] scale-[1.01]"
                      : "text-[#a090c0] hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  MODO HISTORIA (EPISODIOS)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGameMode("arcade");
                    sounds.playStart();
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold font-mono tracking-wider transition-all duration-300 cursor-pointer ${
                    gameMode === "arcade"
                      ? "bg-gradient-to-r from-[#ff3c69] to-[#bf1137] text-white shadow-[0_0_12px_rgba(255,60,105,0.3)] scale-[1.01]"
                      : "text-[#a090c0] hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Swords className="w-4 h-4" />
                  ARENA LIBRE (ARCADE)
                </button>
              </div>
            </div>

            {/* Faja de Configuración Global de Combate (Dificultad + Reinicio) */}
            <div className="bg-gradient-to-r from-[#170a2b] via-[#10061e] to-[#170a2b] border border-violet-500/20 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 z-10 text-left shadow-lg">
              {/* Selector de Dificultad */}
              <div className="flex flex-col gap-1 w-full md:w-auto">
                <span className="text-[10px] font-black text-[#ffe680] font-mono tracking-widest uppercase flex items-center gap-1.5">
                  <Swords className="w-3.5 h-3.5 text-[#ffe680]" /> DIFICULTAD DEL RIVAL (INTELIGENCIA ARTIFICIAL):
                </span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {[
                    { id: "very_easy", label: "Muy Fácil", glow: "hover:bg-green-500/10 hover:text-green-300", active: "bg-green-500/20 text-green-300 border-green-500/50 shadow-[0_0_8px_rgba(34,197,94,0.1)]" },
                    { id: "easy", label: "Fácil", glow: "hover:bg-emerald-500/10 hover:text-emerald-300", active: "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-[0_0_8px_rgba(16,185,129,0.1)]" },
                    { id: "normal", label: "Normal", glow: "hover:bg-blue-500/10 hover:text-blue-300", active: "bg-blue-500/25 text-blue-300 border-blue-500/50 shadow-[0_0_8px_rgba(59,130,246,0.15)]" },
                    { id: "hard", label: "Difícil", glow: "hover:bg-orange-500/10 hover:text-orange-400", active: "bg-orange-500/25 text-orange-400 border-orange-500/50 shadow-[0_0_8px_rgba(249,115,22,0.15)]" },
                    { id: "expert", label: "Experto 🔥", glow: "hover:bg-red-500/10 hover:text-red-400", active: "bg-red-500/30 text-red-400 border-red-500/70 shadow-[0_0_12px_rgba(239,68,68,0.25)] animate-pulse" }
                  ].map((diffOption) => {
                    const isSelected = difficulty === diffOption.id;
                    return (
                      <button
                        key={`diff-${diffOption.id}`}
                        type="button"
                        onClick={() => {
                          setDifficulty(diffOption.id as any);
                          localStorage.setItem("onepiece_difficulty", diffOption.id);
                          sounds.playRubber();
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold border transition-all duration-300 cursor-pointer ${
                          isSelected 
                            ? diffOption.active 
                            : "bg-black/40 border-white/5 text-[#a090c0] hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {diffOption.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CONTROLES TÁCTILES MÓVILES */}
              <div className="flex flex-col gap-1 w-full md:w-auto border-t border-violet-500/10 pt-2.5 md:pt-0 md:border-t-0">
                <span className="text-[10px] font-black text-[#ffe680] font-mono tracking-widest uppercase flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#ffe680]" /> CONTROLES EN PANTALLA (MÓVIL / IFRAME):
                </span>
                <div className="flex gap-1.5 mt-1">
                  {[
                    { id: false, label: "Desactivados" },
                    { id: true, label: "Activados 📱" }
                  ].map((option) => {
                    const isSelected = showMobileControls === option.id;
                    return (
                      <button
                        key={`mobile-ctrl-${option.id}`}
                        type="button"
                        onClick={() => {
                          setShowMobileControls(option.id);
                          localStorage.setItem("onepiece_show_mobile_controls", String(option.id));
                          sounds.playRubber();
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold border transition-all duration-300 cursor-pointer ${
                          isSelected 
                            ? "bg-[#ffe680]/20 text-[#ffe680] border-[#ffe680]/50 shadow-[0_0_8px_rgba(255,230,128,0.25)]" 
                            : "bg-black/40 border-white/5 text-[#a090c0] hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Botón de Reinicio para Modo Historia */}
              <div className="shrink-0 flex items-center justify-end w-full md:w-auto self-stretch md:self-center">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playRubber();
                    setShowResetConfirm(true);
                  }}
                  className="w-full md:w-auto flex items-center justify-center gap-1.5 px-4 py-2 border border-red-500/30 bg-red-950/20 hover:bg-red-500/10 text-red-400 hover:text-red-300 rounded-xl text-xs font-bold font-mono tracking-wide transition-all duration-300 cursor-pointer active:scale-95 shadow-[0_0_12px_rgba(239,68,68,0.05)]"
                  title="Restablecer por completo el avance de episodios y personajes"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  REINICIAR MODO HISTORIA
                </button>
              </div>
            </div>

            {/* Modales de Confirmación y Éxito de Reinicio */}
            {showResetConfirm && (
              <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
                <div className="bg-[#170a2b] border-2 border-red-500/50 p-6 rounded-2xl max-w-sm w-full shadow-[0_0_50px_rgba(239,68,68,0.3)] animate-in fade-in zoom-in duration-200 text-center">
                  <div className="w-16 h-16 bg-red-500/10 border border-red-500/30 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                    <RotateCcw className="w-8 h-8 animate-spin" />
                  </div>
                  <h3 className="text-lg font-black text-white font-mono tracking-wider uppercase mb-2">
                    ¿REINICIAR TODO EL MODO HISTORIA?
                  </h3>
                  <p className="text-xs text-violet-200/70 leading-relaxed mb-6">
                    Se restablecerán todos los episodios de las islas, tus sub-combates internos (1-8) y los combatientes iniciales que hayas desbloqueado. Volverás de cero a Orange Town.
                  </p>
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playRubber();
                        setShowResetConfirm(false);
                      }}
                      className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-white font-mono cursor-pointer transition-all duration-200"
                    >
                      No, cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        // Limpiar completedStageIds
                        setCompletedStageIds([]);
                        localStorage.setItem("onepiece_completed_stages", JSON.stringify([]));

                        // Limpiar storySubProgress
                        const resetSub = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1 };
                        setStorySubProgress(resetSub);
                        localStorage.setItem("onepiece_story_subprogress", JSON.stringify(resetSub));

                        // Limpiar unlockedCharacters
                        setUnlockedCharacters(["LUFFY", "ZORO"]);
                        localStorage.setItem("onepiece_unlocked_chars", JSON.stringify(["LUFFY", "ZORO"]));

                        // Sonar audio de reinicio
                        sounds.playRubber();
                        setShowResetConfirm(false);
                        setShowResetSuccess(true);
                      }}
                      className="flex-1 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white rounded-xl text-xs font-bold font-mono shadow-[0_0_15px_rgba(239,68,68,0.4)] cursor-pointer transition-all duration-200"
                    >
                      Sí, reiniciar
                    </button>
                  </div>
                </div>
              </div>
            )}

            {showResetSuccess && (
              <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
                <div className="bg-[#170a2b] border-2 border-green-500/50 p-6 rounded-2xl max-w-sm w-full shadow-[0_0_50px_rgba(34,197,94,0.3)] animate-in fade-in zoom-in duration-200 text-center">
                  <div className="w-16 h-16 bg-green-500/10 border border-green-500/30 rounded-full flex items-center justify-center mx-auto mb-4 text-green-450">
                    <Trophy className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-black text-white font-mono tracking-wider uppercase mb-2">
                    ¡REINICIADO CON ÉXITO!
                  </h3>
                  <p className="text-xs text-violet-200/70 leading-relaxed mb-6">
                    El Modo Historia completo ha sido reiniciado. Prepárate para comenzar de nuevo la búsqueda del One Piece.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playRubber();
                      setShowResetSuccess(false);
                    }}
                    className="w-full py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white rounded-xl text-xs font-bold font-mono shadow-[0_0_15px_rgba(34,197,94,0.4)] cursor-pointer transition-all duration-200"
                  >
                    Aceptar y Jugar
                  </button>
                </div>
              </div>
            )}

            {/* CONTENIDO SEGÚN EL MODO DE JUEGO */}
            {gameMode === "story" ? (
              <div className="flex flex-col lg:flex-row gap-6 z-10 text-left">
                {/* Lado Izquierdo: El Mapa de la Ruta de las Islas */}
                <div className="w-full lg:w-3/5 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-violet-300 font-mono tracking-wider uppercase flex items-center gap-2">
                      <Map className="w-4 h-4 text-[#ffe680]" /> MAPA DE LA HISTORIA (PULSA PARA COMBATIR):
                    </span>
                    <span className="text-[11px] font-mono text-white/50">
                      Unlocks: {unlockedCharacters.length} / 19 Combatientes
                    </span>
                  </div>

                  {/* Red de Episodios Estructurada (Estilo Timeline Intergeneracional) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {STORY_STAGES.map((stage, idx) => {
                      // Regla de desbloqueo: primer nivel está libre, o los siguientes si el anterior está en completedStageIds
                      const isUnlocked = idx === 0 || completedStageIds.includes(stage.id - 1);
                      const isCompleted = completedStageIds.includes(stage.id);
                      const isSelected = selectedStageId === stage.id;

                      return (
                        <button
                          key={`stage-card-${stage.id}`}
                          type="button"
                          onClick={() => {
                            if (isUnlocked) {
                              setSelectedStageId(stage.id);
                              sounds.playRubber();
                            }
                          }}
                          className={`relative p-3.5 rounded-2xl text-left border flex flex-col gap-2.5 transition-all duration-300 ${
                            isUnlocked 
                              ? isSelected
                                ? "border-[#ffd700] bg-[#22133a]/80 shadow-[0_0_15px_rgba(255,230,128,0.15)] scale-[1.02]"
                                : "border-white/10 bg-black/35 hover:bg-[#160c29]/50 hover:border-violet-500/30 cursor-pointer"
                              : "border-white/5 bg-black/60 opacity-45 cursor-not-allowed"
                          }`}
                        >
                          {/* Insignia superior */}
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-bold text-violet-400 font-mono uppercase tracking-widest truncate max-w-[120px]">
                              {stage.sagaName}
                            </span>
                            {isCompleted ? (
                              <span className="flex items-center gap-0.5 text-[9px] text-[#2ecc71] font-bold font-mono">
                                <Trophy className="w-3 h-3 text-[#ffe680]" /> COMPLETO
                              </span>
                            ) : !isUnlocked ? (
                              <Lock className="w-3 h-3 text-red-400/70" />
                            ) : (
                              <span className="w-2 h-2 rounded-full bg-yellow-400 animate-ping" />
                            )}
                          </div>

                          {/* Título de la isla */}
                          <div>
                            <h4 className="text-sm font-extrabold text-white tracking-wide truncate">
                              {stage.id}. {stage.name}
                            </h4>
                            <p className="text-[10px] text-white/50 truncate font-mono mt-0.5">
                              Vs. {stage.opponentName}
                            </p>
                          </div>

                          {/* Recompensa */}
                          <div className="mt-1 flex items-center justify-between text-[9px] border-t border-white/5 pt-2 text-white/40">
                            <span>Unlocks de Tripulación:</span>
                            <span className="text-[#ffe680] font-bold font-mono">{stage.rewardText}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Leyenda aclaratoria */}
                  <div className="flex gap-2 items-start py-2.5 px-3.5 bg-violet-950/20 border border-violet-500/10 rounded-xl text-xs text-[#bcaccf]/80 font-mono">
                    <Compass className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                    <span>
                      Completa cada saga ganando el combate frente al oponente correspondiente para continuar tu viaje por el Grand Line y desbloquear a todos los personajes adicionales de los <strong>Sombreros de Paja</strong>.
                    </span>
                  </div>
                </div>

                {/* Lado Derecho: Detalles de la Saga Seleccionada y Selector 1P */}
                <div className="w-full lg:w-2/5 flex flex-col gap-4 bg-black/35 border border-[#2d1b4e] rounded-2xl p-5 self-start">
                  {(() => {
                    const stage = STORY_STAGES.find(s => s.id === selectedStageId) || STORY_STAGES[0];
                    return (
                      <>
                        {/* Detalles de la Isla */}
                        <div className="flex flex-col gap-2 border-b border-white/5 pb-4">
                          <span className="text-[10px] font-black text-[#ffe680] font-mono tracking-widest uppercase">
                            DETALLE DEL EPISODIO SELECCIONADO
                          </span>
                          <h3 className="text-xl font-extrabold text-white">
                            {stage.name} ({stage.sagaName})
                          </h3>
                          <p className="text-xs text-white/70 leading-relaxed font-sans">
                            {stage.description}
                          </p>

                          {/* Datos del Rival */}
                          <div className="flex items-center gap-3 mt-1.5 bg-[#170a2b]/80 border border-violet-500/20 p-2.5 rounded-xl">
                            <div className="w-9 h-9 rounded-full bg-red-950/60 flex items-center justify-center border border-red-500/40 text-red-400 font-extrabold text-xs">
                              {stage.opponentId.slice(0, 3)}
                            </div>
                            <div>
                              <p className="text-[10px] text-white/40 font-mono">RIVAL A VENCER:</p>
                              <h5 className="text-xs font-black text-red-400">{stage.opponentName}</h5>
                            </div>
                          </div>

                          {/* Progreso de Sub-Combates 1-8 + Boss */}
                          <div className="mt-2.5 bg-violet-950/20 border border-violet-500/15 rounded-xl p-3 flex flex-col gap-2">
                            <div className="flex justify-between items-center text-[10px] font-mono">
                              <span className="text-[#ffe680] font-bold">PROGRESO DEL CAPÍTULO:</span>
                              <span className="text-white/60 font-bold">
                                {(() => {
                                  const subProg = storySubProgress[stage.id] || 1;
                                  return subProg <= 8 ? `COMBATE ${subProg} de 8 SECUACES` : `👑 COMBATE FINAL #9 VS JEFE`;
                                })()}
                              </span>
                            </div>

                            {/* Barra de Progreso Visual */}
                            {(() => {
                              const subProg = storySubProgress[stage.id] || 1;
                              const pct = Math.round((subProg / 9) * 100);
                              return (
                                <div className="w-full bg-[#100624] h-3 rounded-full overflow-hidden border border-white/5 relative flex items-center">
                                  <div 
                                    className="bg-gradient-to-r from-[#ffe680] to-[#ffaa00] h-full rounded-full transition-all duration-500"
                                    style={{ width: `${pct}%` }}
                                  />
                                  <span className="absolute right-2 text-[8px] font-mono font-black text-white mix-blend-difference">
                                    {pct}%
                                  </span>
                                </div>
                              );
                            })()}

                            {/* Detalle del combatiente secuaz asignado actual */}
                            {(() => {
                              const subProg = storySubProgress[stage.id] || 1;
                              if (subProg <= 8) {
                                const hInfo = getHenchmanInfo(stage.id, stage.opponentName, subProg - 1, playerCharacter);
                                return (
                                  <div className="flex items-center justify-between text-[10px] bg-black/40 border border-white/5 p-1.5 rounded-lg mt-0.5">
                                    <span className="text-white/40 font-mono">Oponente actual:</span>
                                    <span className="text-[#ffe680] font-bold uppercase tracking-wide">
                                      ⚔️ {hInfo.name}
                                    </span>
                                  </div>
                                );
                              } else {
                                return (
                                  <div className="flex items-center justify-between text-[10px] bg-[#23081e] border border-pink-500/30 p-1.5 rounded-lg mt-0.5 animate-pulse">
                                    <span className="text-pink-300 font-bold font-mono">Enemigo Final:</span>
                                    <span className="text-red-400 font-extrabold uppercase">
                                      🔥 {stage.opponentName} [JEFE]
                                    </span>
                                  </div>
                                );
                              }
                            })()}

                            {/* Botón de reinicio si desean re-pelear desde el combate 1 */}
                            <button
                              type="button"
                              onClick={() => {
                                const nextProgress = { ...storySubProgress, [stage.id]: 1 };
                                setStorySubProgress(nextProgress);
                                localStorage.setItem("onepiece_story_subprogress", JSON.stringify(nextProgress));
                                sounds.playRubber();
                              }}
                              className="text-[9px] text-[#bcaccf]/60 hover:text-red-400 cursor-pointer font-mono flex items-center justify-center gap-1 mt-0.5 border border-white/5 bg-white/5 hover:bg-red-500/10 py-1 rounded transition-all duration-200"
                            >
                              <span>↩️ Reiniciar progreso del Capítulo al combate #1</span>
                            </button>
                          </div>
                        </div>

                        {/* Selección de personaje jugador para este duelo */}
                        <div className="flex flex-col gap-2">
                          <span className="text-xs font-bold text-[#ffe680] font-mono tracking-wider flex items-center gap-1.5">
                            <UserCheck className="w-3.5 h-3.5" /> TU LUCHADOR (ELIGE DE TU TRIPULACIÓN DISPONIBLE):
                          </span>
                          
                          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-[175px] overflow-y-auto pr-1">
                            {ALL_CHARACTERS.map(char => {
                              const isUnlocked = unlockedCharacters.includes(char.id);
                              const isSelected = playerCharacter === char.id;

                              return (
                                <button
                                  key={`story-1p-${char.id}`}
                                  type="button"
                                  onClick={() => {
                                    if (isUnlocked) {
                                      setPlayerCharacter(char.id);
                                      sounds.playRubber();
                                    }
                                  }}
                                  className={`p-1.5 rounded-xl border flex flex-col items-center justify-center text-center transition-all duration-300 relative ${
                                    isUnlocked
                                      ? isSelected
                                        ? `${char.borderClass} ${char.activeClass} border-2 scale-[1.03] bg-[#1d0e3d]`
                                        : "border-white/5 bg-[#120524]/60 hover:bg-white/10 cursor-pointer"
                                      : "border-white/5 bg-black/45 opacity-30 cursor-not-allowed"
                                  }`}
                                  title={isUnlocked ? char.name : "Bloqueado"}
                                >
                                  {/* Candado */}
                                  {!isUnlocked && (
                                    <div className="absolute top-1 right-1">
                                      <Lock className="w-2.5 h-2.5 text-white" />
                                    </div>
                                  )}
                                  <span className="text-[9px] font-bold tracking-tight truncate w-full">
                                    {char.name}
                                  </span>
                                  <span className="text-[7px] text-white/50 tracking-wider truncate uppercase max-w-full leading-none mt-1">
                                    {char.title}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Alias */}
                          <div className="bg-[#170c2d]/70 p-2.5 rounded-xl border border-white/5 mt-1">
                            <label className="block text-[9px] font-bold text-violet-300 font-mono uppercase mb-1">
                              Alias de batalla (Jugador):
                            </label>
                            <input
                              type="text"
                              maxLength={18}
                              placeholder="Alias"
                              value={customPlayerName}
                              onChange={(e) => setCustomPlayerName(e.target.value)}
                              className="w-full bg-[#100624] text-white border border-white/10 rounded-lg px-2 py-1 text-xs font-mono focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Botón Acción Combate */}
                        <button
                          type="button"
                          onClick={() => handleStartBattle("story", stage.id)}
                          className="w-full py-3.5 bg-gradient-to-r from-[#ffe680] to-[#ffaa00] text-[#120524] font-black tracking-wide text-sm rounded-xl cursor-pointer shadow-[0_4px_25px_rgba(255,170,0,0.25)] hover:shadow-[0_4px_35px_rgba(255,170,0,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2.5"
                        >
                          <Play className="w-4 h-4 fill-current text-[#120524]" />
                          ¡ENTRAR EN COMBATE DE HISTORIA!
                        </button>
                      </>
                    );
                  })()}
                </div>
              </div>
            ) : (
              // MODO ARCADE LIBRE
              <div className="flex flex-col gap-5 z-10 text-left animate-[fadeIn_0.5s_ease-out] w-full">
                
                {/* Selector de sub-modo: LOCAL contra IA o MULTIJUGADOR ONLINE */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#2d1b4e] pb-4">
                  <div className="flex items-center gap-2">
                    <Swords className="w-5 h-5 text-[#ff3c69]" />
                    <span className="text-sm font-black text-white font-mono uppercase tracking-wider">
                      ARENA LIBRE DE COMBATE:
                    </span>
                  </div>
                  <div className="flex bg-[#120524] p-1 rounded-xl border border-[#2d1b4e] self-start md:self-auto shadow-inner">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("local");
                        sounds.playStart();
                      }}
                      className={`px-4 py-2 rounded-lg text-xs font-bold font-mono tracking-wide transition-all cursor-pointer ${
                        activeTab === "local"
                          ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md"
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      🤖 LOCAL VS INTELIGENCIA ARTIFICIAL
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("online");
                        sounds.playStart();
                      }}
                      className={`px-4 py-2 rounded-lg text-xs font-bold font-mono tracking-wide transition-all cursor-pointer ${
                        activeTab === "online"
                          ? "bg-gradient-to-r from-[#ffe680]/90 to-[#ffb61a]/95 text-[#120524] shadow-md font-extrabold"
                          : "text-white/60 hover:text-white"
                      }`}
                    >
                      🌐 MULTIJUGADOR ONLINE (POR CÓDIGO)
                    </button>
                  </div>
                </div>

                {activeTab === "local" ? (
                  /* --- 1. LOCAL VS IA ORIGINAL --- */
                  <>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Selector 1P */}
                      <div className="flex flex-col gap-3 bg-[#110520]/50 border border-[#2d1b4e] p-4 rounded-2xl">
                        <span className="text-xs font-bold text-[#ffe680] font-mono tracking-widest uppercase flex items-center gap-1.5 border-b border-white/5 pb-2">
                          <UserCheck className="w-4 h-4 text-[#ffe680]" /> JUGADOR (1P) - HÉROE:
                        </span>
                        
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[220px] overflow-y-auto pr-1">
                          {ALL_CHARACTERS.map(char => {
                            const isUnlocked = true;
                            const isSelected = playerCharacter === char.id;

                            return (
                              <button
                                key={`arcade-1p-${char.id}`}
                                type="button"
                                onClick={() => {
                                  if (isUnlocked) {
                                    setPlayerCharacter(char.id);
                                    sounds.playRubber();
                                  }
                                }}
                                className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center transition-all duration-300 relative ${
                                  isUnlocked
                                    ? isSelected
                                      ? `${char.borderClass} ${char.activeClass} border-2 scale-[1.03] bg-[#1d0e3d]`
                                      : "border-white/5 bg-[#120524]/60 hover:bg-white/10 cursor-pointer"
                                    : "border-white/5 bg-black/45 opacity-30 cursor-not-allowed"
                                }`}
                              >
                                {!isUnlocked && (
                                  <div className="absolute top-1 right-1">
                                    <Lock className="w-2.5 h-2.5 text-white/70" />
                                  </div>
                                )}
                                <span className="text-[10px] font-bold block truncate w-full">{char.name}</span>
                                <span className="text-[8px] text-white/50 uppercase tracking-wider block mt-0.5">{char.title}</span>
                                <div className="flex gap-1.5 text-[7px] font-mono opacity-50 mt-1.5">
                                  <span>V:{char.stats.vel}</span>
                                  <span>F:{char.stats.pwr}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* Alias */}
                        <div className="bg-[#170c2d]/70 p-3 rounded-xl border border-white/5 mt-1">
                          <label className="block text-[10px] font-bold text-violet-300 font-mono tracking-widest uppercase mb-1">
                            ✍️ Alias para combate:
                          </label>
                          <input
                            type="text"
                            maxLength={18}
                            placeholder="Alias"
                            value={customPlayerName}
                            onChange={(e) => setCustomPlayerName(e.target.value)}
                            className="w-full bg-[#100624] text-white border border-white/10 rounded-lg px-3 py-1.5 text-xs font-mono focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Selector AI 2P */}
                      <div className="flex flex-col gap-3 bg-[#110520]/50 border border-[#2d1b4e] p-4 rounded-2xl">
                        <span className="text-xs font-bold text-[#ff3c69] font-mono tracking-widest uppercase flex items-center gap-1.5 border-b border-white/5 pb-2">
                          <UserCheck className="w-4 h-4 text-[#ff3c69]" /> RIVAL INTELIGENCIA ARTIFICIAL (2P):
                        </span>

                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[220px] overflow-y-auto pr-1">
                          {ALL_CHARACTERS.map(char => {
                            const isUnlocked = true;
                            const isSelected = aiCharacter === char.id;

                            return (
                              <button
                                key={`arcade-ai-${char.id}`}
                                type="button"
                                onClick={() => {
                                  if (isUnlocked) {
                                    setAiCharacter(char.id);
                                    sounds.playStart();
                                  }
                                }}
                                className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center transition-all duration-300 relative ${
                                  isUnlocked
                                    ? isSelected
                                      ? `${char.borderClass} ${char.activeClass} border-2 scale-[1.03] bg-[#1d0e3d]`
                                      : "border-white/5 bg-[#120524]/60 hover:bg-white/10 cursor-pointer"
                                    : "border-white/5 bg-black/45 opacity-30 cursor-not-allowed"
                                }`}
                              >
                                {!isUnlocked && (
                                  <div className="absolute top-1 right-1">
                                    <Lock className="w-2.5 h-2.5 text-white/70" />
                                  </div>
                                )}
                                <span className="text-[10px] font-bold block truncate w-full">{char.name}</span>
                                <span className="text-[8px] text-white/50 uppercase tracking-wider block mt-0.5">{char.title}</span>
                                <div className="flex gap-1.5 text-[7px] font-mono opacity-50 mt-1.5">
                                  <span>V:{char.stats.vel}</span>
                                  <span>F:{char.stats.pwr}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                        
                        <div className="flex gap-2 items-center justify-center bg-violet-950/20 border border-violet-500/10 p-3 rounded-xl mt-1 text-xs text-[#bcaccf]/80 font-mono">
                          <Activity className="w-5 h-5 text-red-400 shrink-0" />
                          <span>El oponente usará su correspondiente Inteligencia Artificial dinámica con velocidad y movimientos de golpeo rápidos. Unlocks de la historia amplían los rivales.</span>
                        </div>
                      </div>
                    </div>

                    {/* Botón de lucha Arcade */}
                    <button
                      type="button"
                      onClick={() => handleStartBattle("arcade")}
                      className="w-full py-4 bg-gradient-to-r from-[#ff3c69] to-[#bf1137] text-white font-black tracking-widest uppercase text-base rounded-2xl cursor-pointer shadow-[0_4px_25px_rgba(255,60,105,0.3)] hover:shadow-[0_4px_35px_rgba(255,60,105,0.5)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 mt-2"
                    >
                      <Swords className="w-5 h-5 text-white" />
                      COBRAR COMBATE ARCADE LIBRE
                    </button>
                  </>
                ) : (
                  /* --- 2. MULTIPLAYER ONLINE POR CÓDIGO --- */
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full bg-[#110520]/25 border border-[#2d1b4e]/60 rounded-3xl p-5 md:p-6 shadow-2xl relative overflow-hidden">
                    
                    {/* Alertas de error */}
                    {onlineMatchState?.errorMsg && (
                      <div className="lg:col-span-12 bg-red-950/70 border-2 border-red-500/30 p-4 rounded-xl text-red-200 text-xs font-mono flex flex-col sm:flex-row items-center justify-between gap-3 animate-pulse">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">⚠️</span>
                          <span>{onlineMatchState.errorMsg}</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleLeaveOnlineLobby}
                          className="px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg transition-all cursor-pointer"
                        >
                          ENTENDIDO / REINTENTAR
                        </button>
                      </div>
                    )}

                    {/* Vista de espera / Lobby activo de oponente */}
                    {onlineMatchState && !onlineMatchState.errorMsg ? (
                      <div className="lg:col-span-12 flex flex-col gap-6 p-6 bg-[#120524]/80 border border-[#3e236e] rounded-3xl relative overflow-hidden">
                        {/* Brillo decorativo */}
                        <div className="absolute -top-24 -right-24 w-48 h-48 bg-yellow-400/10 rounded-full blur-3xl animate-pulse" />
                        
                        {/* Cabecera del Lobby */}
                        <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-white/5 pb-4">
                          <div className="text-left">
                            <span className="text-[10px] font-bold text-yellow-400 font-mono tracking-widest uppercase flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
                              CONEXIÓN ACTIVA EN EL GRAND LINE
                            </span>
                            <h3 className="text-xl font-black text-white uppercase mt-1">
                              Sala de Reunión Pirata
                            </h3>
                          </div>

                          {/* Ajustes del Combate en curso */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/5 text-[10px] font-mono text-violet-300 font-bold">
                              MODO: {onlineMatchState.isCoop ? "🤝 CO-OP (EQUIPO)" : "⚔️ PVP (RIVALES)"}
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/5 text-[10px] font-mono text-violet-300 font-bold">
                              FORMATO: {onlineMatchState.teamSize}v{onlineMatchState.teamSize}
                            </span>
                            <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/5 text-[10px] font-mono text-violet-300 font-bold">
                              ESTILO: {onlineMatchState.simultaneous ? "💥 SIMULTÁNEO" : "⏳ SECUENCIAL"}
                            </span>
                          </div>
                        </div>

                        {/* Código de Acceso & Compartir */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-[#1c0e3a]/60 border border-white/5 p-4 rounded-2xl">
                          <div className="text-left">
                            <span className="text-[9px] font-bold text-[#ffe680] font-mono block">CÓDIGO DE ACCESO PRIVADO:</span>
                            <span className="text-2xl font-black text-white tracking-widest leading-none block mt-1 font-mono">{onlineMatchState.lobbyCode || "Generando..."}</span>
                          </div>
                          
                          <div className="flex flex-col sm:flex-row gap-2 justify-end">
                            <button
                              type="button"
                              onClick={() => {
                                if (onlineMatchState.lobbyCode) {
                                  navigator.clipboard.writeText(onlineMatchState.lobbyCode);
                                  setCopiedCode(true);
                                  sounds.playStart();
                                  setTimeout(() => setCopiedCode(false), 2500);
                                }
                              }}
                              className={`px-4 py-2 rounded-xl font-bold font-mono tracking-wide text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all duration-200 border ${
                                copiedCode 
                                  ? "bg-emerald-600 border-emerald-400 text-white" 
                                  : "bg-[#ffe680] hover:bg-[#ffaa00] border-yellow-400 text-[#120524]"
                              }`}
                            >
                              <span>{copiedCode ? "¡COPIADO!" : "📋 COPIAR CÓDIGO"}</span>
                            </button>
                            
                            <button
                              type="button"
                              onClick={handleLeaveOnlineLobby}
                              className="px-4 py-2 border border-white/10 hover:border-red-500/30 bg-white/5 hover:bg-red-500/10 text-white/60 hover:text-red-400 font-bold font-mono text-xs rounded-xl cursor-pointer transition-all"
                            >
                              ❌ ABANDONAR SALA
                            </button>
                          </div>
                        </div>

                        {/* Listado de Combatientes en la Sala */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Jugador 1 (Anfitrión / Host) */}
                          <div className="bg-black/35 border border-white/5 p-4 rounded-2xl flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3 text-left">
                              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-[#ffe680]/30 flex items-center justify-center font-black text-xs text-[#ffe680]">
                                1P
                              </div>
                              <div>
                                <h4 className="text-xs font-mono text-white/40 uppercase">CREADOR (ANFITRIÓN)</h4>
                                <span className="text-sm font-black text-white">
                                  {onlineMatchState.myPlayerNumber === 1 
                                    ? (customPlayerName.trim() || "Pirata Local")
                                    : (onlineMatchState.opponentName || "Pirata 1P")
                                  }
                                </span>
                              </div>
                            </div>
                            <span className="text-[10px] font-bold text-green-400 font-mono bg-green-500/10 px-2 py-1 rounded">
                              LISTO ✔️
                            </span>
                          </div>

                          {/* Jugador 2 (Invitado) */}
                          <div className={`border p-4 rounded-2xl flex items-center justify-between gap-4 transition-all ${
                            !onlineMatchState.isWaitingForOpponent 
                              ? "bg-black/35 border-white/5" 
                              : "bg-yellow-500/5 border-yellow-400/20 animate-pulse"
                          }`}>
                            <div className="flex items-center gap-3 text-left">
                              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center font-black text-xs text-blue-400">
                                2P
                              </div>
                              <div>
                                <h4 className="text-xs font-mono text-white/40 uppercase">INVITADO</h4>
                                {onlineMatchState.isWaitingForOpponent ? (
                                  <span className="text-xs font-bold text-yellow-400/80 font-mono animate-pulse">
                                    ESPERANDO RIVAL... 📡
                                  </span>
                                ) : (
                                  <span className="text-sm font-black text-white">
                                    {onlineMatchState.myPlayerNumber === 2 
                                      ? (customPlayerName.trim() || "Pirata Invitado")
                                      : (onlineMatchState.opponentName || "Pirata 2P")
                                    }
                                  </span>
                                )}
                              </div>
                            </div>
                            {!onlineMatchState.isWaitingForOpponent ? (
                              <span className="text-[10px] font-bold text-green-400 font-mono bg-green-500/10 px-2 py-1 rounded">
                                CONECTADO 🤝
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold text-white/30 font-mono">
                                VACANTE ⭕
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Panel de Control de Inicio (Manual para Creador, Espera para Invitado) */}
                        <div className="bg-[#1b0d2d]/60 border border-violet-500/20 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 mt-2">
                          <div className="flex items-center gap-3 text-left">
                            <Compass className={`w-8 h-8 text-[#ffe680] shrink-0 ${onlineMatchState.isWaitingForOpponent ? "animate-spin" : ""}`} style={{ animationDuration: "8s" }} />
                            <div>
                              <h4 className="text-xs font-black text-white uppercase tracking-wider">
                                {onlineMatchState.isWaitingForOpponent 
                                  ? "ESPERANDO TRIPULACIÓN" 
                                  : "¡LISTOS PARA ZARPAR!"}
                              </h4>
                              <p className="text-[10px] text-white/50 font-mono leading-tight mt-0.5">
                                {onlineMatchState.isWaitingForOpponent 
                                  ? "Comparte el código con un amigo para habilitar el combate." 
                                  : "Ambos piratas están en la sala. El creador puede iniciar cuando quiera."}
                              </p>
                            </div>
                          </div>

                          {/* Botón Iniciar Combate (Solo Anfitrión / Host) */}
                          {onlineMatchState.myPlayerNumber === 1 ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
                                  socketRef.current.send(JSON.stringify({
                                    type: "request_start_match",
                                    payload: {
                                      stageId: 9 // Onigashima
                                    }
                                  }));
                                }
                              }}
                              disabled={onlineMatchState.isWaitingForOpponent}
                              className={`py-3 px-8 rounded-xl font-mono font-black text-xs uppercase tracking-widest transition-all shadow-md ${
                                onlineMatchState.isWaitingForOpponent 
                                  ? "bg-white/5 border border-white/5 text-white/30 cursor-not-allowed" 
                                  : "bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-[#120524] cursor-pointer hover:scale-[1.03] active:scale-[0.98]"
                              }`}
                            >
                              🚀 INICIAR COMBATE
                            </button>
                          ) : (
                            /* Pulse de Espera para Invitado */
                            <div className="flex items-center gap-2 bg-yellow-500/10 px-4 py-2.5 rounded-xl border border-yellow-400/20 animate-pulse text-yellow-400 text-xs font-mono font-bold">
                              <span>⏳ Esperando que el creador inicie la batalla...</span>
                            </div>
                          )}
                        </div>

                      </div>
                    ) : (
                      /* Formulario de Entrada si no está conectado en sala activa */
                      <>
                        <div className="lg:col-span-5 flex flex-col gap-4">
                          <span className="text-xs font-black text-[#ffe680] font-mono tracking-wider uppercase border-b border-white/5 pb-2 flex items-center gap-1.5">
                            ⚔️ TU TRIPULACIÓN & FORMATO:
                          </span>

                          <div className="flex flex-col gap-3 bg-black/40 border border-[#2d1b4e] p-4 rounded-2xl shrink-0">
                            {/* Nombre del jugador */}
                            <div>
                              <label className="block text-[10px] font-bold text-violet-300 font-mono uppercase mb-1">
                                ✍️ Tu alias de batalla:
                              </label>
                              <input
                                type="text"
                                maxLength={16}
                                placeholder="Pirata Legendario"
                                value={customPlayerName}
                                onChange={(e) => setCustomPlayerName(e.target.value)}
                                className="w-full bg-[#100624] text-white border border-white/15 focus:border-[#ffe680]/50 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none transition-all"
                              />
                            </div>

                            {/* Selección de tamaño de tripulación */}
                            <div>
                              <label className="block text-[10px] font-bold text-violet-300 font-mono uppercase mb-1">
                                👥 Formato de Batalla (Tripulación):
                              </label>
                              <div className="grid grid-cols-5 gap-1 bg-black/50 p-1 rounded-xl border border-white/5">
                                {[1, 2, 3, 4, 5].map((size) => (
                                  <button
                                    key={`team-size-btn-${size}`}
                                    type="button"
                                    onClick={() => {
                                      setOnlineTeamSize(size);
                                      if (activeSlotIndex >= size) {
                                        setActiveSlotIndex(0);
                                      }
                                      sounds.playStart();
                                    }}
                                    className={`py-1.5 text-[10px] font-mono font-black rounded-lg transition-all cursor-pointer ${
                                      onlineTeamSize === size
                                        ? "bg-[#ffe680] text-[#120524] shadow-[0_0_8px_rgba(255,230,128,0.4)]"
                                        : "text-white/60 hover:text-white hover:bg-white/5"
                                    }`}
                                  >
                                    {size}v{size}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Slots de tripulación seleccionada */}
                            <div>
                              <label className="block text-[10px] font-bold text-violet-300 font-mono uppercase mb-1.5">
                                🏴‍☠️ Tu Tripulación seleccionada ({onlineTeamSize} slots):
                              </label>
                              <div className="flex flex-col gap-1.5">
                                {Array.from({ length: onlineTeamSize }).map((_, idx) => {
                                  const charId = onlinePlayerTeam[idx] || "LUFFY";
                                  const charInfo = ALL_CHARACTERS.find(c => c.id === charId) || ALL_CHARACTERS[0];
                                  const isActiveSlot = activeSlotIndex === idx;

                                  return (
                                    <div key={`crew-slot-container-${idx}`} className="flex items-center gap-1.5 w-full">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActiveSlotIndex(idx);
                                          sounds.playRubber();
                                        }}
                                        className={`flex-grow flex items-center gap-2.5 p-2 rounded-xl border-2 transition-all cursor-pointer ${
                                          isActiveSlot
                                            ? "bg-[#251242] border-[#ffe680] shadow-[0_0_8px_rgba(255,230,128,0.2)]"
                                            : "bg-[#100522] border-white/5 hover:bg-[#180830]"
                                        }`}
                                      >
                                        <div className={`w-5 h-5 rounded-full flex items-center justify-center font-black text-[9px] ${
                                          isActiveSlot ? "bg-[#ffe680] text-[#120524]" : "bg-white/10 text-white/60"
                                        }`}>
                                          {idx + 1}
                                        </div>
                                        
                                        <div className="flex-grow text-left truncate">
                                          <span className="text-xs font-black text-white block truncate uppercase">{charInfo.name}</span>
                                          <span className="text-[8px] text-white/40 block truncate">{charInfo.title}</span>
                                        </div>

                                        <span className="text-[9px] font-mono text-violet-400 font-bold mr-1">
                                          {isActiveSlot ? "EDITANDO ✏️" : "Slot"}
                                        </span>
                                      </button>

                                      {/* Selector de Bot o Jugador para compañeros (slots > 0) */}
                                      {idx > 0 ? (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const updated = [...onlineTeamBots];
                                            updated[idx] = !updated[idx];
                                            setOnlineTeamBots(updated);
                                            sounds.playStart();
                                          }}
                                          className={`px-2.5 py-3 rounded-xl font-mono font-bold text-[9px] uppercase tracking-wider transition-all border shrink-0 cursor-pointer flex flex-col items-center justify-center w-20 leading-tight ${
                                            onlineTeamBots[idx]
                                              ? "bg-purple-950/80 border-purple-500 text-purple-300 shadow-[0_0_8px_rgba(168,85,247,0.3)] hover:bg-purple-900"
                                              : "bg-blue-950/40 border-blue-900/40 text-blue-300 hover:bg-blue-900/25"
                                          }`}
                                          title="Toca para alternar si este compañero de tripulación será controlado por la I.A. (BOT) o si lo manejarás tú mismo (JUGADOR)"
                                        >
                                          <span>{onlineTeamBots[idx] ? "🤖 BOT" : "🎮 JUGADOR"}</span>
                                        </button>
                                      ) : (
                                        <div className="px-2.5 py-3 rounded-xl font-mono font-bold text-[9px] uppercase tracking-wider border border-yellow-500/10 bg-yellow-500/5 text-yellow-400/80 shrink-0 flex flex-col items-center justify-center w-20 leading-tight select-none">
                                          <span>LÍDER</span>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* Ajustes avanzados de Partida */}
                          <div className="bg-black/30 border border-white/5 p-3.5 rounded-2xl flex flex-col gap-3">
                            <span className="text-[10px] font-bold text-violet-300 font-mono uppercase">
                              ⚙️ Ajustes de Alianza y Batalla:
                            </span>
                            
                            <div className="grid grid-cols-2 gap-2">
                              {/* Alianza de Equipo */}
                              <div className="flex flex-col gap-1">
                                <label className="text-[8px] font-mono text-white/50 uppercase">MÉTODO DE EQUIPO:</label>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOnlineIsCoop(!onlineIsCoop);
                                    sounds.playRubber();
                                  }}
                                  className={`py-2 px-2.5 rounded-xl border font-bold text-[10px] uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                    onlineIsCoop
                                      ? "bg-green-950/80 border-green-500 text-green-300 shadow-[0_0_8px_rgba(34,197,94,0.3)]"
                                      : "bg-red-950/40 border-red-900/40 text-red-300"
                                  }`}
                                >
                                  <span>{onlineIsCoop ? "🤝 COOP" : "⚔️ VS"}</span>
                                </button>
                              </div>

                              {/* Formato de combate */}
                              <div className="flex flex-col gap-1">
                                <label className="text-[8px] font-mono text-white/50 uppercase">ESTILO DE COMBATE:</label>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOnlineSimultaneous(!onlineSimultaneous);
                                    sounds.playRubber();
                                  }}
                                  className={`py-2 px-2.5 rounded-xl border font-bold text-[10px] uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                    onlineSimultaneous
                                      ? "bg-amber-950/80 border-amber-500 text-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.3)]"
                                      : "bg-indigo-950/40 border-indigo-900/40 text-indigo-300"
                                  }`}
                                >
                                  <span>{onlineSimultaneous ? "💥 SIMULTÁNEO" : "⏳ SECUENCIAL"}</span>
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Acciones principales de Red */}
                          <div className="flex flex-col gap-3.5 bg-black/20 border border-white/5 p-4 rounded-2xl">
                            {/* OPCION A: CREAR SALA */}
                            <div className="flex flex-col gap-2">
                              <span className="text-[9px] font-bold text-purple-400 font-mono tracking-widest uppercase">OPCIÓN A: CREAR SALA NUEVA</span>
                              <div className="flex flex-col sm:flex-row gap-2">
                                <button
                                  type="button"
                                  onClick={() => initOnlineSocket("create", undefined, false)}
                                  className="flex-1 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-black tracking-wider text-[11px] uppercase rounded-xl cursor-pointer shadow-lg hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-1.5"
                                  title="Crea una sala de combate estándar donde jugarás contra tu amigo"
                                >
                                  ⚔️ SALA VS (RIVALES)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => initOnlineSocket("create", undefined, true)}
                                  className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black tracking-wider text-[11px] uppercase rounded-xl cursor-pointer shadow-lg hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-1.5"
                                  title="Crea una sala cooperativa para jugar en el mismo equipo contra la I.A. con un código especial CP-XXXX"
                                >
                                  🤝 SALA COOP (EQUIPO)
                                </button>
                              </div>
                              <span className="text-[9px] text-white/40 font-mono block text-center leading-tight mt-0.5">
                                La Sala Coop genera un código especial <strong className="text-emerald-400">CP-XXXX</strong> para jugar con tus amigos de aliados.
                              </span>
                            </div>

                            <div className="border-t border-white/5 my-1 relative flex items-center justify-center">
                              <span className="px-3 bg-[#0d071b] text-[9px] font-mono text-[#bf1137] font-bold absolute">Ó</span>
                            </div>

                            {/* OPCION B: UNIRSE A SALA */}
                            <div className="flex flex-col gap-2.5">
                              <span className="text-[9px] font-bold text-[#ffe680] font-mono tracking-widest uppercase">OPCIÓN B: INTEGRARSE A SALA EXISTENTE</span>
                              
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  maxLength={8}
                                  placeholder="CÓDIGO (E.G. CP-A8F2)"
                                  value={enteredLobbyCode}
                                  onChange={(e) => setEnteredLobbyCode(e.target.value.toUpperCase().trim())}
                                  className="w-1/2 bg-[#120728] text-center text-white border border-[#ffe680]/30 rounded-xl px-2.5 py-3.5 text-xs font-black font-mono focus:outline-none uppercase tracking-widest"
                                />
                                <button
                                  type="button"
                                  disabled={enteredLobbyCode.length < 3}
                                  onClick={() => initOnlineSocket("join", enteredLobbyCode)}
                                  className={`w-1/2 py-3.5 font-black tracking-wide text-xs uppercase rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                    enteredLobbyCode.length >= 3
                                      ? "bg-[#ffe680] hover:bg-[#ffaa00] border-2 border-yellow-400 text-[#120524] hover:scale-[1.01]"
                                      : "bg-white/5 border border-white/10 text-white/20 cursor-not-allowed"
                                  }`}
                                >
                                  🔗 UNIRSE
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* LISTA GRID DE TODOS LOS LUCHADORES CÓMO OPCIÓN DISPONIBLE (LADO DERECHO, EXPANSIÓN ANCHA) */}
                        <div className="lg:col-span-7 flex flex-col gap-3.5 self-start">
                          <span className="text-xs font-black text-[#ff3c69] font-mono tracking-wider uppercase border-b border-white/5 pb-2 flex items-center justify-between">
                            <span>🥋 SELECCIONA TU TRIPULACIÓN (SLOT ACTIVO):</span>
                            <span className="text-[10px] text-green-400 font-mono font-bold animate-pulse">EDITANDO SLOT #{activeSlotIndex + 1}</span>
                          </span>

                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-[440px] overflow-y-auto pr-1">
                            {ALL_CHARACTERS.map(char => {
                              const isSlotSelection = onlinePlayerTeam[activeSlotIndex] === char.id;
                              const isSelectedInTeam = onlinePlayerTeam.slice(0, onlineTeamSize).includes(char.id);
                              
                              return (
                                <button
                                  key={`online-sel-${char.id}`}
                                  type="button"
                                  onClick={() => {
                                    const updatedTeam = [...onlinePlayerTeam];
                                    updatedTeam[activeSlotIndex] = char.id;
                                    setOnlinePlayerTeam(updatedTeam);
                                    setActiveSlotIndex(prev => (prev + 1) % onlineTeamSize);
                                    setPlayerCharacter(char.id);
                                    sounds.playRubber();
                                  }}
                                  className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center text-center transition-all duration-300 relative cursor-pointer ${
                                    isSlotSelection
                                      ? `${char.borderClass} ${char.activeClass} border-2 scale-[1.03] bg-[#1d0e3d]`
                                      : isSelectedInTeam
                                        ? "border-[#ffe680]/40 bg-[#160c2b] scale-[0.98] shadow-inner"
                                        : "border-white/5 bg-[#120524]/60 hover:bg-white/10"
                                  }`}
                                >
                                  <span className="text-xs font-black block truncate w-full">{char.name}</span>
                                  <span className="text-[8px] text-white/50 uppercase tracking-widest block font-mono mt-0.5">{char.title}</span>
                                  
                                  <div className="flex gap-2 text-[8px] font-mono opacity-50 mt-2 border-t border-white/5 pt-1.5 w-full justify-center">
                                    <span>VEL: {char.stats.vel}</span>
                                    <span>PWR: {char.stats.pwr}</span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex bg-indigo-950/20 border border-indigo-500/15 p-3.5 rounded-xl gap-2 text-xs text-[#bcaccf]/90 font-mono mt-1">
                            <Compass className="w-5 h-5 text-[#ffe680] shrink-0 mt-0.5" />
                            <span>Ambos contendientes pueden jugar compartiendo la sala. Una vez acoplados, los mandos y los impactos de golpes de gomas se transmitirán en tiempo real por red.</span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* AREA COMÚN: CONTROLES DE AYUDA RÁPIDA ESTILIZADOS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-1 pt-3 border-t border-white/5 text-left z-10">
              <div className="bg-black/25 border border-white/5 p-4 rounded-xl">
                <span className="flex items-center gap-1.5 text-[10px] text-[#ffe680] font-mono font-bold tracking-widest uppercase mb-2">
                  ⌨️ CONTROLES DEL TECLADO RECOMENDADOS:
                </span>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-white/80">
                  <div><strong className="text-white bg-white/10 px-1 rounded">A / D</strong> Movimiento</div>
                  <div><strong className="text-[#ffe680] bg-[#ffe680]/10 px-1 rounded">J / K</strong> Golpe Rápido / Fuerte</div>
                  <div><strong className="text-white bg-white/10 px-1 rounded">W / S</strong> Saltar / Agachar</div>
                  <div><strong className="text-purple-300 bg-purple-500/10 px-1 rounded">L (Especial)</strong> Rayo Divino</div>
                  <div className="col-span-2"><strong className="text-white bg-white/10 px-1 rounded">Espacio</strong> Bloquear (Carga Especial)</div>
                  <div className="col-span-2 border-t border-white/5 pt-1.5 mt-0.5 flex flex-wrap gap-2 text-[10px]">
                    <span className="bg-amber-400/10 text-amber-300 border border-amber-400/20 px-1.5 py-0.5 rounded"><strong>M</strong> Recoger Arma</span>
                    <span className="bg-teal-400/10 text-teal-300 border border-teal-400/20 px-1.5 py-0.5 rounded"><strong>H</strong> Usar Arma</span>
                    <span className="bg-rose-400/10 text-rose-300 border border-rose-400/20 px-1.5 py-0.5 rounded"><strong>N</strong> Soltar Arma</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 items-center text-xs text-white/50 bg-[#150a25]/60 p-4 rounded-xl border border-white/5 font-mono">
                <Compass className="w-8 h-8 text-purple-400 shrink-0" />
                <span>
                 ¡La música sintetizada interactiva y los efectos sutiles <strong>Web Audio API</strong> se activarán automáticamente al iniciar para enriquecer tu experiencia en el Grand Line!
                </span>
              </div>
            </div>

          </div>
        )}

        {/* PANTALLA PRINCIPAL DE PELEA (BATTLE ROOM) */}
        {currentScreen === "battle" && (
          <div className="w-full max-w-[1026px] flex flex-col gap-1.5 relative animate-[fadeIn_0.5s_ease-out] max-h-[95vh] justify-center min-h-0 overflow-hidden">
            
            {/* AREA DEL LIENZO DE COMBATE DINÁMICO (CANVAS 1024x576) */}
            <div className="w-full relative bg-black rounded-3xl border-4 border-[#35215c] shadow-[0_15px_45px_rgba(0,0,0,0.6)] overflow-hidden shrink-0">
              
              {/* OVERLAY DEL TABLERO CLÁSICO DE PELEA (HEADS-UP DISPLAY - HUD) FLOTANTE */}
              <div className="absolute top-2.5 left-2.5 right-2.5 md:top-4 md:left-4 md:right-4 bg-gradient-to-b from-[#09041ae0]/90 to-[#0e0724e0]/90 border border-[#2e1c4e]/70 p-2.5 md:p-3 flex flex-col gap-1 shadow-2xl rounded-2xl z-20 font-mono backdrop-blur-md">
                
                {/* Brillo de Fondo sutil */}
                <div className="absolute top-0 left-0 w-1/3 h-full bg-gradient-to-r from-white/5 to-transparent pointer-events-none" />
                <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-red-500/5 to-transparent pointer-events-none" />

                {/* Fila 1: Vida de Personajes y Temporizador */}
                <div className="flex justify-between items-center gap-3 relative">
                  
                  {/* Lado Izquierdo: JUGADOR */}
                  <div className="flex-grow flex-shrink flex flex-col text-left gap-0.5 font-mono">
                    <div className="flex justify-between items-end gap-1">
                      <span className="text-[11px] md:text-sm font-extrabold tracking-wider text-white uppercase flex items-center gap-1.5 truncate max-w-[85px] sm:max-w-[160px]">
                        <span className="w-2 h-2 rounded-full bg-white shadow-[0_0_8px_white] animate-pulse shrink-0"></span>
                        {playerRef.current?.name || "PLAYER"}
                      </span>
                      <span className="text-[10px] md:text-xs font-bold text-[#ffe680] shrink-0 font-sans">{playerHealth} HP</span>
                    </div>
                    {/* Barra de Vida Degradada Jugador */}
                    <div className="w-full h-3 md:h-4 bg-black/75 rounded-full p-0.5 border border-[#44386e] overflow-hidden shadow-inner">
                      <div 
                        className="h-full rounded-full transition-all duration-150 ease-out bg-gradient-to-r from-[#ffe680] via-[#00ffcc] to-[#3dd062] shadow-[0_0_8px_rgba(0,255,200,0.7)]"
                        style={{ width: `${playerHealth}%` }}
                      />
                    </div>
                    {/* Barra de Energía Jugador */}
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="text-[8px] font-bold text-[#9682b5] leading-none shrink-0">SPECIAL</span>
                      <div className="flex-grow h-1.5 bg-black/65 rounded-full border border-white/5 overflow-hidden">
                        <div 
                          className="h-full rounded-full bg-[#8c1aff]/90 shadow-[0_0_5px_#8c1aff]"
                          style={{ width: `${playerEnergy}%` }}
                        />
                      </div>
                      <span className="text-[8px] font-bold text-purple-300 leading-none shrink-0">{playerEnergy}%</span>
                    </div>

                    {/* Indicadores de Tripulación Jugador en batalla online */}
                    {onlineMatchState?.isMultiplayer && (onlineMatchState.teamSize || 1) > 1 && (
                      <div className="flex gap-1.5 mt-1.5">
                        {Array.from({ length: onlineMatchState.teamSize || 1 }).map((_, idx) => {
                          const isDefeated = idx < (onlineMatchState.activeMyIndex || 0);
                          const isActive = idx === (onlineMatchState.activeMyIndex || 0);
                          const fighterId = onlineMatchState.myTeam?.[idx] || "LUFFY";
                          return (
                            <div 
                              key={`my-team-dot-${idx}`} 
                              className={`w-4 h-4 rounded-full flex items-center justify-center font-sans font-black text-[8px] border transition-all ${
                                isDefeated 
                                  ? "bg-red-950/80 border-red-700/80 text-red-400 line-through scale-90 opacity-40" 
                                  : isActive 
                                    ? "bg-gradient-to-r from-emerald-500 to-green-400 border-green-300 text-slate-950 shadow-[0_0_8px_#10b981] animate-pulse scale-105" 
                                    : "bg-indigo-950/80 border-indigo-700/50 text-indigo-300"
                              }`}
                              title={`Miembro: ${fighterId}`}
                            >
                              {isDefeated ? "❌" : onlineTeamBots[idx] ? "🤖" : idx + 1}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Centro: Temporizador de Pelea Arcade */}
                  <div className="flex flex-col items-center justify-center shrink-0 mx-1 sm:mx-2 relative">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#180a2b] border-2 border-[#cca300] flex items-center justify-center z-10 shadow-[0_0_15px_rgba(204,163,0,0.25)] relative">
                      <span className="text-sm md:text-lg font-black text-[#ffe680] tracking-tight">{battleTimer}</span>
                      
                      {/* Control de Audio Discreto en el HUD */}
                      <button 
                        onClick={toggleSound}
                        className="absolute -bottom-1 -right-1 p-1 bg-violet-950/95 border border-violet-500/50 rounded-full hover:bg-violet-900 text-white cursor-pointer transition-all active:scale-95"
                        title="Música & FX (Mute)"
                      >
                        {soundEnabled ? <Volume2 className="w-2.5 h-2.5 text-[#ffe680]" /> : <VolumeX className="w-2.5 h-2.5 text-white/40" />}
                      </button>
                    </div>
                  </div>

                  {/* Lado Derecho: ADVERSARIO IA */}
                  <div className="flex-grow flex-shrink flex flex-col text-right gap-0.5 font-mono">
                    <div className="flex justify-between items-end flex-row-reverse gap-1">
                      <span className="text-[11px] md:text-sm font-extrabold tracking-wider text-[#ff3c69] uppercase flex items-center gap-1.5 flex-row-reverse truncate max-w-[85px] sm:max-w-[160px]">
                        <span className="w-2 h-2 rounded-full bg-[#ff3c69] shadow-[0_0_8px_#ff3c69] animate-pulse shrink-0"></span>
                        {aiRef.current?.name || "RIVAL IA"}
                      </span>
                      <span className="text-[10px] md:text-xs font-bold text-[#ff3c69] shrink-0 font-sans">{aiHealth} HP</span>
                    </div>
                     {/* Barra de Vida IA */}
                    <div className="w-full h-3 md:h-4 bg-black/75 rounded-full p-0.5 border border-[#44386e] overflow-hidden shadow-inner">
                      <div 
                        className="h-full rounded-full transition-all duration-150 ease-out bg-gradient-to-l from-[#bf1137] via-[#ff3c69] to-[#ff7fa0] shadow-[0_0_8px_rgba(255,60,105,0.6)] float-right"
                        style={{ width: `${aiRef.current?.maxHealth ? Math.max(0, Math.min(100, Math.round((aiHealth / aiRef.current.maxHealth) * 100))) : aiHealth}%` }}
                      />
                    </div>
                    {/* Barra de Energía IA */}
                    <div className="flex items-center gap-1 mt-0.5 flex-row-reverse">
                      <span className="text-[8px] font-bold text-[#9682b5] leading-none shrink-0">ENERGY</span>
                      <div className="flex-grow h-1.5 bg-black/65 rounded-full border border-white/5 overflow-hidden">
                        <div 
                          className="h-full rounded-full bg-[#e60026]/90 shadow-[0_0_5px_rgba(230,0,38,0.7)] float-right"
                          style={{ width: `${aiEnergy}%` }}
                        />
                      </div>
                      <span className="text-[8px] font-bold text-red-300 leading-none shrink-0">{aiEnergy}%</span>
                    </div>

                    {/* Indicadores de Tripulación Rival en batalla online */}
                    {onlineMatchState?.isMultiplayer && (onlineMatchState.teamSize || 1) > 1 && (
                      <div className="flex gap-1.5 mt-1.5 justify-end">
                        {Array.from({ length: onlineMatchState.teamSize || 1 }).map((_, idx) => {
                          const isDefeated = idx < (onlineMatchState.activeOpponentIndex || 0);
                          const isActive = idx === (onlineMatchState.activeOpponentIndex || 0);
                          const fighterId = onlineMatchState.opponentTeam?.[idx] || "LUFFY";
                          return (
                            <div 
                              key={`opp-team-dot-${idx}`} 
                              className={`w-4 h-4 rounded-full flex items-center justify-center font-sans font-black text-[8px] border transition-all ${
                                isDefeated 
                                  ? "bg-red-950/80 border-red-700/80 text-red-400 line-through scale-90 opacity-40" 
                                  : isActive 
                                    ? "bg-gradient-to-r from-[#ff3c69] to-[#ff1f53] border-pink-300 text-white shadow-[0_0_8px_#ff3c69] animate-pulse scale-105" 
                                    : "bg-indigo-950/80 border-indigo-700/50 text-indigo-300"
                              }`}
                              title={`Rival: ${fighterId}`}
                            >
                              {isDefeated ? "❌" : idx + 1}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                </div>

                {/* Arma Equipada del Jugador (Si hay una activa) */}
                {equippedWeapon && (
                  <div className="mt-1.5 pt-1.5 border-t border-[#2e1c4e]/50 flex justify-between items-center text-[10px] md:text-xs animate-[pulse_2s_infinite]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full animate-ping shrink-0" style={{ backgroundColor: equippedWeapon.color }} />
                      <span className="font-extrabold text-[#ffffff] tracking-wider uppercase">
                        Arma Equipada: <span style={{ color: equippedWeapon.color }} className="font-sans font-black">{equippedWeapon.name}</span>
                      </span>
                    </div>
                    <div className="font-mono font-black text-[9px] md:text-xs px-2 py-0.5 rounded border text-slate-100 bg-white/5 border-white/10" style={{ textShadow: `0 0 4px ${equippedWeapon.color}` }}>
                      +{Math.round((equippedWeapon.damageBonus - 1.0) * 100)}% DAÑO EXTRA
                    </div>
                  </div>
                )}

                {/* Indicador de Oleada de Secuaces para modo historia */}
                {gameMode === "story" && (
                  <div id="story-mode-henchmen-hud" className="mt-2.5 pt-2 border-t border-[#2e1c4e]/50 flex justify-between items-center text-[10px] md:text-xs">
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-ping shrink-0" />
                      <span className="font-extrabold text-[#ffe680] tracking-wider uppercase">
                        {isBossSpawned ? "★ ¡BOSS DE CAPÍTULO DEVELADO! ★" : "Invasión de Secuaces"}
                      </span>
                    </div>
                    
                    <div className="flex-grow max-w-[200px] sm:max-w-[400px] mx-3 h-2 bg-black/60 rounded-full border border-violet-950/40 relative overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 rounded-full ${isBossSpawned ? "bg-gradient-to-r from-red-600 to-amber-500 shadow-[0_0_6px_#ef4444]" : "bg-gradient-to-r from-amber-500 to-yellow-300 shadow-[0_0_6px_#f59e0b]"}`}
                        style={{ width: `${(Math.min(15, defeatedHenchmenCount) / 15) * 100}%` }}
                      />
                    </div>

                    <div className="font-black text-right min-w-[70px] shrink-0">
                      {isBossSpawned ? (
                        <span className="text-red-400 animate-pulse font-sans">¡ENEMIGO REAL!</span>
                      ) : (
                        <span className="text-white bg-amber-600/30 px-1.5 py-0.5 rounded border border-amber-500/20 font-mono">{defeatedHenchmenCount} / 15</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Fila de combos activa flotante justo abajo de la caja de Vida */}
                {comboCount > 1 && (
                  <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center justify-center animate-[bounce_0.5s_infinite] pointer-events-none z-30">
                    <div className="bg-[#ffe680] text-[#120524] px-3 py-1 rounded-xl border border-white font-extrabold text-[11px] tracking-wider shadow-[0_2px_12px_rgba(255,230,128,0.5)]">
                      {comboCount} HITS! <span className="text-[9px] font-medium text-black/70 font-mono">({comboLabel})</span>
                    </div>
                  </div>
                )}
              </div>

              <canvas
                id="fightCanvas"
                ref={canvasRef}
                width={1024}
                height={576}
                className="w-full max-h-[calc(100vh-160px)] h-auto object-contain aspect-[16/9] block"
                style={{
                  imageRendering: "pixelated",
                  // @ts-ignore
                  msImageRendering: "pixelated",
                  // @ts-ignore
                  WebkitFontSmoothing: "none",
                  // @ts-ignore
                  MozOsxFontSmoothing: "none"
                }}
              />

              {/* OVERLAYS DE FINISH THEM Y FATALITY */}
              {aiRef.current?.isFinishThemDizzy && !fatalityActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 pointer-events-none z-30 animate-fade-in">
                  <div className="text-red-500 font-extrabold text-5xl md:text-7xl uppercase tracking-wider select-none animate-bounce filter drop-shadow-[0_5px_15px_rgba(0,0,0,0.9)] font-mono">
                    FINISH THEM!
                  </div>
                  
                  {/* Dynamic remaining seconds countdown badge */}
                  <div className="mt-2 bg-red-600/90 text-white font-mono font-black text-2xl px-4 py-1.5 rounded-full border-2 border-white shadow-[0_0_15px_rgba(255,0,0,0.6)] flex items-center gap-2 select-none">
                    <span className="w-2.5 h-2.5 bg-white rounded-full animate-ping"></span>
                    <span>TIEMPO: {finishThemTimeLeft}s</span>
                  </div>

                  <div className="mt-4 bg-black/90 text-[#ffe680] border border-[#ffc400]/40 px-5 py-2.5 rounded-2xl text-xs md:text-sm font-bold uppercase tracking-widest font-mono text-center flex flex-col gap-1 shadow-2xl">
                    <div>Presiona <span className="bg-[#ffe680] text-black px-2 py-0.5 rounded font-black text-sm">Q</span> para lanzar el FATALITY</div>
                    <div className="text-[10px] text-white/60">O golpea para un KO rápido</div>
                  </div>
                </div>
              )}

              {playerRef.current?.isFinishThemDizzy && !fatalityActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-950/40 pointer-events-none z-30 animate-fade-in">
                  <div className="text-red-600 font-extrabold text-4xl md:text-6xl uppercase tracking-wider select-none animate-pulse filter drop-shadow-[0_5px_15px_rgba(0,0,0,0.9)] font-mono text-center px-4">
                    ¡ESTÁS MAREADO!
                  </div>
                  
                  {/* Dynamic remaining seconds countdown badge */}
                  <div className="mt-2 bg-red-600 text-white font-mono font-black text-xl px-4 py-1.5 rounded-full border border-white shadow-[0_0_15px_rgba(255,0,0,0.6)] flex items-center gap-2 select-none">
                    <span className="w-2.5 h-2.5 bg-white rounded-full animate-ping"></span>
                    <span>¿SOBREVIVIRÁS? {finishThemTimeLeft}s</span>
                  </div>

                  <div className="mt-4 bg-black/95 text-red-400 border border-red-700/50 px-5 py-2.5 rounded-2xl text-xs md:text-sm font-bold uppercase tracking-widest font-mono text-center max-w-[90vw] shadow-2xl">
                    ¡EL ENEMIGO VIENE A REALIZAR SU FATALITY!
                  </div>
                </div>
              )}

              {fatalityActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-between bg-gradient-to-b from-red-950/40 via-transparent to-red-950/40 pointer-events-none z-30">
                  {/* Cinematic Black Bars */}
                  <div className="w-full h-10 md:h-14 bg-black border-b-2 border-red-500 flex items-center justify-center">
                    <div className="text-red-500 font-black tracking-widest uppercase text-xs md:text-sm font-mono animate-pulse">
                      {fatalityAttackerIsPlayerRef.current ? "⚡ SECUENCIA DE FATALITY CINEMÁTICA EN CURSO ⚡" : "⚠️ ¡FATALITY ENEMIGO EN CURSO! ⚠️"}
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-red-500 font-black text-2xl md:text-4xl uppercase tracking-widest bg-black/90 border-2 border-red-600 px-6 py-4 rounded-3xl shadow-[0_0_35px_rgba(255,0,0,0.5)] max-w-[90vw] animate-pulse">
                      {fatalityMessage}
                    </div>
                  </div>

                  <div className="w-full h-10 md:h-14 bg-black border-t-2 border-red-500 flex items-center justify-center">
                    <div className="text-red-400 font-mono text-[10px] md:text-xs">
                      {fatalityAttackerIsPlayerRef.current ? "LA DERROTA DEL ENEMIGO ES INMINENTE" : "TU DERROTA ES INMINENTE"}
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* CONTROLES TÁCTILES REDISEÑADOS PARA MÓVIL (FUERA DEL CANVAS PARA NO TAPAR LA PELEA) */}
            {showMobileControls && (
              <div className="w-full bg-gradient-to-b from-[#120a23]/95 to-[#0b0515]/95 border-2 border-[#35215c] p-4 rounded-3xl flex flex-col gap-3 select-none z-30 shadow-[0_10px_35px_rgba(0,0,0,0.5)]">
                {/* Cabecera del control con botón para ocultar rápido */}
                <div className="flex justify-between items-center border-b border-white/5 pb-2 text-[10px] text-white/40 font-mono">
                  <span className="flex items-center gap-1">
                    <Smartphone className="w-3.5 h-3.5 text-[#ffe680]" /> MANDO ARCADE TÁCTIL (ONE PIECE FIGHTR)
                  </span>
                  <button
                    onClick={() => {
                      setShowMobileControls(false);
                      localStorage.setItem("onepiece_show_mobile_controls", "false");
                      sounds.playSwish();
                    }}
                    className="px-2 py-0.5 rounded border border-white/10 hover:border-white/30 text-white/50 hover:text-white/80 transition-all text-[9px] uppercase cursor-pointer"
                  >
                    Ocultar Mandos ✕
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-stretch gap-6">
                  {/* Bloque Izquierdo: Dirección & Defensa */}
                  <div className="flex-1 flex flex-col items-center justify-center gap-3">
                    <div className="text-[10px] font-mono font-bold text-slate-400 self-start uppercase tracking-wider">Línea de Movimiento</div>
                    
                    <div className="flex items-center gap-2">
                      {/* Izquierda */}
                      <button 
                        onMouseDown={() => handleVirtualButton("left")}
                        onMouseUp={() => handleVirtualButton("stop")}
                        onMouseLeave={() => handleVirtualButton("stop")}
                        onTouchStart={(e) => { e.preventDefault(); handleVirtualButton("left"); }}
                        onTouchEnd={(e) => { e.preventDefault(); handleVirtualButton("stop"); }}
                        className="w-14 h-14 bg-black/60 active:bg-[#ffe680] active:text-black border-2 border-white/10 hover:border-white/30 text-white rounded-full flex items-center justify-center font-extrabold text-xl shadow-lg active:scale-90 transition-all cursor-pointer"
                        title="Mover a la izquierda (A)"
                      >
                        ◀
                      </button>
                      
                      {/* Agacharse */}
                      <button 
                        onMouseDown={() => handleVirtualButton("crouch_start")}
                        onMouseUp={() => handleVirtualButton("crouch_end")}
                        onMouseLeave={() => handleVirtualButton("crouch_end")}
                        onTouchStart={(e) => { e.preventDefault(); handleVirtualButton("crouch_start"); }}
                        onTouchEnd={(e) => { e.preventDefault(); handleVirtualButton("crouch_end"); }}
                        className="w-14 h-14 bg-black/60 active:bg-[#ffe680] active:text-black border-2 border-white/10 hover:border-white/30 text-white rounded-full flex items-center justify-center font-extrabold text-xl shadow-lg active:scale-90 transition-all cursor-pointer"
                        title="Agacharse (S)"
                      >
                        ▼
                      </button>

                      {/* Derecha */}
                      <button 
                        onMouseDown={() => handleVirtualButton("right")}
                        onMouseUp={() => handleVirtualButton("stop")}
                        onMouseLeave={() => handleVirtualButton("stop")}
                        onTouchStart={(e) => { e.preventDefault(); handleVirtualButton("right"); }}
                        onTouchEnd={(e) => { e.preventDefault(); handleVirtualButton("stop"); }}
                        className="w-14 h-14 bg-black/60 active:bg-[#ffe680] active:text-black border-2 border-white/10 hover:border-white/30 text-white rounded-full flex items-center justify-center font-extrabold text-xl shadow-lg active:scale-90 transition-all cursor-pointer"
                        title="Mover a la derecha (D)"
                      >
                        ▶
                      </button>
                    </div>

                    <div className="flex gap-3 w-full max-w-[240px]">
                      {/* Saltar */}
                      <button 
                        onMouseDown={() => handleVirtualButton("jump")}
                        onTouchStart={(e) => { e.preventDefault(); handleVirtualButton("jump"); }}
                        className="flex-1 h-12 bg-indigo-950/40 active:bg-indigo-600 border-2 border-indigo-500/30 active:border-indigo-400 text-indigo-200 active:text-white rounded-xl flex items-center justify-center font-black text-sm uppercase tracking-wider shadow-lg active:scale-95 transition-all cursor-pointer gap-1"
                        title="Saltar por los aires (W)"
                      >
                        <span>▲ SALTAR</span>
                      </button>

                      {/* Bloquear */}
                      <button 
                        onMouseDown={() => handleVirtualButton("block_start")}
                        onMouseUp={() => handleVirtualButton("block_end")}
                        onMouseLeave={() => handleVirtualButton("block_end")}
                        onTouchStart={(e) => { e.preventDefault(); handleVirtualButton("block_start"); }}
                        onTouchEnd={(e) => { e.preventDefault(); handleVirtualButton("block_end"); }}
                        className="flex-1 h-12 bg-emerald-950/40 active:bg-emerald-600 border-2 border-emerald-500/30 active:border-emerald-400 text-emerald-200 active:text-white rounded-xl flex items-center justify-center font-black text-sm uppercase tracking-wider shadow-lg active:scale-95 transition-all cursor-pointer gap-1"
                        title="Bloquear golpes (Espacio)"
                      >
                        <span>🛡️ DEF</span>
                      </button>
                    </div>
                  </div>

                  {/* Bloque Central: Armas y Fatality Especial */}
                  <div className="flex flex-col justify-center items-center gap-2.5 min-w-[140px] px-2 border-y sm:border-y-0 sm:border-x border-white/5 py-3 sm:py-0">
                    <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Interactuar</div>

                    {/* Botón de Recoger Arma (M) */}
                    <button
                      onMouseDown={() => handleVirtualButton("pickup")}
                      onTouchStart={(e) => { e.preventDefault(); handleVirtualButton("pickup"); }}
                      className={`w-full py-2 px-3 rounded-xl border text-xs font-bold transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer ${
                        isWeaponNearby 
                          ? "bg-amber-600/80 hover:bg-amber-500 border-amber-400 text-white animate-bounce shadow-[0_0_15px_rgba(245,158,11,0.5)]" 
                          : "bg-black/40 border-white/5 text-white/20 pointer-events-none"
                      }`}
                      title="Recoger arma del suelo (M)"
                    >
                      <span>📥 RECOGER ARMA</span>
                    </button>

                    {/* Botón de Soltar Arma (N) - Solo renderizado si tiene arma equipada */}
                    {hasEquippedWeaponState && (
                      <button
                        onMouseDown={() => handleVirtualButton("drop")}
                        onTouchStart={(e) => { e.preventDefault(); handleVirtualButton("drop"); }}
                        className="w-full py-2 px-3 rounded-xl border border-red-500/20 bg-red-950/30 hover:bg-red-900/40 text-red-300 hover:text-red-200 text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                        title="Soltar arma equipada (N)"
                      >
                        <span>📤 SOLTAR ARMA</span>
                      </button>
                    )}

                    {/* BOTÓN GIGANTE DE FATALITY - Solo renderizado si el oponente o jugador está mareado */}
                    {(aiRef.current?.isFinishThemDizzy || playerRef.current?.isFinishThemDizzy) && (
                      <button
                        onMouseDown={() => handleVirtualButton("fatality")}
                        onTouchStart={(e) => { e.preventDefault(); handleVirtualButton("fatality"); }}
                        className="w-full py-3 px-4 bg-red-600 hover:bg-red-500 active:bg-red-700 border-2 border-red-400 text-white rounded-2xl flex items-center justify-center font-black text-xs uppercase tracking-widest shadow-[0_0_25px_rgba(239,68,68,0.8)] animate-pulse active:scale-95 transition-all duration-150 cursor-pointer text-center"
                        title="¡EJECUTAR FATALITY BRUTAL! (Q)"
                      >
                        💥 ¡FATALITY! 💥
                      </button>
                    )}
                  </div>

                  {/* Bloque Derecho: Combate & Ataques */}
                  <div className="flex-1 flex flex-col items-center justify-center gap-3">
                    <div className="text-[10px] font-mono font-bold text-slate-400 self-end uppercase tracking-wider">Ataques & Combates</div>
                    
                    <div className="grid grid-cols-2 gap-2 w-full max-w-[240px]">
                      {/* Ataque Rápido J */}
                      <button 
                        onMouseDown={() => handleVirtualButton("fast")}
                        onTouchStart={(e) => { e.preventDefault(); handleVirtualButton("fast"); }}
                        className="h-14 bg-red-950/50 active:bg-red-600 border-2 border-red-500/30 text-red-300 active:text-white rounded-2xl flex flex-col items-center justify-center font-mono font-black text-xs shadow-lg active:scale-90 transition-all cursor-pointer"
                        title="Golpe rápido elástico (J)"
                      >
                        <span className="text-[13px]">GOLPE</span>
                        <span className="text-[8px] font-normal text-red-400/80 font-sans">J</span>
                      </button>

                      {/* Patada elástica K */}
                      <button 
                        onMouseDown={() => handleVirtualButton("kick")}
                        onTouchStart={(e) => { e.preventDefault(); handleVirtualButton("kick"); }}
                        className="h-14 bg-orange-950/50 active:bg-orange-600 border-2 border-orange-500/30 text-orange-300 active:text-white rounded-2xl flex flex-col items-center justify-center font-mono font-black text-xs shadow-lg active:scale-90 transition-all cursor-pointer"
                        title="Pisotón de goma (K)"
                      >
                        <span className="text-[13px]">PATADA</span>
                        <span className="text-[8px] font-normal text-orange-400/80 font-sans">K</span>
                      </button>

                      {/* Usar Arma H - Resaltado si tiene arma equipada */}
                      <button 
                        onMouseDown={() => handleVirtualButton("weapon")}
                        onTouchStart={(e) => { e.preventDefault(); handleVirtualButton("weapon"); }}
                        className={`h-14 rounded-2xl flex flex-col items-center justify-center font-mono font-black text-xs shadow-lg active:scale-90 transition-all border-2 cursor-pointer ${
                          hasEquippedWeaponState
                            ? "bg-yellow-950/70 active:bg-yellow-500 border-yellow-500 text-yellow-300 active:text-black animate-pulse"
                            : "bg-black/30 border-white/5 text-white/10 pointer-events-none"
                        }`}
                        title="Usar ataque especial del arma equipada (H)"
                      >
                        <span className="text-[13px]">ARMA</span>
                        <span className="text-[8px] font-normal text-amber-300/80 font-sans">H</span>
                      </button>

                      {/* Especial L */}
                      <button 
                        onMouseDown={() => handleVirtualButton("special")}
                        onTouchStart={(e) => { e.preventDefault(); handleVirtualButton("special"); }}
                        className={`h-14 rounded-2xl flex flex-col items-center justify-center font-mono font-black text-xs shadow-lg active:scale-90 transition-all border-2 cursor-pointer ${
                          playerEnergy >= 35 
                            ? "bg-purple-900/80 active:bg-purple-600 border-purple-400 text-purple-200 active:text-white animate-pulse" 
                            : "bg-black/30 border-white/5 text-white/10"
                        }`}
                        title="Gran ataque especial de rayo (L) - ¡Requiere 35% de energía!"
                      >
                        <span className="text-[13px]">ESPECIAL</span>
                        <span className="text-[8px] font-normal text-purple-300 font-sans">L (35%)</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PANEL DE CONSEJOS EN COMBATE */}
            <div className="bg-[#100720]/70 border border-[#2e1d4d] rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between text-xs text-white/60 gap-4">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-[#ffe680] shrink-0" />
                <span>
                  <strong>¡Consejo táctico!</strong> Mantén presionado <strong>DEF (Bloqueo)</strong> para mitigar un 85% del daño recibido y además recargar tu energía especial. ¡Usa tu ataque especial <strong>ESPECIAL (Rayo)</strong> cuando brille tu indicador!
                </span>
              </div>
              
              <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
                {/* Botón de alternancia de controles táctiles rápidos */}
                <button
                  type="button"
                  onClick={() => {
                    setShowMobileControls(prev => {
                      const next = !prev;
                      localStorage.setItem("onepiece_show_mobile_controls", String(next));
                      return next;
                    });
                    sounds.playRubber();
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-mono font-bold tracking-wide transition-all duration-300 cursor-pointer ${
                    showMobileControls 
                      ? "bg-[#ffe680]/20 border-[#ffe680]/50 text-[#ffe680] shadow-[0_0_8px_rgba(255,230,128,0.2)]" 
                      : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white"
                  }`}
                  title="Activar/desactivar el mando virtual táctil para móviles e iframes"
                >
                  {showMobileControls ? "📱 Mandos: Sí" : "📱 Mandos: No"}
                </button>

                <button 
                  type="button"
                  onClick={() => setCurrentScreen("start")}
                  className="px-4 py-1.5 rounded-lg border border-white/10 text-white/60 text-[11px] font-bold hover:bg-white/5 active:scale-95 transition-all duration-200 shrink-0 uppercase tracking-wider"
                >
                  Volver al Menú
                </button>
              </div>
            </div>

          </div>
        )}

        {/* PANTALLA DE JUEGO TERMINADO (SCORE REPORT CARD) */}
        {currentScreen === "gameover" && winner && (
          <div className="max-w-xl w-full bg-gradient-to-b from-[#180a2b] to-[#0e051a] rounded-3xl border-3 border-[#ffe680]/30 p-8 text-center shadow-[0_10px_60px_rgba(0,0,0,0.8)] relative overflow-hidden animate-[scaleUp_0.4s_ease-out]">
            
            {/* Resplandor decorativo de victoria o derrota */}
            <div className={`absolute top-0 left-0 right-0 h-40 bg-gradient-to-b opacity-15 ${
              winner.id === playerCharacter ? "from-[#ffd700]" : "from-red-600"
            }`} />

            <div className="inline-flex p-4 rounded-full bg-white/5 border border-white/10 mb-5 shadow-inner">
              {winner.id === playerCharacter ? (
                <Award className="w-14 h-14 text-[#ffe680] animate-bounce" />
              ) : (
                <Shield className="w-14 h-13 text-red-500 animate-[shake_1s_infinite]" />
              )}
            </div>

            <h3 className="text-sm font-bold uppercase tracking-[0.25em] text-[#cca300] mb-1 font-mono">
              COMBATE FINALIZADO
            </h3>
            
            <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-6">
              {winner.id === playerCharacter ? (
                <span className="text-white bg-clip-text text-transparent bg-gradient-to-r from-white via-[#ffe680] to-white drop-shadow-[0_2px_12px_rgba(255,230,128,0.4)]">
                  ¡VICTORIA DEL JUGADOR!
                </span>
              ) : (
                <span className="text-red-500 drop-shadow-[0_2px_12px_rgba(255,50,50,0.3)]">
                  ¡LA IA ({winner.id === "G5" ? "GEAR 5" : "GEAR 4"}) GANÓ!
                </span>
              )}
            </h2>

            {/* Tarjeta de Reporte de Daños */}
            <div className="bg-[#0b0314] rounded-2xl p-5 border border-[#2e1c4e] text-left font-mono text-xs flex flex-col gap-3.5 mb-7 shadow-inner">
              <span className="text-white/40 uppercase tracking-widest text-[9px] font-bold border-b border-white/5 pb-2">
                ESTADÍSTICAS DEL INTENTO:
              </span>
              <div className="flex justify-between items-center text-white/80">
                <span>Daño Total Infligido:</span>
                <span className="text-emerald-400 font-extrabold">{totalDamageDealt} pts</span>
              </div>
              <div className="flex justify-between items-center text-white/80">
                <span>Combo Máximo Alcanzado:</span>
                <span className="text-[#ffe680] font-extrabold">{maxCombo} golpes (Hits)</span>
              </div>
              <div className="flex justify-between items-center text-white/80">
                <span>Rendimiento del Combate:</span>
                <span className="text-purple-300 font-extrabold">
                  {winner.id === playerCharacter ? (maxCombo >= 5 ? "Nivel de Combate Divino (S+)" : "Excelente (A)") : "Aprender patrón de Haki (C)"}
                </span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              {onlineMatchState !== null ? (
                <button
                  onClick={() => {
                    sounds.playRubber();
                    setCurrentScreen("start");
                  }}
                  className="flex-1 flex items-center justify-center gap-2.5 py-3.5 bg-gradient-to-r from-[#ffe680] to-[#ffaa00] text-[#120524] font-bold rounded-xl shadow-[0_4px_15px_rgba(255,170,0,0.25)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5" /> VOLVER AL LOBBY DE RED
                </button>
              ) : (
                <button
                  onClick={handleStartBattle}
                  className="flex-1 flex items-center justify-center gap-2.5 py-3.5 bg-gradient-to-r from-[#ffe680] to-[#ffaa00] text-[#120524] font-bold rounded-xl shadow-[0_4px_15px_rgba(255,170,0,0.25)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5" /> REINICIAR COMBATE
                </button>
              )}
              <button
                onClick={() => {
                  if (onlineMatchState !== null) {
                    handleLeaveOnlineLobby();
                  }
                  setCurrentScreen("start");
                }}
                className="flex-1 py-3.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold rounded-xl active:scale-[0.98] transition-all cursor-pointer"
              >
                {onlineMatchState !== null ? "ABANDONAR SALA Y SALIR" : "VOLVER AL MENÚ"}
              </button>
            </div>

          </div>
        )}

        {/* MODAL DE CELEBRACIÓN DE DESBLOQUEO */}
        {showUnlockModal && justUnlocked.length > 0 && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-[fadeIn_0.3s_ease-out]">
            <div className="max-w-md w-full bg-gradient-to-b from-[#1c0d3a] to-[#0d051c] rounded-3xl border-3 border-[#ffd700] p-6 text-center shadow-[0_0_50px_rgba(255,215,0,0.3)] relative overflow-hidden">
              {/* Brillos decorativos */}
              <div className="absolute -top-12 -left-12 w-32 h-32 bg-[#ffd700]/10 rounded-full blur-2xl animate-pulse" />
              <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-purple-600/10 rounded-full blur-2xl animate-pulse" />

              <div className="inline-flex p-3 bg-gradient-to-r from-[#ffd700]/15 to-[#ffe680]/15 rounded-full border border-[#ffd700]/30 mb-4 animate-bounce">
                <Sparkles className="w-10 h-10 text-[#ffd700]" />
              </div>

              <h3 className="text-[#ffd700] text-xs font-mono font-black tracking-[0.2em] uppercase mb-1">
                ¡NUEVA RECOMPENSA!
              </h3>
              <h2 className="text-xl font-black text-white uppercase tracking-tight mb-3">
                ¡NUEVOS ADVERSARIOS & TRIPULANTES!
              </h2>

              <p className="text-xs text-[#bcaccf] leading-relaxed mb-5 font-mono">
                ¡Has superado el desafío del Grand Line! Los siguientes combatientes se han unido a tu tripulación y están listos para la batalla:
              </p>

              {/* Roster de Desbloqueados */}
              <div className="flex flex-col gap-2.5 mb-6">
                {justUnlocked.map(charId => {
                  const charInfo = ALL_CHARACTERS.find(c => c.id === charId);
                  if (!charInfo) return null;
                  return (
                    <div 
                      key={`unlock-item-${charId}`} 
                      className="flex items-center gap-3.5 bg-[#120524]/90 border border-[#ffd700]/35 p-3 rounded-xl shadow-inner text-left"
                    >
                      <div className="w-9 h-9 rounded-lg bg-yellow-400/15 border border-[#ffd700]/50 flex items-center justify-center font-extrabold text-xs text-[#ffd700]">
                        {charId.slice(0, 3)}
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white">{charInfo.name}</h4>
                        <p className="text-[10px] text-yellow-300/80 font-mono tracking-widest uppercase">{charInfo.title}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  sounds.playRubber();
                  setShowUnlockModal(false);
                  setJustUnlocked([]);
                }}
                className="w-full py-3 bg-gradient-to-r from-[#ffe680] to-[#ffaa00] text-[#120524] font-black tracking-widest text-xs uppercase rounded-xl hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-[0_4px_15px_rgba(255,170,0,0.2)] transition-all"
              >
                ¡A BORDO DEL THOUSAND SUNNY!
              </button>
            </div>
          </div>
        )}

        {onlineMatchState !== null && (
          <ChatWidget
            messages={chatMessages}
            onSendMessage={sendChatMessage}
            isOpen={isChatOpen}
            setIsOpen={setIsChatOpen}
            unreadCount={unreadCount}
            setUnreadCount={setUnreadCount}
          />
        )}

      </main>

      {/* FOOTER GENERAL */}
      {currentScreen !== "battle" && (
        <footer className="py-4 text-center text-[10px] text-white/30 border-t border-white/5 bg-[#06030e] font-mono">
          Desarrollado en HTML5 Canvas & React SPA • One Piece de Eiichiro Oda • Todos los derechos reservados.
        </footer>
      )}
    </div>
  );
}
