/**
 * Módulo de Lógica y Renderizado de los Luchadores (Luffy Gear 5 y Luffy Gear 4).
 * Maneja físicas, estados de animación, detección de golpes y visualizaciones procedurales en Canvas.
 */

import { FighterState, AttackHitbox, Obstacle, STAGE_WIDTH, FighterId } from "../types";

export class Fighter {
  // Identificación
  public id: FighterId;
  public name: string;
  
  // Posición y movimiento
  public x: number;
  public y: number;
  public vx: number = 0;
  public vy: number = 0;
  public baseHeight: number = 140;
  public width: number = 90;
  public facing: "left" | "right" = "right";
  public isGrounded: boolean = true;
  
  // Rendimiento físico
  public speed: number = 6;
  public jumpForce: number = -18;
  public gravity: number = 0.8;
  
  // Estado de Combate
  public health: number = 100;
  public maxHealth: number = 100;
  public isHenchman: boolean = false;
  public energy: number = 0;
  public state: FighterState = FighterState.IDLE;
  public animationFrame: number = 0;
  public animationMaxFrames: number = 0;
  public stateTimer: number = 0; // Control de duración del ataque
  
  // Mecánicas de juego
  public isBlocking: boolean = false;
  public hitstun: number = 0;
  public hitReactionDir: number = 0; // Hacia dónde retrocede al ser golpeado
  public cooldowns: { [key: string]: number } = { special: 0 };
  public equippedWeapon: string | null = null;
  public equippedWeaponDamageBonus: number = 1.0;
  
  // Historial de ataques para evitar multi-golpes en un solo frame de ataque
  public hasDeliveredHit: boolean = false;

  // Rasgos característicos adicionales (mejoras visuales y de combate)
  public hasRevived: boolean = false; // Brook revive una vez por combate
  public waterShieldActive: boolean = false; // Jinbe escudo de agua (absorbe 1 ataque completo)
  public luffyG2Mode: boolean = false; // Luffy Base marcha 2 (Gear 2) activo bajo 45% de HP
  public zoroKokutoMode: boolean = false; // Zoro Santoryu Haki activo bajo 50% de HP
  public mirageActive: boolean = false; // Nami Mirage Tempo (evasión y clon traslúcido)
  public isWeaponAttackActive: boolean = false; // Identifica si el ataque actual es ejecutado con un arma equipada
  public isFinishThemDizzy: boolean = false; // Identifica si el oponente está mareado listo para Fatality
  public isExploded: boolean = false; // Identifica si el luchador ha sido explotado por un Fatality
  
  // Contador para animaciones de goma y efectos
  public tick: number = 0;
  
  // Referencias para ataques especiales de estiramiento
  public punchStretch: number = 0;
  public snakeSegments: { x: number; y: number }[] = [];

  constructor(id: FighterId, startX: number, groundY: number) {
    this.id = id;
    this.x = startX;
    this.y = groundY;
    this.tick = Math.floor(Math.random() * 100); // Desfase inicial para auras
    
    // Configuración base por personaje
    if (id === "G5") {
      this.name = "Luffi Gear 5";
      this.baseHeight = 140;
      this.width = 90;
      this.speed = 6.2;
      this.jumpForce = -18;
    } else if (id === "G4") {
      this.name = "Luffi Gear 4";
      this.baseHeight = 140;
      this.width = 95;
      this.speed = 4.8;
      this.jumpForce = -16.5;
    } else if (id === "ZORO") {
      this.name = "Zori";
      this.baseHeight = 135;
      this.width = 85;
      this.speed = 5.2;
      this.jumpForce = -16.5;
    } else if (id === "BUGGY") {
      this.name = "Bugy";
      this.baseHeight = 140;
      this.width = 85;
      this.speed = 5.5;
      this.jumpForce = -17;
    } else if (id === "CHOPPER") {
      this.name = "Choper";
      this.baseHeight = 90;
      this.width = 70;
      this.speed = 6.4;
      this.jumpForce = -19;
    } else if (id === "SANJI") {
      this.name = "Sangi";
      this.baseHeight = 138;
      this.width = 83;
      this.speed = 6.0;
      this.jumpForce = -18.5;
    } else if (id === "LUFFY") {
      this.name = "Luffi";
      this.baseHeight = 135;
      this.width = 85;
      this.speed = 5.8;
      this.jumpForce = -17.5;
    } else if (id === "NAMI") {
      this.name = "Namy";
      this.baseHeight = 135;
      this.width = 80;
      this.speed = 5.2;
      this.jumpForce = -16.5;
    } else if (id === "USOPP") {
      this.name = "Usop";
      this.baseHeight = 135;
      this.width = 80;
      this.speed = 5.5;
      this.jumpForce = -17;
    } else if (id === "ROBIN") {
      this.name = "Nico Robim";
      this.baseHeight = 138;
      this.width = 82;
      this.speed = 4.8;
      this.jumpForce = -15.5;
    } else if (id === "FRANKY") {
      this.name = "Franki";
      this.baseHeight = 150;
      this.width = 100;
      this.speed = 4.2;
      this.jumpForce = -14;
    } else if (id === "BROOK") {
      this.name = "Brok";
      this.baseHeight = 145;
      this.width = 80;
      this.speed = 6.5;
      this.jumpForce = -19.5;
    } else if (id === "JINBE") {
      this.name = "Jimbe";
      this.baseHeight = 145;
      this.width = 102;
      this.speed = 4.0;
      this.jumpForce = -14.5;
    } else if (id === "SECUAS") {
      this.name = "Secuas";
      this.baseHeight = 135;
      this.width = 85;
      this.speed = 4.8;
      this.jumpForce = -15.5;
    } else if (id === "DEKU") {
      this.name = "Deki";
      this.baseHeight = 135;
      this.width = 85;
      this.speed = 6.0;
      this.jumpForce = -18.0;
    } else if (id === "GOKU") {
      this.name = "Goki";
      this.baseHeight = 140;
      this.width = 90;
      this.speed = 6.4;
      this.jumpForce = -19.0;
    } else if (id === "ASTA") {
      this.name = "Astu";
      this.baseHeight = 132;
      this.width = 85;
      this.speed = 5.6;
      this.jumpForce = -17.5;
    } else if (id === "KORO") {
      this.name = "Koro-sensai";
      this.baseHeight = 135;
      this.width = 85;
      this.speed = 7.0;
      this.jumpForce = -20.0;
    } else if (id === "ACE") {
      this.name = "Aci";
      this.baseHeight = 138;
      this.width = 88;
      this.speed = 5.8;
      this.jumpForce = -17.5;
    } else if (id === "SHANKS") {
      this.name = "Shanki";
      this.baseHeight = 142;
      this.width = 92;
      this.speed = 6.2;
      this.jumpForce = -18.0;
    } else if (id === "VADER") {
      this.name = "Darth Vadr";
      this.baseHeight = 148;
      this.width = 95;
      this.speed = 5.2;
      this.jumpForce = -16.5;
    } else if (id === "SCORPION") {
      this.name = "Skorpion";
      this.baseHeight = 140;
      this.width = 90;
      this.speed = 6.0;
      this.jumpForce = -18.0;
    } else if (id === "SUBZERO") {
      this.name = "Sub-Zero";
      this.baseHeight = 140;
      this.width = 90;
      this.speed = 5.8;
      this.jumpForce = -17.5;
    } else if (id === "REPTILE") {
      this.name = "Lagarto";
      this.baseHeight = 140;
      this.width = 90;
      this.speed = 6.3;
      this.jumpForce = -18.5;
    } else if (id === "CYRAX") {
      this.name = "Cíborg";
      this.baseHeight = 142;
      this.width = 92;
      this.speed = 5.7;
      this.jumpForce = -17.0;
    } else if (id === "FLOYD") {
      this.name = "Floid";
      this.baseHeight = 140;
      this.width = 90;
      this.speed = 6.2;
      this.jumpForce = -18.2;
    } else if (id === "HINATA") {
      this.name = "Hinati";
      this.baseHeight = 128;
      this.width = 78;
      this.speed = 6.8;
      this.jumpForce = -21.0;
    } else if (id === "SHENRON") {
      this.name = "Shenlon";
      this.baseHeight = 155;
      this.width = 100;
      this.speed = 5.5;
      this.jumpForce = -18.0;
    } else if (id === "SPIDERMAN") {
      this.name = "Spiderman";
      this.baseHeight = 132;
      this.width = 78;
      this.speed = 7.0;
      this.jumpForce = -21.5;
    } else if (id === "JONESY") {
      this.name = "Jonesy";
      this.baseHeight = 135;
      this.width = 76;
      this.speed = 6.4;
      this.jumpForce = -20.0;
    }
    
    this.facing = startX < 500 ? "right" : "left";
    this.maxHealth = this.health;
  }

  /**
   * Actualiza la física, estados, temporizadores y cooldowns en cada frame de juego (60 FPS).
   */
  public update(groundY: number, enemy: Fighter, obstacles: Obstacle[] = [], stageWidth: number = STAGE_WIDTH) {
    this.tick++;
    
    // Decrementar hitstun si existe
    if (this.hitstun > 0) {
      this.hitstun--;
      if (this.hitstun === 0 && this.state === FighterState.HITSTUN) {
        if (this.isFinishThemDizzy) {
          this.state = FighterState.KO;
          this.isFinishThemDizzy = false;
        } else {
          this.state = FighterState.IDLE;
        }
      }
    }

    // Decrementar cooldowns
    if (this.cooldowns.special > 0) {
      this.cooldowns.special--;
    }

    // 1. DESPLAZAMIENTO HORIZONTAL CON DETECCIÓN DE OBSTÁCULOS SÓLIDOS
    const prevX = this.x;
    let dx = 0;
    if (this.hitstun > 0) {
      // Empuje hacia atrás al recibir daño
      dx = this.hitReactionDir * 3;
    } else if (
      this.state === FighterState.IDLE || 
      this.state === FighterState.WALKING || 
      this.state === FighterState.JUMPING ||
      this.state === FighterState.BLOCKING
    ) {
      dx = this.vx;
    }

    let newX = this.x + dx;
    const playerRadius = 24;

    // Colisión de paredes laterales para obstáculos que sean sólidos laterales
    for (const obs of obstacles) {
      if (obs.isSolidSide) {
        // Superposición de altura vertical actual o prevista del luchador con el obstáculo
        const fighterBottom = this.y;
        const fighterTop = this.y - this.baseHeight;
        const obstacleTop = obs.y;
        const obstacleBottom = obs.y + obs.height;
        
        const overlapY = (fighterBottom > obstacleTop) && (fighterTop < obstacleBottom);
        if (overlapY) {
          // Si va hacia la derecha y choca con el lado izquierdo del bloque
          if (prevX + playerRadius <= obs.x && newX + playerRadius > obs.x) {
            newX = obs.x - playerRadius;
            this.vx = 0;
          }
          // Si va hacia la izquierda y choca con el lado derecho del bloque
          else if (prevX - playerRadius >= obs.x + obs.width && newX - playerRadius < obs.x + obs.width) {
            newX = obs.x + obs.width + playerRadius;
            this.vx = 0;
          }
        }
      }
    }
    this.x = newX;

    // Límites de la arena (ahora stageWidth de ancho)
    const maxBoundary = stageWidth - 40;
    if (this.x < 40) this.x = 40;
    if (this.x > maxBoundary) this.x = maxBoundary;

    // 2. GRAVEDAD Y DETECCIÓN DE PLATAFORMAS (Aterrizaje en plataformas vs suelo)
    if (!this.isGrounded) {
      this.vy += this.gravity;
      const prevY = this.y;
      let newY = this.y + this.vy;
      
      let landed = false;

      // Buscar si aterriza en un obstáculo (bajando con velocidad vy >= 0)
      if (this.vy >= 0) {
        for (const obs of obstacles) {
          // Verificar si el jugador pasa sobre el rango horizontal de la plataforma
          if (this.x >= obs.x && this.x <= obs.x + obs.width) {
            // Si el pie estaba antes arriba de la plataforma y ahora la cruza verticalmente
            if (prevY <= obs.y && newY >= obs.y) {
              newY = obs.y;
              this.vy = 0;
              this.isGrounded = true;
              landed = true;
              if (this.state === FighterState.JUMPING) {
                this.state = FighterState.IDLE;
              }
              break;
            }
          }
        }
      }

      if (!landed) {
        if (newY >= groundY) {
          newY = groundY;
          this.vy = 0;
          this.isGrounded = true;
          if (this.state === FighterState.JUMPING) {
            this.state = FighterState.IDLE;
          }
        }
      }

      this.y = newY;
    } else {
      // Si el luchador estaba parado en el suelo/plataformas, comprobamos si camina al vacío
      if (this.y < groundY) {
        let currentlyOnPlatform = false;
        for (const obs of obstacles) {
          if (this.x >= obs.x && this.x <= obs.x + obs.width && Math.abs(this.y - obs.y) < 2) {
            currentlyOnPlatform = true;
            break;
          }
        }

        // Si ya no toca ninguna plataforma, inicia caída libre
        if (!currentlyOnPlatform) {
          this.isGrounded = false;
          this.vy = 0;
          this.state = FighterState.JUMPING;
        }
      }
    }

    // Actualizar orientación según dónde está el rival (solo si no está atacando o herido)
    if (
      this.state !== FighterState.HITTING_FAST &&
      this.state !== FighterState.HITTING_KICK &&
      this.state !== FighterState.HITTING_SPECIAL &&
      this.state !== FighterState.HITSTUN &&
      this.state !== FighterState.KO
    ) {
      this.facing = this.x < enemy.x ? "right" : "left";
    }

    // Incrementar e/m energéticos pasivamente si no está al máximo
    if (this.energy < 100 && this.tick % 12 === 0) {
      this.energy = Math.min(100, this.energy + 1);
    }

    // Control del temporizador de ataques
    if (this.stateTimer > 0) {
      this.stateTimer--;
      if (this.stateTimer <= 0) {
        if (this.state !== FighterState.KO && this.state !== FighterState.HITSTUN) {
          this.state = this.isGrounded ? FighterState.IDLE : FighterState.JUMPING;
          this.hasDeliveredHit = false;
          this.punchStretch = 0;
          this.isWeaponAttackActive = false;
        }
      }
    }

    if (this.state !== FighterState.HITTING_FAST) {
      this.isWeaponAttackActive = false;
    }

    // --- PASIVAS Y RASGOS CARACTERÍSTICOS ---
    
    // Luffy Base (Gear 2 Mode): Si HP baja del 45%, se activa el Gear Second (Aumenta velocidad de 5.8 a 7.5 y emana más vapor)
    if (this.id === "LUFFY") {
      if (this.health < this.maxHealth * 0.45) {
        if (!this.luffyG2Mode) {
          this.luffyG2Mode = true;
          this.speed = 7.5; // Aumentar velocidad significativamente (pasiva Gear 2)
        }
      } else {
        if (this.luffyG2Mode) {
          this.luffyG2Mode = false;
          this.speed = 5.8;
        }
      }
    }

    // Zoro (Black Blades / Kokuto / Santoryu Extremo): Si la salud está bajo el 50%, Zoro entra en trance y sus ataques se potencian (Haki verde / espada negra)
    if (this.id === "ZORO") {
      this.zoroKokutoMode = this.health < this.maxHealth * 0.5;
    }

    // Jinbe (Water Shield): Si la energía está al máximo (100%), Jinbe canaliza el escudo de agua de Karate Gyojin
    if (this.id === "JINBE") {
      if (this.energy >= 100) {
        this.waterShieldActive = true;
      }
    }

    // Chopper (Doctor Autocuración): Cura pasivamente 1.5 HP cada 90 ticks (1.5 segundos) si no está KO
    if (this.id === "CHOPPER" && this.state !== FighterState.KO) {
      if (this.tick % 90 === 0 && this.health < this.maxHealth) {
        this.health = Math.min(this.maxHealth, this.health + 1.5); // Regeneración constante médica
      }
    }

    // Nami (Mirage Tempo): Si está saltando o caminando, hay probabilidad de que se vuelva semi-invisible temporalmente
    if (this.id === "NAMI") {
      this.mirageActive = (this.state === FighterState.WALKING || this.state === FighterState.JUMPING) && (this.tick % 180 < 90);
    }
  }

  /**
   * Ejecuta movimientos según entradas
   */
  public moveLeft() {
    if (this.state === FighterState.HITSTUN || this.state === FighterState.KO || this.isBlockingAction()) return;
    this.vx = -this.speed;
    if (this.isGrounded && this.state === FighterState.IDLE) {
      this.state = FighterState.WALKING;
    }
  }

  public moveRight() {
    if (this.state === FighterState.HITSTUN || this.state === FighterState.KO || this.isBlockingAction()) return;
    this.vx = this.speed;
    if (this.isGrounded && this.state === FighterState.IDLE) {
      this.state = FighterState.WALKING;
    }
  }

  public stopMoving() {
    this.vx = 0;
    if (this.isGrounded && this.state === FighterState.WALKING) {
      this.state = FighterState.IDLE;
    }
  }

  public jump(onJumpSound: () => void) {
    if (this.state === FighterState.HITSTUN || this.state === FighterState.KO || this.isBlockingAction() || !this.isGrounded) return;
    this.vy = this.jumpForce;
    this.isGrounded = false;
    this.state = FighterState.JUMPING;
    onJumpSound();
  }

  public crouch(isCrouching: boolean) {
    if (this.state === FighterState.HITSTUN || this.state === FighterState.KO || !this.isGrounded) return;
    if (isCrouching) {
      this.state = FighterState.CROUCHING;
      this.vx = 0;
    } else if (this.state === FighterState.CROUCHING) {
      this.state = FighterState.IDLE;
    }
  }

  public setBlocking(blocking: boolean) {
    if (this.state === FighterState.HITSTUN || this.state === FighterState.KO || !this.isGrounded) return;
    this.isBlocking = blocking;
    if (blocking) {
      this.state = FighterState.BLOCKING;
      this.vx = 0;
    } else if (this.state === FighterState.BLOCKING) {
      this.state = FighterState.IDLE;
    }
  }

  private isBlockingAction(): boolean {
    return this.isBlocking || this.state === FighterState.BLOCKING;
  }

  /**
   * Devuelve la caja de daño del ataque actual, si está en frame de ataque y no ha golpeado aún.
   */
  public getActiveAttackHitbox(): { x: number; y: number; w: number; h: number; data: AttackHitbox } | null {
    if (this.hasDeliveredHit) return null;
    if (
      this.state !== FighterState.HITTING_FAST &&
      this.state !== FighterState.HITTING_KICK &&
      this.state !== FighterState.HITTING_SPECIAL
    ) {
      return null;
    }

    // Definir cajas de ataque según el Gear y tipo de ataque
    let data: AttackHitbox = { offsetX: 40, offsetY: -80, width: 80, height: 50, damage: 4, hitstun: 15, knockback: 6 };
    
    // --- LÓGICA EXCLUSIVA DE ATAQUES DE ARMAS EQUIPADAS ---
    if (this.isWeaponAttackActive && this.equippedWeapon) {
      if (this.equippedWeapon === "sandai") {
        data = { offsetX: 45, offsetY: -95, width: 220, height: 50, damage: 14, hitstun: 24, knockback: 10 };
      } else if (this.equippedWeapon === "climatact") {
        data = { offsetX: 35, offsetY: -85, width: 280, height: 40, damage: 9, hitstun: 36, knockback: 5 };
      } else if (this.equippedWeapon === "shusui") {
        data = { offsetX: 45, offsetY: -105, width: 200, height: 70, damage: 15, hitstun: 22, knockback: 18 };
      } else if (this.equippedWeapon === "gryphon") {
        data = { offsetX: 45, offsetY: -120, width: 250, height: 110, damage: 16, hitstun: 28, knockback: 12 };
      } else if (this.equippedWeapon === "kusanagi") {
        data = { offsetX: 35, offsetY: -90, width: 210, height: 40, damage: 11, hitstun: 16, knockback: 6 };
      } else if (this.equippedWeapon === "pistol") {
        data = { offsetX: 45, offsetY: -85, width: 500, height: 25, damage: 10, hitstun: 18, knockback: 14 };
      } else if (this.equippedWeapon === "axe") {
        data = { offsetX: 50, offsetY: -50, width: 170, height: 100, damage: 13, hitstun: 26, knockback: 8 };
      } else if (this.equippedWeapon === "hammer") {
        data = { offsetX: 40, offsetY: -115, width: 150, height: 115, damage: 17, hitstun: 30, knockback: 12 };
      }

      const dir = this.facing === "right" ? 1 : -1;
      const finalW = data.width;
      const finalH = data.height;
      const finalX = dir === 1 ? this.x + data.offsetX : this.x - data.offsetX - data.width;
      const finalY = this.y + data.offsetY;

      return { x: finalX, y: finalY, w: finalW, h: finalH, data };
    }
    
    if (this.id === "G5") {
      if (this.state === FighterState.HITTING_FAST) {
        // G5 Fast Punch: Gomu Gomu no Pistol estirable
        data = { offsetX: 30, offsetY: -90, width: 200, height: 40, damage: 5, hitstun: 14, knockback: 4 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // G5 Kick: Gigant Stamp (pisotón expandido)
        data = { offsetX: 40, offsetY: -50, width: 130, height: 75, damage: 10, hitstun: 20, knockback: 10 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // G5 Special: Lightning Throw/Bajrang Gun
        data = { offsetX: 50, offsetY: -160, width: 250, height: 200, damage: 25, hitstun: 35, knockback: 25 };
      }
    } else if (this.id === "G4") {
      // Luffy Gear 4 Boundman
      if (this.state === FighterState.HITTING_FAST) {
        // G4 Kong Gun (retractil duro)
        data = { offsetX: 40, offsetY: -100, width: 140, height: 60, damage: 8, hitstun: 16, knockback: 8 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // G4 Rhino Schneider (doble patada impulsada)
        data = { offsetX: 40, offsetY: -110, width: 160, height: 90, damage: 12, hitstun: 22, knockback: 14 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // G4 Culverin (impacto serpenteante que cubre más distancia)
        data = { offsetX: 40, offsetY: -90, width: 340, height: 70, damage: 24, hitstun: 32, knockback: 22 };
      }
    } else if (this.id === "ZORO") {
      if (this.state === FighterState.HITTING_FAST) {
        // Rápido: Corte de Espada veloz (Oni Giri)
        data = { offsetX: 40, offsetY: -95, width: 155, height: 60, damage: 7, hitstun: 15, knockback: 5 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Patada/K: Ráfaga de Viento (Pound Phoenix)
        data = { offsetX: 40, offsetY: -100, width: 180, height: 70, damage: 11, hitstun: 19, knockback: 9 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Especial/L: Sanzen Sekai (Tres Mil Mundos) - Multi-corte devastador hacia adelante
        data = { offsetX: 45, offsetY: -120, width: 310, height: 110, damage: 26, hitstun: 34, knockback: 24 };
      }
    } else if (this.id === "BUGGY") {
      if (this.state === FighterState.HITTING_FAST) {
        // Rápido: Puño Separado Chop-Chop (Bara Bara ho) - vuela lejos
        data = { offsetX: 30, offsetY: -95, width: 230, height: 45, damage: 6, hitstun: 14, knockback: 6 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Patada/K: Patada giratoria de piernas flotantes
        data = { offsetX: 35, offsetY: -60, width: 140, height: 65, damage: 11, hitstun: 18, knockback: 8 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Especial/L: Súper Muggy Dama (Bala de Cañón Exclusiva de Payaso)
        data = { offsetX: 40, offsetY: -105, width: 280, height: 130, damage: 25, hitstun: 30, knockback: 20 };
      }
    } else if (this.id === "CHOPPER") {
      if (this.state === FighterState.HITTING_FAST) {
        // Rápido: Kung Fu Point (Puños en ráfaga rápida)
        data = { offsetX: 30, offsetY: -75, width: 110, height: 50, damage: 6, hitstun: 12, knockback: 4 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Patada/K: Heavy Point Slam (Se expande y pisa con fuerza)
        data = { offsetX: 30, offsetY: -85, width: 140, height: 85, damage: 13, hitstun: 22, knockback: 12 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Especial/L: Monster Point Rampage (Ataque de Garra de Reitero Gigante)
        data = { offsetX: 35, offsetY: -150, width: 270, height: 150, damage: 29, hitstun: 36, knockback: 23 };
      }
    } else if (this.id === "SANJI") {
      if (this.state === FighterState.HITTING_FAST) {
        // Sanji Rápido: Collier Shot (combo de patadas bajas)
        data = { offsetX: 35, offsetY: -75, width: 140, height: 50, damage: 6, hitstun: 13, knockback: 5 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Sanji Patada/K: Flambage Shot (patada de fuego giratoria)
        data = { offsetX: 40, offsetY: -105, width: 165, height: 75, damage: 12, hitstun: 20, knockback: 11 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Sanji Especial/L: Diable Jambe Concassé
        data = { offsetX: 40, offsetY: -130, width: 290, height: 110, damage: 27, hitstun: 32, knockback: 22 };
      }
    } else if (this.id === "LUFFY") {
      if (this.state === FighterState.HITTING_FAST) {
        // Luffy Rápido: Gomu Gomu no Pistol
        data = { offsetX: 35, offsetY: -90, width: 210, height: 40, damage: 6, hitstun: 13, knockback: 4 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Luffy Patada/K: Gomu Gomu no Stamp / Gatling
        data = { offsetX: 35, offsetY: -75, width: 150, height: 60, damage: 11, hitstun: 18, knockback: 8 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Luffy Especial/L: Red Hawk ardiente
        data = { offsetX: 40, offsetY: -105, width: 310, height: 95, damage: 28, hitstun: 34, knockback: 23 };
      }
    } else if (this.id === "NAMI") {
      if (this.state === FighterState.HITTING_FAST) {
        // Nami Rápido: Ataque con Clima-Tact
        data = { offsetX: 35, offsetY: -85, width: 150, height: 45, damage: 5, hitstun: 13, knockback: 5 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Nami Patada: Heat Ball / Ráfaga de viento
        data = { offsetX: 35, offsetY: -80, width: 160, height: 55, damage: 10, hitstun: 17, knockback: 8 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Nami Especial: Thunder Tempo (Nubes con rayo devastador)
        data = { offsetX: 40, offsetY: -130, width: 320, height: 120, damage: 25, hitstun: 32, knockback: 22 };
      }
    } else if (this.id === "USOPP") {
      if (this.state === FighterState.HITTING_FAST) {
        // Usopp Rápido: Disparo Slingshot Kabuto
        data = { offsetX: 40, offsetY: -90, width: 220, height: 40, damage: 5, hitstun: 12, knockback: 5 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Usopp Patada: Exploding Star (Bala Explosiva)
        data = { offsetX: 40, offsetY: -85, width: 180, height: 60, damage: 10, hitstun: 16, knockback: 9 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Usopp Especial: Hissatsu Pop Green (Estrella Verde Planta Feroz)
        data = { offsetX: 45, offsetY: -110, width: 330, height: 100, damage: 24, hitstun: 30, knockback: 20 };
      }
    } else if (this.id === "ROBIN") {
      if (this.state === FighterState.HITTING_FAST) {
        // Robin Rápido: Ocho Fleur (Slap de manos cruzadas)
        data = { offsetX: 30, offsetY: -90, width: 140, height: 50, damage: 6, hitstun: 14, knockback: 4 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Robin Patada: Veinte Fleur (Patada/gancho brotado)
        data = { offsetX: 35, offsetY: -85, width: 160, height: 65, damage: 11, hitstun: 18, knockback: 8 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Robin Especial: Gigantesco Mano (Mano gigante aplastante)
        data = { offsetX: 40, offsetY: -150, width: 300, height: 150, damage: 26, hitstun: 34, knockback: 24 };
      }
    } else if (this.id === "FRANKY") {
      if (this.state === FighterState.HITTING_FAST) {
        // Franky Rápido: Strong Right (Puño encadenado de metal)
        data = { offsetX: 35, offsetY: -100, width: 210, height: 55, damage: 8, hitstun: 16, knockback: 9 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Franky Patada: Franky Centauro / Cañón de hombros
        data = { offsetX: 40, offsetY: -90, width: 170, height: 80, damage: 13, hitstun: 20, knockback: 12 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Franky Especial: Coup de Vent (Ráfaga gigante de aire comprimido)
        data = { offsetX: 40, offsetY: -120, width: 350, height: 105, damage: 28, hitstun: 32, knockback: 25 };
      }
    } else if (this.id === "BROOK") {
      if (this.state === FighterState.HITTING_FAST) {
        // Brook Rápido: Corte esgrimista de bastón
        data = { offsetX: 40, offsetY: -95, width: 195, height: 45, damage: 6, hitstun: 13, knockback: 5 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Brook Patada: Flecha de Gavilán (Corte en salto veloz)
        data = { offsetX: 40, offsetY: -95, width: 170, height: 65, damage: 11, hitstun: 17, knockback: 8 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Brook Especial: Canción de la Ventisca / Fantasma de Alma
        data = { offsetX: 45, offsetY: -110, width: 320, height: 95, damage: 24, hitstun: 36, knockback: 21 };
      }
    } else if (this.id === "JINBE") {
      if (this.state === FighterState.HITTING_FAST) {
        // Jinbe Rápido: Gyojin Karate Karakusa Kawara Seiken
        data = { offsetX: 35, offsetY: -90, width: 155, height: 50, damage: 8, hitstun: 15, knockback: 8 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Jinbe Patada: Goshogiri (Tajo de agua / Patada rompedora)
        data = { offsetX: 40, offsetY: -85, width: 175, height: 75, damage: 13, hitstun: 20, knockback: 13 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Jinbe Especial: Kairyu Ipponzeoi (Torrente gigante de agua marina)
        data = { offsetX: 40, offsetY: -125, width: 340, height: 120, damage: 29, hitstun: 34, knockback: 24 };
      }
    } else if (this.id === "SECUAS") {
      if (this.state === FighterState.HITTING_FAST) {
        // Rápido: Corte rápido de sable
        data = { offsetX: 35, offsetY: -90, width: 145, height: 50, damage: 6, hitstun: 13, knockback: 5 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Patada/K: Tajo descendente con fuerza
        data = { offsetX: 40, offsetY: -100, width: 165, height: 75, damage: 10, hitstun: 18, knockback: 8 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Especial/L: Ciclón de espadas pirata
        data = { offsetX: 40, offsetY: -115, width: 260, height: 100, damage: 20, hitstun: 28, knockback: 18 };
      }
    } else if (this.id === "DEKU") {
      if (this.state === FighterState.HITTING_FAST) {
        // Delaware Smash: Aire comprimido lejano
        data = { offsetX: 35, offsetY: -90, width: 230, height: 45, damage: 6, hitstun: 15, knockback: 6 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Manchester Smash: Patada descendente
        data = { offsetX: 40, offsetY: -100, width: 150, height: 80, damage: 12, hitstun: 22, knockback: 12 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Delaware Detroit Smash 100%
        data = { offsetX: 45, offsetY: -130, width: 320, height: 110, damage: 28, hitstun: 35, knockback: 25 };
      }
    } else if (this.id === "GOKU") {
      if (this.state === FighterState.HITTING_FAST) {
        // Combo de Golpes Z rápidos
        data = { offsetX: 35, offsetY: -90, width: 150, height: 50, damage: 7, hitstun: 14, knockback: 5 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Patada del Dragón veloz
        data = { offsetX: 40, offsetY: -85, width: 170, height: 60, damage: 12, hitstun: 18, knockback: 10 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Kamehameha masivo a larga distancia
        data = { offsetX: 45, offsetY: -110, width: 450, height: 90, damage: 29, hitstun: 32, knockback: 24 };
      }
    } else if (this.id === "ASTA") {
      if (this.state === FighterState.HITTING_FAST) {
        // Tajo de Espada Danma
        data = { offsetX: 40, offsetY: -100, width: 180, height: 75, damage: 7, hitstun: 16, knockback: 7 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Corte de Espada Shukuma
        data = { offsetX: 40, offsetY: -90, width: 160, height: 90, damage: 11, hitstun: 20, knockback: 11 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Black Meteorite volador
        data = { offsetX: 45, offsetY: -120, width: 330, height: 100, damage: 27, hitstun: 34, knockback: 22 };
      }
    } else if (this.id === "KORO") {
      if (this.state === FighterState.HITTING_FAST) {
        // Bofetada de Tentáculo Mach 20
        data = { offsetX: 30, offsetY: -85, width: 190, height: 45, damage: 6, hitstun: 12, knockback: 4 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Giro de Tentáculo circular por el suelo
        data = { offsetX: 35, offsetY: -60, width: 160, height: 60, damage: 10, hitstun: 16, knockback: 9 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Gran explosión / Domo giratorio de tentáculos
        data = { offsetX: 40, offsetY: -140, width: 290, height: 140, damage: 26, hitstun: 30, knockback: 21 };
      }
    } else if (this.id === "ACE") {
      if (this.state === FighterState.HITTING_FAST) {
        // Puñetazo ardiente de Ace
        data = { offsetX: 35, offsetY: -90, width: 160, height: 50, damage: 7, hitstun: 15, knockback: 6 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Patada ígnea giratoria
        data = { offsetX: 40, offsetY: -85, width: 170, height: 60, damage: 11, hitstun: 18, knockback: 10 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // ¡Puño de Fuego! (Hiken)
        data = { offsetX: 45, offsetY: -110, width: 380, height: 100, damage: 26, hitstun: 28, knockback: 20 };
      }
    } else if (this.id === "SHANKS") {
      if (this.state === FighterState.HITTING_FAST) {
        // Tajo rápido con espada
        data = { offsetX: 40, offsetY: -95, width: 180, height: 65, damage: 8, hitstun: 16, knockback: 8 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Tajo de energía Haki carmesí
        data = { offsetX: 40, offsetY: -90, width: 200, height: 70, damage: 13, hitstun: 20, knockback: 12 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Partida Divina (Kamusari con ondas de Haki rojas)
        data = { offsetX: 45, offsetY: -115, width: 400, height: 110, damage: 28, hitstun: 32, knockback: 22 };
      }
    } else if (this.id === "VADER") {
      if (this.state === FighterState.HITTING_FAST) {
        // Ataque de Sable de Luz Rojo
        data = { offsetX: 40, offsetY: -100, width: 195, height: 70, damage: 8, hitstun: 17, knockback: 8 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Fuerza Oscura: Empujón / Ahorcamiento Telequinético
        data = { offsetX: 40, offsetY: -110, width: 230, height: 75, damage: 13, hitstun: 24, knockback: 15 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Fuerza Devastadora: Aplastamiento Imperial (Force Crush)
        data = { offsetX: 45, offsetY: -125, width: 380, height: 115, damage: 30, hitstun: 35, knockback: 26 };
      }
    } else if (this.id === "SCORPION") {
      if (this.state === FighterState.HITTING_FAST) {
        // Arpón Shirai Ryu ("¡Get Over Here!")
        data = { offsetX: 45, offsetY: -95, width: 220, height: 55, damage: 8, hitstun: 24, knockback: 4 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Patada Flamígera Giratoria
        data = { offsetX: 40, offsetY: -85, width: 180, height: 60, damage: 11, hitstun: 18, knockback: 11 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Aliento del Infierno / Invocación de Llamas Siniestras
        data = { offsetX: 50, offsetY: -120, width: 340, height: 110, damage: 28, hitstun: 32, knockback: 22 };
      }
    } else if (this.id === "SUBZERO") {
      if (this.state === FighterState.HITTING_FAST) {
        // Ráfaga de Hielo Criogénica (Altamente inmovilizadora)
        data = { offsetX: 45, offsetY: -95, width: 210, height: 55, damage: 6, hitstun: 28, knockback: 3 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Patada Deslizante de Hielo
        data = { offsetX: 40, offsetY: -60, width: 190, height: 60, damage: 11, hitstun: 16, knockback: 13 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Rompehielos Imperial / Ráfaga Criomántica Gigante
        data = { offsetX: 50, offsetY: -115, width: 350, height: 110, damage: 27, hitstun: 34, knockback: 21 };
      }
    } else if (this.id === "REPTILE") {
      if (this.state === FighterState.HITTING_FAST) {
        // Escupitajo de Ácido Sauriano
        data = { offsetX: 40, offsetY: -100, width: 190, height: 50, damage: 7, hitstun: 16, knockback: 6 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Embestida de Codo y Patada Giratoria
        data = { offsetX: 40, offsetY: -85, width: 180, height: 60, damage: 11, hitstun: 18, knockback: 10 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Orbe de Fuerza Ácida Devastadora
        data = { offsetX: 45, offsetY: -110, width: 320, height: 100, damage: 26, hitstun: 30, knockback: 20 };
      }
    } else if (this.id === "CYRAX") {
      if (this.state === FighterState.HITTING_FAST) {
        // Red de Plasma Inmovilizadora LK-4D4
        data = { offsetX: 45, offsetY: -90, width: 200, height: 60, damage: 6, hitstun: 25, knockback: 4 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Patada Helicóptero de Cuchillas de Acero
        data = { offsetX: 40, offsetY: -85, width: 190, height: 70, damage: 12, hitstun: 19, knockback: 12 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Invocación de Bomba Auto-Guiada de Energía
        data = { offsetX: 50, offsetY: -110, width: 340, height: 105, damage: 29, hitstun: 33, knockback: 24 };
      }
    } else if (this.id === "FLOYD") {
      if (this.state === FighterState.HITTING_FAST) {
        // Daga de Plasma Rosa Neón y Corte de Luz Sónica
        data = { offsetX: 45, offsetY: -95, width: 215, height: 55, damage: 7, hitstun: 22, knockback: 4 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Patada Prismática Rosa Giratoria
        data = { offsetX: 40, offsetY: -85, width: 185, height: 60, damage: 11, hitstun: 18, knockback: 11 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Rayo de Prisma Rosa Sónico / Tormenta de Plasma Floyd
        data = { offsetX: 50, offsetY: -120, width: 360, height: 110, damage: 29, hitstun: 33, knockback: 23 };
      }
    } else if (this.id === "HINATA") {
      if (this.state === FighterState.HITTING_FAST) {
        // Recepción y Toque Rápido Karasno
        data = { offsetX: 40, offsetY: -90, width: 210, height: 60, damage: 8, hitstun: 20, knockback: 5 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Saque Saltado Volador de Vóley
        data = { offsetX: 45, offsetY: -85, width: 220, height: 70, damage: 13, hitstun: 22, knockback: 14 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Remate Volador Sónico del Cuervo Naranja
        data = { offsetX: 55, offsetY: -130, width: 370, height: 120, damage: 32, hitstun: 35, knockback: 26 };
      }
    } else if (this.id === "SHENRON") {
      if (this.state === FighterState.HITTING_FAST) {
        // Garra Afilada del Dragón Sagrado
        data = { offsetX: 45, offsetY: -95, width: 225, height: 70, damage: 9, hitstun: 22, knockback: 6 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Coletazo de Jade de la Serpiente Mística
        data = { offsetX: 50, offsetY: -90, width: 240, height: 80, damage: 14, hitstun: 25, knockback: 16 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Ráfaga Divina de las Siete Esferas del Deseo
        data = { offsetX: 60, offsetY: -140, width: 400, height: 130, damage: 35, hitstun: 38, knockback: 28 };
      }
    } else if (this.id === "SPIDERMAN") {
      if (this.state === FighterState.HITTING_FAST) {
        // Puñetazo y Disparo de Telaraña Rápido
        data = { offsetX: 40, offsetY: -90, width: 220, height: 60, damage: 8, hitstun: 20, knockback: 6 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Patada Arácnida Giratoria
        data = { offsetX: 45, offsetY: -85, width: 230, height: 75, damage: 13, hitstun: 24, knockback: 15 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Gran Ráfaga de Redes y Lanzamiento Telaraña Sónica
        data = { offsetX: 55, offsetY: -130, width: 380, height: 120, damage: 33, hitstun: 36, knockback: 27 };
      }
    } else if (this.id === "JONESY") {
      if (this.state === FighterState.HITTING_FAST) {
        // Golpe Táctico con el Pico Clásico de Fortnite
        data = { offsetX: 42, offsetY: -95, width: 210, height: 65, damage: 9, hitstun: 21, knockback: 7 };
      } else if (this.state === FighterState.HITTING_KICK) {
        // Disparo de Escopeta Corredera (Pump) & Patada Táctica
        data = { offsetX: 48, offsetY: -90, width: 250, height: 80, damage: 15, hitstun: 26, knockback: 17 };
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // Ráfaga de Fusil de Asalto, Construcción de Rampa & Bomba Boogie
        data = { offsetX: 55, offsetY: -135, width: 390, height: 125, damage: 34, hitstun: 37, knockback: 28 };
      }
    }

    // Aplicar bonificaciones de daño pasivas de rasgos característicos
    if (this.id === "ZORO" && this.zoroKokutoMode) {
      data.damage = Math.round(data.damage * 1.30); // Zoro Santoryu Haki (+30% de daño)
    } else if (this.id === "LUFFY" && this.luffyG2Mode) {
      data.damage = Math.round(data.damage * 1.25); // Luffy Gear 2 (+25% de daño)
    } else if (this.id === "SANJI") {
      data.damage = Math.round(data.damage * 1.15); // Sanji Diable Jambe (+15% de daño)
    }

    // Calcular posición absoluta en la pantalla según hacia dónde mira el jugador
    const dir = this.facing === "right" ? 1 : -1;
    const finalW = data.width;
    const finalH = data.height;
    
    // Si mira a la izquierda, la caja se extiende hacia la izquierda
    const finalX = this.facing === "right" 
      ? this.x + data.offsetX 
      : this.x - data.offsetX - data.width;
    
    const finalY = this.y + data.offsetY;

    return { x: finalX, y: finalY, w: finalW, h: finalH, data };
  }

  /**
   * Intenta lanzar un ataque
   */
  public triggerAttack(type: "fast" | "kick" | "special" | "weapon", onSound: (s: "swish" | "special") => void): boolean {
    if (
      this.state === FighterState.HITSTUN || 
      this.state === FighterState.KO || 
      this.state === FighterState.HITTING_FAST ||
      this.state === FighterState.HITTING_KICK ||
      this.state === FighterState.HITTING_SPECIAL
    ) {
      return false;
    }

    // Redirección automática si tiene un arma equipada y ataca con ataque rápido
    let actualType = type;
    if (actualType === "fast" && this.equippedWeapon) {
      actualType = "weapon";
    }

    if (actualType === "special") {
      // Requiere al menos 35% de energía g5/g4
      if (this.energy < 35) return false;
      this.energy -= 35;
      this.state = FighterState.HITTING_SPECIAL;
      this.stateTimer = 40; // 40 frames de animación
      onSound("special");
    } else if (actualType === "kick") {
      this.state = FighterState.HITTING_KICK;
      this.stateTimer = 22;
      onSound("swish");
    } else if (actualType === "weapon") {
      this.state = FighterState.HITTING_FAST;
      this.isWeaponAttackActive = true;
      this.stateTimer = 20; // Los ataques con armas son ligeramente más lentos y pesados
      onSound("special"); // Efecto sonoro más potente
    } else {
      this.state = FighterState.HITTING_FAST;
      this.stateTimer = 16;
      onSound("swish");
    }

    this.vx = 0; // Detenerse al atacar
    this.punchStretch = 0;
    this.hasDeliveredHit = false;
    return true;
  }

  /**
   * Recibe daño del rival
   */
  public takeDamage(hitboxData: AttackHitbox, attackerX: number, onHitSound: () => void, onBlockSound: () => void): { damageDealt: number; blocked: boolean } {
    if (this.state === FighterState.KO) return { damageDealt: 0, blocked: false };

    // --- INTERCEPTAR EVASIÓN Y ESCUDOS CARACTERÍSTICOS ---
    
    // 1. Buggy el Payaso (Bara Bara ho - 22% de evadir separando su cuerpo)
    if (this.id === "BUGGY" && Math.random() < 0.22) {
      onBlockSound();
      return { damageDealt: 0, blocked: true };
    }

    // Darth Vader (Fuerza de la Oscuridad - 15% de desviar el golpe telequinéticamente con la Fuerza)
    if (this.id === "VADER" && Math.random() < 0.15) {
      onBlockSound();
      return { damageDealt: 0, blocked: true };
    }

    // Scorpion (Evasión de Fuego - 14% de esquivar convirtiéndose en cenizas ardientes)
    if (this.id === "SCORPION" && Math.random() < 0.14) {
      onBlockSound();
      return { damageDealt: 0, blocked: true };
    }

    // Sub-Zero (Evasión de Clon de Hielo - 14% de esquivar dejando una estatua de hielo)
    if (this.id === "SUBZERO" && Math.random() < 0.14) {
      onBlockSound();
      return { damageDealt: 0, blocked: true };
    }

    // Reptile (Evasión por Invisibilidad Camaleónica - 14% de esquivar desapareciendo temporalmente)
    if (this.id === "REPTILE" && Math.random() < 0.14) {
      onBlockSound();
      return { damageDealt: 0, blocked: true };
    }

    // Cyrax (Evasión por Teletransportación LK-4D4 - 14% de esquivar desarmándose en piezas cibernéticas)
    if (this.id === "CYRAX" && Math.random() < 0.14) {
      onBlockSound();
      return { damageDealt: 0, blocked: true };
    }

    // Floyd (Evasión Prismática Rosa - 14% de esquivar refractando destellos de luz rosa)
    if (this.id === "FLOYD" && Math.random() < 0.14) {
      onBlockSound();
      return { damageDealt: 0, blocked: true };
    }

    // Shenlon (Escudo Sagrado de las Esferas - 15% de invulnerabilidad mística)
    if (this.id === "SHENRON" && Math.random() < 0.15) {
      onBlockSound();
      return { damageDealt: 0, blocked: true };
    }

    // Spiderman (Sentido Arácnido - 18% de esquivar con pirueta telaraña instantánea)
    if (this.id === "SPIDERMAN" && Math.random() < 0.18) {
      onBlockSound();
      return { damageDealt: 0, blocked: true };
    }

    // Jonesy (Construcción Instantánea de Pared de Madera / Poción de Escudo 100)
    if (this.id === "JONESY" && Math.random() < 0.15) {
      onBlockSound();
      return { damageDealt: 0, blocked: true };
    }

    // Hinati (Evasión Voladora del Cuervo - 15% de esquivar dando un salto de vóley súper rápido)
    if (this.id === "HINATA" && Math.random() < 0.15) {
      onBlockSound();
      return { damageDealt: 0, blocked: true };
    }

    // 2. Jinbe (Escudo de Agua de Karate Gyojin - Absorbe un golpe completo al 100% de energía)
    if (this.id === "JINBE" && this.waterShieldActive) {
      this.waterShieldActive = false;
      this.energy = 0;
      onBlockSound();
      return { damageDealt: 0, blocked: true };
    }

    // 3. Nami (Mirage Tempo - Evasión del 30% si su espejismo está activo)
    if (this.id === "NAMI" && this.mirageActive && Math.random() < 0.30) {
      onBlockSound(); // Sonido del desvanecimiento
      return { damageDealt: 0, blocked: true };
    }

    const opponentDir = attackerX < this.x ? 1 : -1;

    // Verificar si está bloqueando y mirando hacia el atacante para mitigar daño
    const isFacingOpponent = (opponentDir === 1 && this.facing === "left") || (opponentDir === -1 && this.facing === "right");
    const blocked = this.isBlockingAction() && isFacingOpponent;

    let finalDamage = hitboxData.damage;
    
    // 4. Franky Cyborg (Front Armor: Si recibe daño de frente sin bloquear, reduce un 35% del daño)
    if (this.id === "FRANKY" && isFacingOpponent && !blocked) {
      finalDamage = Math.max(1, Math.round(finalDamage * 0.65));
    }

    if (blocked) {
      // 5. Luffy Gear 5 (Rubber Bounce - Absorbe el 100% del daño al bloquear y rebota al rival)
      if (this.id === "G5") {
        finalDamage = 0;
      } else {
        finalDamage = Math.max(1, Math.round(hitboxData.damage * 0.15)); // Reduce 85% del daño
      }
      this.hitstun = Math.round(hitboxData.hitstun * 0.4); // Menos stun de bloqueo
      this.hitReactionDir = opponentDir * 2; // Menos retroceso
      this.energy = Math.min(100, this.energy + 8); // Bloquear otorga energía!
      onBlockSound();
    } else {
      this.state = FighterState.HITSTUN;
      this.hitstun = hitboxData.hitstun;
      this.hitReactionDir = opponentDir * hitboxData.knockback;
      this.energy = Math.min(100, this.energy + 12); // Recibir daño otorga energía
      onHitSound();
    }

    this.health = Math.max(0, this.health - finalDamage);
    if (this.health <= 0) {
      // 6. Soul King Brook (Revive pasivamente una vez por partida con 35% de vida)
      if (this.id === "BROOK" && !this.hasRevived) {
        this.hasRevived = true;
        this.health = 35;
        this.state = FighterState.HITSTUN;
        this.hitstun = 55; // Mucha inmunidad/reacción
        this.hitReactionDir = opponentDir * 8; // Empuje largo espectral
        onBlockSound(); // Sonido del alma volviendo al cuerpo
      } else {
        if (!this.isFinishThemDizzy) {
          this.isFinishThemDizzy = true;
          this.health = 0;
          this.state = FighterState.HITSTUN;
          this.hitstun = 3000; // 50 segundos (3000 frames a 60 FPS)
          this.vx = 0;
          this.vy = 0;
        } else {
          this.state = FighterState.KO;
          this.vx = 0;
          this.vy = 0;
          this.isFinishThemDizzy = false;
        }
      }
    }

    return { damageDealt: finalDamage, blocked };
  }

  /**
   * DIBUJA AL PERSONAJE de forma vectorial/procedural en el canvas, con efectos dinámicos.
   */
  public draw(ctx: CanvasRenderingContext2D) {
    if (this.isExploded) {
      return;
    }

    ctx.save();

    if (this.isHenchman) {
      // Filtro especial para que el esbirro sea visualmente único (tono alternativo sombrío)
      ctx.filter = "hue-rotate(210deg) saturate(1.8) brightness(0.85)";
    }

    // Animación de estiramiento al atacar
    if (this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_SPECIAL) {
      this.punchStretch = Math.min(150, this.punchStretch + 25);
    }

    const isFacingRight = this.facing === "right";
    const scaleX = isFacingRight ? 1 : -1;
    
    // Configurar transformaciones basadas en la orientación y la posición del luchador
    ctx.translate(this.x, this.y);
    if (this.isFinishThemDizzy) {
      const swayAngle = Math.sin(this.tick * 0.08) * 0.12; // Inclinación suave de mareado
      ctx.rotate(swayAngle);
    }
    ctx.scale(scaleX, 1);

    // Desplazamiento dinámico (viento / rebote de luffy / etc)
    let bodyYOffset = 0;
    let waveScale = 1;

    if (this.id === "G5") {
      // Bote rítmico y alocado de Gear 5 ("Joy Boy" drums)
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        const speedMultiplier = this.state === FighterState.WALKING ? 0.25 : 0.15;
        bodyYOffset = Math.sin(this.tick * speedMultiplier) * 12;
        waveScale = 1.0 + Math.cos(this.tick * speedMultiplier) * 0.05;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 30;
        waveScale = 1.2;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 6 : -6; // Temblor al recibir impacto
      }
    } else if (this.id === "G4") {
      // Bote continuo estilo resorte de Luffy Gear 4 Boundman (no puede tocar suelo de forma estática)
      if (this.state !== FighterState.KO && this.state !== FighterState.CROUCHING && this.state !== FighterState.HITSTUN) {
        bodyYOffset = -Math.abs(Math.sin(this.tick * 0.18)) * 26;
        waveScale = 0.95 + Math.abs(Math.sin(this.tick * 0.18)) * 0.1;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 15;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 4 : -4;
      }
    } else if (this.id === "ZORO") {
      // Zoro: Respiración calmada y firme
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        const speedMultiplier = this.state === FighterState.WALKING ? 0.18 : 0.06;
        bodyYOffset = Math.sin(this.tick * speedMultiplier) * 3;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 20;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 4 : -4;
      }
    } else if (this.id === "BUGGY") {
      // Buggy: Movimiento errático/cómico flotador
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        bodyYOffset = Math.sin(this.tick * 0.1) * 8;
        waveScale = 1.0 + Math.cos(this.tick * 0.1) * 0.04;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 18;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 5 : -5;
      }
    } else if (this.id === "CHOPPER") {
      // Chopper: Pequeño bote tierno de reno
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        const speedMultiplier = this.state === FighterState.WALKING ? 0.3 : 0.15;
        bodyYOffset = Math.sin(this.tick * speedMultiplier) * 5;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 15;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 3 : -3;
      }
    } else if (this.id === "SANJI") {
      // Sanji: Postura elegante de combate de Pierna Negra, inclinada sutil con manos en los bolsillos
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        const speedMultiplier = this.state === FighterState.WALKING ? 0.22 : 0.08;
        bodyYOffset = Math.sin(this.tick * speedMultiplier) * 4;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 22;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 4 : -4;
      }
    } else if (this.id === "LUFFY") {
      // Luffy Base: Bouncing rítmico ágil (postura clásica con brazo estirado abajo)
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        const speedMultiplier = this.state === FighterState.WALKING ? 0.24 : 0.12;
        bodyYOffset = Math.sin(this.tick * speedMultiplier) * 7;
        waveScale = 1.0 + Math.cos(this.tick * speedMultiplier) * 0.03;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 25;
        waveScale = 1.15;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 5 : -5;
      }
    } else if (this.id === "SECUAS") {
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        const speedMultiplier = this.state === FighterState.WALKING ? 0.20 : 0.08;
        bodyYOffset = Math.sin(this.tick * speedMultiplier) * 5;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 22;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 4 : -4;
      }
    } else if (this.id === "DEKU") {
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        const speedMultiplier = this.state === FighterState.WALKING ? 0.22 : 0.12;
        bodyYOffset = Math.sin(this.tick * speedMultiplier) * 6;
        waveScale = 1.0 + Math.cos(this.tick * speedMultiplier) * 0.03;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 25;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 4 : -4;
      }
    } else if (this.id === "GOKU") {
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        const speedMultiplier = this.state === FighterState.WALKING ? 0.20 : 0.08;
        bodyYOffset = Math.sin(this.tick * speedMultiplier) * 5;
        waveScale = 1.0 + Math.cos(this.tick * speedMultiplier) * 0.03;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 22;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 4 : -4;
      }
    } else if (this.id === "ASTA") {
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        const speedMultiplier = this.state === FighterState.WALKING ? 0.24 : 0.10;
        bodyYOffset = Math.sin(this.tick * speedMultiplier) * 5;
        waveScale = 1.0 + Math.cos(this.tick * speedMultiplier) * 0.03;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 20;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 4 : -4;
      }
    } else if (this.id === "KORO") {
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        const speedMultiplier = this.state === FighterState.WALKING ? 0.28 : 0.14;
        bodyYOffset = Math.sin(this.tick * speedMultiplier) * 8;
        waveScale = 1.0 + Math.cos(this.tick * speedMultiplier) * 0.04;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 20;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 5 : -5;
      }
    } else if (this.id === "ACE") {
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        const speedMultiplier = this.state === FighterState.WALKING ? 0.22 : 0.10;
        bodyYOffset = Math.sin(this.tick * speedMultiplier) * 5;
        waveScale = 1.0 + Math.cos(this.tick * speedMultiplier) * 0.03;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 22;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 4 : -4;
      }
    } else if (this.id === "SHANKS") {
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        const speedMultiplier = this.state === FighterState.WALKING ? 0.20 : 0.08;
        bodyYOffset = Math.sin(this.tick * speedMultiplier) * 6;
        waveScale = 1.0 + Math.cos(this.tick * speedMultiplier) * 0.03;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 22;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 4 : -4;
      }
    } else if (this.id === "VADER") {
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        const speedMultiplier = this.state === FighterState.WALKING ? 0.15 : 0.06;
        bodyYOffset = Math.sin(this.tick * speedMultiplier) * 4;
        waveScale = 1.0 + Math.cos(this.tick * speedMultiplier) * 0.02;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 24;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 4 : -4;
      }
    } else if (this.id === "SCORPION" || this.id === "SUBZERO" || this.id === "REPTILE" || this.id === "CYRAX" || this.id === "FLOYD" || this.id === "HINATA" || this.id === "SHENRON" || this.id === "SPIDERMAN" || this.id === "JONESY") {
      if (this.state === FighterState.IDLE || this.state === FighterState.WALKING) {
        const speedMultiplier = this.state === FighterState.WALKING ? 0.22 : 0.08;
        bodyYOffset = Math.sin(this.tick * speedMultiplier) * (this.id === "SHENRON" ? 9 : 5);
        waveScale = 1.0 + Math.cos(this.tick * speedMultiplier) * 0.03;
      } else if (this.state === FighterState.CROUCHING) {
        bodyYOffset = 22;
      } else if (this.state === FighterState.HITSTUN) {
        bodyYOffset = (this.tick % 4 > 2) ? 4 : -4;
      }
    }

    if (this.isFinishThemDizzy) {
      bodyYOffset = Math.sin(this.tick * 0.12) * 5;
      waveScale = 0.95 + Math.abs(Math.sin(this.tick * 0.08)) * 0.05;
    }

    // Efectos de Aura (Glow / Vapor)
    this.drawAura(ctx, bodyYOffset);

    // Sombra del peleador proyectada en el suelo real con gradiente suave
    ctx.restore();
    ctx.save();
    
    let baseShadowWidth = 72;
    if (this.id === "CHOPPER") baseShadowWidth = 48;
    else if (this.id === "G4") baseShadowWidth = 85;
    else if (this.id === "ZORO") baseShadowWidth = 68;
    else if (this.id === "SANJI") baseShadowWidth = 66;
    else if (this.id === "LUFFY") baseShadowWidth = 70;
    else if (this.id === "SECUAS") baseShadowWidth = 68;
    else if (this.id === "DEKU") baseShadowWidth = 70;
    else if (this.id === "GOKU") baseShadowWidth = 74;
    else if (this.id === "ASTA") baseShadowWidth = 70;
    else if (this.id === "KORO") baseShadowWidth = 72;
    else if (this.id === "ACE") baseShadowWidth = 70;
    else if (this.id === "SHANKS") baseShadowWidth = 74;
    else if (this.id === "VADER") baseShadowWidth = 78;
    else if (this.id === "SCORPION") baseShadowWidth = 72;
    else if (this.id === "SUBZERO") baseShadowWidth = 72;
    else if (this.id === "REPTILE") baseShadowWidth = 70;
    else if (this.id === "CYRAX") baseShadowWidth = 74;
    else if (this.id === "FLOYD") baseShadowWidth = 72;
    else if (this.id === "HINATA") baseShadowWidth = 62;
    else if (this.id === "SHENRON") baseShadowWidth = 80;
    else if (this.id === "SPIDERMAN") baseShadowWidth = 68;
    else if (this.id === "JONESY") baseShadowWidth = 72;

    const shadowSize = Math.max(10, baseShadowWidth - Math.abs(this.y - 480) * 0.08);
    const shadowGrad = ctx.createRadialGradient(this.x, 480, 2, this.x, 480, shadowSize);
    shadowGrad.addColorStop(0, "rgba(10, 8, 20, 0.45)");
    shadowGrad.addColorStop(0.5, "rgba(10, 8, 20, 0.20)");
    shadowGrad.addColorStop(1, "rgba(10, 8, 20, 0)");
    
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(this.x, 480, shadowSize, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // ESTELAS FANTASMAS DINGAS (Efecto Afterimage / Motion Blur para movimientos rápidos)
    const isAttackingState = this.state === FighterState.HITTING_FAST || 
                            this.state === FighterState.HITTING_KICK || 
                            this.state === FighterState.HITTING_SPECIAL;
    const isMovingVeryFast = Math.abs(this.vx) > 3.5;

    if (this.state !== FighterState.KO && (isAttackingState || isMovingVeryFast)) {
      // Estela 1 (Más lejana y transparente)
      ctx.save();
      ctx.globalAlpha = 0.12;
      const tX1 = this.x - scaleX * (isMovingVeryFast ? this.vx * 2.2 : 12);
      ctx.translate(tX1, this.y);
      ctx.scale(scaleX, 1);
      ctx.shadowColor = this.getAuraColor();
      ctx.shadowBlur = 10;
      this.drawCharacterBody(ctx, bodyYOffset, waveScale);
      ctx.restore();

      // Estela 2 (Más cercana)
      ctx.save();
      ctx.globalAlpha = 0.25;
      const tX2 = this.x - scaleX * (isMovingVeryFast ? this.vx * 1.1 : 6);
      ctx.translate(tX2, this.y);
      ctx.scale(scaleX, 1);
      ctx.shadowColor = this.getAuraColor();
      ctx.shadowBlur = 15;
      this.drawCharacterBody(ctx, bodyYOffset, waveScale);
      ctx.restore();
    }

    // Volver a aplicar transformaciones de renderizado para el cuerpo principal
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(scaleX, 1);

    // Ajustar escala y rotación general si está KO
    if (this.state === FighterState.KO) {
      ctx.rotate(-Math.PI / 2);
      ctx.translate(-70, 40);
    }

    // --- MEJORA GRÁFICAS DE ALTA DEFINICIÓN (Resplandor Haki / Outline Aura) ---
    ctx.save();
    ctx.shadowColor = this.getAuraColor();
    ctx.shadowBlur = isAttackingState ? 24 : 12; // Brilla el doble al atacar!

    this.drawCharacterBody(ctx, bodyYOffset, waveScale);
    this.drawEquippedWeapon(ctx, bodyYOffset);

    ctx.restore(); // Restaurar el outline
    ctx.restore(); // Restaurar translate y scale

    // Dibujar estrellas de mareado sobre la cabeza
    if (this.isFinishThemDizzy) {
      ctx.save();
      // Órbita de las estrellas
      ctx.translate(this.x, this.y - this.baseHeight - 15);
      ctx.fillStyle = "#ffd700";
      ctx.shadowColor = "#f1c40f";
      ctx.shadowBlur = 6;
      for (let i = 0; i < 3; i++) {
        const orbitAngle = (this.tick * 0.08) + (i * Math.PI * 2 / 3);
        const sx = Math.cos(orbitAngle) * 24;
        const sy = Math.sin(orbitAngle * 0.45) * 7; // Elipse aplanada
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  /**
   * Dibuja el cuerpo específico según el ID del personaje.
   */
  public drawCharacterBody(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    ctx.save();
    
    // Aplicar filtros de estados característicos antes de dibujar
    if (this.id === "LUFFY" && this.luffyG2Mode) {
      ctx.filter = "brightness(1.05) saturate(1.4) drop-shadow(0 0 8px rgba(239, 68, 68, 0.6))";
    } else if (this.id === "ZORO" && this.zoroKokutoMode) {
      ctx.filter = "brightness(1.1) saturate(1.2) drop-shadow(0 0 10px rgba(16, 185, 129, 0.75))";
    } else if (this.id === "BROOK" && this.hasRevived) {
      ctx.filter = "brightness(1.05) drop-shadow(0 0 12px rgba(165, 243, 252, 0.8))";
    } else if (this.id === "NAMI" && this.mirageActive) {
      ctx.globalAlpha = 0.38; // Semi-transparente por el espejismo
    }

    // 1. Dibujamos al personaje normal con sus paths vectoriales individuales
    if (this.id === "G5") {
      this.drawGear5(ctx, bodyYOffset, waveScale);
    } else if (this.id === "G4") {
      this.drawGear4(ctx, bodyYOffset, waveScale);
    } else if (this.id === "ZORO") {
      this.drawZoro(ctx, bodyYOffset, waveScale);
    } else if (this.id === "BUGGY") {
      this.drawBuggy(ctx, bodyYOffset, waveScale);
    } else if (this.id === "CHOPPER") {
      this.drawChopper(ctx, bodyYOffset, waveScale);
    } else if (this.id === "SANJI") {
      this.drawSanji(ctx, bodyYOffset, waveScale);
    } else if (this.id === "LUFFY") {
      this.drawLuffyBase(ctx, bodyYOffset, waveScale);
    } else if (this.id === "NAMI") {
      // Dibujar espejismo primero si está activo
      if (this.mirageActive) {
        ctx.save();
        ctx.globalAlpha = 0.15;
        ctx.translate(25, -5); // Clon desfasado
        this.drawNami(ctx, bodyYOffset, waveScale);
        ctx.restore();
      }
      this.drawNami(ctx, bodyYOffset, waveScale);
    } else if (this.id === "USOPP") {
      this.drawUsopp(ctx, bodyYOffset, waveScale);
    } else if (this.id === "ROBIN") {
      this.drawRobin(ctx, bodyYOffset, waveScale);
    } else if (this.id === "FRANKY") {
      this.drawFranky(ctx, bodyYOffset, waveScale);
    } else if (this.id === "BROOK") {
      this.drawBrook(ctx, bodyYOffset, waveScale);
    } else if (this.id === "JINBE") {
      this.drawJinbe(ctx, bodyYOffset, waveScale);
    } else if (this.id === "SECUAS") {
      this.drawSecuas(ctx, bodyYOffset, waveScale);
    } else if (this.id === "DEKU") {
      this.drawDeku(ctx, bodyYOffset, waveScale);
    } else if (this.id === "GOKU") {
      this.drawGoku(ctx, bodyYOffset, waveScale);
    } else if (this.id === "ASTA") {
      this.drawAsta(ctx, bodyYOffset, waveScale);
    } else if (this.id === "KORO") {
      this.drawKoro(ctx, bodyYOffset, waveScale);
    } else if (this.id === "ACE") {
      this.drawAce(ctx, bodyYOffset, waveScale);
    } else if (this.id === "SHANKS") {
      this.drawShanks(ctx, bodyYOffset, waveScale);
    } else if (this.id === "VADER") {
      this.drawVader(ctx, bodyYOffset, waveScale);
    } else if (this.id === "SCORPION") {
      this.drawScorpion(ctx, bodyYOffset, waveScale);
    } else if (this.id === "SUBZERO") {
      this.drawSubZero(ctx, bodyYOffset, waveScale);
    } else if (this.id === "REPTILE") {
      this.drawReptile(ctx, bodyYOffset, waveScale);
    } else if (this.id === "CYRAX") {
      this.drawCyrax(ctx, bodyYOffset, waveScale);
    } else if (this.id === "FLOYD") {
      this.drawFloyd(ctx, bodyYOffset, waveScale);
    } else if (this.id === "HINATA") {
      this.drawHinata(ctx, bodyYOffset, waveScale);
    } else if (this.id === "SHENRON") {
      this.drawShenron(ctx, bodyYOffset, waveScale);
    } else if (this.id === "SPIDERMAN") {
      this.drawSpiderman(ctx, bodyYOffset, waveScale);
    } else if (this.id === "JONESY") {
      this.drawJonesy(ctx, bodyYOffset, waveScale);
    }

    ctx.restore();

    // --- EFECTOS ADICIONALES VISUALES ---
    
    // Jinbe: Escudo de Agua
    if (this.id === "JINBE" && this.waterShieldActive) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.8)";
      ctx.lineWidth = 2.5;
      ctx.shadowColor = "rgba(14, 165, 233, 0.7)";
      ctx.shadowBlur = 18;
      
      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 75 + Math.sin(this.tick * 0.1) * 3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "rgba(14, 165, 233, 0.08)";
      ctx.fill();

      // Arcos que giran alrededor
      ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const angleOffset = (this.tick * 0.04 + i * (Math.PI * 2 / 3)) % (Math.PI * 2);
        ctx.beginPath();
        ctx.arc(0, -65 + bodyYOffset, 75, angleOffset, angleOffset + 1.2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Luffy Gear 5: Tambores de la Liberación (notas musicales animadas rebotando en el aire)
    if (this.id === "G5") {
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.font = "bold 13px sans-serif";
      ctx.shadowColor = "rgba(147, 51, 234, 0.6)";
      ctx.shadowBlur = 6;
      const notes = ["♪", "♫", "♬", "♩"];
      for (let i = 0; i < 3; i++) {
        const angle = (this.tick * 0.03 + i * 2) % (Math.PI * 2);
        const nx = Math.sin(angle) * 55;
        const ny = -135 + bodyYOffset + Math.cos(angle * 2) * 15;
        ctx.fillText(notes[i % notes.length], nx, ny);
      }
      ctx.restore();
    }

    // --- 3. DESTELLO DE OJO INTENSO ANIME DE ALTA DEFINICIÓN (Resplandor ocular de combate) ---
    const isAttacking = this.state === FighterState.HITTING_FAST || 
                        this.state === FighterState.HITTING_KICK || 
                        this.state === FighterState.HITTING_SPECIAL;
    const isG5 = this.id === "G5";
    const isZoro = this.id === "ZORO";
    const isSanji = this.id === "SANJI";
    const isG4 = this.id === "G4";
    const isLuffy = this.id === "LUFFY";
    const isSecuas = this.id === "SECUAS";

    if (isAttacking || this.energy >= 70) {
      ctx.save();
      const eyeY = -120 + bodyYOffset;
      // Ajuste leve de la coordenada X del ojo según el personaje para máxima precisión
      let eyeX = -3;
      if (isZoro) eyeX = -5; // Ojo derecho severo de Zoro
      else if (isSanji) eyeX = -4;
      else if (isG4) eyeX = -6;
      else if (isSecuas) eyeX = 0;
      else if (this.id === "VADER") eyeX = -5;
      else if (this.id === "SCORPION") eyeX = -4;
      else if (this.id === "SUBZERO") eyeX = -4;
      else if (this.id === "REPTILE") eyeX = -3;
      else if (this.id === "CYRAX") eyeX = -4;
      else if (this.id === "FLOYD") eyeX = -4;

      const primaryEyeColor = isG5 ? "rgba(255, 242, 128, 0.95)" : 
                              isZoro ? "rgba(46, 204, 113, 0.95)" : 
                              isSanji ? "rgba(250, 130, 20, 0.95)" : 
                              isG4 ? "rgba(255, 20, 50, 0.95)" : 
                              isSecuas ? "rgba(239, 68, 68, 0.95)" : 
                              isLuffy ? "rgba(245, 60, 60, 0.95)" : 
                              this.id === "VADER" ? "rgba(255, 10, 10, 0.98)" : 
                              this.id === "SCORPION" ? "rgba(251, 191, 36, 0.98)" : 
                              this.id === "SUBZERO" ? "rgba(34, 211, 238, 0.98)" : 
                              this.id === "REPTILE" ? "rgba(74, 222, 128, 0.98)" : 
                              this.id === "CYRAX" ? "rgba(239, 68, 68, 0.98)" : 
                              this.id === "FLOYD" ? "rgba(244, 114, 182, 0.98)" : "rgba(255, 255, 255, 0.95)";
                              
      ctx.shadowColor = primaryEyeColor;
      ctx.shadowBlur = 18 + Math.sin(this.tick * 0.25) * 6;
      
      // Estrella de 4 puntas vertical/horizontal para el destello realista
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(eyeX, eyeY - 9);
      ctx.quadraticCurveTo(eyeX, eyeY, eyeX + 8, eyeY);
      ctx.quadraticCurveTo(eyeX, eyeY, eyeX, eyeY + 9);
      ctx.quadraticCurveTo(eyeX, eyeY, eyeX - 8, eyeY);
      ctx.quadraticCurveTo(eyeX, eyeY, eyeX, eyeY - 9);
      ctx.closePath();
      ctx.fill();
      
      // Haz de luz horizontal rasgado del ojo
      ctx.strokeStyle = primaryEyeColor;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(eyeX - 18, eyeY);
      ctx.lineTo(eyeX + 18, eyeY);
      ctx.stroke();
      
      // Rayos orbitales de Haki emanando del ojo si es ataque cargado
      if (this.energy >= 95) {
        ctx.strokeStyle = primaryEyeColor;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        const startR = eyeX;
        const startY = eyeY;
        const pulseR = Math.sin(this.tick * 0.3) * 12;
        ctx.moveTo(startR, startY);
        ctx.quadraticCurveTo(startR - 6, startY - 12, startR - 18 + pulseR, startY - 18);
        ctx.moveTo(startR, startY);
        ctx.quadraticCurveTo(startR + 4, startY - 14, startR + 14 - pulseR, startY - 22);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  /**
   * Obtiene el color característico del aura del peleador.
   */
  public getAuraColor(): string {
    if (this.id === "G5") return "rgba(224, 242, 254, 0.85)";
    if (this.id === "G4") return "rgba(180, 0, 50, 0.75)";
    if (this.id === "ZORO") return "rgba(34, 197, 94, 0.75)";
    if (this.id === "BUGGY") return "rgba(168, 85, 247, 0.65)";
    if (this.id === "CHOPPER") return "rgba(244, 63, 94, 0.65)";
    if (this.id === "SANJI") return "rgba(249, 115, 22, 0.85)";
    if (this.id === "LUFFY") return "rgba(244, 63, 94, 0.65)";
    if (this.id === "NAMI") return "rgba(238, 130, 238, 0.75)";
    if (this.id === "USOPP") return "rgba(74, 222, 128, 0.75)";
    if (this.id === "ROBIN") return "rgba(236, 72, 153, 0.75)";
    if (this.id === "FRANKY") return "rgba(6, 182, 212, 0.75)";
    if (this.id === "BROOK") return "rgba(168, 85, 247, 0.75)";
    if (this.id === "JINBE") return "rgba(59, 130, 246, 0.75)";
    if (this.id === "SECUAS") return "rgba(220, 38, 38, 0.65)";
    if (this.id === "VADER") return "rgba(220, 38, 38, 0.85)";
    if (this.id === "SCORPION") return "rgba(249, 115, 22, 0.85)";
    if (this.id === "SUBZERO") return "rgba(6, 182, 212, 0.85)";
    if (this.id === "REPTILE") return "rgba(34, 197, 94, 0.80)";
    if (this.id === "CYRAX") return "rgba(234, 179, 8, 0.80)";
    if (this.id === "FLOYD") return "rgba(236, 72, 153, 0.85)";
    return "rgba(255, 255, 255, 0.5)";
  }

  /**
   * Genera el aura divina (blanca para G5, roja/negra para G4).
   */
  private drawAura(ctx: CanvasRenderingContext2D, bodyYOffset: number) {
    ctx.save();
    const pulse = Math.sin(this.tick * 0.1) * 85;

    if (this.id === "G5") {
      // Aura celestial de color blanco puro y hilos de electricidad dorados/blancos
      ctx.shadowColor = "rgba(255, 255, 255, 0.75)";
      ctx.shadowBlur = 40 + pulse * 0.2;
      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      
      ctx.beginPath();
      ctx.arc(0, -70 + bodyYOffset, 65 + pulse * 0.15, 0, Math.PI * 2);
      ctx.fill();

      if (Math.random() > 0.6) {
        ctx.strokeStyle = "rgba(255, 255, 200, 0.9)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 110;
        let ly = bodyYOffset - Math.random() * 150;
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + (Math.random() - 0.5) * 20, ly + 25);
        ctx.lineTo(lx - (Math.random() - 0.5) * 10, ly + 50);
        ctx.stroke();
      }
    } else if (this.id === "G4") {
      // Luffy G4: Aura de vapor rosa, gorda y temible, y rayos haki negros/rojos
      ctx.shadowColor = "rgba(180, 0, 50, 0.85)";
      ctx.shadowBlur = 25 + pulse * 0.25;
      ctx.fillStyle = "rgba(180, 0, 50, 0.05)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 75 + pulse * 0.12, 0, Math.PI * 2);
      ctx.fill();

      if (Math.random() > 0.5) {
        ctx.strokeStyle = "rgba(0, 0, 0, 1)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 120;
        let ly = bodyYOffset - Math.random() * 140;
        ctx.moveTo(lx, ly);
        ctx.quadraticCurveTo(lx + (Math.random() - 0.5) * 40, ly + 20, lx + (Math.random() - 0.5) * 20, ly + 65);
        ctx.stroke();
        
        ctx.strokeStyle = "rgba(255, 20, 20, 0.85)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    } else if (this.id === "ZORO") {
      // Zoro: Aura espiritual verde de espadachín (estilo Asura/Haki de armamento verde selvático)
      ctx.shadowColor = "rgba(40, 255, 120, 0.7)";
      ctx.shadowBlur = 30 + pulse * 0.2;
      ctx.fillStyle = "rgba(15, 80, 40, 0.04)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 60 + pulse * 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Cortes espirituales verdes que flotan hacia arriba rápida y afiladamente
      if (Math.random() > 0.4) {
        ctx.strokeStyle = "rgba(100, 255, 170, 0.8)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 90;
        let ly = bodyYOffset - Math.random() * 130;
        ctx.moveTo(lx - 15, ly);
        ctx.lineTo(lx + 15, ly - 20);
        ctx.stroke();
      }
    } else if (this.id === "BUGGY") {
      // Buggy: Aura de payaso cómica y festivalera (puntos flotantes de confeti rojo, amarillo, azul)
      ctx.shadowColor = "rgba(255, 100, 150, 0.55)";
      ctx.shadowBlur = 18 + pulse * 0.15;
      ctx.fillStyle = "rgba(255, 255, 255, 0.02)";

      ctx.beginPath();
      ctx.arc(0, -70 + bodyYOffset, 65 + pulse * 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Dibujar pequeñas estrellas y confetis cómicos de colores
      ctx.fillStyle = `hsl(${Math.sin(this.tick * 0.1) * 360}, 90%, 65%)`;
      for (let i = 0; i < 3; i++) {
        const offsetAngle = (this.tick * 0.03 + i * (Math.PI * 2 / 3)) % (Math.PI * 2);
        const radiusDist = 52 + Math.sin(this.tick * 0.1 + i) * 10;
        const cx = Math.cos(offsetAngle) * radiusDist;
        const cy = Math.sin(offsetAngle) * radiusDist - 70 + bodyYOffset;
        ctx.beginPath();
        ctx.arc(cx, cy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.id === "CHOPPER") {
      // Chopper: Aura de ventisca de nieve suave y pétalos de flor de cerezo (Sakura rosa)
      ctx.shadowColor = "rgba(255, 180, 210, 0.85)";
      ctx.shadowBlur = 25 + pulse * 0.2;
      ctx.fillStyle = "rgba(255, 192, 203, 0.05)";

      ctx.beginPath();
      ctx.arc(0, -45 + bodyYOffset, 45 + pulse * 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Pétalos de flor flotando (sakura y nieve de Hiriluk)
      ctx.fillStyle = "#ffb6c1"; // Rosa sakura
      if (Math.random() > 0.4) {
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 75;
        let ly = bodyYOffset - Math.random() * 95;
        ctx.ellipse(lx, ly, 4, 2, Math.PI / 4 + Math.sin(this.tick * 0.05), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.id === "SANJI") {
      // Sanji: Aura de fuego candente Diable Jambe
      ctx.shadowColor = "rgba(255, 69, 0, 0.85)";
      ctx.shadowBlur = 20 + pulse * 0.15;
      ctx.fillStyle = "rgba(255, 140, 0, 0.04)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 55 + pulse * 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Destellos/Chispas de fuego flotantes
      if (Math.random() > 0.3) {
        ctx.fillStyle = Math.random() > 0.5 ? "#effd00" : "#ff4500";
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 50;
        let ly = bodyYOffset - Math.random() * 70;
        ctx.arc(lx, ly, 1.5 + Math.random() * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.id === "LUFFY") {
      // Luffy Base Gear Second: Vapor rosa claro y resplandor veloz
      ctx.shadowColor = "rgba(244, 63, 94, 0.65)";
      ctx.shadowBlur = 22 + pulse * 0.18;
      ctx.fillStyle = "rgba(244, 63, 94, 0.05)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 60 + pulse * 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Nubes de vapor rosa pequeñas flotantes
      if (Math.random() > 0.5) {
        ctx.fillStyle = "rgba(255, 220, 235, 0.55)";
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 60;
        let ly = bodyYOffset - 30 - Math.random() * 85;
        ctx.arc(lx, ly, 5 + Math.random() * 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.id === "NAMI") {
      // Nami: Clima-Tact Tormenta / Nubes de Trueno
      ctx.shadowColor = "rgba(168, 85, 247, 0.8)";
      ctx.shadowBlur = 22 + pulse * 0.2;
      ctx.fillStyle = "rgba(147, 51, 234, 0.04)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 60 + pulse * 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Rayos amarillos rápidos zig-zag
      if (Math.random() > 0.6) {
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 60;
        let ly = bodyYOffset - Math.random() * 120;
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + 8, ly + 12);
        ctx.lineTo(lx - 4, ly + 18);
        ctx.lineTo(lx + 10, ly + 30);
        ctx.stroke();
      }
    } else if (this.id === "USOPP") {
      // Usopp: Pop Green boscoso / Polvo de estrellas
      ctx.shadowColor = "rgba(34, 197, 94, 0.75)";
      ctx.shadowBlur = 20 + pulse * 0.15;
      ctx.fillStyle = "rgba(34, 197, 94, 0.04)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 55 + pulse * 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Hojas verdes flotantes
      if (Math.random() > 0.5) {
        ctx.fillStyle = "#22c55e";
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 55;
        let ly = bodyYOffset - Math.random() * 100;
        ctx.ellipse(lx, ly, 4, 2, Math.PI / 6 + Math.sin(this.tick * 0.1), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.id === "ROBIN") {
      // Robin: Pétalos de flor de cerezo (Hana Hana) en espiral
      ctx.shadowColor = "rgba(236, 72, 153, 0.85)";
      ctx.shadowBlur = 25 + pulse * 0.2;
      ctx.fillStyle = "rgba(236, 72, 153, 0.04)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 60 + pulse * 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Pétalos rosa volando en espiral
      if (Math.random() > 0.3) {
        ctx.fillStyle = "#f472b6";
        ctx.beginPath();
        let lx = Math.sin(this.tick * 0.05 + Math.random()) * 40;
        let ly = bodyYOffset - Math.random() * 110;
        ctx.ellipse(lx, ly, 5, 2.5, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.id === "FRANKY") {
      // Franky: Aura cibernética azul cola / burbujas de refresco
      ctx.shadowColor = "rgba(6, 182, 212, 0.8)";
      ctx.shadowBlur = 24 + pulse * 0.18;
      ctx.fillStyle = "rgba(6, 182, 212, 0.04)";

      ctx.beginPath();
      ctx.arc(0, -75 + bodyYOffset, 65 + pulse * 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Burbujas doradas de Cola-Fizz flotando hacia arriba
      if (Math.random() > 0.4) {
        ctx.strokeStyle = "rgba(251, 191, 36, 0.8)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 70;
        let ly = bodyYOffset - 30 - Math.random() * 90;
        ctx.arc(lx, ly, 2 + Math.random() * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (this.id === "BROOK") {
      // Brook: Frío polar de la tumba (Soul Solid / Ventisca espectral)
      ctx.shadowColor = "rgba(165, 243, 252, 0.85)";
      ctx.shadowBlur = 26 + pulse * 0.22;
      ctx.fillStyle = "rgba(165, 243, 252, 0.04)";

      ctx.beginPath();
      ctx.arc(0, -70 + bodyYOffset, 65 + pulse * 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Fragmentos de hielo cristalinos flotantes
      if (Math.random() > 0.4) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.6)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 60;
        let ly = bodyYOffset - Math.random() * 130;
        ctx.moveTo(lx, ly - 5);
        ctx.lineTo(lx + 4, ly);
        ctx.lineTo(lx, ly + 5);
        ctx.lineTo(lx - 4, ly);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (this.id === "JINBE") {
      // Jinbe: Corriente marina de Gyojin Karate (Chorros de agua giratorios)
      ctx.shadowColor = "rgba(59, 130, 246, 0.85)";
      ctx.shadowBlur = 28 + pulse * 0.2;
      ctx.fillStyle = "rgba(59, 130, 246, 0.05)";

      ctx.beginPath();
      ctx.arc(0, -70 + bodyYOffset, 70 + pulse * 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Gotas/burbujas de agua pura que rotan
      if (Math.random() > 0.3) {
        ctx.fillStyle = "rgba(191, 219, 254, 0.85)";
        ctx.beginPath();
        const angle = (this.tick * 0.04 + Math.random() * 6) % (Math.PI * 2);
        const radius = 55 + Math.random() * 15;
        const lx = Math.cos(angle) * radius;
        const ly = Math.sin(angle) * radius - 70 + bodyYOffset;
        ctx.arc(lx, ly, 2.5 + Math.random() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.id === "SECUAS") {
      // Secuas: Aura pirata de humo rojo y chispas de pólvora
      ctx.shadowColor = "rgba(220, 38, 38, 0.7)";
      ctx.shadowBlur = 15 + pulse * 0.15;
      ctx.fillStyle = "rgba(220, 38, 38, 0.05)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 55 + pulse * 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Chispas de pólvora flotantes
      if (Math.random() > 0.4) {
        ctx.fillStyle = Math.random() > 0.5 ? "#f59e0b" : "#dc2626";
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 55;
        let ly = bodyYOffset - Math.random() * 80;
        ctx.arc(lx, ly, 1 + Math.random() * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.id === "DEKU") {
      // Deku: One For All 100% Aura verde eléctrica
      ctx.shadowColor = "rgba(16, 185, 129, 0.85)";
      ctx.shadowBlur = 25 + pulse * 0.2;
      ctx.fillStyle = "rgba(16, 185, 129, 0.05)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 60 + pulse * 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Rayitos de energía verdes
      if (Math.random() > 0.4) {
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 60;
        let ly = bodyYOffset - Math.random() * 120;
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + 6, ly + 10);
        ctx.lineTo(lx - 4, ly + 15);
        ctx.lineTo(lx + 8, ly + 25);
        ctx.stroke();
      }
    } else if (this.id === "GOKU") {
      // Goku: Aura de ki dorada súper saiyajin flamante
      ctx.shadowColor = "rgba(245, 158, 11, 0.9)";
      ctx.shadowBlur = 32 + pulse * 0.25;
      ctx.fillStyle = "rgba(245, 158, 11, 0.06)";

      ctx.beginPath();
      ctx.arc(0, -70 + bodyYOffset, 65 + pulse * 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Flamas de Ki doradas subiendo
      if (Math.random() > 0.3) {
        ctx.fillStyle = "rgba(253, 224, 71, 0.8)";
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 55;
        let ly = bodyYOffset - Math.random() * 130;
        ctx.arc(lx, ly, 2 + Math.random() * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.id === "ASTA") {
      // Asta: Aura de antimagia negra y escarlata siniestra
      ctx.shadowColor = "rgba(0, 0, 0, 0.95)";
      ctx.shadowBlur = 24 + pulse * 0.18;
      ctx.fillStyle = "rgba(0, 0, 0, 0.08)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 60 + pulse * 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Chispas rojas y cenizas de antimagia flotando
      if (Math.random() > 0.4) {
        ctx.fillStyle = Math.random() > 0.5 ? "#ef4444" : "#1e1b4b";
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 60;
        let ly = bodyYOffset - Math.random() * 100;
        ctx.fillRect(lx, ly, 3 + Math.random() * 4, 3 + Math.random() * 4);
      }
    } else if (this.id === "KORO") {
      // Koro-sensei: Resplandor amarillo de velocidad Mach 20
      ctx.shadowColor = "rgba(234, 179, 8, 0.8)";
      ctx.shadowBlur = 26 + pulse * 0.2;
      ctx.fillStyle = "rgba(234, 179, 8, 0.05)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 60 + pulse * 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Ondas circulares de choque de velocidad flotantes
      if (Math.random() > 0.5) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 70;
        let ly = bodyYOffset - Math.random() * 110;
        ctx.arc(lx, ly, 5 + Math.random() * 8, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (this.id === "VADER") {
      // Darth Vader: Aura de Fuerza Oscura de color rojo intenso y filamentos negros siniestros
      ctx.shadowColor = "rgba(239, 68, 68, 0.95)";
      ctx.shadowBlur = 30 + pulse * 0.22;
      ctx.fillStyle = "rgba(10, 0, 0, 0.12)";

      ctx.beginPath();
      ctx.arc(0, -70 + bodyYOffset, 68 + pulse * 0.14, 0, Math.PI * 2);
      ctx.fill();

      // Hilos de rayos de Fuerza Oscura negros/rojos
      if (Math.random() > 0.35) {
        ctx.strokeStyle = Math.random() > 0.4 ? "#000000" : "#ff1a40";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 65;
        let ly = bodyYOffset - Math.random() * 125;
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + (Math.random() - 0.5) * 20, ly - 15);
        ctx.lineTo(lx + (Math.random() - 0.5) * 20, ly - 30);
        ctx.stroke();
      }
    } else if (this.id === "SCORPION") {
      // Scorpion: Aura de llamas infernales del Netherrealm
      ctx.shadowColor = "rgba(249, 115, 22, 0.95)";
      ctx.shadowBlur = 32 + pulse * 0.25;
      ctx.fillStyle = "rgba(249, 115, 22, 0.10)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 62 + pulse * 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Chispas ardientes elevándose
      if (Math.random() > 0.3) {
        ctx.fillStyle = Math.random() > 0.5 ? "#f97316" : "#facc15";
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 55;
        let ly = bodyYOffset - Math.random() * 130;
        ctx.arc(lx, ly, 3 + Math.random() * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.id === "SUBZERO") {
      // Sub-Zero: Aura criomántica glacial, escarcha celeste/azul
      ctx.shadowColor = "rgba(34, 211, 238, 0.95)";
      ctx.shadowBlur = 28 + pulse * 0.22;
      ctx.fillStyle = "rgba(34, 211, 238, 0.08)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 62 + pulse * 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Copos de nieve / cristales de hielo flotantes
      if (Math.random() > 0.3) {
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "rgba(6, 182, 212, 0.8)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 60;
        let ly = bodyYOffset - Math.random() * 125;
        ctx.arc(lx, ly, 2.5 + Math.random() * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (this.id === "REPTILE") {
      // Reptile: Fumosidad ácida verde tóxica
      ctx.shadowColor = "rgba(34, 197, 94, 0.90)";
      ctx.shadowBlur = 26 + pulse * 0.18;
      ctx.fillStyle = "rgba(34, 197, 94, 0.06)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 60 + pulse * 0.10, 0, Math.PI * 2);
      ctx.fill();

      // Burbujas ácidas flotantes
      if (Math.random() > 0.4) {
        ctx.strokeStyle = "rgba(22, 163, 74, 0.85)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 55;
        let ly = bodyYOffset - Math.random() * 115;
        ctx.arc(lx, ly, 3 + Math.random() * 5, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (this.id === "CYRAX") {
      // Cyrax: Descargas de energía cibernética LK-4D4
      ctx.shadowColor = "rgba(234, 179, 8, 0.90)";
      ctx.shadowBlur = 28 + pulse * 0.20;
      ctx.fillStyle = "rgba(234, 179, 8, 0.06)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 60 + pulse * 0.12, 0, Math.PI * 2);
      ctx.fill();

      // Chispas de alta tecnología o píxeles cibernéticos
      if (Math.random() > 0.35) {
        ctx.fillStyle = Math.random() > 0.5 ? "#fbbf24" : "#ca8a04";
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 60;
        let ly = bodyYOffset - Math.random() * 120;
        ctx.fillRect(lx, ly, 4, 4);
      }
    } else if (this.id === "FLOYD") {
      // Floyd: Aura brillante de plasma rosa y prisma neón
      ctx.shadowColor = "rgba(236, 72, 153, 0.95)";
      ctx.shadowBlur = 30 + pulse * 0.25;
      ctx.fillStyle = "rgba(236, 72, 153, 0.08)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 62 + pulse * 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Destellos prismáticos y cristales de energía rosa neón
      if (Math.random() > 0.3) {
        ctx.fillStyle = Math.random() > 0.5 ? "#f472b6" : "#f0abfc";
        ctx.shadowColor = "#ec4899";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 58;
        let ly = bodyYOffset - Math.random() * 125;
        const size = 3 + Math.random() * 4;
        // Forma de diamante/cristal prismático
        ctx.moveTo(lx, ly - size);
        ctx.lineTo(lx + size, ly);
        ctx.lineTo(lx, ly + size);
        ctx.lineTo(lx - size, ly);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    } else if (this.id === "HINATA") {
      // Hinati: Aura volcánica del Cuervo Karasno (Naranja brillante + Plumas de Cuervo)
      ctx.shadowColor = "rgba(249, 115, 22, 0.90)";
      ctx.shadowBlur = 28 + pulse * 0.20;
      ctx.fillStyle = "rgba(249, 115, 22, 0.08)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 58 + pulse * 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Plumas de cuervo negras/naranjas flotantes
      if (Math.random() > 0.35) {
        ctx.fillStyle = Math.random() > 0.5 ? "#ea580c" : "#18181b";
        ctx.beginPath();
        let lx = (Math.random() - 0.5) * 55;
        let ly = bodyYOffset - Math.random() * 120;
        // Dibujar silueta de pluma pequeña
        ctx.ellipse(lx, ly, 2, 5, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.id === "SHENRON") {
      // Shenlon: Aura Esmeralda del Dragón Divino y Esferas Místicas en Órbita
      ctx.shadowColor = "rgba(16, 185, 129, 0.95)";
      ctx.shadowBlur = 32 + pulse * 0.25;
      ctx.fillStyle = "rgba(16, 185, 129, 0.12)";

      ctx.beginPath();
      ctx.arc(0, -75 + bodyYOffset, 68 + pulse * 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Las 7 Esferas del Dragón orbitando mágica y dinámicamente
      const time = this.tick * 0.04;
      const orbitRadiusX = 55;
      const orbitRadiusY = 32;

      for (let i = 0; i < 7; i++) {
        const angle = time + (i * Math.PI * 2) / 7;
        const dbX = Math.cos(angle) * orbitRadiusX;
        const dbY = -75 + bodyYOffset + Math.sin(angle) * orbitRadiusY;

        ctx.save();
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 12;
        // Esfera ámbar/dorada translúcida
        const grad = ctx.createRadialGradient(dbX - 2, dbY - 2, 1, dbX, dbY, 7);
        grad.addColorStop(0, "#fef08a");
        grad.addColorStop(0.6, "#f59e0b");
        grad.addColorStop(1, "#d97706");
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.arc(dbX, dbY, 7, 0, Math.PI * 2);
        ctx.fill();

        // Estrellas rojas dentro de la esfera
        ctx.fillStyle = "#dc2626";
        const starsCount = i + 1;
        for (let s = 0; s < starsCount; s++) {
          const sAngle = (s * Math.PI * 2) / starsCount;
          const sRad = starsCount > 1 ? 2.5 : 0;
          const sx = dbX + Math.cos(sAngle) * sRad;
          const sy = dbY + Math.sin(sAngle) * sRad;
          ctx.beginPath();
          ctx.arc(sx, sy, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    } else if (this.id === "SPIDERMAN") {
      // Spiderman: Sentido Arácnido (Líneas de Advertencia Vibrantes Rojas y Amarillas)
      ctx.shadowColor = "rgba(239, 68, 68, 0.95)";
      ctx.shadowBlur = 24 + pulse * 0.2;
      ctx.fillStyle = "rgba(239, 68, 68, 0.08)";

      ctx.beginPath();
      ctx.arc(0, -65 + bodyYOffset, 55 + pulse * 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Rayos/Lineas del Sentido Arácnido sobre la cabeza
      ctx.strokeStyle = (this.tick % 6 > 3) ? "#facc15" : "#ef4444";
      ctx.lineWidth = 2.2;
      const headCenterY = -110 + bodyYOffset;

      for (let a = -3; a <= 3; a++) {
        const radAngle = (a * Math.PI) / 10 - Math.PI / 2;
        const startR = 18;
        const endR = 32 + (Math.sin(this.tick * 0.3 + a) * 6);
        ctx.beginPath();
        ctx.moveTo(Math.cos(radAngle) * startR, headCenterY + Math.sin(radAngle) * startR);
        ctx.lineTo(Math.cos(radAngle) * endR, headCenterY + Math.sin(radAngle) * endR);
        ctx.stroke();
      }
    } else if (this.id === "JONESY") {
      // Jonesy: Escudo de Poción Azul (Shield 100) y Destellos de Victoria Royale / Tormenta Fortnite
      ctx.shadowColor = "rgba(14, 165, 233, 0.95)";
      ctx.shadowBlur = 25 + pulse * 0.2;
      ctx.fillStyle = "rgba(14, 165, 233, 0.12)";

      ctx.beginPath();
      ctx.arc(0, -68 + bodyYOffset, 56 + pulse * 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Anillo de Escudo Táctico de Poción Azul
      ctx.strokeStyle = (this.tick % 8 > 4) ? "#38bdf8" : "#0284c7";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -68 + bodyYOffset, 60 + pulse * 0.1, 0, Math.PI * 2);
      ctx.stroke();

      // Destellos dorados Victory Royale sobre la cabeza
      const time = this.tick * 0.05;
      for (let p = 0; p < 4; p++) {
        const starAngle = time + (p * Math.PI) / 2;
        const sx = Math.cos(starAngle) * 35;
        const sy = -125 + bodyYOffset + Math.sin(starAngle) * 8;
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  /**
   * DIBUJA DE FORMA VECTORIAL A LUFFY GEAR 5 (BLANCO EN SU TOTALIDAD).
   */
  private drawGear5(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    // Colores base de Luffy G5 (todo es blanco nítido, dorado, grisáceo suave, sandalias pálidas)
    const cWhite = "#ffffff";
    const cSkin = "#fff2ec"; // Piel pálida luminosa con tono anime
    const cGold = "#ffe468"; // Faja dorada luminosa
    const cShadow = "#d3d7e5"; // Sombras suaves de animación
    const cEyeGold = "#ffd700";

    // 1. PIERNAS CON SANDALIAS ZORI
    ctx.lineWidth = 14;
    ctx.lineCap = "round";

    // Función auxiliar para dibujar pierna con espinilla/detalles
    const drawLegG5 = (startX: number, endX: number, kneeY: number, legYOffset: number) => {
      ctx.save();
      ctx.strokeStyle = cWhite;
      ctx.beginPath();
      ctx.moveTo(startX, -35 + bodyYOffset);
      ctx.quadraticCurveTo(startX + (endX - startX) * 0.5, kneeY + legYOffset, endX, 0);
      ctx.stroke();

      // Sombras de rodilla
      ctx.strokeStyle = cShadow;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(startX + (endX - startX) * 0.4, kneeY + legYOffset - 8);
      ctx.lineTo(startX + (endX - startX) * 0.6, kneeY + legYOffset);
      ctx.stroke();

      // Sandalias de paja ZORI de Luffy
      ctx.fillStyle = "#dfc599"; // Base de paja tejida
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#654321"; // Bordes de suela
      ctx.beginPath();
      ctx.ellipse(endX, 3, 15, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Correas negras del dedo del pie en 'V'
      ctx.strokeStyle = "#1a1a1a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(endX - 7, 0);
      ctx.lineTo(endX, -2);
      ctx.lineTo(endX + 7, 0);
      ctx.stroke();
      ctx.restore();
    };

    // Pierna Izquierda trasera
    const legXLeftEnd = this.state === FighterState.JUMPING ? -35 : -28;
    const legYLeftKnee = this.state === FighterState.JUMPING ? -15 : -10;
    drawLegG5(-20, legXLeftEnd, legYLeftKnee, bodyYOffset * 0.5);

    // Pierna Derecha delantera
    const legXRightEnd = this.state === FighterState.JUMPING ? 30 : 22;
    const legYRightKnee = this.state === FighterState.JUMPING ? -10 : -10;
    drawLegG5(15, legXRightEnd, legYRightKnee, bodyYOffset * 0.5);

    // Pantalones cortos blancos detallados con pliegues
    ctx.save();
    ctx.fillStyle = cWhite;
    ctx.strokeStyle = cShadow;
    ctx.lineWidth = 2;
    
    // Pata pantalón izquierda
    ctx.beginPath();
    ctx.arc(-16, -30 + bodyYOffset, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Pliegue
    ctx.beginPath();
    ctx.moveTo(-25, -28 + bodyYOffset);
    ctx.quadraticCurveTo(-16, -24 + bodyYOffset, -8, -32 + bodyYOffset);
    ctx.stroke();

    // Pata pantalón derecha
    ctx.beginPath();
    ctx.arc(12, -30 + bodyYOffset, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Pliegue
    ctx.beginPath();
    ctx.moveTo(4, -32 + bodyYOffset);
    ctx.quadraticCurveTo(12, -24 + bodyYOffset, 20, -28 + bodyYOffset);
    ctx.stroke();
    ctx.restore();

    // 2. TORSO / CUBIERTO DE MÚSCULOS DEFINIDOS (Delgado pero muy fibrado)
    ctx.save();
    // Torso con un sutil gradiente del pecho para profundidad de anime
    const torsoGrad = ctx.createLinearGradient(0, -95 + bodyYOffset, 0, -35 + bodyYOffset);
    torsoGrad.addColorStop(0, cSkin);
    torsoGrad.addColorStop(1, "#ffebe2");
    
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.ellipse(0, -65 + bodyYOffset, 22 * waveScale, 32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Líneas de Definición Muscular (Pectorales marcados, abdominales/six-pack estilizados)
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(211,215,229,0.9)";
    ctx.beginPath();
    
    // Pectoral izquierdo y derecho
    ctx.moveTo(-18, -75 + bodyYOffset);
    ctx.quadraticCurveTo(-10, -70 + bodyYOffset, 0, -72 + bodyYOffset);
    ctx.quadraticCurveTo(10, -70 + bodyYOffset, 18, -75 + bodyYOffset);
    // Esternón
    ctx.moveTo(0, -85 + bodyYOffset);
    ctx.lineTo(0, -50 + bodyYOffset);
    ctx.stroke();

    // Abdominales / Core
    ctx.strokeStyle = "rgba(211,215,229,0.7)";
    ctx.beginPath();
    // Fila superior abd
    ctx.moveTo(-10, -66 + bodyYOffset);
    ctx.lineTo(10, -66 + bodyYOffset);
    // Fila media abd
    ctx.moveTo(-8, -58 + bodyYOffset);
    ctx.lineTo(8, -58 + bodyYOffset);
    // Fila inferior abd
    ctx.moveTo(-6, -50 + bodyYOffset);
    ctx.lineTo(6, -50 + bodyYOffset);
    ctx.stroke();

    // LA FAMOSA CICATRIZ EN X DE LUFFY (Rosada pastel en G5, pero orgullosa en su pecho)
    ctx.strokeStyle = "rgba(235, 150, 165, 0.75)";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    // Diagonal 1
    ctx.moveTo(-14, -84 + bodyYOffset);
    ctx.lineTo(12, -64 + bodyYOffset);
    // Diagonal 2
    ctx.moveTo(14, -84 + bodyYOffset);
    ctx.lineTo(-12, -64 + bodyYOffset);
    ctx.stroke();
    // Bordeado suave
    ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Chaqueta del capitán (Blanca, desabrochada ondeando hacia los lados)
    ctx.save();
    ctx.fillStyle = cWhite;
    ctx.strokeStyle = cShadow;
    ctx.lineWidth = 2.5;

    // Lado izquierdo ondeando
    ctx.beginPath();
    ctx.moveTo(-18, -85 + bodyYOffset);
    ctx.bezierCurveTo(-38, -80 + bodyYOffset, -45, -55 + bodyYOffset, -30, -45 + bodyYOffset);
    ctx.bezierCurveTo(-22, -45 + bodyYOffset, -18, -55 + bodyYOffset, -10, -60 + bodyYOffset);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lado derecho ondeando
    ctx.beginPath();
    ctx.moveTo(18, -85 + bodyYOffset);
    ctx.bezierCurveTo(38, -80 + bodyYOffset, 45, -55 + bodyYOffset, 30, -45 + bodyYOffset);
    ctx.bezierCurveTo(22, -45 + bodyYOffset, 18, -55 + bodyYOffset, 10, -60 + bodyYOffset);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Faja amarilla/dorada anudada a la cintura con pliegues colgantes
    ctx.save();
    ctx.fillStyle = cGold;
    ctx.strokeStyle = "#cca400";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -42 + bodyYOffset, 19, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Extremos de la cinta de la faja flotando detrás
    ctx.beginPath();
    ctx.moveTo(-10, -40 + bodyYOffset);
    ctx.quadraticCurveTo(-25, -28 + bodyYOffset, -20, -15 + bodyYOffset);
    ctx.lineTo(-12, -20 + bodyYOffset);
    ctx.quadraticCurveTo(-15, -34 + bodyYOffset, -4, -38 + bodyYOffset);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // EL EMBLEMÁTICO SOMBRERO DE PAJA COLGADO EN LA ESPALDA
    ctx.save();
    ctx.fillStyle = "#dfb56b"; // Color paja clásica de Luffy
    ctx.strokeStyle = "#a37a2f";
    ctx.lineWidth = 2;
    // Dibujado detrás del hombro izquierdo
    const hatX = -25;
    const hatY = -70 + bodyYOffset;
    ctx.beginPath();
    ctx.arc(hatX, hatY, 20, 0, Math.PI * 2); // Ala del sombrero
    ctx.fill();
    ctx.stroke();
    
    // Copa del sombrero rota
    ctx.fillStyle = "#c59a53";
    ctx.beginPath();
    ctx.arc(hatX, hatY, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Banda roja del sombrero
    ctx.fillStyle = "#de3535";
    ctx.beginPath();
    ctx.arc(hatX, hatY, 11, -Math.PI * 0.1, Math.PI * 0.9);
    ctx.fill();
    ctx.restore();

    // 3. BRAZO TRASERO (Izquierdo) / ATAQUE KICK GIGANT STAMP
    if (this.state === FighterState.HITTING_KICK) {
      ctx.save();
      ctx.lineWidth = 26; // MEGA PIERNA DE GOMA EXPANDIDA
      ctx.strokeStyle = cWhite;
      ctx.shadowColor = "#e0f0ff";
      ctx.shadowBlur = 15;
      
      ctx.beginPath();
      ctx.moveTo(15, -45 + bodyYOffset);
      ctx.quadraticCurveTo(60, -35 + bodyYOffset, 130, -32 + bodyYOffset);
      ctx.stroke();
      
      // Sombra de musculación de la pierna inflada
      ctx.strokeStyle = cShadow;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(35, -42 + bodyYOffset);
      ctx.quadraticCurveTo(70, -35 + bodyYOffset, 105, -34 + bodyYOffset);
      ctx.stroke();
      
      // El pie gigante blanco e inflado de Nika
      ctx.fillStyle = cSkin;
      ctx.strokeStyle = cWhite;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(135, -32 + bodyYOffset, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Dibujar 5 dedos gigantes y redondos para el pie cómico
      ctx.fillStyle = cSkin;
      ctx.strokeStyle = cWhite;
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        const angle = -Math.PI/3 + (i * 0.25);
        const dx = 135 + Math.cos(angle) * 36;
        const dy = -32 + bodyYOffset + Math.sin(angle) * 36;
        ctx.beginPath();
        ctx.arc(dx, dy, 10 - i * 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Detalle de espirales místicas de Nika dorada en la planta del pie gigante
      ctx.strokeStyle = cGold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(135, -32 + bodyYOffset, 18, 0, Math.PI, true);
      ctx.stroke();

      ctx.restore();
    } else {
      // Dibujar brazo izquierdo normal relajado
      ctx.save();
      ctx.lineWidth = 11;
      ctx.strokeStyle = cWhite;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(-18, -80 + bodyYOffset);
      ctx.quadraticCurveTo(-45, -50 + bodyYOffset, -32, -30 + bodyYOffset);
      ctx.stroke();

      // Mano izquierda graciosa (abierta con dedos separados)
      ctx.fillStyle = cSkin;
      ctx.strokeStyle = cWhite;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-32, -30 + bodyYOffset, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Dedos graciosos
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(-35 - i * 3, -30 + bodyYOffset - i * 2, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. BRAZO DELANTERO (Derecho)
    if (this.state === FighterState.HITTING_FAST) {
      // ATAQUE RÁPIDO: ¡Gomu Gomu no Pistol que se estira con espirales cómicos!
      ctx.save();
      ctx.lineWidth = 12;
      ctx.strokeStyle = cWhite;
      ctx.shadowColor = "#e6f8ff";
      ctx.shadowBlur = 20;

      ctx.beginPath();
      ctx.moveTo(16, -75 + bodyYOffset);
      
      const startX = 16;
      const targetX = startX + this.punchStretch;
      const midY = -75 + bodyYOffset;
      
      ctx.lineTo(targetX, midY); // Brazote de goma extendido
      ctx.stroke();

      // Dibujar hilos de viento arremolinados de goma rodeando el brazo
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.lineWidth = 3;
      for (let sx = startX + 20; sx < targetX - 10; sx += 35) {
        ctx.beginPath();
        ctx.arc(sx, midY, 15, -Math.PI * 0.6, Math.PI * 0.6);
        ctx.stroke();
      }

      // Puño en el extremo del estiramiento con nudillos delineados
      ctx.fillStyle = cSkin;
      ctx.strokeStyle = cWhite;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(targetX, midY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Dedos del puño cerrado anime
      ctx.fillStyle = cSkin;
      ctx.strokeStyle = cShadow;
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(targetX - 2 + i * 2, midY - 12 + i * 8, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Espirales de viento comiqueras gigantes de impacto
      ctx.strokeStyle = "rgba(255,255,180,0.95)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(targetX, midY, 28, -Math.PI / 1.5, Math.PI / 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(targetX - 8, midY, 36, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.restore();
    } else if (this.state === FighterState.HITTING_SPECIAL) {
      // ATAQUE ESPECIAL: ¡Lanza Lightning Bolt de fondo celestial!
      ctx.save();
      ctx.lineWidth = 11;
      ctx.strokeStyle = cWhite;
      ctx.beginPath();
      ctx.moveTo(16, -75 + bodyYOffset);
      ctx.quadraticCurveTo(24, -100 + bodyYOffset, 25, -130 + bodyYOffset); // Sostiene arriba
      ctx.stroke();

      // Rayo gigante divino de Zeus de fondo (Estilo Lightning de Joy Boy)
      ctx.strokeStyle = "#ffffff";
      ctx.shadowColor = "#3bf1ff";
      ctx.shadowBlur = 35;
      ctx.lineWidth = 11;
      ctx.lineJoin = "miter";
      ctx.beginPath();
      ctx.moveTo(25, -290);
      ctx.lineTo(15, -190 + bodyYOffset);
      ctx.lineTo(46, -150 + bodyYOffset);
      ctx.lineTo(25, -100 + bodyYOffset);
      ctx.lineTo(65, -95 + bodyYOffset);
      ctx.lineTo(230, 80); // Impacta hacia el frente/suelo
      ctx.stroke();

      // Borde de luz celestial
      ctx.strokeStyle = "#eefbff";
      ctx.lineWidth = 4;
      ctx.stroke();

      // Destellos estrellados de rayos de impacto de Luffy G5
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      const strikeX = 180;
      const strikeY = 40;
      ctx.arc(strikeX, strikeY, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    } else if (this.state === FighterState.BLOCKING) {
      // Bloqueo cómico: ¡GOMU GOMU NO BALLOON! Se infla como un globo gigante brillante
      ctx.save();
      const balloonRadius = 45;
      const balloonX = 10;
      const balloonY = -60 + bodyYOffset;

      // Gradiente radial para que el globo de goma se vea inflado en 3D
      const ballGrad = ctx.createRadialGradient(balloonX - 10, balloonY - 10, 5, balloonX, balloonY, balloonRadius);
      ballGrad.addColorStop(0, "#ffffff");
      ballGrad.addColorStop(0.7, "#f5f7fc");
      ballGrad.addColorStop(1, "#dde2f0");

      ctx.fillStyle = ballGrad;
      ctx.strokeStyle = cGold;
      ctx.lineWidth = 5;
      ctx.shadowColor = "rgba(255,255,255,0.7)";
      ctx.shadowBlur = 20;

      ctx.beginPath();
      ctx.arc(balloonX, balloonY, balloonRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cara aplastada y cómica en el medio del globo inflado
      ctx.fillStyle = "#000000";
      ctx.font = "bold 14px monospace";
      ctx.fillText(" > w < ", balloonX - 22, balloonY + 4);
      ctx.restore();
    } else {
      // Brazo default descansando en pose cómica graciosa lista para dar un puño de dibujos animados
      ctx.save();
      ctx.lineWidth = 11;
      ctx.strokeStyle = cWhite;
      ctx.beginPath();
      ctx.moveTo(16, -75 + bodyYOffset);
      ctx.quadraticCurveTo(36, -55 + bodyYOffset, 20, -35 + bodyYOffset);
      ctx.stroke();

      // Puño en reposo
      ctx.fillStyle = cSkin;
      ctx.strokeStyle = cWhite;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(20, -35 + bodyYOffset, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 5. NUBE CELESTIAL DE VAPOR FLOTANTE EN SU ESPALDA (El pañuelo Hagoromo de nube del Gear 5)
    // Súper mejorado con formas de nubes superpuestas de animación 2D clásicas
    ctx.save();
    const cloudY = -70 + bodyYOffset;
    
    // Función de nube coloreada degrade
    const drawCloudBase = (cx: number, cy: number, r: number) => {
      const cGrad = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
      cGrad.addColorStop(0, "#ffffff");
      cGrad.addColorStop(0.8, "#f0f6ff");
      cGrad.addColorStop(1, "rgba(215, 230, 255, 0.95)");

      ctx.fillStyle = cGrad;
      ctx.strokeStyle = "rgba(200, 220, 255, 0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    // Estructura de rizos de nubes que forman el halo alrededor de su cuello y flotan en su espalda
    drawCloudBase(-36, cloudY - 24, 18);
    drawCloudBase(-48, cloudY + 3, 21);
    drawCloudBase(-32, cloudY + 28, 16);
    
    drawCloudBase(36, cloudY - 24, 18);
    drawCloudBase(48, cloudY + 3, 21);
    drawCloudBase(30, cloudY + 28, 16);
    
    // Nubes cúpula central
    drawCloudBase(0, cloudY - 42, 14);

    // Pequeñas nubes sueltas flotantes a los lados
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath();
    ctx.arc(-65, cloudY - 5, 8, 0, Math.PI * 2);
    ctx.arc(65, cloudY - 5, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 6. CABEZA / ROSTRO CON CABELLO FLAMEANTE DE NIVELES (Joy Boy)
    ctx.save();
    const headY = -105 + bodyYOffset;
    
    // Piel suave del rostro con degradado de rubor
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 17, 0, Math.PI * 2);
    ctx.fill();

    // Mejilla rosadita de felicidad cómica
    ctx.fillStyle = "rgba(255, 120, 120, 0.35)";
    ctx.beginPath();
    ctx.ellipse(8, headY + 5, 4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // CICATRIZ BAJO EL OJO (La marca facial de Luffy, icónica cicatriz cosida)
    ctx.strokeStyle = "rgba(0,0,0,0.65)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(4, headY + 3.5);
    ctx.lineTo(12, headY + 3.5); // Línea horizontal
    ctx.moveTo(6, headY + 2);
    ctx.lineTo(6, headY + 5); // Puntada 1
    ctx.moveTo(9, headY + 2);
    ctx.lineTo(9, headY + 5); // Puntada 2
    ctx.stroke();

    // CABELLO DIVINO DE NUBE FLAMEANTE (Wano - Joy Boy)
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = cShadow;

    // Dibujamos rizos dinámicos con luz blanca resplandeciente
    const drawHairRizo = (ox: number, oy: number, r: number) => {
      const hGrad = ctx.createRadialGradient(ox, headY + oy, r * 0.3, ox, headY + oy, r);
      hGrad.addColorStop(0, "#ffffff");
      hGrad.addColorStop(0.95, "#ffffff");
      hGrad.addColorStop(1, "#eceffa");

      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.arc(ox, headY + oy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };

    // Patrón detallado de cabello de algodón
    drawHairRizo(-16, -12, 15);
    drawHairRizo(16, -12, 13);
    drawHairRizo(-6, -22, 19);
    drawHairRizo(12, -24, 16);
    drawHairRizo(-19, -27, 13);
    drawHairRizo(8, -34, 17);
    drawHairRizo(-9, -36, 16);

    // Ojos saltones locos de caricatura de los años 30 (Joy Boy Nika)
    const eyeX = 9;
    const eyeY = headY - 4;
    
    // Esclerótica
    ctx.fillStyle = cWhite;
    ctx.beginPath();
    ctx.ellipse(eyeX, eyeY, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Iris dorado
    ctx.fillStyle = cEyeGold;
    ctx.beginPath();
    ctx.arc(eyeX + 1, eyeY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Pupila roja loca
    ctx.fillStyle = "#ff1212";
    ctx.beginPath();
    ctx.arc(eyeX + 1, eyeY, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Brillo de ojo
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(eyeX - 1, eyeY - 2, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Cejas onduladas y alocadas amarillas flotando
    ctx.strokeStyle = cGold;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(2, headY - 14);
    ctx.quadraticCurveTo(8, headY - 18, 14, headY - 12);
    ctx.stroke();

    // ENORME SONRISA FELIZ DE LIBERACIÓN (Drums of Liberation)
    ctx.strokeStyle = "#000000";
    ctx.fillStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(5, headY + 8, 8, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dientes y lengua risueña
    ctx.save();
    ctx.clip(); // Limitar al interior de la boca
    ctx.fillStyle = "#ff6580"; // Lengua
    ctx.beginPath();
    ctx.arc(5, headY + 15, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Nariz graciosa de goma
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, headY + 2.5);
    ctx.quadraticCurveTo(15, headY + 3.5, 13, headY + 5);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * DIBUJA DE FORMA VECTORIAL Y DINÁMICA A LUFFY GEAR 4 BOUNDMAN.
   */
  private drawGear4(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    // Colores Gear 4 Boundman (Poderoso, gigante, cubierto de Haki negro-violeta, rosa fuerte)
    const cSkinRed = "#df7a62"; // Piel rojiza por la tremenda presión sanguínea y fricción
    const cHakiDark = "#10081a"; // Haki Armadura negro metalizado con tonos violetas oscuros
    const cHakiCrimson = "#a8002a"; // Haki detalles de fuego rojo/carmesí profundo
    const cRedShirt = "#bd0016"; // Pantalones cortos o chaleco rojo roto
    const cSashYellow = "#c09800"; // Faja dorada sucia de pirata
    const cSteamPink = "rgba(255, 75, 140, 0.6)";

    // 1. PIERNAS DE RESORTE REBOTADORAS (Boundman rebota continuamente)
    ctx.lineWidth = 16;
    ctx.lineCap = "round";

    // Función para dibujar pierna de resorte haki ultra-pesada
    const drawLegG4 = (startX: number, endX: number, factor: number) => {
      ctx.save();
      // Pierna base Haki
      ctx.strokeStyle = cHakiDark;
      ctx.beginPath();
      ctx.moveTo(startX, -30 + bodyYOffset);
      ctx.lineTo(endX, 0);
      ctx.stroke();

      // Detalles tribales carmesí sobre la pierna haki
      ctx.strokeStyle = cHakiCrimson;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(startX, -25 + bodyYOffset);
      ctx.lineTo(endX - factor * 2, -3);
      ctx.stroke();

      // Anillos del resorte comprimido de goma (efecto muelle)
      ctx.strokeStyle = "#ff2555";
      ctx.lineWidth = 2.5;
      const stepY = (-30 + bodyYOffset) / 4;
      for (let i = 1; i <= 3; i++) {
        const ry = stepY * i;
        const rx = startX + (endX - startX) * (i / 4);
        ctx.beginPath();
        ctx.ellipse(rx, ry, 11, 4, 0.1 * factor, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Sandalias de paja tejida ZORI sujetas por correas de Haki negro
      ctx.fillStyle = "#dfc390";
      ctx.strokeStyle = "#5a3c1b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(endX, 3, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Correas negras
      ctx.strokeStyle = "#10081a";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(endX - 6, 0);
      ctx.lineTo(endX, -2);
      ctx.lineTo(endX + 6, 0);
      ctx.stroke();
      ctx.restore();
    };

    // Pierna Izquierda trasera
    drawLegG4(-18, -25, -1);
    // Pierna Derecha delantera
    drawLegG4(18, 25, 1);

    // Pantalones cortos carmesí con faja pirata
    ctx.save();
    ctx.fillStyle = cRedShirt;
    ctx.strokeStyle = "#6b000b";
    ctx.lineWidth = 2.5;

    // Muslo izquierdo pantalón
    ctx.beginPath();
    ctx.arc(-16, -28 + bodyYOffset, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // Muslo derecho pantalón
    ctx.beginPath();
    ctx.arc(16, -28 + bodyYOffset, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 2. TORSO ULTRA MUSCULOSO EN GLOBO (Esférico e imponente)
    ctx.save();
    // Gradiente de piel tórida
    const skinGrad = ctx.createLinearGradient(0, -110 + bodyYOffset, 0, -40 + bodyYOffset);
    skinGrad.addColorStop(0, "#e88770");
    skinGrad.addColorStop(1, cSkinRed);

    ctx.fillStyle = skinGrad;
    ctx.beginPath();
    ctx.ellipse(0, -74 + bodyYOffset, 37, 43 * waveScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Detalles: Abdomen de roca y pecho masivo
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(100, 30, 20, 0.45)";
    ctx.beginPath();
    // Deltoides y clavícula contorno
    ctx.moveTo(-35, -95 + bodyYOffset);
    ctx.quadraticCurveTo(0, -82 + bodyYOffset, 35, -95 + bodyYOffset);
    ctx.stroke();

    // Dibujado de masivos pectorales
    ctx.beginPath();
    ctx.moveTo(-32, -88 + bodyYOffset);
    ctx.quadraticCurveTo(-15, -78 + bodyYOffset, 0, -84 + bodyYOffset);
    ctx.quadraticCurveTo(15, -78 + bodyYOffset, 32, -88 + bodyYOffset);
    ctx.stroke();

    // Abdominales gigantes de Boundman (Six pack imponente)
    ctx.beginPath();
    // Línea central linea alba
    ctx.moveTo(0, -84 + bodyYOffset);
    ctx.lineTo(0, -42 + bodyYOffset);
    // Bloques superiores
    ctx.moveTo(-16, -72 + bodyYOffset);
    ctx.lineTo(16, -72 + bodyYOffset);
    // Bloques medios
    ctx.moveTo(-14, -62 + bodyYOffset);
    ctx.lineTo(14, -62 + bodyYOffset);
    // Bloques inferiores
    ctx.moveTo(-12, -50 + bodyYOffset);
    ctx.lineTo(12, -50 + bodyYOffset);
    ctx.stroke();

    // LA CICATRIZ EN X DE AKAINU (Gigantesca, quemada, carmín y naranja tostado)
    ctx.strokeStyle = "#8e1823";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    // Diagonal izquierda-derecha
    ctx.moveTo(-22, -92 + bodyYOffset);
    ctx.lineTo(16, -66 + bodyYOffset);
    // Diagonal derecha-izquierda
    ctx.moveTo(22, -92 + bodyYOffset);
    ctx.lineTo(-16, -66 + bodyYOffset);
    ctx.stroke();
    // Centro quemado
    ctx.strokeStyle = "#d46b00";
    ctx.lineWidth = 2;
    ctx.stroke();

    // LLAMAS TRIBALES DE HAKI DE ARMAMENTO EN EL TORSO (Patrón del Gear 4)
    ctx.fillStyle = cHakiDark;
    ctx.strokeStyle = cHakiCrimson;
    ctx.lineWidth = 1.5;
    const drawTorsoHakiFlame = (cx: number, cy: number, r: number, rotation: number) => {
      ctx.save();
      ctx.translate(cx, cy + bodyYOffset);
      ctx.rotate(rotation);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.5, r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    // Tatuajes en costados del abdomen
    drawTorsoHakiFlame(-28, -60, 5, 0.6);
    drawTorsoHakiFlame(28, -60, 5, -0.6);
    drawTorsoHakiFlame(-30, -78, 7, 0.4);
    drawTorsoHakiFlame(30, -78, 7, -0.4);

    // Chaleco rojo roto e hiper-estirado saliendo a los lados
    ctx.fillStyle = cRedShirt;
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#5a000a";
    
    // Solapa izquierda chaleco
    ctx.beginPath();
    ctx.moveTo(-35, -96 + bodyYOffset);
    ctx.bezierCurveTo(-50, -80 + bodyYOffset, -44, -58 + bodyYOffset, -32, -45 + bodyYOffset);
    ctx.lineTo(-27, -56 + bodyYOffset);
    ctx.bezierCurveTo(-35, -68 + bodyYOffset, -32, -84 + bodyYOffset, -28, -95 + bodyYOffset);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Solapa derecha chaleco
    ctx.beginPath();
    ctx.moveTo(35, -96 + bodyYOffset);
    ctx.bezierCurveTo(40, -80 + bodyYOffset, 44, -58 + bodyYOffset, 32, -45 + bodyYOffset);
    ctx.lineTo(27, -56 + bodyYOffset);
    ctx.bezierCurveTo(35, -68 + bodyYOffset, 32, -84 + bodyYOffset, 28, -95 + bodyYOffset);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Faja dorada anudada a la cintura
    ctx.fillStyle = cSashYellow;
    ctx.strokeStyle = "#806000";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -42 + bodyYOffset, 33, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // 3. BRAZO TRASERO (Izquierdo) / ATAQUE KICK RHINO SCHNEIDER
    if (this.state === FighterState.HITTING_KICK) {
      // Rhino Schneider: Ambas piernas de metal haki eyectadas juntas con propulsión a chorro
      ctx.save();
      ctx.lineWidth = 28; // Pierna compuesta ultra pesada
      ctx.strokeStyle = cHakiDark;
      ctx.beginPath();
      ctx.moveTo(15, -45 + bodyYOffset);
      ctx.lineTo(155, -46 + bodyYOffset);
      ctx.stroke();

      // Líneas rojas haki
      ctx.strokeStyle = cHakiCrimson;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(25, -45 + bodyYOffset);
      ctx.lineTo(145, -46 + bodyYOffset);
      ctx.stroke();

      // Aro propulsor de aire comprimido (Rhino Schneider explota el aire detras)
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(70, -45 + bodyYOffset, 30, 16, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Puntas de pies de Haki negro endurecidas con detalles carmesí
      ctx.fillStyle = cHakiDark;
      ctx.strokeStyle = "#ff0044";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(155, -46 + bodyYOffset, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      // Pose normal del brazo izquierdo tensed
      ctx.save();
      ctx.lineWidth = 19;
      ctx.strokeStyle = cHakiDark;
      ctx.beginPath();
      ctx.moveTo(-28, -85 + bodyYOffset);
      ctx.quadraticCurveTo(-58, -80 + bodyYOffset, -42, -50 + bodyYOffset);
      ctx.stroke();
      
      // Cobertura carmesí con fuego tribal haki
      ctx.strokeStyle = cHakiCrimson;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-28, -82 + bodyYOffset);
      ctx.quadraticCurveTo(-52, -78 + bodyYOffset, -42, -54 + bodyYOffset);
      ctx.stroke();

      // Puño Haki gigante
      ctx.fillStyle = cHakiDark;
      ctx.strokeStyle = cHakiCrimson;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-42, -50 + bodyYOffset, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 4. BRAZO DELANTERO (Derecho)
    if (this.state === FighterState.HITTING_FAST) {
      // ATAQUE RÁPIDO: ¡KONG GUN! Puño de Armamento masivo eyectado
      ctx.save();
      ctx.lineWidth = 24;
      ctx.strokeStyle = cHakiDark;
      
      const pStartX = 28;
      const pTargetX = pStartX + this.punchStretch * 1.15;
      const pY = -80 + bodyYOffset;
      
      // Brazo haki inmenso estirado
      ctx.beginPath();
      ctx.moveTo(pStartX, pY);
      ctx.lineTo(pTargetX, pY);
      ctx.stroke();

      // Capa interna de haki carmesí
      ctx.strokeStyle = cHakiCrimson;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(pStartX + 8, pY);
      ctx.lineTo(pTargetX - 10, pY);
      ctx.stroke();

      // Puño de Haki gigante endurecido (Koka)
      // Usamos degradado esférico para el puño metalizado
      const fistGrad = ctx.createRadialGradient(pTargetX - 6, pY - 6, 4, pTargetX, pY, 28);
      fistGrad.addColorStop(0, "#3a0545"); // Brillo carmín metalizado en el centro de de haki
      fistGrad.addColorStop(0.4, cHakiDark);
      fistGrad.addColorStop(1, "#000000");

      ctx.fillStyle = fistGrad;
      ctx.strokeStyle = "#ff0044";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(pTargetX, pY, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Detalle de nudillos y dedos del puño de Boundman
      ctx.fillStyle = cHakiCrimson;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(pTargetX - 4 + i * 2, pY - 16 + i * 11, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cono de aire propulsor de alta presión (Kong Gun de choque)
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pTargetX - 15, pY, 36, -Math.PI/2, Math.PI/2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pTargetX - 25, pY, 44, -Math.PI/2, Math.PI/2);
      ctx.stroke();
      
      ctx.restore();
    } else if (this.state === FighterState.HITTING_SPECIAL) {
      // CULVERIN! Brazo serpenteante súper genial en zigzag metálico
      ctx.save();
      ctx.lineWidth = 20;
      ctx.strokeStyle = cHakiDark;
      ctx.shadowColor = "rgba(180, 0, 50, 0.8)";
      ctx.shadowBlur = 15;

      const cX0 = 28;
      const cY0 = -80 + bodyYOffset;
      
      const bendFactor = Math.min(100, this.punchStretch);
      // Puntos en zigzag serpenteante del Culverin telescópico
      ctx.beginPath();
      ctx.moveTo(cX0, cY0);
      ctx.lineTo(cX0 + bendFactor * 0.7, cY0 - 32);
      ctx.lineTo(cX0 + bendFactor * 1.3, cY0 + 24);
      ctx.lineTo(cX0 + bendFactor * 2.0, cY0 - 28);
      ctx.stroke();

      // Línea de energía carmesí interna
      ctx.strokeStyle = "rgba(255, 10, 50, 0.9)";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(cX0, cY0);
      ctx.lineTo(cX0 + bendFactor * 0.7, cY0 - 32);
      ctx.lineTo(cX0 + bendFactor * 1.3, cY0 + 24);
      ctx.lineTo(cX0 + bendFactor * 2.0, cY0 - 28);
      ctx.stroke();

      // Puño final masivo negro cargador con destellos morados
      const lastX = cX0 + bendFactor * 2.0;
      const lastY = cY0 - 28;

      const culvFistGrad = ctx.createRadialGradient(lastX - 5, lastY - 5, 4, lastX, lastY, 32);
      culvFistGrad.addColorStop(0, "#4d0061");
      culvFistGrad.addColorStop(0.5, "#150221");
      culvFistGrad.addColorStop(1, "#000000");
      
      ctx.fillStyle = culvFistGrad;
      ctx.strokeStyle = "#ff003c";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(lastX, lastY, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Dedos tildados con haki
      ctx.fillStyle = cHakiCrimson;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(lastX - 5 + i * 2, lastY - 18 + i * 12, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.restore();
    } else if (this.state === FighterState.BLOCKING) {
      // Bloqueo con Haki de armadura duro en forma de X masiva
      ctx.save();
      ctx.lineWidth = 24;
      ctx.strokeStyle = cHakiDark;
      ctx.shadowColor = "rgba(255, 0, 0, 0.5)";
      ctx.shadowBlur = 12;
      
      // Brazos cruzados en X súper pesada
      ctx.beginPath();
      ctx.moveTo(10, -112 + bodyYOffset);
      ctx.lineTo(46, -56 + bodyYOffset);
      ctx.moveTo(42, -112 + bodyYOffset);
      ctx.lineTo(14, -56 + bodyYOffset);
      ctx.stroke();

      ctx.strokeStyle = cHakiCrimson;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(10, -112 + bodyYOffset);
      ctx.lineTo(46, -56 + bodyYOffset);
      ctx.moveTo(42, -112 + bodyYOffset);
      ctx.lineTo(14, -56 + bodyYOffset);
      ctx.stroke();
      ctx.restore();
    } else {
      // Brazo delantero en reposo cargado listo para un contra-ataque pesado (rebota)
      ctx.save();
      ctx.lineWidth = 21;
      ctx.strokeStyle = cHakiDark;
      ctx.beginPath();
      ctx.moveTo(28, -80 + bodyYOffset);
      ctx.quadraticCurveTo(46, -70 + bodyYOffset, 32, -50 + bodyYOffset);
      ctx.stroke();

      ctx.strokeStyle = cHakiCrimson;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(28, -78 + bodyYOffset);
      ctx.quadraticCurveTo(42, -68 + bodyYOffset, 32, -52 + bodyYOffset);
      ctx.stroke();

      // Puño haki cargado
      ctx.fillStyle = cHakiDark;
      ctx.strokeStyle = cHakiCrimson;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(32, -50 + bodyYOffset, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 5. CABEZA DE BOUNDMAN ENFADADA DE ALTO IMPACTO
    ctx.save();
    const headY = -118 + bodyYOffset;
    
    // Piel rojiza del rostro con gradiente pirata
    ctx.fillStyle = cSkinRed;
    ctx.beginPath();
    ctx.arc(0, headY, 16.5, 0, Math.PI * 2);
    ctx.fill();

    // Sombreado facial
    ctx.fillStyle = "rgba(100,20,10,0.25)";
    ctx.beginPath();
    ctx.arc(0, headY, 16.5, Math.PI * 0.15, Math.PI * 0.85);
    ctx.fill();

    // CICATRIZ DEBAJO DEL OJO IZQUIERDO (Luffy scar, pequeña y fina cosida)
    ctx.strokeStyle = "rgba(0,0,0,0.7)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(4, headY + 3.5);
    ctx.lineTo(11, headY + 3.5);
    ctx.moveTo(6, headY + 2);
    ctx.lineTo(6, headY + 5);
    ctx.stroke();

    // Cara de furia (ojos con contorno deHaki característico en el rostro)
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, headY - 13);
    ctx.lineTo(10, headY - 13); // Cejas fruncidas super-enfadado
    ctx.stroke();

    // Contorno/Máscara negra de Haki alrededor de los ojos (Koka facial)
    ctx.fillStyle = "#10081a";
    ctx.beginPath();
    ctx.ellipse(6, headY - 3, 6, 4.5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    
    // Ojos amarillentos divinos e incandescentes de furia (Gear 4)
    ctx.fillStyle = "#ffff00";
    ctx.beginPath();
    ctx.arc(6, headY - 3, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Pupila negra enfurecida
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(6, headY - 3, 1, 0, Math.PI * 2);
    ctx.fill();

    // Destello de ira carmesí brotando del ojo derecho
    ctx.strokeStyle = "#ff1a40";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(6, headY - 3);
    ctx.lineTo(16, headY - 6);
    ctx.stroke();

    // Dientes rechinando de ira pura con dientes individuales marcados
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.rect(1, headY + 4, 9, 5);
    ctx.fill();
    ctx.stroke();
    // Líneas entre dientes
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(4, headY + 4);
    ctx.lineTo(4, headY + 9);
    ctx.moveTo(7, headY + 4);
    ctx.lineTo(7, headY + 9);
    ctx.stroke();

    // Cabello negro spiky de Boundman súper detallado con volumen enorme
    ctx.fillStyle = "#090412";
    ctx.strokeStyle = "#c00032";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    // Picos de cabello hacia el fondo y arriba
    ctx.moveTo(-14, headY - 8);
    ctx.lineTo(-26, headY - 16);
    ctx.lineTo(-12, headY - 20);
    ctx.lineTo(-4, headY - 33);
    ctx.lineTo(4, headY - 20);
    ctx.lineTo(14, headY - 22);
    ctx.lineTo(24, headY - 17);
    ctx.lineTo(13, headY - 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // 6. STEAM / HUMO ROSA EN FORMA DE HALO FLOTANDO ALREDEOR DE SU ESPALDA Y HOMBROS
    // Vapor de Gear 4 mejorado, rizándose elegantemente
    ctx.save();
    const sY = -92 + bodyYOffset;
    
    const drawSteamCloudG4 = (cx: number, cy: number, r: number) => {
      const sGrad = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r);
      sGrad.addColorStop(0, "#ffffff");
      sGrad.addColorStop(0.6, "rgba(255, 140, 180, 0.85)");
      sGrad.addColorStop(1, "rgba(235, 10, 80, 0)");

      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r + Math.sin(this.tick * 0.15 + cx) * 3, 0, Math.PI * 2);
      ctx.fill();
    };

    // Loops a la izquierda
    drawSteamCloudG4(-42, sY, 16);
    drawSteamCloudG4(-52, sY - 14, 12);
    drawSteamCloudG4(-32, sY + 18, 10);
    
    // Loops a la derecha
    drawSteamCloudG4(42, sY, 16);
    drawSteamCloudG4(52, sY - 14, 12);
    drawSteamCloudG4(32, sY + 18, 10);
    ctx.restore();
  }

  /**
   * DIBUJO VECTORIAL DETALLADO DE RORONOA ZORO (El cazador de piratas - Tres espadas)
   */
  private drawZoro(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cGreenCoat = "#144c20";
    const cGreenCoatTrim = "#288a3f";
    const cSkin = "#fce0d4";
    const cGreenHair = "#2ecc71";
    const cBlackBandana = "#222222";
    const cSteel = "#bdc3c7";
    const cGold = "#f1c40f";

    // 1. PIERNAS CON BOTAS DE COMBATE NEGRAS
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#111111"; // Botas negras

    const drawLegZoro = (startX: number, endX: number, kneeY: number, legYOffset: number) => {
      ctx.beginPath();
      ctx.moveTo(startX, -30 + bodyYOffset);
      ctx.quadraticCurveTo(startX + (endX - startX) * 0.5, kneeY + legYOffset, endX, 0);
      ctx.stroke();

      // Detalle de botas
      ctx.fillStyle = "#222222";
      ctx.beginPath();
      ctx.ellipse(endX, 3, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    drawLegZoro(-15, -22, -10, bodyYOffset * 0.5);
    drawLegZoro(12, 18, -10, bodyYOffset * 0.5);

    // 2. TÚNICA INFERIOR LARGA (Abrigo verde largo de Zoro)
    ctx.fillStyle = cGreenCoat;
    ctx.beginPath();
    ctx.moveTo(-20, -32 + bodyYOffset);
    ctx.lineTo(-28, 5);
    ctx.lineTo(15, 5);
    ctx.lineTo(18, -32 + bodyYOffset);
    ctx.closePath();
    ctx.fill();
    
    // Pliegues y orillas doradas/verdes
    ctx.strokeStyle = cGreenCoatTrim;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-20, -32 + bodyYOffset);
    ctx.lineTo(-28, 5);
    ctx.moveTo(18, -32 + bodyYOffset);
    ctx.lineTo(15, 5);
    ctx.stroke();

    // Faja roja (Haramaki verde/sash en Zoro, a veces rojo o verde)
    ctx.fillStyle = "#8a0c0c"; // Sash bordó de Zoro
    ctx.fillRect(-18, -44 + bodyYOffset, 36 * waveScale, 12);
    ctx.strokeStyle = "#c0392b";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-18, -44 + bodyYOffset, 36 * waveScale, 12);

    // Tres Fundas de Katana en la cadera derecha (Wado Ichimonji, Shusui, Enma)
    ctx.save();
    ctx.rotate(0.25);
    ctx.lineWidth = 5;
    
    // Katana Wado Ichimonji (funda blanca)
    ctx.strokeStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-18, -35 + bodyYOffset);
    ctx.lineTo(-38, -10 + bodyYOffset);
    ctx.stroke();
    // Mango dorado
    ctx.strokeStyle = cGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, -35 + bodyYOffset);
    ctx.lineTo(-11, -44 + bodyYOffset);
    ctx.stroke();

    // Katana Shusui/Enma (funda negra y roja/morada)
    ctx.strokeStyle = "#1e1e1e";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-14, -38 + bodyYOffset);
    ctx.lineTo(-34, -12 + bodyYOffset);
    ctx.stroke();
    // Mango dorado y morado
    ctx.strokeStyle = "#8e44ad";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-14, -38 + bodyYOffset);
    ctx.lineTo(-7, -47 + bodyYOffset);
    ctx.stroke();

    ctx.restore();

    // 3. TORSO (Pecho abierto descubriendo cicatriz diagonal icónica)
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.ellipse(0, -78 + bodyYOffset, 16 * waveScale, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Abrigo verde cubriendo los costados del torso
    ctx.fillStyle = cGreenCoat;
    ctx.beginPath();
    ctx.ellipse(-14, -75 + bodyYOffset, 7, 25, 0.1, 0, Math.PI * 2);
    ctx.ellipse(14, -75 + bodyYOffset, 7, 25, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // CICATRIZ ICÓNICA DIAGONAL EN EL PECHO (Slash enojado que le hizo Mihawk)
    ctx.strokeStyle = "rgba(192, 57, 43, 0.9)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-10, -90 + bodyYOffset);
    ctx.lineTo(10, -58 + bodyYOffset);
    ctx.stroke();
    // Costura fina transversal
    ctx.strokeStyle = "rgba(0,0,0,0.3)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      let cx = -10 + i * 4;
      let cy = -90 + i * 6.4;
      ctx.moveTo(cx - 3, cy + 3);
      ctx.lineTo(cx + 3, cy - 3);
      ctx.stroke();
    }

    // 4. CABEZA DE ZORO (Pelo verde, cicatriz en el ojo y pendientes de oro)
    const headY = -120 + bodyYOffset;
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 15, 0, Math.PI * 2);
    ctx.fill();

    // Tres pendientes colgantes de oro icónicos de Zoro en su oreja izquierda
    ctx.fillStyle = cGold;
    ctx.fillRect(13, headY + 1, 2, 5);
    ctx.fillRect(16, headY + 3, 2, 5);
    ctx.fillRect(19, headY + 5, 2, 5);

    // Cicatriz vertical en el ojo izquierdo cerrado
    ctx.strokeStyle = "#a93226";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(5, headY - 6);
    ctx.lineTo(6, headY + 4);
    ctx.stroke();

    // Ojo derecho severo abierto
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-5, headY - 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(-5, headY - 2, 1, 0, Math.PI * 2);
    ctx.fill();

    // Cejas oscuras fruncidas concentradas de cazador
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, headY - 7);
    ctx.lineTo(-1, headY - 5);
    ctx.moveTo(1, headY - 5);
    ctx.lineTo(9, headY - 7);
    ctx.stroke();

    // Pelo verde spiky de Zoro
    ctx.fillStyle = cGreenHair;
    ctx.beginPath();
    ctx.arc(0, headY - 11, 13, Math.PI, Math.PI * 2);
    ctx.fill();
    
    // Picos de pelo individuales
    ctx.beginPath();
    ctx.moveTo(-14, headY - 8);
    ctx.lineTo(-18, headY - 22);
    ctx.lineTo(-8, headY - 13);
    ctx.lineTo(-5, headY - 26);
    ctx.lineTo(2, headY - 15);
    ctx.lineTo(7, headY - 25);
    ctx.lineTo(13, headY - 11);
    ctx.lineTo(17, headY - 19);
    ctx.closePath();
    ctx.fill();

    // Espada icónica en la boca (Wado Ichimonji blade transversal horizontal)
    ctx.save();
    ctx.strokeStyle = cSteel;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(3, headY + 6);
    // Hoja larga que apunta hacia adelante
    ctx.lineTo(44, headY + 5);
    ctx.stroke();
    // Tsuba (guarda) dorada redonda
    ctx.fillStyle = cGold;
    ctx.beginPath();
    ctx.arc(3, headY + 6, 4, 0, Math.PI * 2);
    ctx.fill();
    // Mango de espada flotante al lado izquierdo
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-1, headY + 7);
    ctx.lineTo(-11, headY + 7);
    ctx.stroke();
    ctx.restore();

    // 5. BRAZOS Y ATAQUES DE ESPADA
    const isAttackingFast = this.state === FighterState.HITTING_FAST;
    const isAttackingSpecial = this.state === FighterState.HITTING_SPECIAL;

    if (isAttackingFast) {
      // ONI GIRI: ¡Corte de espada cruzado y veloz!
      ctx.save();
      ctx.lineWidth = 7;
      ctx.strokeStyle = cSteel;
      ctx.shadowColor = "rgba(46, 204, 113, 0.8)";
      ctx.shadowBlur = 18;

      // El sable de Zoro se estira y barre hacia adelante en un arco increíble
      const slashDist = 45 + this.punchStretch * 1.05;
      ctx.beginPath();
      ctx.moveTo(15, -70 + bodyYOffset);
      ctx.quadraticCurveTo(slashDist * 0.7, -90 + bodyYOffset, slashDist, -45 + bodyYOffset);
      ctx.stroke();

      // Mango dorado y negro que Zoro sostiene
      ctx.strokeStyle = cGold;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(15, -70 + bodyYOffset);
      ctx.lineTo(5, -60 + bodyYOffset);
      ctx.stroke();

      // Ráfaga de viento del tajo de espada (Arco decorativo verde de corte)
      ctx.strokeStyle = "rgba(100, 255, 170, 0.45)";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(20, -60, slashDist * 0.85, -Math.PI / 4, Math.PI / 6);
      ctx.stroke();

      ctx.restore();
    } else if (isAttackingSpecial) {
      // SANZEN SEKAI: Huracán de cortes giratorios tridimensionales
      ctx.save();
      ctx.shadowColor = "rgba(46, 204, 113, 0.95)";
      ctx.shadowBlur = 25;

      const angle = (this.tick * 0.3) % (Math.PI * 2);
      
      // Dibujar hélice verde y plateada enorme simulando las katanas giratorias
      ctx.translate(25, -75 + bodyYOffset);
      ctx.rotate(angle);

      // Líneas de sables cruzados en hélice helicoidal
      ctx.strokeStyle = cSteel;
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(-110, 0);
      ctx.lineTo(110, 0);
      ctx.moveTo(0, -110);
      ctx.lineTo(0, 110);
      ctx.stroke();

      // Guardas doradas
      ctx.fillStyle = cGold;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();

      // Círculo de ráfagas místicas de viento cortante Sanzen Sekai
      const ringGrad = ctx.createRadialGradient(0, 0, 45, 0, 0, 115);
      ringGrad.addColorStop(0, "rgba(46, 204, 113, 0)");
      ringGrad.addColorStop(0.5, "rgba(46, 204, 113, 0.3)");
      ringGrad.addColorStop(1, "rgba(100, 255, 170, 0)");
      ctx.fillStyle = ringGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 115, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    } else if (this.state === FighterState.BLOCKING) {
      // Bloqueo con espandachín resistente (Tres katanas cruzadas de forma defensiva)
      ctx.save();
      ctx.lineWidth = 5;
      ctx.strokeStyle = cSteel;
      ctx.beginPath();
      ctx.moveTo(10, -110 + bodyYOffset);
      ctx.lineTo(35, -45 + bodyYOffset);
      ctx.moveTo(35, -110 + bodyYOffset);
      ctx.lineTo(10, -45 + bodyYOffset);
      ctx.stroke();
      ctx.restore();
    } else {
      // Brazos normales de pie sosteniendo sable pasivo
      ctx.save();
      ctx.lineWidth = 11;
      ctx.strokeStyle = cGreenCoatTrim;
      ctx.beginPath();
      ctx.moveTo(12, -75 + bodyYOffset);
      ctx.quadraticCurveTo(24, -60 + bodyYOffset, 16, -45 + bodyYOffset);
      ctx.stroke();

      // Sable pasivo en la mano
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(16, -45 + bodyYOffset);
      ctx.lineTo(26, -55 + bodyYOffset);
      ctx.stroke();
      ctx.restore();
    }
  }

  /**
   * DIBUJO VECTORIAL DETALLADO DE BUGGY EL PAYASO (Fruta Chop-Chop / Bara Bara)
   */
  private drawBuggy(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cRed = "#c01129";
    const cBlueHair = "#1d8ae6";
    const cSkin = "#fde1d8";
    const cGold = "#f1c40f";
    const cOrange = "#f15a24";

    // Mecánica Chop-Chop: Si ataca con patada, las piernas flotan por separado
    const isKicking = this.state === FighterState.HITTING_KICK;
    const legYOffsetMod = isKicking ? -25 + Math.sin(this.tick * 0.3) * 15 : 0;

    // 1. PIERNAS CON PANTALONES ANCHOS DE RAYAS Y ZAPATOS CON PUNTA DE PAYASO
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.strokeStyle = cRed; // Pantalones rayados rojos/blancos

    const drawLegBuggy = (startX: number, endX: number, kneeY: number, legYOffset: number) => {
      ctx.save();
      ctx.strokeStyle = cRed;
      ctx.beginPath();
      ctx.moveTo(startX, -30 + bodyYOffset + legYOffsetMod);
      ctx.quadraticCurveTo(startX + (endX - startX) * 0.5, kneeY + legYOffset + legYOffsetMod, endX, 0 + legYOffsetMod);
      ctx.stroke();

      // Zapatos puntiagudos marrones/dorados de bufón
      ctx.fillStyle = "#7e2c13";
      ctx.beginPath();
      ctx.ellipse(endX, 3 + legYOffsetMod, 15, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawLegBuggy(-16, -24, -10, bodyYOffset * 0.5);
    drawLegBuggy(14, 20, -10, bodyYOffset * 0.5);

    // 2. TORSO (Camiseta tradicional a rayas blancas y naranjas/rojas)
    // Para Buggy el payaso, el torso flota si es golpeado o salta!
    const torsoYShift = (this.state === FighterState.HITSTUN) ? -15 : 0;
    
    ctx.save();
    ctx.translate(0, torsoYShift);
    
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(0, -68 + bodyYOffset, 18 * waveScale, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rayas horizontales de color naranja Buggy
    ctx.strokeStyle = cOrange;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-16, -78 + bodyYOffset);
    ctx.lineTo(16, -78 + bodyYOffset);
    ctx.moveTo(-18, -68 + bodyYOffset);
    ctx.lineTo(18, -68 + bodyYOffset);
    ctx.moveTo(-16, -58 + bodyYOffset);
    ctx.lineTo(16, -58 + bodyYOffset);
    ctx.stroke();

    // Cinturón verde oliva pesado
    ctx.fillStyle = "#2c5d18";
    ctx.fillRect(-17 * waveScale, -44 + bodyYOffset, 34 * waveScale, 10);
    // Hebilla de cinturón dorado
    ctx.fillStyle = cGold;
    ctx.fillRect(-5, -45 + bodyYOffset, 10, 12);

    // Gran capa imperial del capitán (Roja con cuello blanco detrás del cuerpo)
    ctx.fillStyle = cRed;
    ctx.beginPath();
    ctx.ellipse(-19, -68 + bodyYOffset, 8, 30, -0.15, 0, Math.PI * 2);
    ctx.ellipse(19, -68 + bodyYOffset, 8, 30, 0.15, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();

    // 3. CABEZA DE BUGGY (Rostro de payaso, gran nariz roja, marcas azules y corona/sombrero)
    ctx.save();
    ctx.translate(0, torsoYShift);
    const headY = -114 + bodyYOffset;
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 15, 0, Math.PI * 2);
    ctx.fill();

    // Pintura de ojos característica (cruces de color turquesa/azul)
    ctx.strokeStyle = "#00a2e8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    // Ojo izquierdo cruz
    ctx.moveTo(3, headY - 8); ctx.lineTo(11, headY - 1);
    ctx.moveTo(11, headY - 8); ctx.lineTo(3, headY - 1);
    // Ojo derecho cruz
    ctx.moveTo(-11, headY - 8); ctx.lineTo(-3, headY - 1);
    ctx.moveTo(-3, headY - 8); ctx.lineTo(-11, headY - 1);
    ctx.stroke();

    // Ojos pequeños locos
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(6, headY - 4, 3, 0, Math.PI * 2);
    ctx.arc(-6, headY - 4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(6, headY - 4, 1, 0, Math.PI * 2);
    ctx.arc(-6, headY - 4, 1, 0, Math.PI * 2);
    ctx.fill();

    // Gran boca sonriente de payaso roja
    ctx.strokeStyle = cRed;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, headY + 4, 6, 0, Math.PI);
    ctx.stroke();

    // ¡LA ICÓNICA NARIZ ROJA GIGANTE DE PAYASO! (Masa circular perfecta brillante)
    const noseRad = 6;
    const noseGrad = ctx.createRadialGradient(0, headY + 1, 1, 0, headY + 1, noseRad);
    noseGrad.addColorStop(0, "#ff8193"); // Brillo en la nariz para 3D
    noseGrad.addColorStop(0.3, "#ff1d3f");
    noseGrad.addColorStop(1, "#8a0316");
    ctx.fillStyle = noseGrad;
    ctx.beginPath();
    ctx.arc(0, headY, noseRad, 0, Math.PI * 2);
    ctx.fill();

    // Cabello azul de Buggy saliendo por los lados en coletas abundantes
    ctx.fillStyle = cBlueHair;
    ctx.beginPath();
    // Coleta izquierda flotante
    ctx.ellipse(-17, headY + 3, 11, 6, -0.4, 0, Math.PI * 2);
    // Coleta derecha flotante
    ctx.ellipse(17, headY + 3, 11, 6, 0.4, 0, Math.PI * 2);
    // Parte superior mechones que cubren frente
    ctx.arc(0, headY - 11, 12, Math.PI, Math.PI * 2);
    ctx.fill();

    // Gran sombrero de capitán pirata Buggy (azul oscuro/negro con calavera de payaso)
    ctx.fillStyle = "#1b1921";
    ctx.beginPath();
    ctx.moveTo(-18, headY - 10);
    ctx.quadraticCurveTo(-15, headY - 18, -25, headY - 24);
    ctx.lineTo(25, headY - 24);
    ctx.quadraticCurveTo(15, headY - 18, 18, headY - 10);
    ctx.closePath();
    ctx.fill();
    
    // Borde mullido dorado del sombrero
    ctx.strokeStyle = cGold;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.restore();

    // 4. MECÁNICAS DE BRAZOS CHOP-CHOP FLOTANTES Y ATAQUES
    const isAttackingFast = this.state === FighterState.HITTING_FAST;
    const isAttackingSpecial = this.state === FighterState.HITTING_SPECIAL;

    if (isAttackingFast) {
      // BARA BARA HO: ¡El puño se separa físicamente volando forward con un cuchillo!
      ctx.save();
      const fistDist = 25 + this.punchStretch * 1.25;
      const fistY = -70 + bodyYOffset;

      // Línea de puntos de rastro cósmico de separación
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12, fistY);
      ctx.lineTo(fistDist - 12, fistY);
      ctx.stroke();
      ctx.setLineDash([]); // Reset

      // Manga roja desconectada flotante
      ctx.fillStyle = cRed;
      ctx.beginPath();
      ctx.ellipse(fistDist - 15, fistY, 8, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Guante blanco de payaso Buggy
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(fistDist, fistY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Detalle del cuchillo de Buggy de plata brillante sostenido en el puño
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = "#bdc3c7";
      ctx.beginPath();
      ctx.moveTo(fistDist, fistY + 2);
      ctx.lineTo(fistDist + 35, fistY - 8); // Hoja larga afilada
      ctx.stroke();
      // Mango de madera marrón
      ctx.strokeStyle = "#5a3a1a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fistDist, fistY + 2);
      ctx.lineTo(fistDist - 8, fistY + 8);
      ctx.stroke();

      ctx.restore();
    } else if (isAttackingSpecial) {
      // MUGGY DAMA EXCLUSIVA: Saca una pesada bomba roja y la arroja con humor
      ctx.save();
      const bombX = 15 + this.punchStretch * 1.55;
      const bombY = -65 + bodyYOffset;

      // Dibujar la Muggy Dama (bomba esférica roja brillante con logo de calavera payaso)
      const rBomb = 25;
      const bombGrad = ctx.createRadialGradient(bombX - 7, bombY - 7, 3, bombX, bombY, rBomb);
      bombGrad.addColorStop(0, "#ffa0a0");
      bombGrad.addColorStop(0.3, "#eb152e");
      bombGrad.addColorStop(0.9, "#8a0316");
      bombGrad.addColorStop(1, "#360005");
      
      ctx.fillStyle = bombGrad;
      ctx.beginPath();
      ctx.arc(bombX, bombY, rBomb, 0, Math.PI * 2);
      ctx.fill();

      // Cruz negra decorativa en la bomba (logo Buggy)
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bombX - 8, bombY - 8); ctx.lineTo(bombX + 8, bombY + 8);
      ctx.moveTo(bombX + 8, bombY - 8); ctx.lineTo(bombX - 8, bombY + 8);
      ctx.stroke();
      // Nariz roja de calavera payaso pintada en la Muggy Dama
      ctx.fillStyle = cRed;
      ctx.beginPath();
      ctx.arc(bombX, bombY, 4, 0, Math.PI * 2);
      ctx.fill();

      // Fusible encendido de la bomba sacando chispas amarillas reales
      ctx.strokeStyle = "#ebd135";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bombX - 18, bombY - 18, 12, 0, Math.PI / 2);
      ctx.stroke();
      // Destello encendido
      ctx.fillStyle = "#ffa500";
      ctx.beginPath();
      ctx.arc(bombX - 18, bombY - 30, 4 + Math.sin(this.tick * 0.4) * 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    } else {
      // Brazos normales de pie en descanso, pero flotando sutilmente de forma autónoma
      ctx.save();
      const leftArmFloatingY = bodyYOffset + Math.sin(this.tick * 0.15) * 6;
      ctx.lineWidth = 10;
      ctx.strokeStyle = cRed;
      ctx.beginPath();
      ctx.moveTo(15, -70 + leftArmFloatingY);
      ctx.quadraticCurveTo(24, -54 + leftArmFloatingY, 18, -38 + leftArmFloatingY);
      ctx.stroke();

      // Guante blanco de payaso
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(18, -38 + leftArmFloatingY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  /**
   * DIBUJO VECTORIAL DETALLADO DE TONY TONY CHOPPER (Mascota - Transformaciones cómicas/épicas)
   */
  private drawChopper(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const isFast = this.state === FighterState.HITTING_FAST;
    const isKick = this.state === FighterState.HITTING_KICK;
    const isSpecial = this.state === FighterState.HITTING_SPECIAL;

    // Colores base de Chopper
    const cPinkHat = "#ff79a8";
    const cBluePants = "#29b2ff";
    const cFurBrown = "#9e5f39";
    const cFurFace = "#ecc59f";
    const cBlueNose = "#00aaff";

    // 1. TRANSFORMACIÓN ESPECIAL: ¡MONSTER POINT! (Cálculo de sombra gigante y temible)
    if (isSpecial) {
      ctx.save();
      // Dibujar la imponente silueta del Monstruo Chopper (Monster Point) en tonos marrón tierra oscuros
      ctx.shadowColor = "rgba(100,50,0,0.8)";
      ctx.shadowBlur = 35;
      
      const mY = -80 + bodyYOffset;

      // Cuerpo bestial gigante musculoso de sombra
      ctx.fillStyle = "#2c1910";
      ctx.beginPath();
      ctx.ellipse(0, mY + 45, 45, 65, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cabeza sombría imponente con colmillos
      ctx.fillStyle = "#1e100a";
      ctx.beginPath();
      ctx.arc(0, mY - 20, 28, 0, Math.PI * 2);
      ctx.fill();

      // Cuernos/Antlers de reno gigantescos y enojados extendidos
      ctx.strokeStyle = "#110804";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      // Cuerno izquierdo ramificado
      ctx.moveTo(-15, mY - 35);
      ctx.quadraticCurveTo(-60, mY - 65, -75, mY - 38);
      ctx.moveTo(-45, mY - 52);
      ctx.lineTo(-62, mY - 68);
      
      // Cuerno derecho ramificado
      ctx.moveTo(15, mY - 35);
      ctx.quadraticCurveTo(60, mY - 65, 75, mY - 38);
      ctx.moveTo(45, mY - 52);
      ctx.lineTo(62, mY - 68);
      ctx.stroke();

      // Ojos incandescentes amarillos enfurecidos de Monster Point
      ctx.fillStyle = "#ffff3c";
      ctx.beginPath();
      ctx.ellipse(-12, mY - 22, 5, 2.5, -0.15, 0, Math.PI * 2);
      ctx.ellipse(12, mY - 22, 5, 2.5, 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Garra masiva negra cargadora deslizada (el ataque de garra gigante)
      const clawReach = 35 + this.punchStretch * 1.5;
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(20, mY + 25);
      ctx.quadraticCurveTo(clawReach * 0.7, mY + 50, clawReach, mY + 15);
      ctx.stroke();

      // 3 garras afiladas blancas de impacto
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(clawReach, mY + 15); ctx.lineTo(clawReach + 18, mY + 28);
      ctx.moveTo(clawReach, mY + 11); ctx.lineTo(clawReach + 22, mY + 11);
      ctx.moveTo(clawReach, mY + 7);  ctx.lineTo(clawReach + 18, mY - 6);
      ctx.stroke();

      // Cabellera de pelusa tupida negra salvaje flotando
      ctx.fillStyle = "#1e100a";
      ctx.beginPath();
      ctx.arc(0, mY - 4, 34, 0, Math.PI);
      ctx.fill();

      ctx.restore();
      return;
    }

    // 2. TRANSFORMACIÓN AL SER ATAQUE KICK: HEAVY POINT (Formato de reno musculoso grande)
    if (isKick) {
      ctx.save();
      const hY = -55 + bodyYOffset;

      // Torso robusto musculoso y de furia (Heavy Point)
      ctx.fillStyle = "#ffecd8"; // Piel del pecho musculoso
      ctx.beginPath();
      ctx.ellipse(0, hY + 10, 24, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Pelaje de hombros marrón
      ctx.fillStyle = cFurBrown;
      ctx.beginPath();
      ctx.ellipse(-20, hY + 10, 10, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(20, hY + 10, 10, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      // Brazo musculoso de embestida bajando en stamp
      const punchVal = 10 + this.punchStretch * 0.85;
      ctx.lineWidth = 12;
      ctx.strokeStyle = cFurBrown;
      ctx.beginPath();
      ctx.moveTo(15, hY + 15);
      ctx.lineTo(punchVal, hY + 45); // Embestida descendente
      ctx.stroke();
      ctx.fillStyle = "#222222"; // Pezuña
      ctx.beginPath();
      ctx.ellipse(punchVal, hY + 45, 9, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cabeza con sombrero rosa
      ctx.fillStyle = cFurFace;
      ctx.beginPath();
      ctx.arc(0, hY - 26, 14, 0, Math.PI * 2);
      ctx.fill();
      
      // Sombrero rosa de Chopper con cruz blanca
      ctx.fillStyle = cPinkHat;
      ctx.beginPath();
      ctx.ellipse(0, hY - 38, 22, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-12, hY - 54, 24, 18);
      // Cruz blanca
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-7, hY - 47, 14, 4);
      ctx.fillRect(-2, hY - 52, 4, 14);

      ctx.restore();
      return;
    }

    // 3. ESTADO NORMAL Y ATTAK DE KUNG FU POINT (Chopper chiquito y tierno)
    ctx.save();
    
    // Si hace ataque rápido fast, se estira en salto de Kung Fu y hace cara graciosa
    const cY = isFast ? -25 + bodyYOffset : bodyYOffset;

    // Piernas tiernas cortitas del reno (con pezuñas negras)
    ctx.lineWidth = 6;
    ctx.strokeStyle = cFurBrown;
    ctx.lineCap = "round";
    // Pierna izq
    ctx.beginPath();
    ctx.moveTo(-11, -18 + cY);
    ctx.lineTo(-15, 0);
    ctx.stroke();
    ctx.fillStyle = "#222222";
    ctx.beginPath();
    ctx.ellipse(-15, 2, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pierna der
    ctx.beginPath();
    ctx.moveTo(10, -18 + cY);
    ctx.lineTo(14, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(14, 2, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pantalones cortos color azul turquesa de Chopper
    ctx.fillStyle = cBluePants;
    ctx.fillRect(-12, -22 + cY, 24, 8);

    // Torso tierno de Chopper cubierto de pelaje brown
    ctx.fillStyle = cFurBrown;
    ctx.beginPath();
    ctx.ellipse(0, -42 + cY, 13 * waveScale, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Símbolo médico blanco de Hiriluk bordado sutilmente
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fillRect(-1, -44 + cY, 2, 6);
    ctx.fillRect(-3, -42 + cY, 6, 2);

    // CABEZA tierna (gran sombrero rosa con cruz blanca y cuernos pequeños en los lados)
    const hY = -68 + cY;
    ctx.fillStyle = cFurFace;
    ctx.beginPath();
    ctx.ellipse(0, hY, 16, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mejillas de pelusa de Chopper
    ctx.fillStyle = cFurBrown;
    ctx.beginPath();
    ctx.arc(-14, hY + 1, 4, 0, Math.PI * 2);
    ctx.arc(14, hY + 1, 4, 0, Math.PI * 2);
    ctx.fill();

    // ¡LA PRECIOSA NARIZ AZUL DE CHOPPER! (Mística, pequeña, redonda y brillante)
    ctx.fillStyle = cBlueNose;
    ctx.beginPath();
    ctx.arc(0, hY, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // Ojos negros grandes y brillantes llenos de inocencia
    ctx.fillStyle = "#222222";
    ctx.beginPath();
    ctx.arc(-6, hY - 3, 3, 0, Math.PI * 2);
    ctx.arc(6, hY - 3, 3, 0, Math.PI * 2);
    ctx.fill();
    // Brillos blancos en los ojos
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-7, hY - 4, 1, 0, Math.PI * 2);
    ctx.arc(5, hY - 4, 1, 0, Math.PI * 2);
    ctx.fill();

    // Antlers (Cuernos) tiernos ramificados al costado izquierdo y derecho del sombrero
    ctx.strokeStyle = "#5c3317";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-13, hY - 14);
    ctx.lineTo(-24, hY - 24);
    ctx.moveTo(-18, hY - 19);
    ctx.lineTo(-24, hY - 16);
    
    ctx.moveTo(13, hY - 14);
    ctx.lineTo(24, hY - 24);
    ctx.moveTo(18, hY - 19);
    ctx.lineTo(24, hY - 16);
    ctx.stroke();

    // EL GRAN SOMBRERO ROSA DE HIRILUK (Chopper hat)
    ctx.fillStyle = cPinkHat;
    ctx.beginPath();
    ctx.ellipse(0, hY - 10, 24, 10, 0, 0, Math.PI * 2); // Ala del sombrero
    ctx.fill();
    // Corona del sombrero
    ctx.fillRect(-13, hY - 29, 26, 20);
    
    // La gran cruz médica blanca de Chopper del sombrero
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-7, hY - 22, 14, 4);
    ctx.fillRect(-2, hY - 27, 4, 14);

    // BRAZOS (En ataque de Kung Fu Point giran rápido, sino son pezuñitas descansando)
    if (isFast) {
      // Chopper Kung Fu Point chop! Puño de pezuña veloz estirable
      ctx.save();
      const chopReach = 14 + this.punchStretch * 0.75;
      
      ctx.lineWidth = 6;
      ctx.strokeStyle = cFurBrown;
      ctx.beginPath();
      ctx.moveTo(10, hY + 12);
      ctx.lineTo(chopReach, hY + 16);
      ctx.stroke();

      // Círculo de impacto de Kung Fu aire "Ho-Cha!"
      ctx.strokeStyle = "rgba(255,182,193,0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(chopReach + 6, hY + 16, 12, 0, Math.PI * 2);
      ctx.stroke();
      
      ctx.restore();
    } else {
      // Bracitos pezuñas normales colgantes tiernas
      ctx.lineWidth = 6;
      ctx.strokeStyle = cFurBrown;
      ctx.beginPath();
      ctx.moveTo(11, hY + 14);
      ctx.quadraticCurveTo(17, hY + 22, 12, hY + 28);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * DIBUJO VECTORIAL DETALLADO DE VINSMOKE SANJI (Pierna Negra - Diable Jambe)
   */
  private drawSanji(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cBlackSuit = "#151515";
    const cSkin = "#fbe5da";
    const cBlondeHair = "#ffd014";
    const cYellowShirt = "#faf4a2";
    const cTieBlue = "#103c80";

    const isFast = this.state === FighterState.HITTING_FAST;
    const isSpecial = this.state === FighterState.HITTING_SPECIAL;
    const isKick = this.state === FighterState.HITTING_KICK;

    // 1. PIERNAS CON TRAJE NEGRO (Sanji pelea SOLO con pies, uno de ellos siempre brillando en llamas Diable Jambe!)
    ctx.lineWidth = 10;
    ctx.lineCap = "round";

    // Pierna Izquierda Pasiva
    ctx.strokeStyle = cBlackSuit;
    ctx.beginPath();
    ctx.moveTo(-12, -30 + bodyYOffset);
    ctx.lineTo(-18, 0);
    ctx.stroke();
    // Zapato de cuero brillante negro
    ctx.fillStyle = "#0c0c0c";
    ctx.beginPath();
    ctx.ellipse(-18, 2, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pierna Derecha - ¡Siempre encendida con Diable Jambe! (Naranja candente/Amarillo)
    ctx.save();
    if (isKick) {
      // Patada Diable Jambe Flambage Shot extendida hacia adelante
      const kickReach = 20 + this.punchStretch * 1.15;
      ctx.strokeStyle = "#ff4d00";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(12, -30 + bodyYOffset);
      ctx.lineTo(kickReach, -15 + bodyYOffset);
      ctx.stroke();

      // Zapato en fuego ardiente
      ctx.fillStyle = "#ffe600";
      ctx.beginPath();
      ctx.ellipse(kickReach, -15 + bodyYOffset, 14, 6, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Círculo de ráfagas de fuego girando
      ctx.strokeStyle = "rgba(255, 60, 0, 0.8)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(kickReach, -15 + bodyYOffset, 18, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Postura normal levantando un poco el pie derecho listo para golpear
      ctx.strokeStyle = "#e02d00"; // Pierna derecha algo rojiza por calor
      ctx.beginPath();
      ctx.moveTo(10, -30 + bodyYOffset);
      ctx.quadraticCurveTo(18, -15 + bodyYOffset, 12, -4);
      ctx.stroke();

      // Detalle de zapato derecho envuelto en fuego
      ctx.fillStyle = "#ffaa00";
      ctx.beginPath();
      ctx.ellipse(12, -4, 11, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. TORSO (Camisa amarilla con chaqueta negra clásica de Sanji)
    ctx.fillStyle = cYellowShirt;
    ctx.beginPath();
    ctx.ellipse(0, -78 + bodyYOffset, 14 * waveScale, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Corbata azul fina
    ctx.strokeStyle = cTieBlue;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -96 + bodyYOffset);
    ctx.lineTo(-2, -74 + bodyYOffset);
    ctx.stroke();

    // Chaqueta negra elegante abotonada
    ctx.fillStyle = cBlackSuit;
    ctx.beginPath();
    ctx.ellipse(-12, -75 + bodyYOffset, 7, 24, 0.08, 0, Math.PI * 2);
    ctx.ellipse(12, -75 + bodyYOffset, 7, 24, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // 3. CABEZA DE SANJI (Rubio con flequillo tapando el ojo, cigarrillo inolvidable)
    const headY = -118 + bodyYOffset;
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 14, 0, Math.PI * 2);
    ctx.fill();

    // Ojo izquierdo
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(5, headY - 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#103c80";
    ctx.beginPath();
    ctx.arc(5, headY - 2, 1, 0, Math.PI * 2);
    ctx.fill();

    // Ceja rizada
    ctx.strokeStyle = "#403000";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(5, headY - 6, 2.5, 0, Math.PI, true);
    ctx.stroke();

    // El cigarrillo con brasa brillante y humo ondulante realista
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-3, headY + 5);
    ctx.lineTo(-12, headY + 7);
    ctx.stroke();

    // Brasa encendida parpadeante
    const glowScale = 1.0 + Math.sin(this.tick * 0.25) * 0.3;
    ctx.fillStyle = "#ff5500";
    ctx.beginPath();
    ctx.arc(-12, headY + 7, 1.3 * glowScale, 0, Math.PI * 2);
    ctx.fill();

    // Humo ondulante realista subiendo con frecuencia de onda
    ctx.strokeStyle = "rgba(236, 240, 241, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const smokeX = -12;
    const smokeY = headY + 7;
    ctx.moveTo(smokeX, smokeY);
    ctx.bezierCurveTo(
      smokeX - 6 + Math.sin(this.tick * 0.1) * 5,
      smokeY - 8,
      smokeX - 14 + Math.cos(this.tick * 0.08) * 6,
      smokeY - 18,
      smokeX - 8 + Math.sin(this.tick * 0.06) * 8,
      smokeY - 28
    );
    ctx.stroke();

    // Cabello rubio
    ctx.fillStyle = cBlondeHair;
    ctx.beginPath();
    ctx.arc(0, headY - 10, 13, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-14, headY - 6);
    ctx.lineTo(-9, headY + 8);
    ctx.lineTo(-3, headY - 5);
    ctx.lineTo(1, headY + 11);
    ctx.lineTo(6, headY - 3);
    ctx.lineTo(14, headY - 5);
    ctx.closePath();
    ctx.fill();

    // 4. BRAZOS EN LOS BOLSILLOS
    ctx.save();
    ctx.lineWidth = 9;
    ctx.strokeStyle = cBlackSuit;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(-12, -78 + bodyYOffset);
    ctx.quadraticCurveTo(-22, -64 + bodyYOffset, -15, -45 + bodyYOffset);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(12, -78 + bodyYOffset);
    ctx.quadraticCurveTo(22, -64 + bodyYOffset, 15, -45 + bodyYOffset);
    ctx.stroke();
    ctx.restore();

    // 5. ATAQUES ESPECIALES
    if (isSpecial) {
      // CONCASSÉ - Patada de fuego aéreo girando en 360 grados
      ctx.save();
      ctx.shadowColor = "rgba(255, 30, 0, 0.9)";
      ctx.shadowBlur = 30;

      const angle = (this.tick * 0.35) % (Math.PI * 2);
      ctx.translate(25, -60 + bodyYOffset);
      ctx.rotate(angle);

      const gradient = ctx.createRadialGradient(0, 0, 10, 0, 0, 95);
      gradient.addColorStop(0, "rgba(255, 230, 0, 0.95)");
      gradient.addColorStop(0.4, "rgba(255, 90, 0, 0.7)");
      gradient.addColorStop(1, "rgba(220, 0, 0, 0)");

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, 95, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-80, 0);
      ctx.lineTo(80, 0);
      ctx.moveTo(0, -80);
      ctx.lineTo(0, 80);
      ctx.stroke();
      ctx.restore();
    } else if (isFast) {
      // COLLIER SHOT - Combo rápido de patadas
      ctx.save();
      ctx.lineWidth = 7;
      ctx.strokeStyle = "#ffd014";
      ctx.shadowColor = "rgba(255, 140, 0, 0.85)";
      ctx.shadowBlur = 20;

      const strikeDist = 35 + this.punchStretch * 1.1;
      ctx.beginPath();
      ctx.moveTo(10, -50 + bodyYOffset);
      ctx.quadraticCurveTo(strikeDist * 0.8, -75 + bodyYOffset, strikeDist, -40 + bodyYOffset);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 100, 0, 0.45)";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(15, -45, strikeDist * 0.8, -Math.PI / 6, Math.PI / 4);
      ctx.stroke();
      ctx.restore();
    }
  }

  /**
   * DIBUJO VECTORIAL DETALLADO DE MONKEY D. LUFFY BASE (Versión clásica pre-Gear / Red Hawk)
   */
  private drawLuffyBase(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cRedVest = "#c01a22";
    const cSkin = "#fcd4c5";
    const cBlackHair = "#1c1c1f";
    const cSashYellow = "#f3cb0e";
    const cBlueShorts = "#1a468c";
    const cStrawHat = "#e0be6c";
    const cHatRedBand = "#b81c20";

    const isFast = this.state === FighterState.HITTING_FAST;
    const isSpecial = this.state === FighterState.HITTING_SPECIAL;
    const isKick = this.state === FighterState.HITTING_KICK;

    // 1. PIERNAS CON SANDALIAS DE PAJA
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.strokeStyle = cSkin;

    const drawLegLuffyBase = (startX: number, endX: number, kneeY: number, legYOffset: number) => {
      ctx.beginPath();
      ctx.moveTo(startX, -30 + bodyYOffset);
      ctx.quadraticCurveTo(startX + (endX - startX) * 0.5, kneeY + legYOffset, endX, 0);
      ctx.stroke();

      ctx.fillStyle = "#8e7845";
      ctx.beginPath();
      ctx.ellipse(endX, 3, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    drawLegLuffyBase(-13, -20, -10, bodyYOffset * 0.5);
    drawLegLuffyBase(12, 17, -10, bodyYOffset * 0.5);

    // Pantalones cortos
    ctx.fillStyle = cBlueShorts;
    ctx.fillRect(-17, -35 + bodyYOffset, 14, 15);
    ctx.fillRect(3, -35 + bodyYOffset, 14, 15);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-18, -24 + bodyYOffset, 16, 5);
    ctx.fillRect(2, -24 + bodyYOffset, 16, 5);

    // Faja amarilla
    ctx.fillStyle = cSashYellow;
    ctx.fillRect(-16, -42 + bodyYOffset, 32 * waveScale, 10);
    ctx.beginPath();
    ctx.moveTo(8, -40 + bodyYOffset);
    ctx.lineTo(16, -15 + bodyYOffset);
    ctx.lineTo(11, -15 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    // 2. TORSO CON CICATRIZ EN X
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.ellipse(0, -78 + bodyYOffset, 15 * waveScale, 27, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cRedVest;
    ctx.beginPath();
    ctx.ellipse(-13, -75 + bodyYOffset, 6, 23, 0.1, 0, Math.PI * 2);
    ctx.ellipse(13, -75 + bodyYOffset, 6, 23, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(180, 45, 30, 0.85)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, -85 + bodyYOffset);
    ctx.lineTo(10, -65 + bodyYOffset);
    ctx.moveTo(10, -85 + bodyYOffset);
    ctx.lineTo(-10, -65 + bodyYOffset);
    ctx.stroke();

    // 3. CABEZA Y CEJA, SONRISA Y SOMBRERO
    const headY = -118 + bodyYOffset;
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-5, headY - 2, 3, 0, Math.PI * 2);
    ctx.arc(5, headY - 2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(-5, headY - 2, 1.2, 0, Math.PI * 2);
    ctx.arc(5, headY - 2, 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#a03d32";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(3, headY + 3);
    ctx.lineTo(9, headY + 3);
    ctx.stroke();

    ctx.strokeStyle = "#151515";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-10, headY - 6);
    ctx.lineTo(-2, headY - 4);
    ctx.moveTo(2, headY - 4);
    ctx.lineTo(10, headY - 6);
    ctx.stroke();

    ctx.strokeStyle = "#901010";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, headY + 5, 5.5, 0, Math.PI);
    ctx.stroke();

    ctx.fillStyle = cBlackHair;
    ctx.beginPath();
    ctx.arc(0, headY - 10, 13, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-14, headY - 7);
    ctx.lineTo(-18, headY - 18);
    ctx.lineTo(-8, headY - 11);
    ctx.lineTo(-5, headY - 21);
    ctx.lineTo(2, headY - 12);
    ctx.lineTo(7, headY - 20);
    ctx.lineTo(13, headY - 7);
    ctx.lineTo(17, headY - 14);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = cStrawHat;
    ctx.beginPath();
    ctx.ellipse(0, headY - 11, 23, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, headY - 15, 12, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cHatRedBand;
    ctx.fillRect(-11, headY - 14, 22, 4);

    // 4. ATAQUES Y BRAZOS
    if (isFast) {
      ctx.save();
      const reachDist = 25 + this.punchStretch * 1.25;
      const armY = -74 + bodyYOffset;

      ctx.strokeStyle = cSkin;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(12, armY);
      ctx.lineTo(reachDist - 10, armY);
      ctx.stroke();

      ctx.fillStyle = cRedVest;
      ctx.beginPath();
      ctx.ellipse(12, armY, 6, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = cSkin;
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#111111";
      ctx.beginPath();
      ctx.arc(reachDist, armY, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(reachDist + 1, armY, 15, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();
      ctx.restore();
    } else if (isSpecial) {
      ctx.save();
      const armReach = 35 + this.punchStretch * 1.4;
      const hawkY = -72 + bodyYOffset;

      ctx.strokeStyle = "#222222";
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(12, hawkY);
      ctx.lineTo(armReach - 15, hawkY);
      ctx.stroke();

      ctx.strokeStyle = "#ff2222";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(12, hawkY + 5);
      ctx.lineTo(armReach - 15, hawkY + 5);
      ctx.stroke();

      const rFuego = 26;
      const fireGrad = ctx.createRadialGradient(armReach - 6, hawkY - 6, 3, armReach, hawkY, rFuego);
      fireGrad.addColorStop(0, "#ffffbb");
      fireGrad.addColorStop(0.35, "#ff6a00");
      fireGrad.addColorStop(0.85, "#eb2020");
      fireGrad.addColorStop(1, "rgba(100,0,0,0)");
      ctx.fillStyle = fireGrad;
      ctx.beginPath();
      ctx.arc(armReach, hawkY, rFuego, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#111111";
      ctx.strokeStyle = "#ff4d4d";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(armReach, hawkY, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      ctx.lineWidth = 9;
      ctx.strokeStyle = cSkin;
      
      ctx.beginPath();
      ctx.moveTo(12, -74 + bodyYOffset);
      ctx.quadraticCurveTo(24, -60 + bodyYOffset, 16, -42 + bodyYOffset);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-12, -74 + bodyYOffset);
      ctx.quadraticCurveTo(-20, -58 + bodyYOffset, -15, -42 + bodyYOffset);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawNami(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cSkin = "#fcd4c5";
    const cOrangeHair = "#e67e22";
    const cGoldStaff = "#f1c40f";
    const cBlueJean = "#2e86de";
    const cBikiniLine = "#10ac84";

    const isFast = this.state === FighterState.HITTING_FAST;
    const isKick = this.state === FighterState.HITTING_KICK;
    const isSpecial = this.state === FighterState.HITTING_SPECIAL;

    ctx.lineWidth = 10;
    ctx.strokeStyle = cSkin;
    ctx.beginPath();
    ctx.moveTo(-10, -28 + bodyYOffset);
    ctx.lineTo(-14, 0);
    ctx.moveTo(10, -28 + bodyYOffset);
    ctx.lineTo(14, 0);
    ctx.stroke();

    ctx.fillStyle = cBlueJean;
    ctx.fillRect(-14, -30 + bodyYOffset, 28, 14);

    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.ellipse(0, -68 + bodyYOffset, 12 * waveScale, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tatuaje icónico de Nami en el hombro izquierdo (Molinillo y mandarina de Arlong Park)
    ctx.strokeStyle = "#1b1464";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(-11, -74 + bodyYOffset, 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-11, -77 + bodyYOffset);
    ctx.lineTo(-11, -71 + bodyYOffset);
    ctx.moveTo(-14, -74 + bodyYOffset);
    ctx.lineTo(-8, -74 + bodyYOffset);
    ctx.stroke();

    ctx.fillStyle = cBikiniLine;
    ctx.beginPath();
    ctx.arc(-5, -68 + bodyYOffset, 6, 0, Math.PI * 2);
    ctx.arc(5, -68 + bodyYOffset, 6, 0, Math.PI * 2);
    ctx.fill();

    const headY = -106 + bodyYOffset;
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cOrangeHair;
    ctx.beginPath();
    ctx.arc(0, headY - 3, 13, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-13, headY - 2);
    ctx.quadraticCurveTo(-18, headY + 15, -14, headY + 30);
    ctx.lineTo(-6, headY);
    ctx.moveTo(13, headY - 2);
    ctx.quadraticCurveTo(18, headY + 15, 14, headY + 30);
    ctx.lineTo(6, headY);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-4, headY - 1, 2.5, 0, Math.PI * 2);
    ctx.arc(4, headY - 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2ecc71";
    ctx.beginPath();
    ctx.arc(-4, headY - 1, 1.2, 0, Math.PI * 2);
    ctx.arc(4, headY - 1, 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = cGoldStaff;
    ctx.lineWidth = 4;
    if (isFast || isKick) {
      ctx.beginPath();
      ctx.moveTo(-15, -60 + bodyYOffset);
      ctx.lineTo(45, -75 + bodyYOffset);
      ctx.stroke();
    } else if (isSpecial) {
      ctx.beginPath();
      ctx.moveTo(0, -60 + bodyYOffset);
      ctx.lineTo(15, -135 + bodyYOffset);
      ctx.stroke();

      ctx.fillStyle = "#ffe680";
      ctx.beginPath();
      ctx.arc(15, -135 + bodyYOffset, 8 + Math.sin(this.tick * 0.4) * 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(12, -35 + bodyYOffset);
      ctx.lineTo(14, -115 + bodyYOffset);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawUsopp(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cSkin = "#f5cd79";
    const cBrownHat = "#8d6e63";
    const cCurlyHair = "#1a1a1a";
    const cOveralls = "#f39c12";

    const isFast = this.state === FighterState.HITTING_FAST;
    const isSpecial = this.state === FighterState.HITTING_SPECIAL;

    ctx.lineWidth = 10;
    ctx.strokeStyle = cSkin;
    ctx.beginPath();
    ctx.moveTo(-8, -25 + bodyYOffset);
    ctx.lineTo(-12, 0);
    ctx.moveTo(8, -25 + bodyYOffset);
    ctx.lineTo(12, 0);
    ctx.stroke();

    ctx.fillStyle = cOveralls;
    ctx.fillRect(-13, -32 + bodyYOffset, 26, 15);

    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.ellipse(0, -65 + bodyYOffset, 13 * waveScale, 21, 0, 0, Math.PI * 2);
    ctx.fill();

    const headY = -102 + bodyYOffset;
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = cSkin;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(2, headY + 1);
    ctx.lineTo(12, headY + 1);
    ctx.stroke();

    ctx.fillStyle = cCurlyHair;
    ctx.beginPath();
    ctx.arc(-8, headY, 6, 0, Math.PI * 2);
    ctx.arc(8, headY, 6, 0, Math.PI * 2);
    ctx.arc(0, headY - 10, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cBrownHat;
    ctx.beginPath();
    ctx.ellipse(0, headY - 11, 14, 5, 0, 0, Math.PI * 2);
    ctx.arc(0, headY - 14, 8, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = "#5c3d2e";
    ctx.lineWidth = 3;
    if (isFast || isSpecial) {
      ctx.beginPath();
      ctx.moveTo(-10, -65 + bodyYOffset);
      ctx.lineTo(25, -68 + bodyYOffset);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(25, -78 + bodyYOffset);
      ctx.lineTo(25, -58 + bodyYOffset);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-12, -40 + bodyYOffset);
      ctx.lineTo(-14, -95 + bodyYOffset);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawRobin(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cSkin = "#fcd4c5";
    const cBlackHair = "#2c3e50";
    const cPurpleSkirt = "#8e44ad";
    const cBlueVest = "#2980b9";

    const isSpecial = this.state === FighterState.HITTING_SPECIAL;

    ctx.fillStyle = cPurpleSkirt;
    ctx.beginPath();
    ctx.moveTo(-15, -30 + bodyYOffset);
    ctx.lineTo(-20, 0);
    ctx.lineTo(20, 0);
    ctx.lineTo(15, -30 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.ellipse(0, -68 + bodyYOffset, 12 * waveScale, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cBlueVest;
    ctx.fillRect(-13, -78 + bodyYOffset, 6, 16);
    ctx.fillRect(7, -78 + bodyYOffset, 6, 16);

    const headY = -105 + bodyYOffset;
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-3, headY - 1, 2, 0, Math.PI * 2);
    ctx.arc(3, headY - 1, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2980b9";
    ctx.beginPath();
    ctx.arc(-3, headY - 1, 1, 0, Math.PI * 2);
    ctx.arc(3, headY - 1, 1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cBlackHair;
    ctx.beginPath();
    ctx.arc(0, headY - 2, 12, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-12, headY - 2, 5, 20);
    ctx.fillRect(7, headY - 2, 5, 20);
    ctx.fillRect(-10, headY - 2, 20, 32);

    // Gafas de sol icónicas de Nico Robin en su frente (Lentes naranjas con montura fina oscura)
    ctx.fillStyle = "#e67e22"; // Color ámbar/naranja de sus lentes
    ctx.beginPath();
    ctx.roundRect(-7, headY - 7, 5, 3.5, 1);
    ctx.roundRect(2, headY - 7, 5, 3.5, 1);
    ctx.fill();
    ctx.strokeStyle = "#1a252f"; // Montura negra
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-7, headY - 7, 5, 3.5, 1);
    ctx.roundRect(2, headY - 7, 5, 3.5, 1);
    ctx.stroke();

    if (isSpecial) {
      ctx.fillStyle = "#ff7979";
      for (let i = 0; i < 8; i++) {
        const px = Math.sin(this.tick * 0.2 + i) * 60;
        const py = -80 + bodyYOffset + Math.cos(this.tick * 0.1 + i) * 50;
        ctx.beginPath();
        ctx.ellipse(px, py, 14, 5, Math.PI / 4 + i, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawFranky(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cSkin = "#b2bec3";
    const cCyanHair = "#00d2d3";
    const cHatShirt = "#ff6b6b";
    const cMetal = "#74b9ff";

    const isFast = this.state === FighterState.HITTING_FAST;
    const isSpecial = this.state === FighterState.HITTING_SPECIAL;

    ctx.lineWidth = 14;
    ctx.strokeStyle = "#ffeaa7";
    ctx.beginPath();
    ctx.moveTo(-18, -25 + bodyYOffset);
    ctx.lineTo(-12, 0);
    ctx.moveTo(18, -25 + bodyYOffset);
    ctx.lineTo(12, 0);
    ctx.stroke();

    ctx.lineWidth = 8;
    ctx.strokeStyle = cSkin;
    ctx.beginPath();
    ctx.moveTo(-15, -15);
    ctx.lineTo(-12, 0);
    ctx.moveTo(15, -15);
    ctx.lineTo(12, 0);
    ctx.stroke();

    ctx.fillStyle = cHatShirt;
    ctx.beginPath();
    ctx.ellipse(0, -68 + bodyYOffset, 32 * waveScale, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fffa65";
    ctx.beginPath();
    ctx.arc(-26, -72 + bodyYOffset, 11, 0, Math.PI * 2);
    ctx.arc(26, -72 + bodyYOffset, 11, 0, Math.PI * 2);
    ctx.fill();

    const headY = -116 + bodyYOffset;
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cCyanHair;
    ctx.beginPath();
    ctx.moveTo(-13, headY - 11);
    ctx.quadraticCurveTo(0, headY - 45, 18, headY - 32);
    ctx.lineTo(13, headY - 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#222222";
    ctx.fillRect(-10, headY - 4, 20, 5);

    ctx.fillStyle = cMetal;
    if (isFast) {
      ctx.fillRect(15 + Math.sin(this.tick * 0.4) * 35, -78 + bodyYOffset, 26, 20);
    } else if (isSpecial) {
      ctx.fillRect(25, -82 + bodyYOffset, 35, 30);
    } else {
      ctx.fillRect(-35, -60 + bodyYOffset, 12, 25);
      ctx.fillRect(23, -60 + bodyYOffset, 12, 25);
    }
  }

  private drawBrook(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cSkeleton = "#ffffff";
    const cBlackSuit = "#2c3e50";
    const cAfro = "#1e1e1e";
    const cOrangeCravat = "#f39c12";

    const isFast = this.state === FighterState.HITTING_FAST;
    const isSpecial = this.state === FighterState.HITTING_SPECIAL;

    ctx.lineWidth = 6;
    ctx.strokeStyle = cBlackSuit;
    ctx.beginPath();
    ctx.moveTo(-8, -30 + bodyYOffset);
    ctx.lineTo(-12, 0);
    ctx.moveTo(8, -30 + bodyYOffset);
    ctx.lineTo(12, 0);
    ctx.stroke();

    ctx.fillStyle = cBlackSuit;
    ctx.fillRect(-12, -75 + bodyYOffset, 24, 45);

    ctx.fillStyle = cOrangeCravat;
    ctx.fillRect(-5, -72 + bodyYOffset, 10, 8);

    const headY = -112 + bodyYOffset;
    ctx.fillStyle = cSkeleton;
    ctx.beginPath();
    ctx.arc(0, headY, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(-4, headY - 1, 2.2, 0, Math.PI * 2);
    ctx.arc(4, headY - 1, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-6, headY + 5);
    ctx.lineTo(6, headY + 5);
    ctx.moveTo(-4, headY + 3);
    ctx.lineTo(-4, headY + 7);
    ctx.moveTo(0, headY + 3);
    ctx.lineTo(0, headY + 7);
    ctx.moveTo(4, headY + 3);
    ctx.lineTo(4, headY + 7);
    ctx.stroke();

    ctx.save();
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = cAfro;
    ctx.beginPath();
    ctx.arc(0, headY - 2, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#34495e";
    ctx.fillRect(-12, headY - 21, 24, 4);
    ctx.fillRect(-8, headY - 36, 16, 15);

    ctx.strokeStyle = "#95a5a6";
    ctx.lineWidth = 3.2;
    ctx.save();
    if (isFast) {
      ctx.strokeStyle = "#81ecec";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(10, -70 + bodyYOffset);
      ctx.lineTo(48, -85 + bodyYOffset);
      ctx.stroke();
    } else if (isSpecial) {
      ctx.beginPath();
      ctx.moveTo(5, -70 + bodyYOffset);
      ctx.lineTo(38, -105 + bodyYOffset);
      ctx.stroke();
    } else {
      ctx.strokeStyle = "#8e44ad";
      ctx.beginPath();
      ctx.moveTo(8, -40 + bodyYOffset);
      ctx.lineTo(11, -90 + bodyYOffset);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawJinbe(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cBlueNormal = "#3498db";
    const cOrangeCoat = "#e67e22";

    const isSpecial = this.state === FighterState.HITTING_SPECIAL;

    ctx.lineWidth = 14;
    ctx.strokeStyle = cBlueNormal;
    ctx.beginPath();
    ctx.moveTo(-16, -20 + bodyYOffset);
    ctx.lineTo(-20, 0);
    ctx.moveTo(16, -20 + bodyYOffset);
    ctx.lineTo(20, 0);
    ctx.stroke();

    ctx.fillStyle = cOrangeCoat;
    ctx.beginPath();
    ctx.ellipse(0, -64 + bodyYOffset, 33 * waveScale, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.arc(-18, -64 + bodyYOffset, 7, 0, Math.PI * 2);
    ctx.arc(18, -64 + bodyYOffset, 7, 0, Math.PI * 2);
    ctx.fill();

    const headY = -112 + bodyYOffset;
    ctx.fillStyle = cBlueNormal;
    ctx.beginPath();
    ctx.arc(0, headY, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.arc(-14, headY + 12, 6, 0, Math.PI * 2);
    ctx.arc(14, headY + 12, 6, 0, Math.PI * 2);
    ctx.arc(0, headY + 16, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2c3e50";
    ctx.beginPath();
    ctx.arc(0, headY - 18, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(-5, headY, 2, 0, Math.PI * 2);
    ctx.arc(5, headY, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-9, headY + 10);
    ctx.lineTo(-6, headY + 3);
    ctx.lineTo(-3, headY + 10);
    ctx.moveTo(9, headY + 10);
    ctx.lineTo(6, headY + 3);
    ctx.lineTo(3, headY + 10);
    ctx.closePath();
    ctx.fill();

    if (isSpecial) {
      const grad = ctx.createLinearGradient(-40, -60 + bodyYOffset, 65, -60 + bodyYOffset);
      grad.addColorStop(0, "rgba(52, 152, 219, 0.2)");
      grad.addColorStop(0.5, "rgba(52, 152, 219, 0.9)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0.85)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(10, -64 + bodyYOffset);
      ctx.lineTo(75, -55 + bodyYOffset);
      ctx.stroke();
    }
  }

  private drawSecuas(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cRedBandana = "#cb2d3e";
    const cBlueShirt = "#1f4068";
    const cWhiteStripes = "#ffffff";
    const cBlackPants = "#111111";
    const cSkin = "#fbe3cc";
    const cSteel = "#cbd5e1";
    const cGold = "#f1c40f";

    // 1. Piernas con Pantalón Negro
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.strokeStyle = cBlackPants;
    
    // Pierna Izquierda
    ctx.beginPath();
    ctx.moveTo(-12, -28 + bodyYOffset);
    ctx.quadraticCurveTo(-15, -15 + bodyYOffset * 0.5, -18, 0);
    ctx.stroke();
    
    // Pierna Derecha
    ctx.beginPath();
    ctx.moveTo(12, -28 + bodyYOffset);
    ctx.quadraticCurveTo(15, -15 + bodyYOffset * 0.5, 18, 0);
    ctx.stroke();

    // Detalle de botas negras
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.ellipse(-18, 3, 11, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(18, 3, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Torso: Remera Azul con Franjas Blancas
    ctx.fillStyle = cBlueShirt;
    ctx.beginPath();
    ctx.ellipse(0, -68 + bodyYOffset, 18 * waveScale, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dibujamos las franjas blancas sobre la remera azul usando path clip de la remera azul
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -68 + bodyYOffset, 18 * waveScale, 26, 0, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = cWhiteStripes;
    ctx.fillRect(-25, -82 + bodyYOffset, 50, 4);
    ctx.fillRect(-25, -72 + bodyYOffset, 50, 4);
    ctx.fillRect(-25, -62 + bodyYOffset, 50, 4);
    ctx.fillRect(-25, -52 + bodyYOffset, 50, 4);
    ctx.restore();

    // Cinturón de cuero
    ctx.fillStyle = "#2c3e50";
    ctx.fillRect(-16, -45 + bodyYOffset, 32, 6);
    ctx.fillStyle = cGold;
    ctx.fillRect(-4, -48 + bodyYOffset, 8, 8);

    // 3. Cabeza con Pañuelo Rojo
    const headY = -110 + bodyYOffset;
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 14, 0, Math.PI * 2);
    ctx.fill();

    // Ojos
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-4, headY - 1, 2.5, 0, Math.PI * 2);
    ctx.arc(4, headY - 1, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(-4, headY - 1, 1, 0, Math.PI * 2);
    ctx.arc(4, headY - 1, 1, 0, Math.PI * 2);
    ctx.fill();

    // Cejas fruncidas
    ctx.strokeStyle = "#333333";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-8, headY - 5);
    ctx.lineTo(-1, headY - 4);
    ctx.moveTo(1, headY - 4);
    ctx.lineTo(8, headY - 5);
    ctx.stroke();

    // Cicatriz
    ctx.strokeStyle = "rgba(192, 57, 43, 0.85)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-9, headY + 3);
    ctx.lineTo(-4, headY + 7);
    ctx.stroke();

    // Pañuelo Rojo (Bandana)
    ctx.fillStyle = cRedBandana;
    ctx.beginPath();
    ctx.arc(0, headY - 2, 14, Math.PI, Math.PI * 2);
    ctx.lineTo(14, headY - 2);
    ctx.lineTo(-14, headY - 2);
    ctx.closePath();
    ctx.fill();

    // Colas del pañuelo rojo atadas atrás
    ctx.beginPath();
    ctx.moveTo(-12, headY - 2);
    ctx.lineTo(-24, headY + 5);
    ctx.lineTo(-18, headY + 9);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(-10, headY - 4);
    ctx.lineTo(-21, headY + 12);
    ctx.lineTo(-15, headY + 13);
    ctx.closePath();
    ctx.fill();

    // 4. Espada e Interacciones de Ataque
    const isAttackingFast = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK;
    const isAttackingSpecial = this.state === FighterState.HITTING_SPECIAL;

    if (isAttackingFast || isAttackingSpecial) {
      ctx.save();
      ctx.lineWidth = 6;
      ctx.strokeStyle = cSteel;
      ctx.shadowColor = "rgba(255, 60, 60, 0.6)";
      ctx.shadowBlur = 10;

      // Brazo extendido hacia adelante
      ctx.fillStyle = cSkin;
      ctx.beginPath();
      ctx.ellipse(18, -75 + bodyYOffset, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Espada (Hoja larga)
      ctx.beginPath();
      ctx.moveTo(25, -75 + bodyYOffset);
      ctx.quadraticCurveTo(55, -84 + bodyYOffset, 75, -92 + bodyYOffset);
      ctx.stroke();

      // Guarda dorada
      ctx.fillStyle = cGold;
      ctx.beginPath();
      ctx.arc(25, -75 + bodyYOffset, 5, 0, Math.PI * 2);
      ctx.fill();

      // Mango
      ctx.strokeStyle = "#5c3d24";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(21, -74 + bodyYOffset);
      ctx.lineTo(15, -72 + bodyYOffset);
      ctx.stroke();

      ctx.restore();
    } else {
      ctx.save();
      ctx.strokeStyle = cSteel;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-14, -44 + bodyYOffset);
      ctx.lineTo(-32, -18 + bodyYOffset);
      ctx.stroke();

      ctx.strokeStyle = cGold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, -44 + bodyYOffset);
      ctx.lineTo(-8, -52 + bodyYOffset);
      ctx.stroke();
      ctx.restore();

      // Brazos pasivos
      ctx.fillStyle = cSkin;
      ctx.beginPath();
      ctx.ellipse(-16, -68 + bodyYOffset, 5, 12, 0.1, 0, Math.PI * 2);
      ctx.ellipse(16, -68 + bodyYOffset, 5, 12, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  public drawEquippedWeapon(ctx: CanvasRenderingContext2D, bodyYOffset: number) {
    if (!this.equippedWeapon) return;

    ctx.save();
    
    // Si ataca, estiramos la posición
    const isAttacking = this.state === FighterState.HITTING_FAST || 
                        this.state === FighterState.HITTING_KICK || 
                        this.state === FighterState.HITTING_SPECIAL;
    
    if (isAttacking) {
      // Posición de la mano extendida atacando
      ctx.translate(28, -65 + bodyYOffset);
      ctx.rotate(-Math.PI / 6);
    } else {
      // Posición de la empuñadura guardada en la espalda/cintura
      ctx.translate(-14, -58 + bodyYOffset);
      ctx.rotate(Math.PI / 4);
    }

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (this.equippedWeapon === "sandai" || this.equippedWeapon === "shusui" || this.equippedWeapon === "kusanagi" || this.equippedWeapon === "gryphon") {
      // Hilt de la espada
      ctx.strokeStyle = this.equippedWeapon === "sandai" ? "#7f1d1d" : this.equippedWeapon === "shusui" ? "#4c1d95" : this.equippedWeapon === "kusanagi" ? "#1e3a8a" : "#451a03";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-15, 0);
      ctx.lineTo(-4, 0);
      ctx.stroke();

      // Guard (Tsuba)
      ctx.fillStyle = this.equippedWeapon === "gryphon" ? "#fbbf24" : this.equippedWeapon === "kusanagi" ? "#93c5fd" : "#d97706";
      ctx.beginPath();
      ctx.arc(-4, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      // Blade larga
      ctx.strokeStyle = this.equippedWeapon === "shusui" ? "#18181b" : "#f8fafc";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(26, -1);
      ctx.stroke();

      // Brillo del borde elemental
      const glowColor = this.equippedWeapon === "sandai" ? "rgba(239, 68, 68, 0.85)" : 
                        this.equippedWeapon === "shusui" ? "rgba(168, 85, 247, 0.85)" : 
                        this.equippedWeapon === "gryphon" ? "rgba(250, 204, 21, 0.85)" : "rgba(59, 130, 246, 0.85)";
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(26, -1);
      ctx.stroke();

      // Pequeñas chispas si es un arma legendaria activa
      if (Math.random() > 0.7) {
        ctx.fillStyle = glowColor;
        ctx.beginPath();
        ctx.arc(10 + Math.random() * 16, -4 + Math.random() * 8, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (this.equippedWeapon === "climatact") {
      // Bastón del Clima tact (Nami)
      ctx.strokeStyle = "#0ea5e9";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-16, 16);
      ctx.lineTo(16, -16);
      ctx.stroke();

      // Tres orbes del clima
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(-10, 10, 4.5, 0, Math.PI * 2);
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.arc(10, -10, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Pequeño arco eléctrico alrededor
      if (Math.random() > 0.6) {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.8)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-15 + Math.random() * 30, -15 + Math.random() * 30);
        ctx.quadraticCurveTo(Math.random() * 10, Math.random() * 10, -15 + Math.random() * 30, -15 + Math.random() * 30);
        ctx.stroke();
      }
    } else if (this.equippedWeapon === "pistol") {
      // Pistola Flintlock Pirata o Pistola de Chispa
      ctx.fillStyle = "#475569"; // Cañón metálico
      ctx.strokeStyle = "#b45309"; // Empuñadura de madera de nogal
      ctx.lineWidth = 3;

      // Dibujar empuñadura curvada
      ctx.beginPath();
      ctx.moveTo(-12, 10);
      ctx.quadraticCurveTo(-14, 0, -4, -2);
      ctx.stroke();

      // Cañón principal
      ctx.fillRect(-4, -6, 24, 6);

      // Martillo de disparo y placa de chispa (Detalles dorados)
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(-2, -10, 4, 4);

      // Gatillo
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(-2, 4, 3, 0, Math.PI, true);
      ctx.stroke();

      // Brillo del disparo si está atacando
      if (isAttacking) {
        ctx.save();
        ctx.translate(20, -3);
        const flashGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, 15);
        flashGrad.addColorStop(0, "rgba(251, 146, 60, 1)");
        flashGrad.addColorStop(0.5, "rgba(239, 68, 68, 0.8)");
        flashGrad.addColorStop(1, "transparent");
        ctx.fillStyle = flashGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (this.equippedWeapon === "axe") {
      // Hacha de Dos Filos (Battle Axe)
      // Asta/Mango
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-12, 14);
      ctx.lineTo(12, -14);
      ctx.stroke();

      // Doble hoja metálica
      ctx.fillStyle = "#64748b"; // Metal
      ctx.strokeStyle = "#cbd5e1"; // Borde nítido
      ctx.lineWidth = 1.5;

      // Hoja derecha (hacia arriba/afuera)
      ctx.beginPath();
      ctx.moveTo(4, -4);
      ctx.bezierCurveTo(18, -18, 22, -6, 12, 6);
      ctx.bezierCurveTo(8, 2, 4, -1, 4, -4);
      ctx.fill();
      ctx.stroke();

      // Hoja izquierda (hacia abajo/dentro)
      ctx.beginPath();
      ctx.moveTo(-4, 4);
      ctx.bezierCurveTo(-18, 18, -22, 6, -12, -6);
      ctx.bezierCurveTo(-8, -2, -4, 1, -4, 4);
      ctx.fill();
      ctx.stroke();

      // Detalle central de refuerzo
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      // Aura de poder del hacha
      ctx.strokeStyle = "rgba(16, 185, 129, 0.4)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.equippedWeapon === "hammer") {
      // Martillo de Guerra Pesado (Heavy Warhammer)
      // Mango largo
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-12, 12);
      ctx.lineTo(10, -10);
      ctx.stroke();

      // Cabeza del martillo rectangular masivo
      ctx.save();
      ctx.translate(10, -10);
      ctx.rotate(Math.PI / 4);
      
      // Bloque del martillo
      ctx.fillStyle = "#4b5563";
      ctx.strokeStyle = "#9ca3af";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-8, -16, 16, 32, 3);
      ctx.fill();
      ctx.stroke();

      // Engastes de oro / detalles rúnicos
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(-2, -16, 4, 32);

      // Picos en los costados
      ctx.fillStyle = "#d1d5db";
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(-13, 0);
      ctx.lineTo(-8, -4);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(13, 0);
      ctx.lineTo(8, -4);
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }

  private drawDeku(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cSuit = "#0f766e"; // Verde azulado oscuro heroico
    const cSkin = "#fbe5da";
    const cHairGreen = "#047857"; // Verde pelo
    const cHairDark = "#064e3b"; // Sombras de pelo
    const cBootsRed = "#dc2626"; // Botas rojas icónicas
    const cGlovesWhite = "#f8fafc";
    const cYellowRespirator = "#fbbf24";

    const headY = -110 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;

    // 1. PIERNAS Y BOTAS
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.strokeStyle = cSuit;

    // Pierna Izquierda
    ctx.beginPath();
    ctx.moveTo(-11, -30 + bodyYOffset);
    ctx.lineTo(-18, 0);
    ctx.stroke();

    // Pierna Derecha
    ctx.beginPath();
    ctx.moveTo(11, -30 + bodyYOffset);
    ctx.lineTo(18, 0);
    ctx.stroke();

    // Botas Rojas Grandes
    ctx.fillStyle = cBootsRed;
    ctx.beginPath();
    ctx.ellipse(-18, 2, 12, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(18, 2, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Suelas Negras
    ctx.fillStyle = "#111111";
    ctx.fillRect(-26, 4, 14, 2);
    ctx.fillRect(12, 4, 14, 2);

    // 2. TORSO (Traje Beta con rayas blancas)
    ctx.fillStyle = cSuit;
    ctx.beginPath();
    ctx.ellipse(0, -70 + bodyYOffset, 16 * waveScale, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cinturón rojo
    ctx.fillStyle = cBootsRed;
    ctx.fillRect(-15 * waveScale, -50 + bodyYOffset, 30 * waveScale, 5);

    // Rayas blancas del traje de Deku
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-10 * waveScale, -80 + bodyYOffset);
    ctx.lineTo(-6 * waveScale, -52 + bodyYOffset);
    ctx.moveTo(10 * waveScale, -80 + bodyYOffset);
    ctx.lineTo(6 * waveScale, -52 + bodyYOffset);
    ctx.stroke();

    // Respirador/Máscara amarilla en el cuello (Cowl)
    ctx.fillStyle = cYellowRespirator;
    ctx.beginPath();
    ctx.arc(0, -92 + bodyYOffset, 9, 0, Math.PI, false);
    ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-6, -92 + bodyYOffset, 12, 2);

    // 3. CABEZA
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 14, 0, Math.PI * 2);
    ctx.fill();

    // Ojos determinados de Deku (Verdes)
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-5, headY - 1, 3.5, 0, Math.PI * 2);
    ctx.arc(5, headY - 1, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#10b981"; // Iris verde brillante
    ctx.beginPath();
    ctx.arc(-5, headY - 1, 2, 0, Math.PI * 2);
    ctx.arc(5, headY - 1, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000000"; // Pupilas
    ctx.beginPath();
    ctx.arc(-5, headY - 1, 0.8, 0, Math.PI * 2);
    ctx.arc(5, headY - 1, 0.8, 0, Math.PI * 2);
    ctx.fill();

    // Pecas tiernas pero determinados en las mejillas
    ctx.fillStyle = "#d97706";
    ctx.fillRect(-9, headY + 4, 1, 1);
    ctx.fillRect(-7, headY + 3, 1, 1);
    ctx.fillRect(7, headY + 3, 1, 1);
    ctx.fillRect(9, headY + 4, 1, 1);

    // Cejas oscuras fruncidas
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-9, headY - 5);
    ctx.lineTo(-2, headY - 3);
    ctx.moveTo(2, headY - 3);
    ctx.lineTo(9, headY - 5);
    ctx.stroke();

    // Boca determinada o grito de Smash
    if (isAttacking) {
      ctx.fillStyle = "#991b1b";
      ctx.beginPath();
      ctx.arc(0, headY + 6, 4, 0, Math.PI, false);
      ctx.fill();
    } else {
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4, headY + 6);
      ctx.lineTo(4, headY + 6);
      ctx.stroke();
    }

    // Pelo rizado desordenado icónico (Triángulos encadenados alrededor de la cabeza)
    ctx.fillStyle = cHairGreen;
    const hairSpikes = [
      [-16, -8, -12, -22], [-11, -12, -6, -24], [-6, -14, 0, -25], 
      [0, -14, 6, -25], [11, -12, 6, -24], [16, -8, 12, -22],
      [-15, 2, -18, -8], [15, 2, 18, -8], [-5, -6, -9, -15], [5, -6, 9, -15]
    ];
    for (const spike of hairSpikes) {
      ctx.beginPath();
      ctx.moveTo(spike[0], headY + spike[1]);
      ctx.lineTo(spike[2], headY + spike[3] - 4);
      ctx.lineTo(spike[0] + 10, headY + spike[1]);
      ctx.closePath();
      ctx.fill();
    }
    // Toques oscuros en el pelo
    ctx.fillStyle = cHairDark;
    const darkSpikes = [
      [-10, -10, -8, -20], [0, -13, 2, -22], [8, -10, 6, -20]
    ];
    for (const spike of darkSpikes) {
      ctx.beginPath();
      ctx.moveTo(spike[0], headY + spike[1]);
      ctx.lineTo(spike[2], headY + spike[3]);
      ctx.lineTo(spike[0] + 6, headY + spike[1]);
      ctx.closePath();
      ctx.fill();
    }

    // 4. BRAZOS Y EFECTOS SMASH
    if (isAttacking) {
      ctx.save();
      const punchReach = 20 + this.punchStretch * 1.2;
      ctx.strokeStyle = cSuit;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(12, -72 + bodyYOffset);
      ctx.lineTo(punchReach, -74 + bodyYOffset);
      ctx.stroke();

      // Guantelete Blanco Air Force extendido
      ctx.fillStyle = cGlovesWhite;
      ctx.beginPath();
      ctx.arc(punchReach, -74 + bodyYOffset, 8, 0, Math.PI * 2);
      ctx.fill();

      // Rayas azules del guante
      ctx.fillStyle = "#2563eb";
      ctx.fillRect(punchReach - 4, -78 + bodyYOffset, 3, 8);

      // Efecto ráfaga de viento (Delaware Smash / Air Pressure Wave)
      ctx.strokeStyle = "rgba(103, 232, 249, 0.6)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(punchReach + 10, -74 + bodyYOffset, 12 + Math.sin(this.tick * 0.4) * 4, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();
      ctx.restore();
    } else {
      // Brazos en reposo listos para boxear
      ctx.fillStyle = cGlovesWhite;
      ctx.beginPath();
      ctx.ellipse(-14, -68 + bodyYOffset, 6, 10, 0.2, 0, Math.PI * 2);
      ctx.ellipse(14, -68 + bodyYOffset, 6, 10, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Franjas azules del guante
      ctx.fillStyle = "#2563eb";
      ctx.fillRect(-16, -65 + bodyYOffset, 4, 3);
      ctx.fillRect(12, -65 + bodyYOffset, 4, 3);
    }
  }

  private drawGoku(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cOrange = "#ea580c"; // Gi naranja clásico
    const cBlue = "#1d4ed8"; // Camiseta interior azul y cinturón
    const cSkin = "#fed7aa";
    const cHairGold = "#facc15"; // Pelo Súper Saiyajin amarillo
    const cHairShine = "#fef08a"; // Reflejos de ki en el pelo

    const headY = -112 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;
    const isSpecial = this.state === FighterState.HITTING_SPECIAL;

    // 1. PIERNAS Y BOTAS
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.strokeStyle = cOrange;

    // Pierna Izquierda
    ctx.beginPath();
    ctx.moveTo(-12, -30 + bodyYOffset);
    ctx.lineTo(-18, 0);
    ctx.stroke();

    // Pierna Derecha
    ctx.beginPath();
    ctx.moveTo(12, -30 + bodyYOffset);
    ctx.lineTo(18, 0);
    ctx.stroke();

    // Botas de Combate Azules con líneas amarillas
    ctx.fillStyle = cBlue;
    ctx.beginPath();
    ctx.ellipse(-18, 2, 11, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(18, 2, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#dc2626"; // Bordes rojos del calzado
    ctx.fillRect(-22, 1, 8, 1.5);
    ctx.fillRect(14, 1, 8, 1.5);

    // 2. TORSO (Gi de la Escuela Tortuga)
    // Undershirt azul
    ctx.fillStyle = cBlue;
    ctx.beginPath();
    ctx.ellipse(0, -74 + bodyYOffset, 15 * waveScale, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chaleco naranja encima con escote en V
    ctx.fillStyle = cOrange;
    ctx.beginPath();
    ctx.ellipse(0, -70 + bodyYOffset, 17 * waveScale, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Escote en V recortado
    ctx.fillStyle = cBlue;
    ctx.beginPath();
    ctx.moveTo(-7 * waveScale, -90 + bodyYOffset);
    ctx.lineTo(0, -72 + bodyYOffset);
    ctx.lineTo(7 * waveScale, -90 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    // Símbolo "Kanjis" clásico (Círculo blanco con letras negras en el pecho)
    const symX = 7 * waveScale;
    const symY = -72 + bodyYOffset;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(symX, symY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Dibujo del Kanji "悟" simplificado dentro del círculo para máxima fidelidad
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(symX - 2, symY - 2);
    ctx.lineTo(symX + 2, symY - 2);
    ctx.moveTo(symX, symY - 2.5);
    ctx.lineTo(symX, symY + 2.5);
    ctx.moveTo(symX - 2.5, symY + 1.5);
    ctx.lineTo(symX + 2.5, symY + 1.5);
    ctx.stroke();

    // Cinta / Faja de cinturón azul
    ctx.fillStyle = cBlue;
    ctx.fillRect(-16 * waveScale, -52 + bodyYOffset, 32 * waveScale, 6);
    // Extremos del lazo cayendo
    ctx.beginPath();
    ctx.moveTo(-6, -48 + bodyYOffset);
    ctx.lineTo(-12, -32 + bodyYOffset);
    ctx.lineTo(-4, -48 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    // 3. CABEZA
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 13, 0, Math.PI * 2);
    ctx.fill();

    // Ojos de combate serios de Goku (Celestes Super Saiyajin)
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-4, headY - 1, 2.5, 0, Math.PI * 2);
    ctx.arc(4, headY - 1, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#06b6d4"; // Iris celeste cian
    ctx.beginPath();
    ctx.arc(-4, headY - 1, 1.2, 0, Math.PI * 2);
    ctx.arc(4, headY - 1, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Cejas doradas inclinadas de furia guerrera
    ctx.strokeStyle = cHairGold;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-8, headY - 4);
    ctx.lineTo(-2, headY - 3);
    ctx.moveTo(2, headY - 3);
    ctx.lineTo(8, headY - 4);
    ctx.stroke();

    // Boca
    if (isAttacking) {
      ctx.fillStyle = "#7f1d1d";
      ctx.beginPath();
      ctx.arc(0, headY + 5, 4.5, 0, Math.PI, false);
      ctx.fill();
    } else {
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-3, headY + 5);
      ctx.lineTo(3, headY + 5);
      ctx.stroke();
    }

    // Pelo Súper Saiyajin dorado extremadamente spiky (Mechones afilados hacia arriba y lados)
    ctx.fillStyle = cHairGold;
    const spikes = [
      [-14, -6, -24, -14], [-12, -12, -25, -28], [-6, -14, -14, -38], 
      [0, -14, 0, -42], [6, -14, 14, -38], [12, -12, 25, -28], 
      [14, -6, 24, -14], [-4, -8, -6, -18], [4, -8, 6, -18]
    ];
    for (const spike of spikes) {
      ctx.beginPath();
      ctx.moveTo(spike[0], headY + spike[1]);
      ctx.lineTo(spike[2], headY + spike[3] - 2);
      ctx.lineTo(spike[0] + 12, headY + spike[1]);
      ctx.closePath();
      ctx.fill();
    }

    // Reflejo de luz brillante en el pelo
    ctx.fillStyle = cHairShine;
    const shineSpikes = [
      [-5, -14, -10, -32], [0, -14, 0, -36], [5, -14, 10, -32]
    ];
    for (const spike of shineSpikes) {
      ctx.beginPath();
      ctx.moveTo(spike[0], headY + spike[1]);
      ctx.lineTo(spike[2], headY + spike[3]);
      ctx.lineTo(spike[0] + 5, headY + spike[1]);
      ctx.closePath();
      ctx.fill();
    }

    // 4. BRAZOS Y ATAQUES DE KI (Kamehameha / Golpes de ráfaga)
    if (isSpecial) {
      // Goku cargando / lanzando un KAMEHAMEHA gigante
      ctx.save();
      const beamX = 25;
      const beamY = -70 + bodyYOffset;

      // Brazo extendido hacia adelante
      ctx.strokeStyle = cOrange;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(10, beamY);
      ctx.lineTo(beamX, beamY);
      ctx.stroke();

      // Esfera de energía de Ki Kamehameha entre las manos
      const sphereRadius = 15 + Math.sin(this.tick * 0.5) * 4;
      const kiGrad = ctx.createRadialGradient(beamX, beamY, 2, beamX, beamY, sphereRadius);
      kiGrad.addColorStop(0, "#ffffff");
      kiGrad.addColorStop(0.3, "#93c5fd");
      kiGrad.addColorStop(1, "rgba(59, 130, 246, 0.85)");
      
      ctx.fillStyle = kiGrad;
      ctx.shadowColor = "#3b82f6";
      ctx.shadowBlur = 30;
      ctx.beginPath();
      ctx.arc(beamX, beamY, sphereRadius, 0, Math.PI * 2);
      ctx.fill();

      // Gran rayo de energía Kamehameha saliendo hacia adelante
      ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
      ctx.lineWidth = 14 + Math.sin(this.tick * 0.4) * 6;
      ctx.beginPath();
      ctx.moveTo(beamX, beamY);
      ctx.lineTo(beamX + 350, beamY);
      ctx.stroke();

      // Borde del haz del rayo azul cian
      ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
      ctx.lineWidth = 22 + Math.sin(this.tick * 0.4) * 8;
      ctx.beginPath();
      ctx.moveTo(beamX, beamY);
      ctx.lineTo(beamX + 350, beamY);
      ctx.stroke();
      ctx.restore();
    } else if (isAttacking) {
      // Puñetazo Z veloz extendido
      ctx.save();
      const punchReach = 20 + this.punchStretch * 1.15;
      ctx.strokeStyle = cOrange;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(10, -75 + bodyYOffset);
      ctx.lineTo(punchReach, -75 + bodyYOffset);
      ctx.stroke();

      // Brazalete azul
      ctx.fillStyle = cBlue;
      ctx.fillRect(punchReach - 5, -79 + bodyYOffset, 4, 8);

      // Puño de piel
      ctx.fillStyle = cSkin;
      ctx.beginPath();
      ctx.arc(punchReach, -75 + bodyYOffset, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // Brazos pasivos de artes marciales en guardia clásica de Goku
      ctx.fillStyle = cBlue;
      ctx.beginPath();
      ctx.ellipse(-14, -70 + bodyYOffset, 5, 12, 0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = cOrange;
      ctx.beginPath();
      ctx.ellipse(14, -70 + bodyYOffset, 6, 11, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Muñequeras azules pasivas
      ctx.fillStyle = cBlue;
      ctx.fillRect(-17, -62 + bodyYOffset, 4, 4);
      ctx.fillRect(11, -63 + bodyYOffset, 4, 4);
    }
  }

  private drawAsta(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cVest = "#18181b"; // Chaleco negro de los Toros Negros
    const cSkin = "#fbe5da";
    const cHairGray = "#94a3b8"; // Pelo gris ceniza de Asta
    const cHairDark = "#475569";
    const cHeadband = "#09090b"; // Banda negra de cabeza con Toro de oro
    const cGold = "#eab308";
    const cBoots = "#4b5563";

    const headY = -108 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;

    // 1. PIERNAS Y BOTAS
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#d1d5db"; // Pantalón blanco/gris claro de Asta

    // Pierna Izquierda
    ctx.beginPath();
    ctx.moveTo(-11, -30 + bodyYOffset);
    ctx.lineTo(-18, 0);
    ctx.stroke();

    // Pierna Derecha
    ctx.beginPath();
    ctx.moveTo(11, -30 + bodyYOffset);
    ctx.lineTo(18, 0);
    ctx.stroke();

    // Botas marrones
    ctx.fillStyle = cBoots;
    ctx.beginPath();
    ctx.ellipse(-18, 2, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(18, 2, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. TORSO (Ropa de Asta con chaqueta recortada de Toros Negros)
    // Camisa blanca interior
    ctx.fillStyle = "#f3f4f6";
    ctx.beginPath();
    ctx.ellipse(0, -70 + bodyYOffset, 15 * waveScale, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chaqueta negra Toros Negros (Cubre solo hombros y espalda)
    ctx.fillStyle = cVest;
    ctx.beginPath();
    ctx.ellipse(0, -78 + bodyYOffset, 16 * waveScale, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Emblema de la Orden del Toro dorado bordado en la capa izquierda
    ctx.fillStyle = cGold;
    ctx.beginPath();
    ctx.arc(-8 * waveScale, -76 + bodyYOffset, 3, 0, Math.PI * 2);
    ctx.fill();

    // Cinturón de cuero marrón con porta-grimorio
    ctx.fillStyle = "#78350f";
    ctx.fillRect(-15 * waveScale, -52 + bodyYOffset, 30 * waveScale, 6);
    // Grimorio de 5 hojas colgando a un lado
    ctx.fillStyle = "#27272a";
    ctx.fillRect(-18 * waveScale, -48 + bodyYOffset, 6, 12);
    ctx.fillStyle = cGold; // Trébol dorado de 5 hojas
    ctx.fillRect(-16 * waveScale, -44 + bodyYOffset, 2, 2);

    // 3. CABEZA
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 13, 0, Math.PI * 2);
    ctx.fill();

    // Ojos verdes determinados e hiperactivos de Asta
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-4, headY - 1, 2.5, 0, Math.PI * 2);
    ctx.arc(4, headY - 1, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#22c55e"; // Ojos verdes bosque
    ctx.beginPath();
    ctx.arc(-4, headY - 1, 1.2, 0, Math.PI * 2);
    ctx.arc(4, headY - 1, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Cejas oscuras súper enfadadas
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-7, headY - 5);
    ctx.lineTo(-2, headY - 4);
    ctx.moveTo(2, headY - 4);
    ctx.lineTo(7, headY - 5);
    ctx.stroke();

    // Boca determinada o gritando apasionadamente
    if (isAttacking) {
      ctx.fillStyle = "#990000";
      ctx.beginPath();
      ctx.arc(0, headY + 5, 4.5, 0, Math.PI, false);
      ctx.fill();
    } else {
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4, headY + 5);
      ctx.lineTo(4, headY + 5);
      ctx.stroke();
    }

    // Banda negra del pelo
    ctx.fillStyle = cHeadband;
    ctx.fillRect(-13, headY - 9, 26, 5);
    // Trébol dorado de 3 hojas en el centro de la banda
    ctx.fillStyle = cGold;
    ctx.fillRect(-2, headY - 9, 4, 3);

    // Pelo gris cenizo spiky (mechones salvajes sobre la banda y arriba)
    ctx.fillStyle = cHairGray;
    const hairSpikes = [
      [-15, -6, -23, -13], [-13, -11, -21, -22], [-8, -13, -14, -32], 
      [-2, -13, -4, -34], [4, -13, 6, -34], [9, -13, 16, -32], 
      [14, -11, 23, -22], [15, -6, 23, -13], [-4, -6, -3, -16], [4, -6, 3, -16]
    ];
    for (const spike of hairSpikes) {
      ctx.beginPath();
      ctx.moveTo(spike[0], headY + spike[1]);
      ctx.lineTo(spike[2], headY + spike[3] - 2);
      ctx.lineTo(spike[0] + 11, headY + spike[1]);
      ctx.closePath();
      ctx.fill();
    }

    // 4. ESPADA DANMA GIGANTE (Mata-Demonios pesada de hierro negro)
    if (isAttacking) {
      ctx.save();
      const weaponX = 18;
      const weaponY = -70 + bodyYOffset;

      // Brazo extendido de Asta
      ctx.fillStyle = cSkin;
      ctx.beginPath();
      ctx.ellipse(weaponX, weaponY, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Espada Mata-Demonios (Danma) de Hierro Negro Rústico
      ctx.strokeStyle = "#27272a";
      ctx.lineWidth = 11;
      ctx.lineCap = "square";
      ctx.beginPath();
      ctx.moveTo(weaponX + 5, weaponY);
      ctx.lineTo(weaponX + 85, weaponY - 20); // Hoja gigante
      ctx.stroke();

      // Núcleo de metal gris gastado
      ctx.strokeStyle = "#52525b";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(weaponX + 8, weaponY);
      ctx.lineTo(weaponX + 80, weaponY - 18);
      ctx.stroke();

      // Guarda cruzada masiva de hierro negro
      ctx.fillStyle = "#18181b";
      ctx.fillRect(weaponX + 3, weaponY - 15, 6, 30);

      // Mango
      ctx.strokeStyle = "#71717a";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(weaponX + 3, weaponY);
      ctx.lineTo(weaponX - 8, weaponY + 4);
      ctx.stroke();

      // Aura de antimagia negra y escarlata rodeando la Danma
      ctx.strokeStyle = "rgba(0, 0, 0, 0.75)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(weaponX + 45, weaponY - 10, 32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      // Brazos musculosos en reposo
      ctx.fillStyle = cSkin;
      ctx.beginPath();
      ctx.ellipse(-14, -68 + bodyYOffset, 6, 12, 0.1, 0, Math.PI * 2);
      ctx.ellipse(14, -68 + bodyYOffset, 6, 12, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Mangas cortas de chaqueta negra
      ctx.fillStyle = cVest;
      ctx.beginPath();
      ctx.ellipse(-14, -76 + bodyYOffset, 7, 6, 0.1, 0, Math.PI * 2);
      ctx.ellipse(14, -76 + bodyYOffset, 7, 6, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawKoro(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cYellow = "#facc15"; // Amarillo icónico de Koro-sensei
    const cRobe = "#18181b"; // Capa académica negra
    const cTie = "#ea580c"; // Corbata naranja con símbolo de luna menguante amarilla
    const cSkin = "#fde047";

    const headY = -110 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;

    // 1. TENTÁCULOS DE SOPORTE INFERIORES (Reemplazan piernas)
    // Dibujamos 4 tentáculos ondulantes abajo que sostienen su cuerpo
    ctx.lineWidth = 7.5;
    ctx.lineCap = "round";
    ctx.strokeStyle = cYellow;

    const timeFactor = this.tick * 0.18;
    for (let i = 0; i < 4; i++) {
      const offsetX = -15 + i * 10;
      const bend = Math.sin(timeFactor + i) * 12;
      ctx.beginPath();
      ctx.moveTo(offsetX, -35 + bodyYOffset);
      ctx.quadraticCurveTo(offsetX + bend, -15 + bodyYOffset * 0.5, offsetX + bend * 0.5, 3);
      ctx.stroke();

      // Esferas de tentáculo finales en el suelo
      ctx.fillStyle = cYellow;
      ctx.beginPath();
      ctx.arc(offsetX + bend * 0.5, 3, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. TORSO DE TONO ACADÉMICO NEGRO CON BORDE AMARILLO
    ctx.fillStyle = cRobe;
    ctx.beginPath();
    ctx.ellipse(0, -74 + bodyYOffset, 20 * waveScale, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Línea de costura vertical dorada académica
    ctx.fillStyle = "#eab308";
    ctx.fillRect(-2 * waveScale, -100 + bodyYOffset, 4 * waveScale, 45);

    // Corbata naranja distintiva
    ctx.fillStyle = cTie;
    ctx.beginPath();
    ctx.moveTo(-3 * waveScale, -84 + bodyYOffset);
    ctx.lineTo(3 * waveScale, -84 + bodyYOffset);
    ctx.lineTo(4 * waveScale, -56 + bodyYOffset);
    ctx.lineTo(0, -48 + bodyYOffset);
    ctx.lineTo(-4 * waveScale, -56 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    // Pequeño símbolo de luna menguante amarilla en la corbata
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(0, -66 + bodyYOffset, 2, 0, Math.PI * 2);
    ctx.fill();

    // 3. CABEZA REDONDA Y SONRIENTE (Un círculo perfecto amarillo gigante)
    ctx.fillStyle = cYellow;
    ctx.beginPath();
    ctx.arc(0, headY, 23, 0, Math.PI * 2);
    ctx.fill();

    // Gorro académico negro con borla dorada
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    // Rombo plano superior del gorro
    ctx.moveTo(-22, headY - 26);
    ctx.lineTo(0, headY - 32);
    ctx.lineTo(22, headY - 26);
    ctx.lineTo(0, headY - 20);
    ctx.closePath();
    ctx.fill();

    // Soporte del gorro en la cabeza
    ctx.fillRect(-10, headY - 23, 20, 4);

    // Hilo borla dorada cayendo al lado
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(10, headY - 24);
    ctx.lineTo(19, headY - 12);
    ctx.stroke();
    ctx.fillStyle = "#eab308";
    ctx.beginPath();
    ctx.arc(19, headY - 12, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Dos ojos de puntito negro caricaturesco
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(-7, headY - 3, 2, 0, Math.PI * 2);
    ctx.arc(7, headY - 3, 2, 0, Math.PI * 2);
    ctx.fill();

    // Enorme sonrisa de oreja a oreja semicircular blanca con dientes rayados en negro
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(0, headY + 4, 15, 0, Math.PI, false); // Gran sonrisa
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Líneas de dientes de Koro-sensei
    ctx.beginPath();
    ctx.clip(); // Limitar líneas al área de la boca
    ctx.strokeStyle = "#52525b";
    ctx.lineWidth = 1;
    // Línea horizontal central
    ctx.moveTo(-16, headY + 10);
    ctx.lineTo(16, headY + 10);
    // Rayas verticales de los dientes
    for (let x = -12; x <= 12; x += 4) {
      ctx.moveTo(x, headY + 4);
      ctx.lineTo(x, headY + 20);
    }
    ctx.stroke();
    ctx.restore();

    // Rubor rosa en las mejillas sonrientes si no está atacando
    if (!isAttacking) {
      ctx.fillStyle = "rgba(244, 63, 94, 0.4)";
      ctx.beginPath();
      ctx.arc(-14, headY + 5, 3.5, 0, Math.PI * 2);
      ctx.arc(14, headY + 5, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. BRAZOS TENTÁCULOS SUPERIORES (Wavy tentacles para boxear)
    ctx.strokeStyle = cYellow;
    ctx.lineWidth = 8.5;

    if (isAttacking) {
      // Tentáculos que azotan súper estirados hacia adelante
      const attackReach = 22 + this.punchStretch * 1.25;
      const waveOffsetY = Math.sin(this.tick * 0.6) * 15;

      ctx.beginPath();
      ctx.moveTo(14, -75 + bodyYOffset);
      ctx.quadraticCurveTo(14 + attackReach * 0.5, -75 + bodyYOffset - waveOffsetY, attackReach, -75 + bodyYOffset + waveOffsetY * 0.5);
      ctx.stroke();

      // Esfera/Mano de tentáculo al final
      ctx.fillStyle = cYellow;
      ctx.beginPath();
      ctx.arc(attackReach, -75 + bodyYOffset + waveOffsetY * 0.5, 6.5, 0, Math.PI * 2);
      ctx.fill();

      // Tentáculo secundario azotando también (doble golpe)
      ctx.beginPath();
      ctx.moveTo(10, -68 + bodyYOffset);
      ctx.quadraticCurveTo(10 + attackReach * 0.4, -68 + bodyYOffset + waveOffsetY, attackReach - 8, -68 + bodyYOffset - waveOffsetY * 0.4);
      ctx.stroke();
    } else {
      // Tentáculos en reposo cruzados educadamente o flotando rítmicamente
      const leftWiggle = Math.sin(this.tick * 0.12) * 8;
      const rightWiggle = Math.cos(this.tick * 0.12) * 8;

      ctx.beginPath();
      ctx.moveTo(-16, -72 + bodyYOffset);
      ctx.quadraticCurveTo(-26 + leftWiggle * 0.5, -60 + bodyYOffset + leftWiggle, -20 + leftWiggle, -48 + bodyYOffset);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(16, -72 + bodyYOffset);
      ctx.quadraticCurveTo(26 + rightWiggle * 0.5, -60 + bodyYOffset + rightWiggle, 20 + rightWiggle, -48 + bodyYOffset);
      ctx.stroke();
    }
  }

  private drawAce(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cSkin = "#f5cdb4";
    const cShorts = "#1e293b";
    const cOrangeHat = "#e67e22";
    const cRedBeads = "#e74c3c";
    const cBoots = "#111827";
    const cBlackHair = "#1e293b";

    const headY = -112 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;

    // 1. PIERNAS Y BOTAS
    ctx.fillStyle = cBoots;
    // Bota izquierda
    ctx.fillRect(-14, -20 + bodyYOffset, 8, 20);
    // Bota derecha
    ctx.fillRect(6, -20 + bodyYOffset, 8, 20);

    ctx.fillStyle = cSkin;
    // Piernas (muslo)
    ctx.fillRect(-12, -40 + bodyYOffset, 5, 20);
    ctx.fillRect(7, -40 + bodyYOffset, 5, 20);

    // Pantalones cortos negros/oscuros
    ctx.fillStyle = cShorts;
    ctx.fillRect(-15, -55 + bodyYOffset, 12, 16);
    ctx.fillRect(3, -55 + bodyYOffset, 12, 16);
    // Cinturón naranja con hebilla redonda dorada
    ctx.fillStyle = "#e67e22";
    ctx.fillRect(-15, -59 + bodyYOffset, 30, 5);
    ctx.fillStyle = "#f1c40f";
    ctx.beginPath();
    ctx.arc(0, -56.5 + bodyYOffset, 4, 0, Math.PI * 2);
    ctx.fill();

    // 2. TORSO DE EIZ (Musculoso sin camiseta, con collar de cuentas rojas)
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.ellipse(0, -82 + bodyYOffset, 14 * waveScale, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Collar icónico de cuentas rojas de Ace
    ctx.fillStyle = cRedBeads;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 7) * Math.PI + Math.PI * 0.05; // Collar semicircular en el cuello
      const bx = Math.cos(angle) * 11 * waveScale;
      const by = -92 + bodyYOffset + Math.sin(angle) * 7;
      ctx.beginPath();
      ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tatuaje "EIZ" en su brazo izquierdo
    ctx.save();
    ctx.fillStyle = "#2c3e50";
    ctx.font = "bold 6px monospace";
    ctx.fillText("E", -16, -82 + bodyYOffset);
    ctx.fillText("I", -16, -76 + bodyYOffset);
    ctx.fillText("Z", -16, -70 + bodyYOffset);
    ctx.restore();

    // 3. CABEZA, FRECKLES Y SOMBRERO VAQUERO ORANGE
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 14, 0, Math.PI * 2);
    ctx.fill();

    // Freckles / Pecas icónicas de Ace en las mejillas
    ctx.fillStyle = "#8d6e63";
    ctx.fillRect(-8, headY + 2, 1, 1);
    ctx.fillRect(-6, headY + 3, 1, 1);
    ctx.fillRect(5, headY + 3, 1, 1);
    ctx.fillRect(7, headY + 2, 1, 1);

    // Ojos determinados
    ctx.fillStyle = "#000000";
    ctx.fillRect(-5, headY - 1, 1.8, 1.8);
    ctx.fillRect(3, headY - 1, 1.8, 1.8);

    // Pelo negro spiky sobresaliendo del sombrero
    ctx.fillStyle = cBlackHair;
    // Patillas y flequillo
    ctx.beginPath();
    ctx.moveTo(-14, headY); ctx.lineTo(-10, headY + 7); ctx.lineTo(-7, headY);
    ctx.moveTo(14, headY); ctx.lineTo(10, headY + 7); ctx.lineTo(7, headY);
    ctx.moveTo(-6, headY - 5); ctx.lineTo(-3, headY + 3); ctx.lineTo(0, headY - 5);
    ctx.moveTo(0, headY - 5); ctx.lineTo(3, headY + 3); ctx.lineTo(6, headY - 5);
    ctx.fill();

    // Sombrero vaquero naranja icónico de Ace
    ctx.fillStyle = cOrangeHat;
    // ala del sombrero (ala elíptica curvada hacia arriba en los extremos)
    ctx.beginPath();
    ctx.ellipse(0, headY - 8, 22, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Copa del sombrero vaquero
    ctx.beginPath();
    ctx.moveTo(-11, headY - 8);
    ctx.lineTo(-9, headY - 23);
    ctx.quadraticCurveTo(0, headY - 28, 9, headY - 23);
    ctx.lineTo(11, headY - 8);
    ctx.closePath();
    ctx.fill();

    // Cinta azul del sombrero con las dos caras icónicas (feliz/triste)
    ctx.fillStyle = "#2980b9";
    ctx.fillRect(-10, headY - 12, 20, 3.5);

    // Mini caras icónicas del sombrero de Ace: Cara Feliz y Cara Triste
    // Cara triste (azul redondo, ojos puntito, boca triste)
    ctx.fillStyle = "#22a6b3";
    ctx.beginPath();
    ctx.arc(-5, headY - 10.2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#000000";
    ctx.fillRect(-6.2, headY - 11.2, 0.8, 0.8);
    ctx.fillRect(-4.6, headY - 11.2, 0.8, 0.8);
    ctx.beginPath();
    ctx.arc(-5, headY - 8.5, 1.2, 0, Math.PI, true);
    ctx.stroke();

    // Cara feliz (azul redondo, ojos puntito, boca feliz)
    ctx.fillStyle = "#22a6b3";
    ctx.beginPath();
    ctx.arc(5, headY - 10.2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#000000";
    ctx.fillRect(3.8, headY - 11.2, 0.8, 0.8);
    ctx.fillRect(5.4, headY - 11.2, 0.8, 0.8);
    ctx.beginPath();
    ctx.arc(5, headY - 10.5, 1.2, 0, Math.PI, false);
    ctx.stroke();

    // Collar colgante con cuentas del sombrero
    ctx.strokeStyle = "#e74c3c";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-8, headY - 8);
    ctx.lineTo(-12, headY + 8);
    ctx.stroke();

    // 4. BRAZOS ARDIENTES Y ATAQUES (Efectos de fuego espectaculares)
    // Dibujamos un aura de fuego siempre activa a baja opacidad
    ctx.save();
    const firePulse = Math.sin(this.tick * 0.2) * 5;
    ctx.fillStyle = "rgba(230, 126, 34, 0.25)";
    ctx.beginPath();
    ctx.arc(-10, -80 + bodyYOffset, 12 + firePulse, 0, Math.PI * 2);
    ctx.arc(10, -80 + bodyYOffset, 12 + firePulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = cSkin;
    if (isAttacking) {
      // Brazo extendido hacia adelante
      const reach = 18 + this.punchStretch * 1.2;
      ctx.beginPath();
      ctx.ellipse(reach * 0.5, -82 + bodyYOffset, reach * 0.5, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Puño de Fuego!
      ctx.save();
      ctx.shadowColor = "#e67e22";
      ctx.shadowBlur = 18;
      
      const grad = ctx.createRadialGradient(reach, -82 + bodyYOffset, 2, reach, -82 + bodyYOffset, 22 + firePulse);
      grad.addColorStop(0, "#fff066");
      grad.addColorStop(0.3, "#f39c12");
      grad.addColorStop(0.7, "#d35400");
      grad.addColorStop(1, "rgba(211, 84, 0, 0)");
      ctx.fillStyle = grad;
      
      ctx.beginPath();
      ctx.arc(reach, -82 + bodyYOffset, 22 + firePulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Si es el ataque especial, genera una estela masiva de fuego ondulante
      if (this.state === FighterState.HITTING_SPECIAL) {
        ctx.save();
        ctx.shadowColor = "#ff4d4d";
        ctx.shadowBlur = 25;
        const fireGrad = ctx.createLinearGradient(reach, -90 + bodyYOffset, reach + 180, -90 + bodyYOffset);
        fireGrad.addColorStop(0, "rgba(254, 240, 138, 0.95)");
        fireGrad.addColorStop(0.4, "rgba(249, 115, 22, 0.85)");
        fireGrad.addColorStop(0.8, "rgba(239, 68, 68, 0.6)");
        fireGrad.addColorStop(1, "rgba(239, 68, 68, 0)");
        
        ctx.fillStyle = fireGrad;
        ctx.beginPath();
        ctx.moveTo(reach, -105 + bodyYOffset);
        ctx.bezierCurveTo(reach + 60, -145 + bodyYOffset, reach + 120, -145 + bodyYOffset, reach + 180, -90 + bodyYOffset);
        ctx.bezierCurveTo(reach + 120, -35 + bodyYOffset, reach + 60, -35 + bodyYOffset, reach, -65 + bodyYOffset);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    } else {
      // Brazos normales relajados pero con chispas de fuego
      ctx.beginPath();
      ctx.ellipse(-15, -78 + bodyYOffset, 6, 12, 0.1, 0, Math.PI * 2);
      ctx.ellipse(15, -78 + bodyYOffset, 6, 12, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Chispas flotantes que suben desde sus hombros
      const sparkY = -90 + bodyYOffset - (this.tick % 30);
      const sparkXLeft = -14 + Math.sin(this.tick * 0.1) * 6;
      const sparkXRight = 14 + Math.cos(this.tick * 0.1) * 6;
      ctx.fillStyle = "#e67e22";
      ctx.fillRect(sparkXLeft, sparkY, 2.5, 2.5);
      ctx.fillStyle = "#ffaa00";
      ctx.fillRect(sparkXRight, sparkY - 5, 2, 2);
    }
  }

  private drawShanks(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cSkin = "#f5cdb4";
    const cShirt = "#f8fafc";
    const cSash = "#b7791f"; // Faja marrón dorada
    const cHairRed = "#c53030"; // Rojo icónico apagado de Shanks
    const cCape = "#1a202c"; // Capa negra

    const headY = -114 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;

    // 1. CAPA NEGRA TRASERA (Se dibuja atrás del cuerpo para que envuelva bien)
    ctx.save();
    ctx.fillStyle = cCape;
    const capeWiggle = Math.sin(this.tick * 0.1) * 4;
    ctx.beginPath();
    ctx.moveTo(-16, -95 + bodyYOffset);
    ctx.lineTo(16, -95 + bodyYOffset);
    ctx.quadraticCurveTo(24 + capeWiggle, -55 + bodyYOffset, 18 + capeWiggle, -12 + bodyYOffset);
    ctx.lineTo(-24 - capeWiggle, -12 + bodyYOffset);
    ctx.quadraticCurveTo(-26 - capeWiggle, -55 + bodyYOffset, -16, -95 + bodyYOffset);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. PIERNAS Y SANDALIAS
    ctx.fillStyle = "#a0aec0"; // Sandalias grises/marrones
    ctx.fillRect(-14, -14 + bodyYOffset, 7, 14);
    ctx.fillRect(7, -14 + bodyYOffset, 7, 14);

    ctx.fillStyle = cSkin;
    ctx.fillRect(-12, -30 + bodyYOffset, 4, 16);
    ctx.fillRect(8, -30 + bodyYOffset, 4, 16);

    // Pantalones piratas con parches de flores (puntos de colores característicos de Shanks)
    ctx.fillStyle = "#273043"; // Base oscura
    ctx.fillRect(-15, -55 + bodyYOffset, 11, 25);
    ctx.fillRect(4, -55 + bodyYOffset, 11, 25);
    // Puntitos florales decorativos (rojos y amarillos)
    ctx.fillStyle = "#e53e3e";
    ctx.fillRect(-12, -48 + bodyYOffset, 2, 2);
    ctx.fillRect(8, -42 + bodyYOffset, 2, 2);
    ctx.fillStyle = "#ecc94b";
    ctx.fillRect(-8, -40 + bodyYOffset, 2, 2);
    ctx.fillRect(5, -48 + bodyYOffset, 2, 2);

    // Faja / Sash dorado-marrón
    ctx.fillStyle = cSash;
    ctx.fillRect(-16, -59 + bodyYOffset, 32, 6);

    // 3. TORSO (Camisa blanca medio abierta mostrando pecho varonil con cicatrices)
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.ellipse(0, -84 + bodyYOffset, 15 * waveScale, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Camisa blanca abierta
    ctx.fillStyle = cShirt;
    ctx.beginPath();
    ctx.moveTo(-15, -84 + bodyYOffset);
    ctx.lineTo(-4, -84 + bodyYOffset);
    ctx.lineTo(0, -68 + bodyYOffset); // V abierta en el pecho
    ctx.lineTo(4, -84 + bodyYOffset);
    ctx.lineTo(15, -84 + bodyYOffset);
    ctx.lineTo(12, -59 + bodyYOffset);
    ctx.lineTo(-12, -59 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    // Cuello de la camisa levantado
    ctx.beginPath();
    ctx.moveTo(-15, -84 + bodyYOffset);
    ctx.lineTo(-18, -90 + bodyYOffset);
    ctx.lineTo(-9, -84 + bodyYOffset);
    ctx.moveTo(15, -84 + bodyYOffset);
    ctx.lineTo(18, -90 + bodyYOffset);
    ctx.lineTo(9, -84 + bodyYOffset);
    ctx.stroke();

    // Pecho descubierto sombreado con pectorales definidos
    ctx.strokeStyle = "rgba(0,0,0,0.12)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-6, -76 + bodyYOffset);
    ctx.lineTo(0, -72 + bodyYOffset);
    ctx.lineTo(6, -76 + bodyYOffset);
    ctx.stroke();

    // 4. CABEZA, CICATRIZ EN OJO IZQUIERDO Y PELO PELIRROJO
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 14, 0, Math.PI * 2);
    ctx.fill();

    // Pelo rojo elegante despeinado que enmarca su rostro
    ctx.fillStyle = cHairRed;
    // Patillas y flequillo
    ctx.beginPath();
    ctx.moveTo(-15, headY - 8);
    ctx.bezierCurveTo(-18, headY + 4, -12, headY + 11, -8, headY + 2);
    ctx.lineTo(-12, headY - 10);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(15, headY - 8);
    ctx.bezierCurveTo(18, headY + 4, 12, headY + 11, 8, headY + 2);
    ctx.lineTo(12, headY - 10);
    ctx.closePath();
    ctx.fill();

    // Cabello superior
    ctx.beginPath();
    ctx.arc(0, headY - 5, 14, Math.PI, 0, false);
    ctx.fill();
    // Mechones arriba rebeldes
    ctx.beginPath();
    ctx.moveTo(-8, headY - 14); ctx.lineTo(-12, headY - 22); ctx.lineTo(-2, headY - 15);
    ctx.moveTo(0, headY - 14); ctx.lineTo(1, headY - 24); ctx.lineTo(6, headY - 15);
    ctx.moveTo(8, headY - 14); ctx.lineTo(13, headY - 21); ctx.lineTo(11, headY - 10);
    ctx.fill();

    // Cicatriz triple icónica de Shanks en su ojo izquierdo
    ctx.strokeStyle = "#9b2c2c";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(4, headY - 4); ctx.lineTo(6, headY + 4);
    ctx.moveTo(6, headY - 4); ctx.lineTo(8, headY + 4);
    ctx.moveTo(8, headY - 4); ctx.lineTo(10, headY + 4);
    ctx.stroke();

    // Ojos fríos y barba de tres días (stubble)
    ctx.fillStyle = "#000000";
    ctx.fillRect(-5, headY - 1, 1.8, 1.8);
    ctx.fillRect(4, headY - 1, 1.8, 1.8);

    // Stubble / Barba rústica de Shanks
    ctx.fillStyle = "rgba(45, 55, 72, 0.35)";
    ctx.beginPath();
    ctx.arc(0, headY + 7, 9, 0, Math.PI, false);
    ctx.fill();

    // 5. FALTA DE BRAZO IZQUIERDO (¡Extremadamente fiel al Lore!)
    // Manga vacía de la capa colgando libremente
    ctx.fillStyle = cCape;
    ctx.beginPath();
    ctx.ellipse(-16, -78 + bodyYOffset, 3.5, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // 6. BRAZO DERECHO CON ESPADA GRIFFON Y HAKI DEL CONQUISTADOR
    if (isAttacking) {
      const reach = 22 + this.punchStretch * 1.1;
      
      // Brazo derecho extendido atacando
      ctx.fillStyle = cSkin;
      ctx.beginPath();
      ctx.ellipse(reach * 0.45, -80 + bodyYOffset, reach * 0.45, 4.5, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Espada Griffon (sable de Shanks con empuñadura icónica dorada y protector de cesta)
      ctx.save();
      ctx.translate(reach, -80 + bodyYOffset);
      ctx.rotate(-Math.PI * 0.1);

      // Hoja gris metálico pulido
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(58, -12); // Tajo largo
      ctx.stroke();

      // Guarda circular dorada icónica
      ctx.fillStyle = "#d97706";
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();

      // Mango
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-12, 3);
      ctx.stroke();

      ctx.restore();

      // EFECTOS DE HAKI DE CONQUISTADOR CARMESÍ NEGRO RAYOS (Haoshoku Haki!)
      ctx.save();
      ctx.shadowColor = "#e11d48";
      ctx.shadowBlur = 24;
      ctx.strokeStyle = "#ff003c";
      ctx.lineWidth = 2.5;
      
      // Rayos rojos negros crackle en diagonal
      ctx.beginPath();
      let hX = reach;
      let hY = -80 + bodyYOffset;
      ctx.moveTo(hX, hY);
      for (let j = 0; j < 4; j++) {
        hX += 25 + Math.random() * 15;
        hY += -12 + (Math.random() - 0.5) * 40;
        ctx.lineTo(hX, hY);
      }
      ctx.stroke();

      // Aura esferoide roja-oscura en el impacto del Haki
      const hakiPulse = 18 + Math.sin(this.tick * 0.3) * 6;
      const hakiGrad = ctx.createRadialGradient(reach + 60, -90 + bodyYOffset, 2, reach + 60, -90 + bodyYOffset, hakiPulse);
      hakiGrad.addColorStop(0, "rgba(255, 0, 60, 0.7)");
      hakiGrad.addColorStop(0.5, "rgba(10, 5, 15, 0.85)");
      hakiGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = hakiGrad;
      ctx.beginPath();
      ctx.arc(reach + 60, -90 + bodyYOffset, hakiPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Si es el ataque especial "Partida Divina" (Kamusari con onda de choque de Haki masiva)
      if (this.state === FighterState.HITTING_SPECIAL) {
        ctx.save();
        ctx.shadowColor = "#e11d48";
        ctx.shadowBlur = 35;
        
        const kamusariGrad = ctx.createLinearGradient(reach, -110 + bodyYOffset, reach + 210, -110 + bodyYOffset);
        kamusariGrad.addColorStop(0, "rgba(255, 241, 242, 0.98)");
        kamusariGrad.addColorStop(0.3, "rgba(225, 29, 72, 0.9)");
        kamusariGrad.addColorStop(0.7, "rgba(20, 5, 25, 0.8)");
        kamusariGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        
        ctx.fillStyle = kamusariGrad;
        // Enorme onda cortante creciente de energía
        ctx.beginPath();
        ctx.moveTo(reach + 20, -150 + bodyYOffset);
        ctx.quadraticCurveTo(reach + 130, -110 + bodyYOffset, reach + 210, -110 + bodyYOffset);
        ctx.quadraticCurveTo(reach + 110, -60 + bodyYOffset, reach + 20, -30 + bodyYOffset);
        ctx.quadraticCurveTo(reach + 80, -90 + bodyYOffset, reach + 20, -150 + bodyYOffset);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    } else {
      // Brazo derecho en reposo descansando sobre la empuñadura de su espada en el cinturón
      ctx.fillStyle = cSkin;
      ctx.beginPath();
      ctx.ellipse(15, -74 + bodyYOffset, 5, 11, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Dibujar la espada Griffon enfundada en su lado izquierdo (cinturón)
      ctx.save();
      ctx.translate(-14, -56 + bodyYOffset);
      ctx.rotate(Math.PI * 0.7); // En diagonal hacia atrás
      
      // Vaina verde
      ctx.strokeStyle = "#064e3b";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(38, 0);
      ctx.stroke();

      // Mango dorado sobresaliendo del cinturón
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-12, 0);
      ctx.stroke();
      ctx.fillStyle = "#d97706";
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  private drawVader(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cArmor = "#111111"; // Vader's armor is black
    const cHelmet = "#0a0a0a";
    const cCape = "#060606";
    const cChestLights = "#ef4444"; // Red chest controls
    const cChestLightsBlue = "#3b82f6"; // Blue chest controls

    const headY = -115 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;

    // 1. CAPA NEGRA TRASERA FLOTANTE
    ctx.save();
    ctx.fillStyle = cCape;
    const capeWiggle = Math.sin(this.tick * 0.12) * 5;
    ctx.beginPath();
    ctx.moveTo(-18, -95 + bodyYOffset);
    ctx.lineTo(18, -95 + bodyYOffset);
    ctx.quadraticCurveTo(28 + capeWiggle, -55 + bodyYOffset, 24 + capeWiggle, 0 + bodyYOffset);
    ctx.lineTo(-24 - capeWiggle, 0 + bodyYOffset);
    ctx.quadraticCurveTo(-28 - capeWiggle, -55 + bodyYOffset, -18, -95 + bodyYOffset);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. PIERNAS DE ARMADURA
    ctx.fillStyle = cArmor;
    ctx.fillRect(-15, -12 + bodyYOffset, 8, 12);
    ctx.fillRect(7, -12 + bodyYOffset, 8, 12);
    ctx.fillRect(-12, -35 + bodyYOffset, 5, 24);
    ctx.fillRect(7, -35 + bodyYOffset, 5, 24);

    // Pantalones/Faldón de armadura negra
    ctx.fillStyle = cHelmet;
    ctx.fillRect(-16, -58 + bodyYOffset, 32, 24);

    // Cinturón con hebilla plateada e indicadores luminosos
    ctx.fillStyle = "#333333";
    ctx.fillRect(-16, -64 + bodyYOffset, 32, 6);
    // Hebilla plateada
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(-4, -65 + bodyYOffset, 8, 8);
    // Caja de control del cinturón (verde/rojo)
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(-12, -63 + bodyYOffset, 3, 4);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(9, -63 + bodyYOffset, 3, 4);

    // 3. TORSO (Pecho blindado imponente con respirador)
    ctx.fillStyle = cArmor;
    ctx.beginPath();
    ctx.ellipse(0, -86 + bodyYOffset, 18 * waveScale, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hombreras de armadura rígida
    ctx.fillStyle = "#1e1e1e";
    ctx.beginPath();
    ctx.ellipse(-16, -92 + bodyYOffset, 7, 4, -0.2, 0, Math.PI * 2);
    ctx.ellipse(16, -92 + bodyYOffset, 7, 4, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Caja de control del Pecho de Vader (Botones característicos)
    ctx.fillStyle = "#1e1e1e";
    ctx.fillRect(-8, -88 + bodyYOffset, 16, 14);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.strokeRect(-8, -88 + bodyYOffset, 16, 14);

    // Botones (Leds de colores rojo, azul, blanco)
    ctx.fillStyle = cChestLights;
    ctx.fillRect(-5, -84 + bodyYOffset, 2.5, 2.5);
    ctx.fillRect(-5, -80 + bodyYOffset, 2.5, 2.5);
    ctx.fillStyle = cChestLightsBlue;
    ctx.fillRect(2.5, -84 + bodyYOffset, 2.5, 2.5);
    ctx.fillRect(2.5, -80 + bodyYOffset, 2.5, 2.5);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-1, -84 + bodyYOffset, 2, 2);

    // Cadena de la capa alrededor del cuello
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -98 + bodyYOffset);
    ctx.lineTo(14, -98 + bodyYOffset);
    ctx.stroke();

    // 4. CASCO ICÓNICO DE DARTH VADER
    // Cuello del casco
    ctx.fillStyle = cHelmet;
    ctx.beginPath();
    ctx.moveTo(-16, headY - 4);
    ctx.lineTo(16, headY - 4);
    ctx.lineTo(12, headY + 12);
    ctx.lineTo(-12, headY + 12);
    ctx.closePath();
    ctx.fill();

    // Cráneo esférico del casco
    ctx.beginPath();
    ctx.arc(0, headY, 13, 0, Math.PI * 2);
    ctx.fill();

    // Visera ensanchada de Vader (la máscara de gas/respirador triangular)
    ctx.beginPath();
    ctx.moveTo(-12, headY + 2);
    ctx.lineTo(12, headY + 2);
    ctx.lineTo(15, headY + 11);
    ctx.lineTo(-15, headY + 11);
    ctx.closePath();
    ctx.fill();

    // Máscara triangular inferior de la boca / Respirador
    ctx.fillStyle = "#1e1e1e";
    ctx.beginPath();
    ctx.moveTo(-5, headY + 4);
    ctx.lineTo(5, headY + 4);
    ctx.lineTo(0, headY + 11);
    ctx.closePath();
    ctx.fill();

    // Ojos/Lentes oscuras rojizas/negras
    ctx.fillStyle = "#220000";
    ctx.beginPath();
    ctx.ellipse(-5, headY - 1, 4, 3, 0.1, 0, Math.PI * 2);
    ctx.ellipse(5, headY - 1, 4, 3, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(-4, headY - 1.5, 1, 1);
    ctx.fillRect(4, headY - 1.5, 1, 1);

    // Rayas plateadas de la rejilla de ventilación
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-2, headY + 6); ctx.lineTo(-2, headY + 9);
    ctx.moveTo(0, headY + 5); ctx.lineTo(0, headY + 10);
    ctx.moveTo(2, headY + 6); ctx.lineTo(2, headY + 9);
    ctx.stroke();

    // 5. BRAZOS, MOVIMIENTOS Y SABLE DE LUZ ROJO
    if (isAttacking) {
      const reach = 24 + this.punchStretch * 1.1;

      // Brazo extendido
      ctx.fillStyle = cArmor;
      ctx.beginPath();
      ctx.ellipse(reach * 0.45, -82 + bodyYOffset, reach * 0.45, 5, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Guante negro metálico
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.arc(reach, -82 + bodyYOffset, 6, 0, Math.PI * 2);
      ctx.fill();

      // SABLE DE LUZ (Empuñadura y hoja brillante con resplandor)
      ctx.save();
      ctx.translate(reach, -82 + bodyYOffset);
      ctx.rotate(-Math.PI * 0.15);

      // Empuñadura cromada (plateada con tiras negras)
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(14, -4);
      ctx.stroke();
      
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(2, -0.5); ctx.lineTo(4, -1);
      ctx.moveTo(6, -1.8); ctx.lineTo(8, -2.4);
      ctx.moveTo(10, -3); ctx.lineTo(12, -3.6);
      ctx.stroke();

      // Hoja de Luz Roja Resplandeciente (Saber blade)
      ctx.save();
      ctx.shadowColor = "#ff0000";
      ctx.shadowBlur = 18;
      
      // Núcleo Blanco brillante del sable de luz
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(14, -4);
      ctx.lineTo(75, -20);
      ctx.stroke();

      // Resplandor exterior rojo
      ctx.strokeStyle = "rgba(255, 0, 60, 0.75)";
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(14, -4);
      ctx.lineTo(75, -20);
      ctx.stroke();

      ctx.restore();
      ctx.restore();

      // CHISPAS O EFECTO DE RAYO ROJO/FUERZA OSCURA AL REDEDOR
      ctx.save();
      ctx.shadowColor = "#ff003c";
      ctx.shadowBlur = 15;
      ctx.strokeStyle = "#ff3b3b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      let fX = reach;
      let fY = -82 + bodyYOffset;
      ctx.moveTo(fX, fY);
      for (let j = 0; j < 3; j++) {
        fX += 20 + Math.random() * 12;
        fY += -10 + (Math.random() - 0.5) * 35;
        ctx.lineTo(fX, fY);
      }
      ctx.stroke();
      ctx.restore();

    } else {
      // Brazo pasivo colgando o sosteniendo la empuñadura en el cinturón
      ctx.fillStyle = cArmor;
      ctx.beginPath();
      ctx.ellipse(15, -78 + bodyYOffset, 4, 15, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Dibujar empuñadura colgada en cinturón
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, -68 + bodyYOffset);
      ctx.lineTo(12, -56 + bodyYOffset);
      ctx.stroke();
    }
  }

  private drawScorpion(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cYellow = "#fbbf24"; // Shirai Ryu yellow
    const cBlack = "#18181b"; // Dark undersuit
    const cGold = "#d97706";
    const cSilver = "#94a3b8";

    const headY = -115 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;

    // 1. ESPADAS CRUZADAS EN LA ESPALDA
    ctx.save();
    ctx.strokeStyle = cSilver;
    ctx.lineWidth = 3;
    // Espada 1 (Diagonal Izquierda)
    ctx.beginPath();
    ctx.moveTo(-10, -100 + bodyYOffset);
    ctx.lineTo(-25, -125 + bodyYOffset);
    ctx.stroke();
    // Mango de Oro
    ctx.strokeStyle = cGold;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-10, -100 + bodyYOffset);
    ctx.lineTo(-5, -92 + bodyYOffset);
    ctx.stroke();

    // Espada 2 (Diagonal Derecha)
    ctx.strokeStyle = cSilver;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, -100 + bodyYOffset);
    ctx.lineTo(25, -125 + bodyYOffset);
    ctx.stroke();
    // Mango de Oro
    ctx.strokeStyle = cGold;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(10, -100 + bodyYOffset);
    ctx.lineTo(5, -92 + bodyYOffset);
    ctx.stroke();
    ctx.restore();

    // 2. PIERNAS (Negras con espinilleras amarillas)
    ctx.fillStyle = cBlack;
    ctx.fillRect(-14, -12 + bodyYOffset, 7, 12);
    ctx.fillRect(7, -12 + bodyYOffset, 7, 12);
    ctx.fillRect(-12, -35 + bodyYOffset, 5, 24);
    ctx.fillRect(7, -35 + bodyYOffset, 5, 24);

    // Rodilleras/Espinilleras amarillas de Scorpion
    ctx.fillStyle = cYellow;
    ctx.fillRect(-13, -25 + bodyYOffset, 7, 14);
    ctx.fillRect(6, -25 + bodyYOffset, 7, 14);

    // Pantalones/Faja ninja
    ctx.fillStyle = cBlack;
    ctx.fillRect(-15, -55 + bodyYOffset, 30, 20);

    // Cinturón de cuero con hebilla plateada de calavera
    ctx.fillStyle = "#3f3f46";
    ctx.fillRect(-15, -60 + bodyYOffset, 30, 6);
    ctx.fillStyle = cSilver;
    ctx.fillRect(-3, -61 + bodyYOffset, 6, 8); // Hebilla

    // 3. TORSO (Chaleco Shirai Ryu Amarillo sobre traje negro)
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.ellipse(0, -84 + bodyYOffset, 16 * waveScale, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tabardo Amarillo icónico cruzado en el pecho (Estilo ninja)
    ctx.fillStyle = cYellow;
    ctx.beginPath();
    ctx.moveTo(-13, -94 + bodyYOffset);
    ctx.lineTo(-4, -94 + bodyYOffset);
    ctx.lineTo(-1, -60 + bodyYOffset);
    ctx.lineTo(-10, -60 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(13, -94 + bodyYOffset);
    ctx.lineTo(4, -94 + bodyYOffset);
    ctx.lineTo(1, -60 + bodyYOffset);
    ctx.lineTo(10, -60 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    // Ribete negro en el centro
    ctx.fillStyle = cGold;
    ctx.fillRect(-1.5, -92 + bodyYOffset, 3, 32);

    // Hombreras con tachuelas doradas
    ctx.fillStyle = "#27272a";
    ctx.beginPath();
    ctx.ellipse(-15, -90 + bodyYOffset, 6, 4, -0.15, 0, Math.PI * 2);
    ctx.ellipse(15, -90 + bodyYOffset, 6, 4, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cYellow;
    ctx.fillRect(-17, -92 + bodyYOffset, 3, 3);
    ctx.fillRect(14, -92 + bodyYOffset, 3, 3);

    // 4. CABEZA (Capucha negra y máscara de Scorpion)
    // Capucha negra envolvente
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.arc(0, headY, 12, 0, Math.PI * 2);
    ctx.fill();

    // Rostro superior (piel pálida/cadavérica y ojos en blanco)
    ctx.fillStyle = "#f4f4f5";
    ctx.beginPath();
    ctx.arc(0, headY - 1, 8, 0, Math.PI * 2);
    ctx.fill();

    // Capucha negra superior
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.arc(0, headY, 12, Math.PI, Math.PI * 2);
    ctx.fill();

    // Máscara protectora dorada/amarilla de Scorpion (diseño afilado)
    ctx.fillStyle = cYellow;
    ctx.beginPath();
    ctx.moveTo(-9, headY + 2);
    ctx.lineTo(9, headY + 2);
    ctx.lineTo(6, headY + 11);
    ctx.lineTo(-6, headY + 11);
    ctx.closePath();
    ctx.fill();

    // Rejilla/Detalles de respiración negros de la máscara
    ctx.strokeStyle = cBlack;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4, headY + 5); ctx.lineTo(-2, headY + 9);
    ctx.moveTo(0, headY + 4); ctx.lineTo(0, headY + 10);
    ctx.moveTo(4, headY + 5); ctx.lineTo(2, headY + 9);
    ctx.stroke();

    // Ojos brillantes (glowing yellow-white specter eyes)
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "#fbbf24";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(-4, headY - 1.5, 2, 0, Math.PI * 2);
    ctx.arc(4, headY - 1.5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0; // reset shadow

    // 5. BRAZOS Y EL FAMOSO ARPÓN (GET OVER HERE!)
    if (isAttacking) {
      const reach = 24 + this.punchStretch * 1.1;

      // Brazo extendido vestido de negro con brazalete amarillo
      ctx.fillStyle = cBlack;
      ctx.beginPath();
      ctx.ellipse(reach * 0.45, -80 + bodyYOffset, reach * 0.45, 4.5, 0.08, 0, Math.PI * 2);
      ctx.fill();

      // Brazalete amarillo
      ctx.fillStyle = cYellow;
      ctx.fillRect(reach * 0.35, -83 + bodyYOffset, 6, 6);

      // Guantelete negro y mano
      ctx.fillStyle = cBlack;
      ctx.beginPath();
      ctx.arc(reach, -80 + bodyYOffset, 5, 0, Math.PI * 2);
      ctx.fill();

      // DIBUJAR ARPÓN DE CUERDA/CADENA CON PUNTA DE KUNAI
      ctx.save();
      ctx.translate(reach, -80 + bodyYOffset);

      // Cuerda/Cadena afilada y tensa (Rojo/Gris)
      ctx.strokeStyle = "#a1a1aa";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(85, -12);
      ctx.stroke();
      ctx.setLineDash([]); // reset

      // Kunai metálico plateado en la punta
      ctx.fillStyle = cSilver;
      ctx.strokeStyle = "#4b5563";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(85, -12);
      ctx.lineTo(97, -19); // Punta
      ctx.lineTo(91, -9);
      ctx.lineTo(89, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Detalle de argolla dorada al final del kunai
      ctx.strokeStyle = cGold;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(84, -11, 2.5, 0, Math.PI * 2);
      ctx.stroke();

      // Llamas decorativas del arpón (Fuego en la cuerda)
      ctx.fillStyle = "rgba(239, 68, 68, 0.85)";
      for (let i = 0; i < 4; i++) {
        const fx = 15 + i * 20 + Math.random() * 5;
        const fy = -2 - i * 2.5 + (Math.random() - 0.5) * 8;
        ctx.beginPath();
        ctx.arc(fx, fy, 3 + Math.random() * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

    } else {
      // Brazo pasivo guardado listo para atacar
      ctx.fillStyle = cBlack;
      ctx.beginPath();
      ctx.ellipse(13, -76 + bodyYOffset, 4.5, 13, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cYellow;
      ctx.fillRect(11, -80 + bodyYOffset, 4, 8);
    }
  }

  private drawSubZero(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cBlue = "#2563eb"; // Lin Kuei blue
    const cCyan = "#22d3ee"; // Ice/Frost cyan
    const cBlack = "#18181b";
    const cSilver = "#cbd5e1";

    const headY = -115 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;

    // 1. ESPALDA: CRISTAL DE HIELO
    ctx.save();
    ctx.fillStyle = "rgba(34, 211, 238, 0.4)";
    ctx.strokeStyle = cCyan;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-12, -90 + bodyYOffset);
    ctx.lineTo(-24, -115 + bodyYOffset);
    ctx.lineTo(-10, -105 + bodyYOffset);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 2. PIERNAS (Negras con espinilleras azules de Lin Kuei)
    ctx.fillStyle = cBlack;
    ctx.fillRect(-14, -12 + bodyYOffset, 7, 12);
    ctx.fillRect(7, -12 + bodyYOffset, 7, 12);
    ctx.fillRect(-12, -35 + bodyYOffset, 5, 24);
    ctx.fillRect(7, -35 + bodyYOffset, 5, 24);

    // Rodilleras/Espinilleras azules
    ctx.fillStyle = cBlue;
    ctx.fillRect(-13, -25 + bodyYOffset, 7, 14);
    ctx.fillRect(6, -25 + bodyYOffset, 7, 14);

    // Pantalones faja ninja
    ctx.fillStyle = cBlack;
    ctx.fillRect(-15, -55 + bodyYOffset, 30, 20);

    // Cinturón Lin Kuei con runas heladas
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(-15, -60 + bodyYOffset, 30, 6);
    ctx.fillStyle = cCyan;
    ctx.fillRect(-3, -61 + bodyYOffset, 6, 8); // runa central

    // 3. TORSO (Chaleco Lin Kuei Azul sobre traje negro)
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.ellipse(0, -84 + bodyYOffset, 16 * waveScale, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tabardo Azul cruzado en el pecho (Estilo ninja glacial)
    ctx.fillStyle = cBlue;
    ctx.beginPath();
    ctx.moveTo(-13, -94 + bodyYOffset);
    ctx.lineTo(-4, -94 + bodyYOffset);
    ctx.lineTo(-1, -60 + bodyYOffset);
    ctx.lineTo(-10, -60 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(13, -94 + bodyYOffset);
    ctx.lineTo(4, -94 + bodyYOffset);
    ctx.lineTo(1, -60 + bodyYOffset);
    ctx.lineTo(10, -60 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    // Adornos plateados / runas de hielo en el pecho
    ctx.fillStyle = cCyan;
    ctx.fillRect(-1, -92 + bodyYOffset, 2.5, 32);

    // Hombreras de hielo afilado (Criogénicas)
    ctx.fillStyle = "rgba(34, 211, 238, 0.75)";
    ctx.beginPath();
    ctx.ellipse(-15, -90 + bodyYOffset, 6, 5, -0.1, 0, Math.PI * 2);
    ctx.ellipse(15, -90 + bodyYOffset, 6, 5, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // 4. CABEZA (Capucha Lin Kuei y máscara de Sub-Zero)
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.arc(0, headY, 12, 0, Math.PI * 2);
    ctx.fill();

    // Rostro (piel pálida con mirada congelante)
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.arc(0, headY - 1, 8, 0, Math.PI * 2);
    ctx.fill();

    // Capucha azul/negra
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.arc(0, headY, 12, Math.PI, Math.PI * 2);
    ctx.fill();

    // Máscara azul metálica de Sub-Zero (con detalles gélidos)
    ctx.fillStyle = cBlue;
    ctx.beginPath();
    ctx.moveTo(-9, headY + 2);
    ctx.lineTo(9, headY + 2);
    ctx.lineTo(6, headY + 11);
    ctx.lineTo(-6, headY + 11);
    ctx.closePath();
    ctx.fill();

    // Detalles helados celestes en la máscara
    ctx.fillStyle = cCyan;
    ctx.fillRect(-3, headY + 4, 6, 2);

    // Ojos brillantes (glowing cyan ice eyes)
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "#06b6d4";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(-4, headY - 1.5, 2, 0, Math.PI * 2);
    ctx.arc(4, headY - 1.5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0; // reset

    // 5. BRAZOS Y DAGAS DE HIELO
    if (isAttacking) {
      const reach = 24 + this.punchStretch * 1.1;

      // Brazo extendido
      ctx.fillStyle = cBlack;
      ctx.beginPath();
      ctx.ellipse(reach * 0.45, -80 + bodyYOffset, reach * 0.45, 4.5, 0.08, 0, Math.PI * 2);
      ctx.fill();

      // Brazalete azul
      ctx.fillStyle = cBlue;
      ctx.fillRect(reach * 0.35, -83 + bodyYOffset, 6, 6);

      // Mano congelada
      ctx.fillStyle = cCyan;
      ctx.beginPath();
      ctx.arc(reach, -80 + bodyYOffset, 5.5, 0, Math.PI * 2);
      ctx.fill();

      // DAGA DE HIELO CRISTALIZADA EN MANO
      ctx.save();
      ctx.translate(reach, -80 + bodyYOffset);
      ctx.rotate(-Math.PI * 0.1);

      // Núcleo blanco de la espada de hielo
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(48, -12); // Tallo de la hoja
      ctx.lineTo(42, -5);
      ctx.lineTo(5, 5);
      ctx.closePath();
      ctx.fill();

      // Cuerpo exterior de hielo translúcido cian
      ctx.fillStyle = "rgba(34, 211, 238, 0.6)";
      ctx.beginPath();
      ctx.moveTo(-2, 2);
      ctx.lineTo(55, -15); // Punta afilada gélida
      ctx.lineTo(45, -3);
      ctx.lineTo(5, 8);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // Vapor/Escarcha cayendo de la mano
      ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
      for (let i = 0; i < 3; i++) {
        const vx = reach + (Math.random() - 0.5) * 15;
        const vy = -80 + bodyYOffset + Math.random() * 15;
        ctx.beginPath();
        ctx.arc(vx, vy, 1.5 + Math.random() * 2, 0, Math.PI * 2);
        ctx.fill();
      }

    } else {
      // Brazo pasivo
      ctx.fillStyle = cBlack;
      ctx.beginPath();
      ctx.ellipse(13, -76 + bodyYOffset, 4.5, 13, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cBlue;
      ctx.fillRect(11, -80 + bodyYOffset, 4, 8);
    }
  }

  private drawReptile(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cGreen = "#15803d"; // Reptilian dark green
    const cAcid = "#22c55e"; // Bright acid green
    const cBlack = "#18181b";
    const cSkin = "#166534"; // Scaly skin

    const headY = -115 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;

    // 1. PIERNAS (Negras con espinilleras escamosas verdes)
    ctx.fillStyle = cBlack;
    ctx.fillRect(-14, -12 + bodyYOffset, 7, 12);
    ctx.fillRect(7, -12 + bodyYOffset, 7, 12);
    ctx.fillRect(-12, -35 + bodyYOffset, 5, 24);
    ctx.fillRect(7, -35 + bodyYOffset, 5, 24);

    // Rodilleras/Espinilleras escamosas
    ctx.fillStyle = cGreen;
    ctx.fillRect(-13, -25 + bodyYOffset, 7, 14);
    ctx.fillRect(6, -25 + bodyYOffset, 7, 14);

    // Pantalones faja ninja escamosa
    ctx.fillStyle = cBlack;
    ctx.fillRect(-15, -55 + bodyYOffset, 30, 20);

    // Cinturón con hebilla de serpiente
    ctx.fillStyle = "#022c22";
    ctx.fillRect(-15, -60 + bodyYOffset, 30, 6);
    ctx.fillStyle = cAcid;
    ctx.fillRect(-3, -61 + bodyYOffset, 6, 8); // ojo de reptil central

    // 3. TORSO (Chaleco verde con textura escamosa sobre traje negro)
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.ellipse(0, -84 + bodyYOffset, 16 * waveScale, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tabardo Verde escamoso cruzado en el pecho (Reptile)
    ctx.fillStyle = cGreen;
    ctx.beginPath();
    ctx.moveTo(-13, -94 + bodyYOffset);
    ctx.lineTo(-4, -94 + bodyYOffset);
    ctx.lineTo(-1, -60 + bodyYOffset);
    ctx.lineTo(-10, -60 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(13, -94 + bodyYOffset);
    ctx.lineTo(4, -94 + bodyYOffset);
    ctx.lineTo(1, -60 + bodyYOffset);
    ctx.lineTo(10, -60 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    // Ribete de ácido brillante
    ctx.fillStyle = cAcid;
    ctx.fillRect(-1, -92 + bodyYOffset, 2.5, 32);

    // Hombreras de caparazón verde reptiliano
    ctx.fillStyle = "#14532d";
    ctx.beginPath();
    ctx.ellipse(-15, -90 + bodyYOffset, 6, 4.5, -0.15, 0, Math.PI * 2);
    ctx.ellipse(15, -90 + bodyYOffset, 6, 4.5, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // 4. CABEZA (Capucha reptiliana verde oscuro y máscara reptiliana)
    ctx.fillStyle = cGreen;
    ctx.beginPath();
    ctx.arc(0, headY, 12, 0, Math.PI * 2);
    ctx.fill();

    // Rostro escamoso verde pálido
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY - 1, 8, 0, Math.PI * 2);
    ctx.fill();

    // Capucha superior
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.arc(0, headY, 12, Math.PI, Math.PI * 2);
    ctx.fill();

    // Máscara verde afilada (Estilo boca de cocodrilo/serpiente con dientes marcados)
    ctx.fillStyle = cGreen;
    ctx.beginPath();
    ctx.moveTo(-9, headY + 2);
    ctx.lineTo(9, headY + 2);
    ctx.lineTo(6, headY + 11);
    ctx.lineTo(-6, headY + 11);
    ctx.closePath();
    ctx.fill();

    // Dientes/Marcas de serpiente en la máscara
    ctx.strokeStyle = "#16a34a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-5, headY + 6); ctx.lineTo(-3, headY + 10);
    ctx.moveTo(-1, headY + 5); ctx.lineTo(-1, headY + 10);
    ctx.moveTo(1, headY + 5); ctx.lineTo(1, headY + 10);
    ctx.moveTo(5, headY + 6); ctx.lineTo(3, headY + 10);
    ctx.stroke();

    // Ojos brillantes (glowing yellow-green reptile eyes with vertical slits)
    ctx.fillStyle = "#fbbf24";
    ctx.shadowColor = "#22c55e";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(-4, headY - 1.5, 2, 0, Math.PI * 2);
    ctx.arc(4, headY - 1.5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0; // reset

    // Pupilas rasgadas de reptil
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-4, headY - 3); ctx.lineTo(-4, headY);
    ctx.moveTo(4, headY - 3); ctx.lineTo(4, headY);
    ctx.stroke();

    // 5. BRAZOS Y EMBESTIDA DE GARRAS / ÁCIDO
    if (isAttacking) {
      const reach = 24 + this.punchStretch * 1.1;

      // Brazo verde extendido
      ctx.fillStyle = cGreen;
      ctx.beginPath();
      ctx.ellipse(reach * 0.45, -80 + bodyYOffset, reach * 0.45, 4.5, 0.08, 0, Math.PI * 2);
      ctx.fill();

      // Brazalete verde escamoso
      ctx.fillStyle = cSkin;
      ctx.fillRect(reach * 0.35, -83 + bodyYOffset, 6, 6);

      // Garra de Reptil verde y ácida
      ctx.fillStyle = cAcid;
      ctx.beginPath();
      ctx.arc(reach, -80 + bodyYOffset, 5.5, 0, Math.PI * 2);
      ctx.fill();

      // EFECTO DE ESCUPITAJO / FLUJO DE ÁCIDO VERDE ESPESO
      ctx.save();
      ctx.translate(reach, -80 + bodyYOffset);

      // Gotas de ácido de diferentes tamaños con resplandor
      ctx.fillStyle = "rgba(34, 197, 94, 0.85)";
      ctx.shadowColor = "#22c55e";
      ctx.shadowBlur = 12;

      ctx.beginPath();
      ctx.ellipse(25, -5, 12, 6, -0.05, 0, Math.PI * 2);
      ctx.ellipse(45, -9, 8, 4, -0.05, 0, Math.PI * 2);
      ctx.ellipse(60, -12, 5, 2.5, -0.05, 0, Math.PI * 2);
      ctx.fill();

      // Pequeñas burbujas ácidas salpicando alrededor
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(15, -12, 3, 0, Math.PI * 2);
      ctx.arc(35, 2, 4, 0, Math.PI * 2);
      ctx.arc(52, -2, 2.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();

    } else {
      // Brazo pasivo
      ctx.fillStyle = cGreen;
      ctx.beginPath();
      ctx.ellipse(13, -76 + bodyYOffset, 4.5, 13, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cGreen;
      ctx.fillRect(11, -80 + bodyYOffset, 4, 8);
    }
  }

  private drawCyrax(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cYellow = "#eab308"; // Cyrax mustard yellow
    const cBlack = "#0f172a"; // Tech dark joints
    const cSilver = "#94a3b8";
    const cGreenEnergy = "#22c55e"; // Net / bomb glowing energy

    const headY = -115 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;

    // 1. ESPALDA: REPRODUCTOR DE CABLES / DREADLOCKS CIBERNÉTICOS
    ctx.save();
    ctx.strokeStyle = cBlack;
    ctx.lineWidth = 2.5;
    // Cables cibernéticos colgantes flotando en el aire
    for (let i = 0; i < 4; i++) {
      const wiggle = Math.sin(this.tick * 0.15 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(-8 + i * 5, -108 + bodyYOffset);
      ctx.quadraticCurveTo(-14 - i * 2, -90 + bodyYOffset, -12 - i * 3 + wiggle, -65 + bodyYOffset);
      ctx.stroke();
    }
    ctx.restore();

    // 2. PIERNAS DE CYBORG (Negras con armadura metálica mostaza)
    ctx.fillStyle = cBlack;
    ctx.fillRect(-14, -12 + bodyYOffset, 7, 12);
    ctx.fillRect(7, -12 + bodyYOffset, 7, 12);
    ctx.fillRect(-12, -35 + bodyYOffset, 5, 24);
    ctx.fillRect(7, -35 + bodyYOffset, 5, 24);

    // Botas y espinilleras cibernéticas mostaza de Cyrax
    ctx.fillStyle = cYellow;
    ctx.fillRect(-14, -26 + bodyYOffset, 8, 15);
    ctx.fillRect(6, -26 + bodyYOffset, 8, 15);
    ctx.fillStyle = cSilver;
    ctx.fillRect(-12, -22 + bodyYOffset, 4, 4); // luces tecnológicas
    ctx.fillRect(8, -22 + bodyYOffset, 4, 4);

    // Faldón de armadura negra
    ctx.fillStyle = cBlack;
    ctx.fillRect(-15, -55 + bodyYOffset, 30, 20);

    // Cinturón táctico cibernético
    ctx.fillStyle = "#334155";
    ctx.fillRect(-15, -60 + bodyYOffset, 30, 6);
    ctx.fillStyle = cYellow;
    ctx.fillRect(-4, -62 + bodyYOffset, 8, 9); // Caja de batería central

    // 3. TORSO (Pecho blindado cibernético de alta tecnología de Cyrax LK-4D4)
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.ellipse(0, -84 + bodyYOffset, 17 * waveScale, 25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Placas de armadura del pecho amarillas
    ctx.fillStyle = cYellow;
    ctx.fillRect(-14, -92 + bodyYOffset, 28, 14);
    ctx.fillRect(-12, -78 + bodyYOffset, 24, 16);

    // Ranura de apertura de red de plasma en el centro del pecho
    ctx.fillStyle = cBlack;
    ctx.fillRect(-4, -84 + bodyYOffset, 8, 16);
    ctx.strokeStyle = cSilver;
    ctx.lineWidth = 1;
    ctx.strokeRect(-4, -84 + bodyYOffset, 8, 16);
    
    // Luces verdes de estado cibernético en el pecho
    ctx.fillStyle = cGreenEnergy;
    ctx.fillRect(-2, -80 + bodyYOffset, 4, 3);

    // Hombreras metálicas protectoras masivas
    ctx.fillStyle = cYellow;
    ctx.beginPath();
    ctx.ellipse(-16, -92 + bodyYOffset, 7, 5, -0.2, 0, Math.PI * 2);
    ctx.ellipse(16, -92 + bodyYOffset, 7, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cBlack;
    ctx.fillRect(-17, -94 + bodyYOffset, 4, 2);
    ctx.fillRect(13, -94 + bodyYOffset, 4, 2);

    // 4. CABEZA (Casco icónico del Cyborg Amarillo Cyrax)
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.arc(0, headY, 11, 0, Math.PI * 2);
    ctx.fill();

    // Frente y sienes amarillas blindadas del casco
    ctx.fillStyle = cYellow;
    ctx.beginPath();
    ctx.ellipse(0, headY - 1, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Placa inferior mandibular de metal negro
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.moveTo(-10, headY + 2);
    ctx.lineTo(10, headY + 2);
    ctx.lineTo(6, headY + 11);
    ctx.lineTo(-6, headY + 11);
    ctx.closePath();
    ctx.fill();

    // Detalle de respirador de robot plateado
    ctx.fillStyle = cSilver;
    ctx.fillRect(-2, headY + 5, 4, 5);

    // Visor ocular / Sensores verdes brillantes del cyborg (con resplandor cibernético)
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "#22c55e";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    // Visor en forma de banda/ojos horizontales tecnológicos
    ctx.ellipse(-4, headY - 1.5, 3, 1.5, 0.05, 0, Math.PI * 2);
    ctx.ellipse(4, headY - 1.5, 3, 1.5, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0; // reset

    // 5. BRAZOS METÁLICOS Y RED DE PLASMA EN MANO / BOMBA EN ATAQUE
    if (isAttacking) {
      const reach = 24 + this.punchStretch * 1.1;

      // Brazo robótico extendido
      ctx.fillStyle = cBlack;
      ctx.beginPath();
      ctx.ellipse(reach * 0.45, -80 + bodyYOffset, reach * 0.45, 5, 0.08, 0, Math.PI * 2);
      ctx.fill();

      // Placas protectoras amarillas del antebrazo
      ctx.fillStyle = cYellow;
      ctx.fillRect(reach * 0.35, -83 + bodyYOffset, 12, 6);

      // Puño de metal negro
      ctx.fillStyle = cBlack;
      ctx.beginPath();
      ctx.arc(reach, -80 + bodyYOffset, 6, 0, Math.PI * 2);
      ctx.fill();

      // DIBUJAR EFECTO DE RED DE PLASMA VERDE O BOMBA DIGITAL
      ctx.save();
      ctx.translate(reach, -80 + bodyYOffset);

      // Esfera o Red de energía verde resplandeciente
      ctx.fillStyle = "rgba(34, 197, 94, 0.45)";
      ctx.strokeStyle = cGreenEnergy;
      ctx.lineWidth = 2;
      ctx.shadowColor = "#22c55e";
      ctx.shadowBlur = 18;

      ctx.beginPath();
      ctx.arc(20, -5, 15 + Math.sin(this.tick * 0.2) * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Patrón de cuadrícula digital de la Red dentro de la esfera
      ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      // Líneas horizontales
      ctx.moveTo(10, -10); ctx.lineTo(30, -10);
      ctx.moveTo(6, -5); ctx.lineTo(34, -5);
      ctx.moveTo(8, 0); ctx.lineTo(32, 0);
      // Líneas verticales
      ctx.moveTo(15, -14); ctx.lineTo(15, 4);
      ctx.moveTo(20, -15); ctx.lineTo(20, 5);
      ctx.moveTo(25, -14); ctx.lineTo(25, 4);
      ctx.stroke();

      ctx.restore();

    } else {
      // Brazo pasivo
      ctx.fillStyle = cBlack;
      ctx.beginPath();
      ctx.ellipse(13, -76 + bodyYOffset, 4.5, 13, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cYellow;
      ctx.fillRect(11, -80 + bodyYOffset, 4, 8);
    }
  }

  /**
   * Renderiza a Floyd (El Ninja Rosa Secreto de Mortal Kombat)
   */
  private drawFloyd(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cPink = "#ec4899"; // Pink Ninja Gi / Tabard
    const cHotPink = "#f43f5e";
    const cBlack = "#18181b"; // Dark undersuit
    const cSilver = "#cbd5e1";
    const cNeonMagenta = "#d946ef";

    const headY = -115 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;

    // 1. Dagas de Plasma / Sai de Cobre en la espalda
    ctx.save();
    ctx.strokeStyle = cSilver;
    ctx.lineWidth = 3;
    // Daga 1 (Diagonal Izquierda)
    ctx.beginPath();
    ctx.moveTo(-8, -98 + bodyYOffset);
    ctx.lineTo(-24, -122 + bodyYOffset);
    ctx.stroke();
    // Daga 2 (Diagonal Derecha)
    ctx.beginPath();
    ctx.moveTo(8, -98 + bodyYOffset);
    ctx.lineTo(24, -122 + bodyYOffset);
    ctx.stroke();

    // Empuñaduras rosas
    ctx.strokeStyle = cPink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-8, -98 + bodyYOffset); ctx.lineTo(-4, -90 + bodyYOffset);
    ctx.moveTo(8, -98 + bodyYOffset); ctx.lineTo(4, -90 + bodyYOffset);
    ctx.stroke();
    ctx.restore();

    // 2. PIERNAS (Negras con espinilleras rosa neón)
    ctx.fillStyle = cBlack;
    ctx.fillRect(-14, -12 + bodyYOffset, 7, 12);
    ctx.fillRect(7, -12 + bodyYOffset, 7, 12);
    ctx.fillRect(-12, -35 + bodyYOffset, 5, 24);
    ctx.fillRect(7, -35 + bodyYOffset, 5, 24);

    // Espinilleras rosa de Floyd
    ctx.fillStyle = cPink;
    ctx.fillRect(-13, -25 + bodyYOffset, 7, 14);
    ctx.fillRect(6, -25 + bodyYOffset, 7, 14);

    // Pantalones/Faja
    ctx.fillStyle = cBlack;
    ctx.fillRect(-15, -55 + bodyYOffset, 30, 20);

    // Cinturón de ninja con hebilla metálica rosada
    ctx.fillStyle = "#3f3f46";
    ctx.fillRect(-15, -60 + bodyYOffset, 30, 6);
    ctx.fillStyle = cNeonMagenta;
    ctx.fillRect(-3, -61 + bodyYOffset, 6, 8); // Hebilla

    // 3. TORSO (Tabardo Rosa icónico de Ninja sobre traje negro)
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.ellipse(0, -84 + bodyYOffset, 16 * waveScale, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tabardo Rosa cruzado en el pecho
    ctx.fillStyle = cPink;
    ctx.beginPath();
    ctx.moveTo(-13, -94 + bodyYOffset);
    ctx.lineTo(-4, -94 + bodyYOffset);
    ctx.lineTo(-1, -60 + bodyYOffset);
    ctx.lineTo(-10, -60 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(13, -94 + bodyYOffset);
    ctx.lineTo(4, -94 + bodyYOffset);
    ctx.lineTo(1, -60 + bodyYOffset);
    ctx.lineTo(10, -60 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    // Ribete de luz magenta en el centro
    ctx.fillStyle = cHotPink;
    ctx.fillRect(-1.5, -92 + bodyYOffset, 3, 32);

    // Hombreras
    ctx.fillStyle = "#27272a";
    ctx.beginPath();
    ctx.ellipse(-15, -90 + bodyYOffset, 6, 4, -0.15, 0, Math.PI * 2);
    ctx.ellipse(15, -90 + bodyYOffset, 6, 4, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cPink;
    ctx.fillRect(-17, -92 + bodyYOffset, 3, 3);
    ctx.fillRect(14, -92 + bodyYOffset, 3, 3);

    // 4. CABEZA (Capucha negra y máscara de Ninja Rosa)
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.arc(0, headY, 12, 0, Math.PI * 2);
    ctx.fill();

    // Rostro pálido
    ctx.fillStyle = "#f4f4f5";
    ctx.beginPath();
    ctx.arc(0, headY - 1, 8, 0, Math.PI * 2);
    ctx.fill();

    // Capucha superior
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.arc(0, headY, 12, Math.PI, Math.PI * 2);
    ctx.fill();

    // Máscara rosa
    ctx.fillStyle = cPink;
    ctx.beginPath();
    ctx.moveTo(-9, headY + 2);
    ctx.lineTo(9, headY + 2);
    ctx.lineTo(6, headY + 11);
    ctx.lineTo(-6, headY + 11);
    ctx.closePath();
    ctx.fill();

    // Ranuras de ventilación negras de la máscara
    ctx.strokeStyle = cBlack;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4, headY + 5); ctx.lineTo(-2, headY + 9);
    ctx.moveTo(0, headY + 4); ctx.lineTo(0, headY + 10);
    ctx.moveTo(4, headY + 5); ctx.lineTo(2, headY + 9);
    ctx.stroke();

    // Ojos magenta/rosa brillante
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "#f472b6";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(-4, headY - 1.5, 2, 0, Math.PI * 2);
    ctx.arc(4, headY - 1.5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // 5. BRAZOS Y ATAQUE PRISMÁTICO SÓNICO ROSA
    if (isAttacking) {
      const reach = 24 + this.punchStretch * 1.1;

      // Brazo extendido vestido de negro con brazalete rosa
      ctx.fillStyle = cBlack;
      ctx.beginPath();
      ctx.ellipse(reach * 0.45, -80 + bodyYOffset, reach * 0.45, 4.5, 0.08, 0, Math.PI * 2);
      ctx.fill();

      // Brazalete rosa
      ctx.fillStyle = cPink;
      ctx.fillRect(reach * 0.35, -83 + bodyYOffset, 6, 6);

      // Guantelete negro y mano
      ctx.fillStyle = cBlack;
      ctx.beginPath();
      ctx.arc(reach, -80 + bodyYOffset, 5, 0, Math.PI * 2);
      ctx.fill();

      // PROYECCIÓN DE RAYO DE PRISMA Y ONDA ROSA FLUIDA
      ctx.save();
      ctx.translate(reach, -80 + bodyYOffset);

      // Esfera/Onda de energía rosa resplandeciente
      ctx.fillStyle = "rgba(236, 72, 153, 0.45)";
      ctx.strokeStyle = cNeonMagenta;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = "#ec4899";
      ctx.shadowBlur = 20;

      ctx.beginPath();
      ctx.arc(25, -2, 18 + Math.sin(this.tick * 0.25) * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Haz espectral del Prisma (Referencia sutil a la luz prismática de Floyd)
      const colors = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#a855f7"];
      for (let i = 0; i < colors.length; i++) {
        ctx.strokeStyle = colors[i];
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(15, -12 + i * 4);
        ctx.lineTo(85, -20 + i * 7);
        ctx.stroke();
      }

      ctx.restore();
    } else {
      // Brazo pasivo
      ctx.fillStyle = cBlack;
      ctx.beginPath();
      ctx.ellipse(13, -76 + bodyYOffset, 4.5, 13, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cPink;
      ctx.fillRect(11, -80 + bodyYOffset, 4, 8);
    }
  }

  /**
   * Renderiza a Hinati (El Cuervo Volador de Karasno / Vóley Sónico)
   */
  private drawHinata(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cOrange = "#f97316"; // Karasuno Orange
    const cDarkOrange = "#ea580c";
    const cBlack = "#18181b"; // Karasuno Black Uniform
    const cWhite = "#ffffff";
    const cSkin = "#fed7aa"; // Skin tone

    const headY = -108 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;

    // 1. SILUETA DE ALAS DE CUERVO SOMBRÍAS (Aura del Cuervo Karasuno)
    if (isAttacking || this.state === FighterState.JUMPING) {
      ctx.save();
      ctx.fillStyle = "rgba(24, 24, 27, 0.65)";
      ctx.strokeStyle = cOrange;
      ctx.lineWidth = 1.5;
      // Ala izquierda
      ctx.beginPath();
      ctx.moveTo(-10, -85 + bodyYOffset);
      ctx.quadraticCurveTo(-45, -130 + bodyYOffset, -55, -90 + bodyYOffset);
      ctx.quadraticCurveTo(-35, -75 + bodyYOffset, -10, -75 + bodyYOffset);
      ctx.fill();
      ctx.stroke();

      // Ala derecha
      ctx.beginPath();
      ctx.moveTo(10, -85 + bodyYOffset);
      ctx.quadraticCurveTo(45, -130 + bodyYOffset, 55, -90 + bodyYOffset);
      ctx.quadraticCurveTo(35, -75 + bodyYOffset, 10, -75 + bodyYOffset);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 2. PIERNAS Y RODILLERAS BLANCAS DE VOLEY
    // Pantalones cortos negros
    ctx.fillStyle = cBlack;
    ctx.fillRect(-13, -52 + bodyYOffset, 26, 18);
    // Franja lateral naranja
    ctx.fillStyle = cOrange;
    ctx.fillRect(-13, -50 + bodyYOffset, 2.5, 14);
    ctx.fillRect(10.5, -50 + bodyYOffset, 2.5, 14);

    // Piernas (Piel)
    ctx.fillStyle = cSkin;
    ctx.fillRect(-11, -34 + bodyYOffset, 8, 22);
    ctx.fillRect(3, -34 + bodyYOffset, 8, 22);

    // Rodilleras de Vóley Blancas
    ctx.fillStyle = cWhite;
    ctx.beginPath();
    ctx.roundRect(-12, -26 + bodyYOffset, 10, 10, 3);
    ctx.roundRect(2, -26 + bodyYOffset, 10, 10, 3);
    ctx.fill();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Zapatillas de deporte naranjas y blancas
    ctx.fillStyle = cOrange;
    ctx.fillRect(-13, -12 + bodyYOffset, 11, 12);
    ctx.fillRect(2, -12 + bodyYOffset, 11, 12);
    ctx.fillStyle = cWhite;
    ctx.fillRect(-13, -4 + bodyYOffset, 11, 4);
    ctx.fillRect(2, -4 + bodyYOffset, 11, 4);

    // 3. TORSO (Camiseta Karasuno N° 10)
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.ellipse(0, -74 + bodyYOffset, 14 * waveScale, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cuello y franjas naranjas/blancas del uniforme
    ctx.fillStyle = cOrange;
    ctx.beginPath();
    ctx.moveTo(-8, -94 + bodyYOffset);
    ctx.lineTo(8, -94 + bodyYOffset);
    ctx.lineTo(5, -84 + bodyYOffset);
    ctx.lineTo(-5, -84 + bodyYOffset);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = cWhite;
    ctx.fillRect(-2, -93 + bodyYOffset, 4, 8);

    // Número "10" en el pecho
    ctx.fillStyle = cWhite;
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("10", 0, -70 + bodyYOffset);

    // 4. CABEZA Y CABELLO NARANJA SPKY
    // Rostro
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 11, 0, Math.PI * 2);
    ctx.fill();

    // Ojos ámbar/dorados muy expresivos
    ctx.fillStyle = cWhite;
    ctx.beginPath();
    ctx.ellipse(-4, headY - 1, 3.5, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(4, headY - 1, 3.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cDarkOrange;
    ctx.beginPath();
    ctx.arc(-3.5, headY - 1, 2, 0, Math.PI * 2);
    ctx.arc(4.5, headY - 1, 2, 0, Math.PI * 2);
    ctx.fill();

    // Sonrisa / Expresión decidida
    ctx.strokeStyle = "#9a3412";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, headY + 4, 4, 0.1, Math.PI - 0.1);
    ctx.stroke();

    // CABELLO NARANJA DESPEINADO / SPKY ICONIC ANIME DE HINATI (HINATA SHOYO)
    // Sombra base del cabello
    ctx.fillStyle = "#c2410c"; // Naranja oscuro profundo
    ctx.beginPath();
    ctx.arc(0, headY - 4, 15, 0, Math.PI * 2);
    ctx.fill();

    // Mechones puntiagudos principales (Spikes dinámicos voladores hacia afuera)
    const hairLocks = [
      // {tipX, tipY, base1X, base1Y, base2X, base2Y}
      { tx: -20, ty: headY - 4, b1x: -12, b1y: headY + 2, b2x: -10, b2y: headY - 10 },
      { tx: -22, ty: headY - 12, b1x: -12, b1y: headY - 2, b2x: -8, b2y: headY - 14 },
      { tx: -18, ty: headY - 22, b1x: -10, b1y: headY - 10, b2x: -4, b2y: headY - 16 },
      { tx: -10, ty: headY - 27, b1x: -8, b1y: headY - 14, b2x: 0, b2y: headY - 17 },
      { tx: 0, ty: headY - 30, b1x: -5, b1y: headY - 15, b2x: 5, b2y: headY - 15 },
      { tx: 10, ty: headY - 27, b1x: 0, b1y: headY - 17, b2x: 8, b2y: headY - 14 },
      { tx: 18, ty: headY - 22, b1x: 4, b1y: headY - 16, b2x: 10, b2y: headY - 10 },
      { tx: 22, ty: headY - 12, b1x: 8, b1y: headY - 14, b2x: 12, b2y: headY - 2 },
      { tx: 20, ty: headY - 4, b1x: 10, b1y: headY - 10, b2x: 12, b2y: headY + 2 },
    ];

    // Capa de mechones base
    ctx.fillStyle = cOrange;
    ctx.strokeStyle = cDarkOrange;
    ctx.lineWidth = 1.2;

    hairLocks.forEach(lock => {
      ctx.beginPath();
      ctx.moveTo(lock.b1x, lock.b1y);
      ctx.quadraticCurveTo((lock.b1x + lock.tx) / 2 - 2, (lock.b1y + lock.ty) / 2, lock.tx, lock.ty);
      ctx.quadraticCurveTo((lock.b2x + lock.tx) / 2 + 2, (lock.b2y + lock.ty) / 2, lock.b2x, lock.b2y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Mechones frontales del flequillo salvaje sobre la frente
    const bangs = [
      { tx: -11, ty: headY - 4, b1x: -13, b1y: headY - 10, b2x: -7, b2y: headY - 10 },
      { tx: -5, ty: headY - 1, b1x: -8, b1y: headY - 11, b2x: -2, b2y: headY - 11 },
      { tx: 1, ty: headY - 3, b1x: -3, b1y: headY - 12, b2x: 4, b2y: headY - 11 },
      { tx: 6, ty: headY - 1, b1x: 2, b1y: headY - 11, b2x: 9, b2y: headY - 10 },
      { tx: 11, ty: headY - 4, b1x: 7, b1y: headY - 10, b2x: 12, b2y: headY - 8 },
    ];

    ctx.fillStyle = cOrange;
    bangs.forEach(b => {
      ctx.beginPath();
      ctx.moveTo(b.b1x, b.b1y);
      ctx.lineTo(b.tx, b.ty);
      ctx.lineTo(b.b2x, b.b2y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Brillos dorados / amarillos en las puntas superpuestas (Highlight de Anime)
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(-10, headY - 25, 2.5, 0, Math.PI * 2);
    ctx.arc(0, headY - 27, 3, 0, Math.PI * 2);
    ctx.arc(10, headY - 25, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 5. ATAQUE CON BALÓN DE VOLEY Y EXPLOSIÓN DE REMATE
    if (isAttacking) {
      const reach = 22 + this.punchStretch * 1.1;

      // Brazo alzándose para el remate
      ctx.fillStyle = cSkin;
      ctx.beginPath();
      ctx.ellipse(reach * 0.5, -82 + bodyYOffset, reach * 0.45, 4.5, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Manga de uniforme
      ctx.fillStyle = cBlack;
      ctx.beginPath();
      ctx.arc(8, -85 + bodyYOffset, 6, 0, Math.PI * 2);
      ctx.fill();

      // Mano
      ctx.fillStyle = cSkin;
      ctx.beginPath();
      ctx.arc(reach, -82 + bodyYOffset, 5, 0, Math.PI * 2);
      ctx.fill();

      // BALÓN DE VÓLEY (Tricolor Naranja/Azul/Blanco) Y EFECTO DE REMATE SÓNICO
      ctx.save();
      ctx.translate(reach + 15, -85 + bodyYOffset);

      // Sombra y resplandor de energía de remate
      ctx.shadowColor = "#f97316";
      ctx.shadowBlur = 22;

      // Balón
      const ballR = 12;
      ctx.fillStyle = cWhite;
      ctx.beginPath();
      ctx.arc(0, 0, ballR, 0, Math.PI * 2);
      ctx.fill();

      // Franjas azulo-naranjas del balón
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, ballR - 2, 0.2, Math.PI * 0.8);
      ctx.stroke();

      ctx.strokeStyle = cOrange;
      ctx.beginPath();
      ctx.arc(0, 0, ballR - 2, Math.PI * 1.1, Math.PI * 1.8);
      ctx.stroke();

      // Ráfagas de viento y estela de remate sónico
      if (this.state === FighterState.HITTING_SPECIAL) {
        ctx.strokeStyle = "#ffed4a";
        ctx.lineWidth = 3;
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(angle) * 15, Math.sin(angle) * 15);
          ctx.lineTo(Math.cos(angle) * 45, Math.sin(angle) * 45);
          ctx.stroke();
        }
      }

      ctx.restore();
    } else {
      // Brazo en reposo / preparado
      ctx.fillStyle = cSkin;
      ctx.beginPath();
      ctx.ellipse(12, -74 + bodyYOffset, 4, 12, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cBlack;
      ctx.beginPath();
      ctx.arc(10, -82 + bodyYOffset, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Renderiza a Shenlon (El Dragón Sagrado de las Esferas del Deseo)
   */
  private drawShenron(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cGreen = "#10b981"; // Esmeralda Shenron
    const cDarkGreen = "#047857"; // Sombra de escamas
    const cBelly = "#fef08a"; // Placas del vientre doradas
    const cRedEye = "#ef4444"; // Ojos rojos brillantes
    const cHorn = "#eab308"; // Cuernos dorados de dragón oriental
    const cClaw = "#f8fafc"; // Garras afiladas blancas

    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;
    const time = this.tick * 0.08;

    // 1. CUERPO DE SERPIENTE DRAGÓN ENORME COLOSAL EN MÚLTIPLES BUCLES Y ONDULACIONES (SHENLON GIGANTE SAGRADO)
    const centerY = -75 + bodyYOffset;

    ctx.save();
    
    // Cola del dragón en el extremo posterior lejano (X = -180)
    const tailX = -180;
    const tailY = centerY + Math.sin(time + 3.5) * 28;
    
    // Fuego / mechón de pelo dorado mágico al final de la cola
    ctx.fillStyle = "#eab308";
    ctx.shadowColor = "#eab308";
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(tailX - 10, tailY, 12, 0, Math.PI * 2);
    ctx.arc(tailX - 20, tailY - 6, 8, 0, Math.PI * 2);
    ctx.arc(tailX - 18, tailY + 8, 8, 0, Math.PI * 2);
    ctx.arc(tailX - 26, tailY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Escamas dorsales (36 Púas verdes oscuras a lo largo del cuerpo colosal)
    ctx.fillStyle = cDarkGreen;
    for (let i = 0; i < 36; i++) {
      const tParam = i / 35;
      const px = -175 + i * 5.8;
      const py = centerY + Math.sin(time + i * 0.35) * 26 - 13;
      ctx.beginPath();
      ctx.moveTo(px - 4, py);
      ctx.lineTo(px, py - 14);
      ctx.lineTo(px + 4, py);
      ctx.closePath();
      ctx.fill();
    }

    // Cuerpo verde principal serpentino ultra largo de 4 bucles gigantestos
    ctx.strokeStyle = cGreen;
    ctx.lineWidth = 30 * waveScale;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.bezierCurveTo(
      -150, centerY - 55 + Math.cos(time) * 20,
      -120, centerY + 45 + Math.sin(time + 0.8) * 20,
      -90, centerY - 35 + Math.cos(time + 1.6) * 16
    );
    ctx.bezierCurveTo(
      -60, centerY + 40 + Math.sin(time + 2.2) * 16,
      -30, centerY - 35 + Math.cos(time + 2.8) * 14,
      0, centerY + 30 + Math.sin(time + 3.4) * 12
    );
    ctx.bezierCurveTo(
      15, centerY - 25 + Math.cos(time + 4.0) * 10,
      25, centerY + 15 + Math.sin(time + 4.5) * 8,
      32, centerY - 10 + Math.sin(time + 5.0) * 6
    );
    ctx.stroke();

    // Vientre dorado/crema con anillos de escamas a lo largo de todo el cuerpo colosal
    ctx.strokeStyle = cBelly;
    ctx.lineWidth = 16 * waveScale;
    ctx.beginPath();
    ctx.moveTo(tailX + 4, tailY + 4);
    ctx.bezierCurveTo(
      -146, centerY - 51 + Math.cos(time) * 20,
      -116, centerY + 49 + Math.sin(time + 0.8) * 20,
      -86, centerY - 31 + Math.cos(time + 1.6) * 16
    );
    ctx.bezierCurveTo(
      -56, centerY + 44 + Math.sin(time + 2.2) * 16,
      -26, centerY - 31 + Math.cos(time + 2.8) * 14,
      4, centerY + 34 + Math.sin(time + 3.4) * 12
    );
    ctx.bezierCurveTo(
      19, centerY - 21 + Math.cos(time + 4.0) * 10,
      28, centerY + 19 + Math.sin(time + 4.5) * 8,
      30, centerY - 6 + Math.sin(time + 5.0) * 6
    );
    ctx.stroke();

    // Rayas de articulación del vientre (Más de 30 anillos a lo largo del cuerpo)
    ctx.strokeStyle = "#ca8a04";
    ctx.lineWidth = 2.0;
    for (let i = -170; i <= 28; i += 7) {
      const vx = i;
      const vy = centerY + Math.sin(time + i * 0.06) * 22 + 3;
      ctx.beginPath();
      ctx.moveTo(vx - 5, vy - 5);
      ctx.lineTo(vx + 5, vy + 5);
      ctx.stroke();
    }

    // 2. MÚLTIPLES PARES DE BRAZOS Y GARRAS DE DRAGÓN SAGRADO AL RECORRER EL CUERPO
    // Par de garras traseras lejanas (X = -130)
    ctx.fillStyle = cGreen;
    ctx.strokeStyle = cDarkGreen;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-130, centerY + 20, 7, 18, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = cClaw;
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.moveTo(-134 + c * 4, centerY + 32);
      ctx.lineTo(-136 + c * 5, centerY + 39);
      ctx.lineTo(-132 + c * 4, centerY + 34);
      ctx.fill();
    }

    // Par de garras intermedias (X = -55)
    ctx.fillStyle = cGreen;
    ctx.beginPath();
    ctx.ellipse(-55, centerY + 18, 7, 18, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = cClaw;
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.moveTo(-59 + c * 4, centerY + 30);
      ctx.lineTo(-61 + c * 5, centerY + 37);
      ctx.lineTo(-57 + c * 4, centerY + 32);
      ctx.fill();
    }

    // Par de garras delanteras (X = -20)
    ctx.fillStyle = cGreen;
    ctx.beginPath();
    ctx.ellipse(-20, centerY + 12, 7, 18, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = cClaw;
    for (let c = -1; c <= 1; c++) {
      ctx.beginPath();
      ctx.moveTo(-24 + c * 4, centerY + 25);
      ctx.lineTo(-26 + c * 5, centerY + 32);
      ctx.lineTo(-22 + c * 4, centerY + 27);
      ctx.fill();
    }

    // 3. CABEZA MAGNÍFICA DE DRAGÓN DE JADE (SHENLON)
    const headX = 28;
    const headY = centerY - 18 + Math.sin(time * 1.2) * 4;

    // Mandíbula y Hocico del Dragón
    ctx.fillStyle = cGreen;
    ctx.beginPath();
    ctx.moveTo(headX - 10, headY - 12);
    ctx.lineTo(headX + 22, headY - 6); // Hocico superior
    ctx.lineTo(headX + 26, headY); // Punta de la nariz
    ctx.lineTo(headX + 18, headY + 8); // Labio superior
    ctx.lineTo(headX + 22, headY + 14); // Mandíbula abierta
    ctx.lineTo(headX - 6, headY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = cDarkGreen;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Dientes / Colmillos sagrados
    ctx.fillStyle = cClaw;
    ctx.beginPath();
    ctx.moveTo(headX + 12, headY - 4);
    ctx.lineTo(headX + 14, headY + 3);
    ctx.lineTo(headX + 16, headY - 4);
    ctx.moveTo(headX + 16, headY + 10);
    ctx.lineTo(headX + 18, headY + 4);
    ctx.lineTo(headX + 20, headY + 10);
    ctx.fill();

    // Ojo Rojo de Fuego Dragón con pupila rasgada
    ctx.fillStyle = cRedEye;
    ctx.shadowColor = "#ef4444";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(headX + 4, headY - 5, 5, 4, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#000000";
    ctx.fillRect(headX + 4, headY - 8, 1.8, 6); // Pupila vertical de dragón

    // Ceja de dragón verde muscular
    ctx.fillStyle = cDarkGreen;
    ctx.beginPath();
    ctx.moveTo(headX - 2, headY - 11);
    ctx.lineTo(headX + 10, headY - 9);
    ctx.lineTo(headX + 8, headY - 6);
    ctx.closePath();
    ctx.fill();

    // CUERNOS DORADOS RAMIFICADOS DE SHENLON (ANTLERS)
    ctx.strokeStyle = cHorn;
    ctx.fillStyle = cHorn;
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";

    // Cuerno principal curvado
    ctx.beginPath();
    ctx.moveTo(headX - 4, headY - 12);
    ctx.quadraticCurveTo(headX - 18, headY - 32, headX - 12, headY - 44);
    ctx.stroke();

    // Ramificación del cuerno
    ctx.beginPath();
    ctx.moveTo(headX - 12, headY - 26);
    ctx.lineTo(headX - 2, headY - 36);
    ctx.stroke();

    // BIGOTES LARGOS Y SINUOSOS DE DRAGÓN (DRAGON WHISKERS)
    ctx.strokeStyle = "#6ee7b7"; // Verde aguamarina luminoso
    ctx.lineWidth = 2;
    const wAnim = Math.sin(time * 2) * 8;

    // Bigote superior
    ctx.beginPath();
    ctx.moveTo(headX + 22, headY + 2);
    ctx.bezierCurveTo(headX + 38, headY - 5 + wAnim, headX + 42, headY + 15 - wAnim, headX + 58, headY + 5 + wAnim);
    ctx.stroke();

    // Bigote inferior
    ctx.beginPath();
    ctx.moveTo(headX + 20, headY + 6);
    ctx.bezierCurveTo(headX + 34, headY + 18 - wAnim, headX + 45, headY + 28 + wAnim, headX + 54, headY + 22);
    ctx.stroke();

    // 4. ATAQUES PODEROSOS Y ATAQUE ESPECIAL "RAYO DIVINO DE LAS 7 ESFERAS"
    if (isAttacking) {
      const reach = 26 + this.punchStretch * 1.2;

      // Garra delantera lanzándose al ataque
      ctx.fillStyle = cGreen;
      ctx.strokeStyle = cDarkGreen;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.ellipse(headX + reach * 0.4, headY + 8, reach * 0.5, 6, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Garras blancas afiladas desplegadas
      ctx.fillStyle = cClaw;
      for (let g = -1; g <= 1; g++) {
        ctx.beginPath();
        ctx.moveTo(headX + reach + g * 3, headY + 4);
        ctx.lineTo(headX + reach + 14 + g * 2, headY + 8 + g * 5);
        ctx.lineTo(headX + reach + g * 3, headY + 12);
        ctx.fill();
      }

      // ATAQUE ESPECIAL: RÁFAGA CÓSMICA DE LAS 7 ESFERAS
      if (this.state === FighterState.HITTING_SPECIAL) {
        ctx.save();
        ctx.translate(headX + reach + 18, headY + 4);

        // Haz de energía esmeralda y fuego divino
        ctx.shadowColor = "#10b981";
        ctx.shadowBlur = 35;

        const beamGrad = ctx.createLinearGradient(0, -35, 260, 35);
        beamGrad.addColorStop(0, "#fef08a"); // Núcleo dorado del deseo
        beamGrad.addColorStop(0.3, "#34d399"); // Verde esmeralda brillante
        beamGrad.addColorStop(0.8, "#059669"); // Verde dragón profundo
        beamGrad.addColorStop(1, "rgba(16, 185, 129, 0)");

        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(0, -22);
        ctx.lineTo(260, -50);
        ctx.lineTo(280, 0);
        ctx.lineTo(260, 50);
        ctx.lineTo(0, 22);
        ctx.closePath();
        ctx.fill();

        // Rayos de energía eléctrica dorados alrededor del aliento
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 3;
        for (let r = 0; r < 5; r++) {
          const rx = Math.random() * 220;
          const ry = (Math.random() - 0.5) * 45;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + 15, ry + (Math.random() - 0.5) * 20);
          ctx.lineTo(rx + 30, ry);
          ctx.stroke();
        }

        ctx.restore();
      }
    } else {
      // Garra en posición de descanso / guardia mística
      ctx.fillStyle = cGreen;
      ctx.beginPath();
      ctx.ellipse(headX + 2, headY + 12, 5, 11, 0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = cClaw;
      ctx.beginPath();
      ctx.arc(headX + 4, headY + 20, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Renderiza a Spiderman (El Hombre Araña - Disparo de Redes y Traje Clásico)
   */
  private drawSpiderman(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cRed = "#dc2626";
    const cDarkRed = "#991b1b";
    const cBlue = "#1d4ed8";
    const cDarkBlue = "#1e40af";
    const cBlack = "#09090b";
    const cWhite = "#ffffff";
    const cWebLine = "rgba(15, 23, 42, 0.45)";

    const headY = -106 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;

    // 1. PIERNAS Y BOTAS
    // Pantalones azules
    ctx.fillStyle = cBlue;
    ctx.fillRect(-13, -50 + bodyYOffset, 12, 28);
    ctx.fillRect(1, -50 + bodyYOffset, 12, 28);

    // Sombra interna azul oscuro
    ctx.fillStyle = cDarkBlue;
    ctx.fillRect(-13, -50 + bodyYOffset, 3, 28);
    ctx.fillRect(10, -50 + bodyYOffset, 3, 28);

    // Botas rojas
    ctx.fillStyle = cRed;
    ctx.fillRect(-13, -22 + bodyYOffset, 12, 22);
    ctx.fillRect(1, -22 + bodyYOffset, 12, 22);

    // Borde de suela de botas
    ctx.fillStyle = cDarkRed;
    ctx.fillRect(-13, -4 + bodyYOffset, 12, 4);
    ctx.fillRect(1, -4 + bodyYOffset, 12, 4);

    // 2. TORSO Y CINTURÓN
    // Cinturón rojo
    ctx.fillStyle = cRed;
    ctx.fillRect(-13, -56 + bodyYOffset, 26, 7);

    // Costados del torso azules
    ctx.fillStyle = cBlue;
    ctx.beginPath();
    ctx.ellipse(-12, -75 + bodyYOffset, 5, 14, -0.15, 0, Math.PI * 2);
    ctx.ellipse(12, -75 + bodyYOffset, 5, 14, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Pecho y sección central roja
    ctx.fillStyle = cRed;
    ctx.beginPath();
    ctx.ellipse(0, -76 + bodyYOffset, 11 * waveScale, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Entramado de telaraña en el pecho
    ctx.strokeStyle = cWebLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -94 + bodyYOffset);
    ctx.lineTo(0, -58 + bodyYOffset);
    ctx.moveTo(-11, -76 + bodyYOffset);
    ctx.lineTo(11, -76 + bodyYOffset);
    ctx.stroke();

    // EMBLEMA DE LA ARAÑA NEGRA EN EL PECHO
    ctx.fillStyle = cBlack;
    // Cuerpo y cabeza de la araña
    ctx.beginPath();
    ctx.arc(0, -78 + bodyYOffset, 2.8, 0, Math.PI * 2);
    ctx.arc(0, -73 + bodyYOffset, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Patas de la araña (8 patas extendidas)
    ctx.strokeStyle = cBlack;
    ctx.lineWidth = 1.2;
    // Patas superiores
    ctx.beginPath();
    ctx.moveTo(0, -78 + bodyYOffset);
    ctx.lineTo(-7, -84 + bodyYOffset);
    ctx.lineTo(-10, -88 + bodyYOffset);
    ctx.moveTo(0, -78 + bodyYOffset);
    ctx.lineTo(7, -84 + bodyYOffset);
    ctx.lineTo(10, -88 + bodyYOffset);
    // Patas medias superiores
    ctx.moveTo(0, -77 + bodyYOffset);
    ctx.lineTo(-8, -80 + bodyYOffset);
    ctx.lineTo(-11, -82 + bodyYOffset);
    ctx.moveTo(0, -77 + bodyYOffset);
    ctx.lineTo(8, -80 + bodyYOffset);
    ctx.lineTo(11, -82 + bodyYOffset);
    // Patas medias inferiores
    ctx.moveTo(0, -74 + bodyYOffset);
    ctx.lineTo(-8, -71 + bodyYOffset);
    ctx.lineTo(-11, -67 + bodyYOffset);
    ctx.moveTo(0, -74 + bodyYOffset);
    ctx.lineTo(8, -71 + bodyYOffset);
    ctx.lineTo(11, -67 + bodyYOffset);
    // Patas inferiores
    ctx.moveTo(0, -73 + bodyYOffset);
    ctx.lineTo(-6, -68 + bodyYOffset);
    ctx.lineTo(-8, -62 + bodyYOffset);
    ctx.moveTo(0, -73 + bodyYOffset);
    ctx.lineTo(6, -68 + bodyYOffset);
    ctx.lineTo(8, -62 + bodyYOffset);
    ctx.stroke();

    // 3. CABEZA Y MÁSCARA ROJA CON OJOS BLANCOS GRANDES
    // Máscara roja
    ctx.fillStyle = cRed;
    ctx.beginPath();
    ctx.arc(0, headY, 13, 0, Math.PI * 2);
    ctx.fill();

    // Líneas de telaraña en la máscara
    ctx.strokeStyle = cWebLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, headY, 6, 0, Math.PI * 2);
    ctx.arc(0, headY, 11, 0, Math.PI * 2);
    ctx.moveTo(0, headY - 13); ctx.lineTo(0, headY + 13);
    ctx.moveTo(-13, headY); ctx.lineTo(13, headY);
    ctx.stroke();

    // OJOS GRANDES REFLECTANTES DE SPIDERMAN (Borde negro grueso + interior blanco)
    // Ojo izquierdo
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.moveTo(-11, headY - 6);
    ctx.quadraticCurveTo(-3, headY - 7, -2, headY);
    ctx.quadraticCurveTo(-6, headY + 5, -11, headY + 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = cWhite;
    ctx.beginPath();
    ctx.moveTo(-10, headY - 5);
    ctx.quadraticCurveTo(-4, headY - 6, -3, headY);
    ctx.quadraticCurveTo(-6, headY + 4, -10, headY + 1);
    ctx.closePath();
    ctx.fill();

    // Ojo derecho
    ctx.fillStyle = cBlack;
    ctx.beginPath();
    ctx.moveTo(11, headY - 6);
    ctx.quadraticCurveTo(3, headY - 7, 2, headY);
    ctx.quadraticCurveTo(6, headY + 5, 11, headY + 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = cWhite;
    ctx.beginPath();
    ctx.moveTo(10, headY - 5);
    ctx.quadraticCurveTo(4, headY - 6, 3, headY);
    ctx.quadraticCurveTo(6, headY + 4, 10, headY + 1);
    ctx.closePath();
    ctx.fill();

    // 4. BRAZOS Y DISPARO DE TELARAÑA
    if (isAttacking) {
      const reach = 22 + this.punchStretch * 1.1;

      // Brazo extendido en pose de disparo de telaraña ("THWIP")
      ctx.fillStyle = cRed;
      ctx.beginPath();
      ctx.ellipse(reach * 0.5, -82 + bodyYOffset, reach * 0.45, 5, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // Hombro
      ctx.fillStyle = cRed;
      ctx.beginPath();
      ctx.arc(8, -85 + bodyYOffset, 6.5, 0, Math.PI * 2);
      ctx.fill();

      // Mano con postura Thwip (Dedos medio y anular flexionados, índice y meñique extendidos)
      ctx.fillStyle = cRed;
      ctx.beginPath();
      ctx.arc(reach, -82 + bodyYOffset, 5, 0, Math.PI * 2);
      ctx.fill();

      // PROYECTIL / RED DE TELARAÑA BLANCA
      ctx.save();
      ctx.translate(reach + 12, -82 + bodyYOffset);

      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 18;

      // Hilo central de telaraña
      ctx.strokeStyle = cWhite;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(220, 0);
      ctx.stroke();

      // Red expansiva de telaraña en el ataque
      ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
      ctx.lineWidth = 2;

      const webR = this.state === FighterState.HITTING_SPECIAL ? 65 : 35;
      const webDist = this.state === FighterState.HITTING_SPECIAL ? 180 : 100;

      // Anillos céntricos de la red de araña
      for (let r = 10; r <= webR; r += 12) {
        ctx.beginPath();
        ctx.arc(webDist, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Radios de la red
      for (let a = 0; a < 8; a++) {
        const rad = (a * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(webDist, 0);
        ctx.lineTo(webDist + Math.cos(rad) * webR, Math.sin(rad) * webR);
        ctx.stroke();
      }

      // En ataque especial: Araña gigante brillante de energía de telaraña
      if (this.state === FighterState.HITTING_SPECIAL) {
        ctx.fillStyle = cWhite;
        ctx.beginPath();
        ctx.arc(webDist, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 3;
        for (let p = 0; p < 8; p++) {
          const pa = (p * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(webDist, 0);
          ctx.lineTo(webDist + Math.cos(pa) * 35, Math.sin(pa) * 35);
          ctx.stroke();
        }
      }

      ctx.restore();
    } else {
      // Brazos en guardia arácnida
      ctx.fillStyle = cBlue;
      ctx.beginPath();
      ctx.ellipse(-10, -78 + bodyYOffset, 4.5, 12, -0.2, 0, Math.PI * 2);
      ctx.ellipse(10, -78 + bodyYOffset, 4.5, 12, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Guantes rojos
      ctx.fillStyle = cRed;
      ctx.beginPath();
      ctx.arc(-11, -68 + bodyYOffset, 5, 0, Math.PI * 2);
      ctx.arc(11, -68 + bodyYOffset, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Renderiza a Jonesy (Agente de Fortnite - Traje Clásico por Defecto)
   */
  private drawJonesy(ctx: CanvasRenderingContext2D, bodyYOffset: number, waveScale: number) {
    const cSkin = "#fcd34d";
    const cBlond = "#fef08a";
    const cBlondDark = "#ca8a04";
    const cVest = "#15803d"; // Chaleco táctico verde oliva
    const cVestDark = "#166534";
    const cShirt = "#374151"; // Camiseta táctica gris oscura
    const cArmband = "#facc15"; // Banda amarilla icónica en el brazo
    const cPants = "#854d0e"; // Pantalón cargo kaki táctico
    const cBoots = "#451a03"; // Botas militares marrón oscuro
    const cPickaxeHandle = "#78350f";
    const cPickaxeHead = "#cbd5e1";
    const cPickaxeEdge = "#0ea5e9"; // Brillo azul de recolección

    const headY = -108 + bodyYOffset;
    const isAttacking = this.state === FighterState.HITTING_FAST || this.state === FighterState.HITTING_KICK || this.state === FighterState.HITTING_SPECIAL;

    // 1. PIERNAS Y BOTAS
    // Pantalones cargo kaki tácticos
    ctx.fillStyle = cPants;
    ctx.fillRect(-13, -50 + bodyYOffset, 12, 28);
    ctx.fillRect(1, -50 + bodyYOffset, 12, 28);

    // Bolsillos cargo en los lados
    ctx.fillStyle = "#713f12";
    ctx.fillRect(-15, -42 + bodyYOffset, 4, 12);
    ctx.fillRect(11, -42 + bodyYOffset, 4, 12);

    // Botas militares tácticas de cuero
    ctx.fillStyle = cBoots;
    ctx.fillRect(-13, -22 + bodyYOffset, 12, 22);
    ctx.fillRect(1, -22 + bodyYOffset, 12, 22);

    // Cordones y broches de acero
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(-12, -16 + bodyYOffset, 10, 2);
    ctx.fillRect(-12, -10 + bodyYOffset, 10, 2);
    ctx.fillRect(2, -16 + bodyYOffset, 10, 2);
    ctx.fillRect(2, -10 + bodyYOffset, 10, 2);

    // 2. TORSO Y CHALECO TÁCTICO MILITAR
    // Camiseta base
    ctx.fillStyle = cShirt;
    ctx.fillRect(-12, -88 + bodyYOffset, 24, 38);

    // Chaleco militar verde oliva
    ctx.fillStyle = cVest;
    ctx.beginPath();
    ctx.roundRect(-13, -88 + bodyYOffset, 26 * waveScale, 34, 4);
    ctx.fill();

    // Sombra del chaleco
    ctx.fillStyle = cVestDark;
    ctx.fillRect(-13, -88 + bodyYOffset, 5, 34);

    // Correas de los hombros y correas tácticas negras
    ctx.fillStyle = "#111827";
    ctx.fillRect(-11, -88 + bodyYOffset, 5, 34);
    ctx.fillRect(6, -88 + bodyYOffset, 5, 34);
    ctx.fillRect(-13, -64 + bodyYOffset, 26, 5); // Cinturón militar

    // Hebilla dorada del cinturón
    ctx.fillStyle = "#eab308";
    ctx.fillRect(-4, -65 + bodyYOffset, 8, 7);

    // Placas de identificación / Chapa militar (Dog Tags) colgando
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, -84 + bodyYOffset, 6, 0, Math.PI);
    ctx.stroke();
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(-2, -78 + bodyYOffset, 4, 6);

    // 3. BRAZOS Y BANDA AMARILLA MÁSICA DE FORTNITE
    // Brazo izquierdo (piel)
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.ellipse(-14, -75 + bodyYOffset, 5, 12, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Brazo derecho (piel + Banda Amarilla de Fortnite)
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.ellipse(14, -75 + bodyYOffset, 5, 12, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Banda amarilla icónica en el bíceps derecho
    ctx.fillStyle = cArmband;
    ctx.fillRect(10, -80 + bodyYOffset, 8, 6);

    // 4. CABEZA, CARA Y CABELLO RUBIO DE JONESY
    // Cabeza de piel
    ctx.fillStyle = cSkin;
    ctx.beginPath();
    ctx.arc(0, headY, 12, 0, Math.PI * 2);
    ctx.fill();

    // Ojos azules amistosos
    ctx.fillStyle = "#0284c7";
    ctx.beginPath();
    ctx.arc(-4, headY - 1, 2, 0, Math.PI * 2);
    ctx.arc(4, headY - 1, 2, 0, Math.PI * 2);
    ctx.fill();

    // Cejas rubias
    ctx.fillStyle = cBlondDark;
    ctx.fillRect(-6, headY - 5, 4, 1.5);
    ctx.fillRect(2, headY - 5, 4, 1.5);

    // Sonrisa confiada de Jonesy
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, headY + 3, 4, 0.1, Math.PI - 0.1);
    ctx.stroke();

    // CABELLO RUBIO ENCONADO EN PUNTAS (Spiky Blonde Hair)
    ctx.fillStyle = cBlond;
    ctx.beginPath();
    ctx.moveTo(-12, headY - 4);
    ctx.lineTo(-14, headY - 14);
    ctx.lineTo(-8, headY - 11);
    ctx.lineTo(-6, headY - 20); // Punta frontal alta
    ctx.lineTo(0, headY - 13);
    ctx.lineTo(4, headY - 21); // Segunda punta alta
    ctx.lineTo(8, headY - 12);
    ctx.lineTo(13, headY - 15);
    ctx.lineTo(12, headY - 2);
    ctx.closePath();
    ctx.fill();

    // Sombra del pelo
    ctx.fillStyle = cBlondDark;
    ctx.beginPath();
    ctx.moveTo(-11, headY - 5);
    ctx.lineTo(-6, headY - 11);
    ctx.lineTo(0, headY - 8);
    ctx.lineTo(5, headY - 11);
    ctx.lineTo(10, headY - 4);
    ctx.closePath();
    ctx.fill();

    // 5. ATAQUES: PICO CLÁSICO, ESCOPETA PUMP Y CONSTRUCCIÓN DE RAMPA
    if (isAttacking) {
      const reach = 24 + this.punchStretch * 1.1;

      if (this.state === FighterState.HITTING_FAST) {
        // ATAQUE 1: SWING CON EL PICO DE FORTNITE
        ctx.save();
        ctx.translate(reach * 0.7, -85 + bodyYOffset);

        // Mango de madera del pico
        ctx.strokeStyle = cPickaxeHandle;
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-15, 20);
        ctx.lineTo(25, -25);
        ctx.stroke();

        // Cabeza de metal del pico
        ctx.fillStyle = cPickaxeHead;
        ctx.beginPath();
        ctx.moveTo(15, -35);
        ctx.quadraticCurveTo(25, -25, 38, -15);
        ctx.lineTo(28, -12);
        ctx.quadraticCurveTo(22, -22, 12, -25);
        ctx.closePath();
        ctx.fill();

        // Brillo azul cian de impacto de material Fortnite
        ctx.fillStyle = cPickaxeEdge;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(36, -16, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      } else if (this.state === FighterState.HITTING_KICK) {
        // ATAQUE 2: DISPARO DE ESCOPETA CORREDERA (PUMP SHOTGUN)
        ctx.save();
        ctx.translate(reach * 0.6, -82 + bodyYOffset);

        // Escopeta negra/metálica
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(-5, -6, 45, 8);
        ctx.fillStyle = cPickaxeHandle; // Culata de madera
        ctx.fillRect(-15, -4, 12, 6);

        // Muzzle Flash / Fogonazo amarillo brillante de la Pump Shotgun
        ctx.fillStyle = "#fef08a";
        ctx.shadowColor = "#eab308";
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.moveTo(40, -12);
        ctx.lineTo(75, -22);
        ctx.lineTo(65, -2);
        ctx.lineTo(85, 0);
        ctx.lineTo(65, 4);
        ctx.lineTo(75, 22);
        ctx.lineTo(40, 10);
        ctx.closePath();
        ctx.fill();

        // Perdigones dorados saliendo
        ctx.fillStyle = "#f59e0b";
        for (let b = 0; b < 6; b++) {
          ctx.beginPath();
          ctx.arc(80 + b * 12, (Math.random() - 0.5) * 22, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      } else if (this.state === FighterState.HITTING_SPECIAL) {
        // ATAQUE ESPECIAL: CONSTRUCCIÓN DE RAMPA DE FORTNITE + FUSIL AR + BOMBA BOOGIE DISCO
        ctx.save();
        ctx.translate(reach + 10, -90 + bodyYOffset);

        // RAMPA DE MADERA DE FORTNITE CONSTRUIDA EN EL AIRE
        ctx.fillStyle = "rgba(217, 119, 6, 0.85)";
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 3;
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 15;

        ctx.beginPath();
        ctx.moveTo(0, 40);
        ctx.lineTo(120, -50);
        ctx.lineTo(140, -40);
        ctx.lineTo(20, 50);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Rayas de tablones de madera de la rampa
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 2;
        for (let w = 20; w <= 100; w += 20) {
          ctx.beginPath();
          ctx.moveTo(w, 40 - w * 0.75);
          ctx.lineTo(w + 20, 50 - w * 0.75);
          ctx.stroke();
        }

        // BOMBA BOOGIE (BOOGIE BOMB) girando y lanzando destellos disco
        const boogieX = 160;
        const boogieY = -60;

        ctx.fillStyle = "#ec4899";
        ctx.shadowColor = "#f43f5e";
        ctx.shadowBlur = 25;
        ctx.beginPath();
        ctx.arc(boogieX, boogieY, 14, 0, Math.PI * 2);
        ctx.fill();

        // Espejos de bola de discoteca en la Boogie Bomb
        ctx.fillStyle = "#ffffff";
        for (let m = 0; m < 6; m++) {
          const ma = (m * Math.PI) / 3 + this.tick * 0.2;
          ctx.fillRect(boogieX + Math.cos(ma) * 8, boogieY + Math.sin(ma) * 8, 3, 3);
        }

        // Rayos de luz disco multicolores
        const colors = ["#ef4444", "#3b82f6", "#10b981", "#eab308", "#a855f7"];
        for (let d = 0; d < 8; d++) {
          const da = (d * Math.PI) / 4 + this.tick * 0.1;
          ctx.strokeStyle = colors[d % colors.length];
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(boogieX, boogieY);
          ctx.lineTo(boogieX + Math.cos(da) * 60, boogieY + Math.sin(da) * 60);
          ctx.stroke();
        }

        ctx.restore();
      }
    } else {
      // Posición normal: Sosteniendo el pico en la mano
      ctx.save();
      ctx.translate(14, -75 + bodyYOffset);

      ctx.strokeStyle = cPickaxeHandle;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-5, 12);
      ctx.lineTo(12, -18);
      ctx.stroke();

      ctx.fillStyle = cPickaxeHead;
      ctx.beginPath();
      ctx.moveTo(6, -24);
      ctx.quadraticCurveTo(14, -18, 20, -10);
      ctx.lineTo(14, -8);
      ctx.quadraticCurveTo(10, -14, 4, -18);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }
}


