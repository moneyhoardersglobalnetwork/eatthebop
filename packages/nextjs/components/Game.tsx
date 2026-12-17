import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import kaboom from "kaboom";
import { formatUnits } from "viem";
import { useAccount } from "wagmi";
import { useScaffoldContractRead, useScaffoldContractWrite, useScaffoldEventSubscriber } from "~~/hooks/scaffold-eth";
import { notification } from "~~/utils/scaffold-eth";

const MOVE_SPEED = 150;
const BEST_RUN_STORAGE_KEY = "eat-the-bop-area-1-best";

const Game = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controlDirectionRef = useRef<"left" | "right" | "up" | "down" | null>(null);
  const [pickupsFound, setPickupsFound] = useState(0);
  const [bestRun, setBestRun] = useState(0);
  const pickupsFoundRef = useRef(0);
  const bestRunRef = useRef(0);
  const practiceNoticeShownRef = useRef(false);

  const { address } = useAccount();

  const { data: life } = useScaffoldContractRead({
    contractName: "EatTheBop",
    functionName: "life",
    args: [address],
  });

  const { data: stats } = useScaffoldContractRead({
    contractName: "EatTheBop",
    functionName: "hoarders",
    args: [address],
  });

  const { data: lastNumber } = useScaffoldContractRead({
    contractName: "EatTheBop",
    functionName: "getNums",
  });

  useScaffoldEventSubscriber({
    contractName: "EatTheBop",
    eventName: "Result",
    listener: (player: any, num: any, isWinner) => {
      console.log(player, num, isWinner);
      if (isWinner) notification.success(`${num}: BOP reward!`);
      else if (Number(num) < 5) notification.error(`${num}: You lost a life`);
      else notification.info(`${num}: No reward this time`);
    },
  });

  const { writeAsync } = useScaffoldContractWrite({
    contractName: "EatTheBop",
    functionName: "earnPoint",
    onBlockConfirmation: txnReceipt => {
      console.log("📦 Transaction blockHash", txnReceipt.blockHash);
    },
  });

  const { writeAsync: payGame } = useScaffoldContractWrite({
    contractName: "EatTheBop",
    functionName: "playGame",
    // Convert the value to Wei (smallest unit of ETH)
    value: "10000000000000000",
    onBlockConfirmation: txnReceipt => {
      console.log("📦 Transaction blockHash", txnReceipt.blockHash);
    },
  });

  const gameplayRef = useRef({ address, hasLives: Boolean(life && Number(life) > 0), writeAsync });

  useEffect(() => {
    gameplayRef.current = { address, hasLives: Boolean(life && Number(life) > 0), writeAsync };
  }, [address, life, writeAsync]);

  useEffect(() => {
    try {
      const savedBest = Number(window.localStorage.getItem(BEST_RUN_STORAGE_KEY));
      if (Number.isFinite(savedBest) && savedBest > 0) {
        bestRunRef.current = savedBest;
        setBestRun(savedBest);
      }
    } catch {
      // The game remains playable when browser storage is unavailable.
    }
  }, []);

  const startGame = useCallback(() => {
    const k = kaboom({
      global: false,
      canvas: canvasRef.current ?? undefined,
      background: [199, 200, 200],
    });

    k.loadSprite("player-down", "/assets/player-down.png");
    k.loadSprite("player-left", "/assets/player-left.png");
    k.loadSprite("player-right", "/assets/player-right.png");
    k.loadSprite("player-up", "/assets/player-up.png");
    k.loadSprite("bopbymhgn", "/assets/bop_logo_40x40.png");
    k.loadSprite("pol", "/assets/pol_logo.png");
    k.loadSprite("wall40x40", "/assets/wall40x40.png");

    k.addLevel(
      [
        `p  xxp   xex xex`,
        `   x  xxxxxxe xp`,
        `   xe p      xxx`,
        ` xxx        xxpx`,
        ` xp    xp x  xxx`,
        ` ex   xex  x    `,
        ` x  e xx  x   xe`,
        `p  x        x  x`,
        `xxx     x   xpx `,
        ` exxxx   xxxx   `,
        `xxxx p xex xexxp `,
      ],
      {
        tileWidth: 50,
        tileHeight: 50,
        tiles: {
          x: () => [k.sprite("wall40x40"), k.area(), k.body()],
          e: () => [k.sprite("bopbymhgn"), k.area(), k.body(), "bopbymhgn"],
          p: () => [k.sprite("pol"), k.area(), k.body(), "bopbymhgn"],
        },
      },
    );

    const player = k.add([k.sprite("player-down"), k.pos(100, 100), k.rotate(0), k.area(), k.body(), "player"]);

    let currentDirection: "left" | "right" | "up" | "down" | null = null;

    k.onUpdate(() => {
      let direction = controlDirectionRef.current;

      if (!direction) {
        if (k.isKeyDown("left") || k.isKeyDown("a")) direction = "left";
        else if (k.isKeyDown("right") || k.isKeyDown("d")) direction = "right";
        else if (k.isKeyDown("up") || k.isKeyDown("w")) direction = "up";
        else if (k.isKeyDown("down") || k.isKeyDown("s")) direction = "down";
      }

      if (!direction) {
        currentDirection = null;
        return;
      }

      const movement = {
        left: { sprite: "player-left", x: -1, y: 0 },
        right: { sprite: "player-right", x: 1, y: 0 },
        up: { sprite: "player-up", x: 0, y: -1 },
        down: { sprite: "player-down", x: 0, y: 1 },
      }[direction];

      if (currentDirection !== direction) {
        player.use(k.sprite(movement.sprite));
        currentDirection = direction;
      }

      const distance = MOVE_SPEED * k.dt();
      player.move(movement.x * distance, movement.y * distance);
    });

    player.onCollide("bopbymhgn", bopbymhgn => {
      k.destroy(bopbymhgn);
      const { address: activeAddress, hasLives, writeAsync: submitPickup } = gameplayRef.current;

      const nextPickupsFound = pickupsFoundRef.current + 1;
      pickupsFoundRef.current = nextPickupsFound;
      setPickupsFound(nextPickupsFound);

      if (nextPickupsFound > bestRunRef.current) {
        bestRunRef.current = nextPickupsFound;
        setBestRun(nextPickupsFound);
        try {
          window.localStorage.setItem(BEST_RUN_STORAGE_KEY, String(nextPickupsFound));
        } catch {
          // The session counter still works if browser storage is unavailable.
        }
      }

      if (activeAddress && hasLives) {
        void submitPickup().catch(() =>
          notification.error("The pickup transaction failed. Check your wallet and try again."),
        );
      } else if (!practiceNoticeShownRef.current) {
        practiceNoticeShownRef.current = true;
        notification.info(
          "Practice pickup collected! Connect a wallet and get lives if you want to try on-chain play.",
        );
      }
    });

    return () => {
      controlDirectionRef.current = null;
      k.quit();
    };
  }, []);

  useEffect(() => {
    if (canvasRef.current) {
      return startGame();
    }
    return undefined;
  }, [startGame]);

  return (
    <div className="game-screen">

      <h1 className="text-3xl text-center my-5">Find the BOP. Avoid the decoys.</h1>
      <p className="game-mode-note">
        {address && Number(life ?? 0) > 0
          ? "ON-CHAIN PLAY · Wallet confirmations and network gas apply."
          : "FREE PRACTICE · Explore the maze without wallet transactions."}
      </p>
      <div className="game-stats-grid" aria-label="Game statistics">
        <div className="game-stat">
          <span>Latest roll</span>
          <strong>{lastNumber?.[lastNumber.length - 1]?.toString() ?? "—"}</strong>
        </div>
        <div className="game-stat">
          <span>BOP earned</span>
          <strong>{formatUnits(stats?.[0] ?? 0n, 18)} BOP</strong>
        </div>
        <div className="game-stat">
          <span>Win points</span>
          <strong>{stats?.[1]?.toString() ?? "0"}</strong>
        </div>
        <div className="game-stat">
          <span>Pickups found this run</span>
          <strong>{pickupsFound}</strong>
        </div>
        <div className="game-stat">
          <span>Personal best</span>
          <strong>{bestRun}</strong>
        </div>
      </div>
      <div className="flex justify-center">
        <div className="mr-5">
          <p className="text-2xl mt-10">Lives = {life?.toString()}</p>
          <button
            type="button"
            disabled={!address}
            className="py-2 px-4 bg-green-500 rounded baseline hover:bg-green-300 disabled:opacity-50"
            onClick={() =>
              void payGame().catch(() =>
                notification.error("The life purchase failed. Check the reward pool, wallet, and network."),
              )
            }
          >
            Buy 6 lives
          </button>
          <p className="text-white">* Cost: 0.01 POL for 6 lives</p>
          <p className="text-xl mt-5">Notes</p>
          <p className="text-white mt-1">* Decoy pickups can cost you a life.</p>
          <p className="text-white mt-1">* Move with arrow keys, WASD, or the touch pad.</p>
          <p className="text-white mt-0">* On-chain pickups trigger a wallet transaction and network gas.</p>
          <p className="text-white mt-0">* Practice is free. On-chain rewards are not guaranteed.</p>
          {!address && <p className="mt-2 text-warning">Connect a wallet when you are ready to try on-chain play.</p>}
          <div className="center">
            <Link
              href="/game2"
              passHref
              className=" py-2 px-16 mb-1 mt-3 bg-black rounded baseline hover:bg-warning disabled:opacity-50"
            >
              Next Area
            </Link>
          </div>
        </div>
        <div>
          <div className="game">
            <canvas ref={canvasRef} height={550} width={800}></canvas>
          </div>
          <div className="game-touch-controls" role="group" aria-label="Touch movement controls">
            <button
              type="button"
              aria-label="Move up"
              onPointerDown={event => {
                event.preventDefault();
                controlDirectionRef.current = "up";
              }}
              onPointerUp={() => {
                controlDirectionRef.current = null;
              }}
              onPointerLeave={() => {
                controlDirectionRef.current = null;
              }}
              onPointerCancel={() => {
                controlDirectionRef.current = null;
              }}
            >
              ↑
            </button>
            <button
              type="button"
              aria-label="Move left"
              onPointerDown={event => {
                event.preventDefault();
                controlDirectionRef.current = "left";
              }}
              onPointerUp={() => {
                controlDirectionRef.current = null;
              }}
              onPointerLeave={() => {
                controlDirectionRef.current = null;
              }}
              onPointerCancel={() => {
                controlDirectionRef.current = null;
              }}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Move down"
              onPointerDown={event => {
                event.preventDefault();
                controlDirectionRef.current = "down";
              }}
              onPointerUp={() => {
                controlDirectionRef.current = null;
              }}
              onPointerLeave={() => {
                controlDirectionRef.current = null;
              }}
              onPointerCancel={() => {
                controlDirectionRef.current = null;
              }}
            >
              ↓
            </button>
            <button
              type="button"
              aria-label="Move right"
              onPointerDown={event => {
                event.preventDefault();
                controlDirectionRef.current = "right";
              }}
              onPointerUp={() => {
                controlDirectionRef.current = null;
              }}
              onPointerLeave={() => {
                controlDirectionRef.current = null;
              }}
              onPointerCancel={() => {
                controlDirectionRef.current = null;
              }}
            >
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Game;
