let {
  HandleExplosion,
  applyPowerUp,
  // powerUps,
  // POWER_UP_TYPES,
} = require("./Functions/gameFunctions");
const { broadcast } = require("./Functions/helperFunctions");
let aliveplayers;
const express = require("express");
const app = express();
const http = require("http");
const wsocket = require("websocket").server;
const server = http.createServer(app);
const ws = new wsocket({ httpServer: server });
let map = [];
const MAX_ROWS = 15;
const bombs = [];
// const powerUps = require("./Functions/gameFunctions");
const START_POSITIONS = [
  { x: 1, y: 1 },
  { x: MAX_ROWS - 2, y: 1 },
  { x: 1, y: MAX_ROWS - 2 },
  { x: MAX_ROWS - 2, y: MAX_ROWS - 2 },
];
// const MAX_POWERUP = 3;

// const MAX_SPEED = 2;
const POWER_UP_DURATION = 30000;

let gameStat = false;

const players = new Map();
const PLAYER_COLORS = ["red", "blue", "green", "yellow"];

ws.on("request", (req) => {
  const connection = req.accept(null, req.origin);
  if (players.size === 0) {
    gameStat = false;
  }
  connection.on("message", (message) => {
    const data = JSON.parse(message.utf8Data);
    let currentPlayer = "";
    if (gameStat && data.type === "name") {
      connection.sendUTF(
        JSON.stringify({ error: "the game already started please try again" })
      );
      return;
    }

    if (data.message) {
      const player = players.get(connection);
      broadcast({ sender: player.name, message: data.message }, players);
    }

    if (data.type === "name") {
      if (!gameStat) {
        createmap();
      }
      for (let [conn, p] of players) {
        if (data.name === p.name) {
          connection.sendUTF(
            JSON.stringify({ error: "the player name already existe" })
          );
          return;
        }
      }
      const startIndex = players.size;
      const playerId = players.size + 3;
      if (startIndex >= START_POSITIONS.length) {
        return connection.sendUTF(JSON.stringify({ error: "Room is full" }));
      }
      currentPlayer = data.name;
      const position = START_POSITIONS[startIndex];
      const player = {
        name: data.name,
        x: position.x,
        y: position.y,
        id: playerId,
        lives: 3,
        maxBombs: 1,
        activeBombs: 0,
        firepower: 1,
        speed: 200,
        color: PLAYER_COLORS[startIndex],
      };
      players.set(connection, player);
      if (map.length === 0) createmap();
      let tmp = 20;
      let interval = null;
      let currentTime = tmp;
      let waiting = 10;

      if (players.size == 2) {
        interval = setInterval(() => {
          if (players.size === 4 || currentTime <= 0) {
            aliveplayers = players.size;
            console.log(aliveplayers);
            clearInterval(interval);
            gameStat = true;
            currentTime = tmp;
            broadcast(
              {
                type: "init",
                map: generateMapSnapshot(),
                players: [...players.values()],
              },
              players
            );
            return;
          }
          if (players.size < 2) {
            clearInterval(interval);
            clearInterval(beforestart);
            currentTime = tmp;
            broadcast({ time: currentTime }, players);
            return;
          }
          currentTime--;
          broadcast({ time: currentTime }, players);
        }, 1000);
        let beforestart = null;
        if (!beforestart) {
          beforestart = setInterval(() => {
            if (players.size < 2) {
              broadcast({ players: players.size, restart: "restart" }, players);
              clearInterval(beforestart);
              return;
            }
            if (gameStat) {
              waiting--;
              broadcast({ time: waiting }, players);
              if (waiting <= 0) {
                broadcast({ gameStarted: true }, players);
                clearInterval(beforestart);
                return;
              }
            }
          }, 1000);
        }
      }
    }
    // if someone joined the game before it starts
    if (!gameStat) {
      broadcast(
        {
          name: data.name,
          players: players.size,
        },
        players
      );
    }

    // Send initial map and player info
    if (data.type === "move") {
      // handlePlayerMovment()
      if (!players.has(connection)) {
        return connection.sendUTF(
          JSON.stringify({ error: "Unregistered player" })
        );
      }
      const player = players.get(connection);

      if (!player || player.dead) return;

      const { dir } = data;
      const dirs = {
        up: { dx: 0, dy: -1 },
        down: { dx: 0, dy: 1 },
        left: { dx: -1, dy: 0 },
        right: { dx: 1, dy: 0 },
      };

      const direction = dirs[dir];
      if (!direction) return;

      const { dx, dy } = direction;
      const newX = player.x + dx;
      const newY = player.y + dy;
      const newPosicell = map[newY]?.[newX];
      const currentcell = map[player.y][player.x];

      if (currentcell >= 3 && currentcell <= 6) {
        // console.log("return to 0", players.values());
        for (const p of players.values()) {
          if (p.y === player.y && player.x === p.x && p.id !== player.id) {
            map[player.y][player.x] = p.id;
            console.log("return to 0", p.name);
            break;
          } else if (p.id !== player.id) {
            // console.log(p);
            map[player.y][player.x] = 0;
            // break;
          }
        }
      }

      if (newPosicell !== 1 && newPosicell !== 2 && newPosicell !== 10) {
        if (newPosicell >= 7 && newPosicell <= 9) {
          applyPowerUp(player, newPosicell, POWER_UP_DURATION, players);
        }

        map[newY][newX] = player.id;
        player.x = newX;
        player.y = newY;

        broadcast(
          {
            type: "player-move",
            newMap: map,
          },
          players
        );
      } else if (newPosicell === 1 || newPosicell === 2) {
        console.log("newPosicell", newPosicell);
        console.log("newPosicell", player);
        map[player.y][player.x] = player.id
        broadcast(
          {
            type: "player-move",
            newMap: map,
          },
          players
        );
      }
    }



    if (data.type === "drop-bomb") {
      const player = players.get(connection);
      if (!player || player.lives <= 0) return;
      if (player.activeBombs >= player.maxBombs) return;

      const { x, y, name } = player;

      if (bombs.some((b) => b.x === x && b.y === y)) return;

      bombs.push({ x, y, owner: name });

      player.activeBombs++;

      // notify clients that the bomb is placed by a player !!!!!!!
      broadcast(
        {
          type: "bomb-placed",
          newMap: map,
        },
        players
      );

      // set a timeout to the explosion
      map[y][x] = 10;
      setTimeout(() => {
        map[y][x] = 0;
        HandleExplosion(
          map,
          x,
          y,
          name,
          players,
          bombs,
          removePlayer,
          getAlivePlayers
        );
        player.activeBombs--;
      }, 1200);
    }
  });

  connection.on("close", () => {
    const leavingPlayer = players.get(connection);

    console.log(leavingPlayer);
    if (leavingPlayer) {
      if (leavingPlayer.y !== 0 && leavingPlayer.x !== 0) {
        map[leavingPlayer.y][leavingPlayer.x] = 0;
        leavingPlayer.y = 0;
        leavingPlayer.x = 0;
        aliveplayers = removePlayer();
        if (aliveplayers === 1) {
          for (const [conn, player] of players.entries()) {
            // console.log("hello", player.name);

            if (!player.dead) {
              conn.sendUTF(
                JSON.stringify({
                  // restart: "restart",
                  winnerMessage:
                    "Congratulations, " +
                    player.name +
                    "! You’ve won the game!",
                })
              );
            } else {
              conn.sendUTF(
                JSON.stringify({
                  // restart: "restart",
                  losermessage:
                    "💀 Ouch! " +
                    player.name +
                    ", you lost. But hey, good try!",
                })
              );
            }
          }
        }
      }

      broadcast(
        {
          type: "player-leave",
          name: leavingPlayer.name,
          newMap: map,
        },
        players
      );
    }
    players.delete(connection);
  });
});

