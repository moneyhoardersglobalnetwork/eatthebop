import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { NextPage } from "next";
import { useAccount } from "wagmi";
import { ArrowRightIcon, BoltIcon, MapIcon, ShieldCheckIcon, TrophyIcon } from "@heroicons/react/24/outline";
import { MetaHeader } from "~~/components/MetaHeader";
import { useGlobalState } from "~~/services/store/store";
import { web3AuthInstance } from "~~/services/web3/wagmiConnectors";

const recordStorageKeys = [
  "eat-the-bop-area-1-best",
  "eat-the-bop-area-2-best",
  "eat-the-bop-area-3-best",
];

const areas = [
  {
    number: "01",
    name: "BOP Kingdom",
    description: "Start your hunt. Learn the board, spot the tokens, and watch out for decoys.",
    href: "/game",
    image: "/assets/bop_logo_40x40.png",
    className: "area-card-bop",
    status: "START HERE",
  },
  {
    number: "02",
    name: "Bitcoin Territory",
    description: "Take your skills into a new maze with Bitcoin-themed pickups and hazards.",
    href: "/game2",
    image: "/assets/bitcoin-logo.png",
    className: "area-card-bitcoin",
    status: "AREA 2",
  },
  {
    number: "03",
    name: "Ethereum City",
    description: "Explore another board and keep pushing through the arcade adventure.",
    href: "/game3",
    image: "/assets/ethereum.png",
    className: "area-card-ethereum",
    status: "AREA 3",
  },
];

const Home: NextPage = () => {
  const setUserInfo = useGlobalState(state => state.setUserInfo);
  const { connector } = useAccount();
  const [personalBests, setPersonalBests] = useState<number[]>([0, 0, 0]);

  useEffect(() => {
    try {
      setPersonalBests(
        recordStorageKeys.map(key => {
          const record = Number(window.localStorage.getItem(key));
          return Number.isFinite(record) && record > 0 ? record : 0;
        }),
      );
    } catch {
      // The arcade remains usable when browser storage is unavailable.
    }
  }, []);

  useEffect(() => {
    let active = true;

    const getUserInfo = async () => {
      try {
        if (web3AuthInstance) {
          const userInfo = await web3AuthInstance.getUserInfo();
          if (active) setUserInfo(userInfo);
        }
      } catch (error) {
        console.error("Unable to load Web3Auth profile information:", error);
      }
    };

    getUserInfo();

    return () => {
      active = false;
    };
  }, [connector, setUserInfo]);

  return (
    <>
      <MetaHeader />
      <div className="landing-shell">
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <span className="landing-kicker">
              MHGN HOARDER LABS <span>•</span> ARCADE
            </span>
            <h1>
              FIND THE REAL.
              <span>EAT THE BOP.</span>
            </h1>
            <p className="landing-lede">
              A crypto-inspired maze adventure. Explore token-filled boards, dodge the hazards, and see how far you can
              go.
            </p>
            <div className="landing-actions">
              <Link href="/game" className="landing-primary">
                Play free <ArrowRightIcon className="h-5 w-5" />
              </Link>
              <a href="#areas" className="landing-secondary">
                Explore areas
              </a>
            </div>
            <p className="landing-wallet-note">
              <ShieldCheckIcon className="h-4 w-4" />
              Free practice is open to everyone. A wallet is only needed for on-chain play.
            </p>
          </div>
          <div className="landing-hero-art" aria-label="Eat The BOP game artwork">
            <div className="landing-art-glow" />
            <Image src="/assets/eatthebop.png" alt="Eat The BOP arcade artwork" width={420} height={360} priority />
            <div className="landing-art-stamp">
              <span>MHGN</span>
              <strong>PLAY</strong>
              <span>• EXPLORE •</span>
            </div>
          </div>
        </section>

        <section className="landing-section" id="areas">
          <div className="landing-section-heading">
            <div>
              <span className="landing-kicker">CHOOSE YOUR ROUTE</span>
              <h2>Three areas. One big hunt.</h2>
            </div>
            <p>Pick a board and start exploring the MHGN arcade.</p>
          </div>

          <div className="landing-area-grid">
            {areas.map(area => (
              <Link href={area.href} className={`landing-area-card ${area.className}`} key={area.number}>
                <div className="landing-area-topline">
                  <span>AREA {area.number}</span>
                  <span className="landing-area-status">{area.status}</span>
                </div>
                <div className="landing-area-art">
                  <Image src={area.image} alt="" width={115} height={105} />
                </div>
                <h3>{area.name}</h3>
                <p>{area.description}</p>
                <span className="landing-area-link">
                  Explore area <ArrowRightIcon className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
          <div className="landing-records">
            <div className="landing-records-heading">
              <span className="landing-kicker">YOUR ARCADE RECORDS</span>
              <p>Personal best pickups in each area, saved on this device.</p>
            </div>
            {areas.map((area, index) => (
              <div className="landing-record" key={area.number}>
                <span>{area.name}</span>
                <strong>{personalBests[index] ?? 0}</strong>
                <small>best pickups</small>
              </div>
            ))}
          </div>
        </section>

        <section className="landing-howto">
          <div className="landing-howto-heading">
            <span className="landing-kicker">NEW TO THE GAME?</span>
            <h2>Easy to start. Tricky to master.</h2>
            <p>Here is the basic loop before you jump into the maze.</p>
          </div>
          <div className="landing-steps">
            <article className="landing-step">
              <span className="landing-step-icon">
                <MapIcon className="h-6 w-6" />
              </span>
              <span className="landing-step-number">01 / CHOOSE</span>
              <h3>Pick an area</h3>
              <p>Each area has its own token theme and board layout.</p>
            </article>
            <article className="landing-step">
              <span className="landing-step-icon">
                <BoltIcon className="h-6 w-6" />
              </span>
              <span className="landing-step-number">02 / EXPLORE</span>
              <h3>Navigate the maze</h3>
              <p>Use arrow keys, WASD, or the on-screen pad to explore the maze and find pickups.</p>
            </article>
            <article className="landing-step">
              <span className="landing-step-icon">
                <TrophyIcon className="h-6 w-6" />
              </span>
              <span className="landing-step-number">03 / PLAY SMART</span>
              <h3>Know the risks</h3>
              <p>Some pickups are decoys. Read the game rules and transaction prompts before playing.</p>
            </article>
          </div>
        </section>

        <section className="landing-notice">
          <div>
            <span className="landing-kicker">A QUICK HEADS-UP</span>
            <h2>Practice first. On-chain is optional.</h2>
            <p>
              You can explore every maze in free practice without connecting a wallet. Buying lives and submitting
              on-chain pickups require a connected wallet and network fees. Blockchain rewards are not guaranteed.
              Only confirm transactions you understand.
            </p>
          </div>
          <Link href="/game" className="landing-notice-link">
            Ready to play? <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </section>

        <footer className="landing-bottom">
          <span>
            EAT THE BOP <span>/</span> AN MHGN HOARDER LABS EXPERIENCE
          </span>
          <a href="https://github.com/moneyhoardersglobalnetwork/eatthebop" target="_blank" rel="noreferrer">
            View the project on GitHub
          </a>
        </footer>
      </div>
    </>
  );
};

export default Home;
