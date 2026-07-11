import express from "express";
import path from "path";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";

interface PlayerInfo {
  id: string;
  name: string;
  charId: string;
  team?: string[];
  ws: WebSocket;
}

interface Room {
  code: string;
  teamSize?: number;
  isCoop?: boolean;
  simultaneous?: boolean;
  players: PlayerInfo[];
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  // Honor an explicit PORT/DEV_PORT when provided (e.g. production deployments),
  // otherwise default to 8080, which the v0 preview environment expects.
  const PORT = Number(process.env.PORT || process.env.DEV_PORT) || 8080;

  // --- LÓGICA DE MULTIJUGADOR ONLINE (SOCIOS/SALAS) ---
  const rooms = new Map<string, Room>();
  const clientToRoom = new Map<string, string>(); // clientId -> roomCode

  const wss = new WebSocketServer({ noServer: true });

  // Manejar upgrade de HTTP a WS de forma integrada solo para /ws
  server.on("upgrade", (request, socket, head) => {
    const url = request.url || "";
    if (url.includes("/ws")) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    }
  });

  wss.on("connection", (ws: WebSocket) => {
    const clientId = Math.random().toString(36).substring(2, 11);

    ws.on("message", (message: string) => {
      try {
        const packet = JSON.parse(message);
        const { type, payload } = packet;

        switch (type) {
          case "create_room": {
            // Generar código único de 4 letras legibles (con prefijo CP- si es cooperativo/equipo)
            let code = "";
            let attempts = 0;
            const prefix = payload.isCoop ? "CP-" : "";
            do {
              code = prefix + Math.random().toString(36).substring(2, 6).toUpperCase();
              attempts++;
            } while (rooms.has(code) && attempts < 10);

            const newRoom: Room = {
              code,
              teamSize: payload.teamSize || 1,
              isCoop: !!payload.isCoop,
              simultaneous: payload.simultaneous !== undefined ? !!payload.simultaneous : true,
              players: [{
                id: clientId,
                name: payload.name || "Pirata 1P",
                charId: payload.charId,
                team: payload.team || [payload.charId],
                ws
              }]
            };

            rooms.set(code, newRoom);
            clientToRoom.set(clientId, code);

            ws.send(JSON.stringify({
              type: "room_created",
              payload: {
                code,
                playerNumber: 1,
                teamSize: newRoom.teamSize,
                isCoop: newRoom.isCoop,
                simultaneous: newRoom.simultaneous
              }
            }));
            break;
          }

          case "join_room": {
            const code = (payload.code || "").toUpperCase().trim();
            const room = rooms.get(code);

            if (!room) {
              ws.send(JSON.stringify({
                type: "error",
                payload: "sala_no_existe"
              }));
              return;
            }

            if (room.players.length >= 2) {
              ws.send(JSON.stringify({
                type: "error",
                payload: "sala_llena"
              }));
              return;
            }

            const newPlayer: PlayerInfo = {
              id: clientId,
              name: payload.name || "Pirata 2P",
              charId: payload.charId,
              team: payload.team || [payload.charId],
              ws
            };

            room.players.push(newPlayer);
            clientToRoom.set(clientId, code);

            // Avisar a P2 que entró
            ws.send(JSON.stringify({
              type: "room_joined",
              payload: {
                code,
                playerNumber: 2,
                teamSize: room.teamSize || 1,
                isCoop: room.isCoop || false,
                simultaneous: room.simultaneous !== undefined ? room.simultaneous : true,
                opponent: {
                  name: room.players[0].name,
                  charId: room.players[0].charId,
                  team: room.players[0].team || [room.players[0].charId]
                }
              }
            }));

            // Avisar a P1 que P2 se unió
            const p1 = room.players[0];
            p1.ws.send(JSON.stringify({
              type: "room_ready",
              payload: {
                teamSize: room.teamSize || 1,
                isCoop: room.isCoop || false,
                simultaneous: room.simultaneous !== undefined ? room.simultaneous : true,
                opponent: {
                  name: newPlayer.name,
                  charId: newPlayer.charId,
                  team: newPlayer.team || [newPlayer.charId]
                }
              }
            }));
            break;
          }

          case "request_start_match": {
            const code = clientToRoom.get(clientId);
            if (!code) return;
            const room = rooms.get(code);
            if (!room) return;

            // Solo el anfitrión (el primer jugador) puede iniciar la partida
            if (room.players[0].id !== clientId) return;

            let bossTeam: string[] = [];
            if (room.isCoop) {
              const bossOptions = ["BUGGY", "G4", "G5", "ZORO", "SANJI", "FRANKY", "BROOK", "JINBE"];
              for (let i = 0; i < (room.teamSize || 1); i++) {
                const bId = bossOptions[Math.floor(Math.random() * bossOptions.length)];
                bossTeam.push(bId);
              }
            }

            const startPayload = {
              stageId: payload?.stageId || 9, // Defecto Onigashima
              teamSize: room.teamSize || 1,
              isCoop: room.isCoop || false,
              bossTeam,
              simultaneous: room.simultaneous !== undefined ? room.simultaneous : true,
              players: room.players.map(p => ({
                name: p.name,
                charId: p.charId,
                team: p.team || [p.charId]
              }))
            };

            room.players.forEach(p => {
              p.ws.send(JSON.stringify({
                type: "start_match",
                payload: startPayload
              }));
            });
            break;
          }

          case "game_sync": {
            const code = clientToRoom.get(clientId);
            if (!code) return;
            const room = rooms.get(code);
            if (!room) return;

            // Transmitir posición y estado de golpe al oponente
            room.players.forEach(p => {
              if (p.id !== clientId) {
                p.ws.send(JSON.stringify({
                  type: "opponent_sync",
                  payload
                }));
              }
            });
            break;
          }

          case "trigger_effect": {
            const code = clientToRoom.get(clientId);
            if (!code) return;
            const room = rooms.get(code);
            if (!room) return;

            room.players.forEach(p => {
              if (p.id !== clientId) {
                p.ws.send(JSON.stringify({
                  type: "opponent_effect",
                  payload
                }));
              }
            });
            break;
          }

          case "coop_damage": {
            const code = clientToRoom.get(clientId);
            if (!code) return;
            const room = rooms.get(code);
            if (!room) return;

            room.players.forEach(p => {
              if (p.id !== clientId) {
                p.ws.send(JSON.stringify({
                  type: "coop_damage_apply",
                  payload
                }));
              }
            });
            break;
          }

          case "send_chat": {
            const code = clientToRoom.get(clientId);
            let senderName = payload.senderName || "Pirata";
            if (code) {
              const room = rooms.get(code);
              if (room) {
                const sender = room.players.find(p => p.id === clientId);
                if (sender) senderName = sender.name;
              }
            }

            wss.clients.forEach(client => {
              if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                  type: "received_chat",
                  payload: {
                    senderId: clientId,
                    senderName: senderName,
                    text: payload.text
                  }
                }));
              }
            });
            break;
          }

          case "leave_room": {
            handleCleanup(clientId);
            break;
          }
        }
      } catch (err) {
        console.error("Error procesando ws msg:", err);
      }
    });

    const handleCleanup = (cId: string) => {
      const code = clientToRoom.get(cId);
      if (code) {
        const room = rooms.get(code);
        if (room) {
          // Filtrar al jugador que se desconectó
          room.players = room.players.filter(p => p.id !== cId);

          if (room.players.length > 0) {
            // Notificar al jugador restante que el oponente se desconectó
            room.players.forEach(p => {
              p.ws.send(JSON.stringify({ type: "opponent_disconnected" }));
            });
          } else {
            // No quedan jugadores, eliminar la sala
            rooms.delete(code);
          }
        }
        clientToRoom.delete(cId);
      }
    };

    ws.on("close", () => {
      handleCleanup(clientId);
    });

    ws.on("error", () => {
      handleCleanup(clientId);
    });
  });

  // --- API ROUTES FIRST ---
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", activeRooms: rooms.size });
  });

  // --- VITE MIDDLEWARE EN DEV / SERVICIO DE ESTÁTICOS EN PROD ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[FULL-STACK] Servidor corriendo en http://localhost:${PORT}`);
  });
}

startServer();