function removePlayer() {
  return (aliveplayers -= 1);
}

function getAlivePlayers() {
  return aliveplayers;
}

function createmap() {
  let row = [];
  map = [];
  for (let rows = 0; rows < MAX_ROWS; rows++) {
    for (let colomn = 0; colomn < MAX_ROWS; colomn++) {
      if (
        (rows === 1 && colomn === 1) ||
        (rows === 1 && colomn === 2) ||
        (rows === 2 && colomn === 1)
      ) {
        row.push(0);
        continue;
      }

      if (
        (rows === 1 && colomn === MAX_ROWS - 3) ||
        (rows === 1 && colomn === MAX_ROWS - 2) ||
        (rows === 2 && colomn === MAX_ROWS - 2)
      ) {
        row.push(0);
        continue;
      }

      if (
        (rows === MAX_ROWS - 3 && colomn === 1) ||
        (rows === MAX_ROWS - 2 && colomn === 1) ||
        (rows === MAX_ROWS - 2 && colomn === 2)
      ) {
        row.push(0);
        continue;
      }
      if (
        (rows === MAX_ROWS - 2 && colomn === MAX_ROWS - 2) ||
        (rows === MAX_ROWS - 2 && colomn === MAX_ROWS - 3) ||
        (rows === MAX_ROWS - 3 && colomn === MAX_ROWS - 2)
      ) {
        row.push(0);
        continue;
      }
      if (
        rows === 0 ||
        rows === MAX_ROWS - 1 ||
        colomn === 0 ||
        colomn === MAX_ROWS - 1 ||
        (colomn % 2 !== 1 && rows % 2 !== 1)
      ) {
        // console.log("rows and colums", rows, colomn);
        row.push(1);
        continue;
      }
      row.push(Math.random() > 0.3 ? 2 : 0);
      // console.log("number ", num);
    }
    map.push(row);
    row = [];
  }
}
server.listen(3001, () => {
  console.log("Server running at http://0.0.0.0:3000");
});
function generateMapSnapshot() {
  const snapshot = map.map((row) => [...row]);
  for (const player of players.values()) {
    snapshot[player.y][player.x] = player.id;
    map[player.y][player.x] = player.id;
  }
  return snapshot;
}
