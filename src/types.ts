/**
 * TypeScript types and representations for the 2D One Piece Fight game.
 */

export enum FighterState {
  IDLE = "IDLE",
  WALKING = "WALKING",
  JUMPING = "JUMPING",
  CROUCHING = "CROUCHING",
  HITTING_FAST = "HITTING_FAST",
  HITTING_KICK = "HITTING_KICK",
  HITTING_SPECIAL = "HITTING_SPECIAL",
  BLOCKING = "BLOCKING",
  HITSTUN = "HITSTUN",
  KO = "KO"
}

export type FighterId = 
  | "G5" 
  | "G4" 
  | "LUFFY" 
  | "ZORO" 
  | "SANJI" 
  | "CHOPPER" 
  | "NAMI" 
  | "USOPP" 
  | "ROBIN" 
  | "FRANKY" 
  | "BROOK" 
  | "JINBE" 
  | "BUGGY"
  | "SECUAS"
  | "DEKU"
  | "GOKU"
  | "ASTA"
  | "KORO"
  | "ACE"
  | "SHANKS";

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  type: "smoke" | "spark" | "lightning" | "haki" | "blood" | "star" | "petal" | "water" | "leaf" | "snowflake" | "note";
}

export interface AttackHitbox {
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
  damage: number;
  hitstun: number; // frames of stun
  knockback: number;
}

export interface Obstacle {
  id: string;
  x: number;      // posX izquierda
  y: number;      // posY del borde superior (suelo de la plataforma)
  width: number;
  height: number; // grosor/altura hacia abajo
  type: "stone" | "wooden_platform" | "shrine" | "spikes";
  title: string;
  isSolidSide: boolean; // Si bloquea horizontalmente
}

export const STAGE_WIDTH = 1800;
export const LARGE_STAGE_WIDTH = 2800;

export const ARENA_OBSTACLES: Obstacle[] = [
  {
    id: "wood_platform_left",
    x: 250,
    y: 350,
    width: 250,
    height: 15,
    type: "wooden_platform",
    title: "Andamio de Madera",
    isSolidSide: false
  },
  {
    id: "stone_pillar_center",
    x: 620,
    y: 380,
    width: 140,
    height: 100,
    type: "stone",
    title: "Columna de Piedra",
    isSolidSide: true
  },
  {
    id: "rubble_chest",
    x: 1050,
    y: 410,
    width: 110,
    height: 70,
    type: "stone",
    title: "Escombros de Combate",
    isSolidSide: true
  },
  {
    id: "shrine_platform_right",
    x: 1300,
    y: 340,
    width: 260,
    height: 18,
    type: "shrine",
    title: "Plataforma de Templo",
    isSolidSide: false
  }
];

export const LARGE_ARENA_OBSTACLES: Obstacle[] = [
  {
    id: "left_spike_wall",
    x: 0,
    y: 0,
    width: 80,
    height: 480,
    type: "spikes",
    title: "Pared de Pinchos Izquierda",
    isSolidSide: true
  },
  {
    id: "wood_platform_left",
    x: 220,
    y: 350,
    width: 280,
    height: 15,
    type: "wooden_platform",
    title: "Andamio de Madera Izquierdo",
    isSolidSide: false
  },
  {
    id: "stone_pillar_left",
    x: 600,
    y: 370,
    width: 140,
    height: 110,
    type: "stone",
    title: "Ruinas de Onigashima",
    isSolidSide: true
  },
  {
    id: "wood_platform_center_high",
    x: 850,
    y: 250,
    width: 260,
    height: 15,
    type: "wooden_platform",
    title: "Nido de Francotirador",
    isSolidSide: false
  },
  {
    id: "stone_pillar_center_low",
    x: 1220,
    y: 400,
    width: 160,
    height: 80,
    type: "stone",
    title: "Escombros de Combate",
    isSolidSide: true
  },
  {
    id: "shrine_platform_center_right",
    x: 1480,
    y: 320,
    width: 320,
    height: 18,
    type: "shrine",
    title: "Altar Sagrado",
    isSolidSide: false
  },
  {
    id: "stone_pillar_right",
    x: 1950,
    y: 360,
    width: 150,
    height: 120,
    type: "stone",
    title: "Columna de Piedra Derecha",
    isSolidSide: true
  },
  {
    id: "wood_platform_right",
    x: 2220,
    y: 340,
    width: 280,
    height: 15,
    type: "wooden_platform",
    title: "Andamio de Madera Derecho",
    isSolidSide: false
  },
  {
    id: "right_spike_wall",
    x: 2720,
    y: 0,
    width: 80,
    height: 480,
    type: "spikes",
    title: "Pared de Pinchos Derecha",
    isSolidSide: true
  }
];

export interface SoundSystem {
  playHit: () => void;
  playSwish: () => void;
  playSpecial: () => void;
  playRubber: () => void;
  playBlock: () => void;
  playVictory: () => void;
  playDefeat: () => void;
  playStart: () => void;
  toggleMusic: () => void;
  isMusicPlaying: boolean;
}

export interface StoryStage {
  id: number;
  name: string;
  sagaName: string;
  description: string;
  opponentId: FighterId;
  opponentName: string;
  rewardText: string;
  unlocks: FighterId[];
  mapVisualId: "orange_town" | "baratie" | "drum_island" | "alabasta" | "water_7" | "thriller_bark" | "fishman_island" | "dressrosa" | "onigashima";
  bgGradient: {
    skyStart: string;
    skyEnd: string;
    floorStart: string;
    floorEnd: string;
    highlight: string;
  };
}

export const STORY_STAGES: StoryStage[] = [
  {
    id: 1,
    name: "Ciudad de Orange Parodia",
    sagaName: "Saga de East Blue Parodia",
    description: "Derrota al astuto Capitán Bugi el Payaso Separable que aterroriza la ciudad y consigue la lealtad de Namis Ladronzuela en tu tripulación.",
    opponentId: "BUGGY",
    opponentName: "Bugi el Payaso Separable",
    rewardText: "Desbloquea a Namis Ladronzuela (Maga del Clima) y al personaje Bugi el Payaso Separable.",
    unlocks: ["BUGGY", "NAMI"],
    mapVisualId: "orange_town",
    bgGradient: {
      skyStart: "#c0392b",
      skyEnd: "#e67e22",
      floorStart: "#b85c14",
      floorEnd: "#7e3d07",
      highlight: "#ffe680"
    }
  },
  {
    id: 2,
    name: "Restaurante Flotante Baratie Parodia",
    sagaName: "Saga de East Blue II Parodia",
    description: "Ayuda a defender el Baratie de las fuerzas enemigas y convence al gran cocinero guerrero Sanjito Patadas de unirse a ti.",
    opponentId: "SANJI",
    opponentName: "Sanjito Patadas",
    rewardText: "Desbloquea a Sanjito Patadas (Pierna de Fuego) y al tirador Usoppo el Narigón.",
    unlocks: ["SANJI", "USOPP"],
    mapVisualId: "baratie",
    bgGradient: {
      skyStart: "#1b2a4a",
      skyEnd: "#3a6073",
      floorStart: "#8c5b36",
      floorEnd: "#40220d",
      highlight: "#ffd32a"
    }
  },
  {
    id: 3,
    name: "Castillo en Drum Island Parodia",
    sagaName: "Saga de Drum Parodia",
    description: "Enfréntate al tierno y feroz doctor reno Chopito en Drum Island para demostrar tu orgullo con su técnica de bola rebotadora.",
    opponentId: "CHOPPER",
    opponentName: "Chopito el Reno",
    rewardText: "Desbloquea al doctor Chopito (Monster Point y Kung-Fu Point).",
    unlocks: ["CHOPPER"],
    mapVisualId: "drum_island",
    bgGradient: {
      skyStart: "#0f172a",
      skyEnd: "#1e293b",
      floorStart: "#e2e8f0",
      floorEnd: "#94a3b8",
      highlight: "#38bdf8"
    }
  },
  {
    id: 4,
    name: "Desierto de Alabasta Parodia",
    sagaName: "Saga de Alabasta Parodia",
    description: "Combate contra la misteriosa arqueóloga Robina Brazos antes de ganarte su confianza tras la caída de Baroque Works.",
    opponentId: "ROBIN",
    opponentName: "Robina Brazos",
    rewardText: "Desbloquea a Robina Brazos (Manos Cruzadas).",
    unlocks: ["ROBIN"],
    mapVisualId: "alabasta",
    bgGradient: {
      skyStart: "#e67e22",
      skyEnd: "#f1c40f",
      floorStart: "#cca43b",
      floorEnd: "#876615",
      highlight: "#e74c3c"
    }
  },
  {
    id: 5,
    name: "Muelle de Galley-La Parodia (Water 7)",
    sagaName: "Saga de Enies Lobby Parodia",
    description: "Combate contra el ruidoso Frankito de Metal en las calles de la hermosa isla de los canales.",
    opponentId: "FRANKY",
    opponentName: "Frankito de Metal",
    rewardText: "Desbloquea al constructor Frankito de Metal (Golpe Duro de Cola).",
    unlocks: ["FRANKY"],
    mapVisualId: "water_7",
    bgGradient: {
      skyStart: "#0ea5e9",
      skyEnd: "#38bdf8",
      floorStart: "#334155",
      floorEnd: "#0f172a",
      highlight: "#60a5fa"
    }
  },
  {
    id: 6,
    name: "Mástil de Thriller Bark Parodia",
    sagaName: "Saga de Thriller Bark Parodia",
    description: "Pelea contra el esqueleto caballero Brook Esqueleto para liberarlo de las sombras flotantes de este barco gótico.",
    opponentId: "BROOK",
    opponentName: "Brook Esqueleto",
    rewardText: "Desbloquea al músico esgrimista Brook Esqueleto.",
    unlocks: ["BROOK"],
    mapVisualId: "thriller_bark",
    bgGradient: {
      skyStart: "#1e1b4b",
      skyEnd: "#090514",
      floorStart: "#3f3f46",
      floorEnd: "#18181b",
      highlight: "#a855f7"
    }
  },
  {
    id: 7,
    name: "Plaza Gyoncorde Parodia (Isla Gyojin)",
    sagaName: "Saga de Isla Gyojin Parodia",
    description: "Combate amistosamente pero al límite de fuerza contra el timonel del mar Pez-Jinbe el caballero de la tripulación.",
    opponentId: "JINBE",
    opponentName: "Pez-Jinbe",
    rewardText: "Desbloquea al maestro Pez-Jinbe.",
    unlocks: ["JINBE"],
    mapVisualId: "fishman_island",
    bgGradient: {
      skyStart: "#083344",
      skyEnd: "#155e75",
      floorStart: "#0284c7",
      floorEnd: "#0369a1",
      highlight: "#22d3ee"
    }
  },
  {
    id: 8,
    name: "Coliseo de Dressrosa Parodia",
    sagaName: "Saga de Dressrosa Parodia",
    description: "Desafía tus propios límites emulando el clímax contra el rival de Dressrosa activando el temible Lufy G4 para liberarlo.",
    opponentId: "G4",
    opponentName: "Lufy G4",
    rewardText: "Desbloquea la transformación definitiva de Lufy G4.",
    unlocks: ["G4"],
    mapVisualId: "dressrosa",
    bgGradient: {
      skyStart: "#581c87",
      skyEnd: "#3b0764",
      floorStart: "#f43f5e",
      floorEnd: "#be123c",
      highlight: "#f472b6"
    }
  },
  {
    id: 9,
    name: "Techo de Onigashima Parodia",
    sagaName: "Saga del País de Wano Parodia",
    description: "Alcanza la liberación del Dios del Sol. Vence al espíritu guerrero definitivo de Lufy G5.",
    opponentId: "G5",
    opponentName: "Lufy G5",
    rewardText: "Desbloquea al absoluto Lufy G5 reilón.",
    unlocks: ["G5"],
    mapVisualId: "onigashima",
    bgGradient: {
      skyStart: "#0c061a",
      skyEnd: "#1f103b",
      floorStart: "#2c334d",
      floorEnd: "#121526",
      highlight: "#ffe680"
    }
  }
];

export interface WeaponOnGround {
  id: string;
  name: string;
  type: "sandai" | "climatact" | "shusui" | "gryphon" | "kusanagi" | "pistol" | "axe" | "hammer";
  x: number;
  y: number;
  floatY: number;
  glowColor: string;
  damageBonus: number;
  color: string;
  spawnTick: number;
}

