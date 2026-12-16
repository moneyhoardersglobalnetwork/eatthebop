# Eat The BOP — Player Experience Roadmap

## Current development branch

`codex/eat-the-bop-player-experience`

This work is intentionally isolated from `main`. The frontend pass does not change Solidity contracts, deployed addresses, token configuration, or deployment scripts.

## Player experience delivered in this branch

- MHGN-branded arcade landing page with links to all three areas.
- Free practice is the default entry point; a wallet is not required to explore.
- Responsive game boards with keyboard arrow keys, WASD, and touch D-pad controls.
- In-game HUD for latest roll, BOP earned, win points, pickups found this run, and per-area personal best.
- Personal bests persist in browser local storage and appear on the home page.
- Clearer area titles, onboarding copy, and return navigation.

## Local smoke-test checklist

- Open the home page with no wallet connected and start Area 1.
- Move using arrow keys and WASD; repeat with the touch pad on a phone-sized viewport.
- Collect several pickups and confirm the run counter increases.
- Refresh the page and confirm the area's personal best remains.
- Return home and confirm all three personal-best cards render.
- Visit Areas 2 and 3 and repeat movement and record checks.
- Connect a wallet only after free practice has been tested. Do not spend POL or confirm game transactions during basic UI testing.

## Contract review — blockers before paid/on-chain promotion

The existing `EatTheBop.sol` was inspected but not modified in this frontend branch.

1. `earnPoint()` derives its outcome from `block.timestamp` and `msg.sender`. This is not secure randomness for a value-bearing game.
2. The smaller reward path transfers `reward2` (6 BOP) but subtracts `reward` (6,000 BOP) from `Total_Reward_Pool`. Pool accounting is therefore incorrect.
3. `playGame()` requires the contract to hold the full 6,000-BOP jackpot balance before users can buy lives, even though a smaller reward path exists.
4. `DonationPool()` checks whether the caller's token balance is greater than or equal to zero; that condition does not validate the requested amount.
5. The existing Hardhat test file tests the Scaffold-ETH sample contract, not `EatTheBop`.

Do not treat the existing on-chain reward path as production-ready. Fixes should be developed separately with tests, reviewed, and deployed deliberately; do not silently change the existing deployed contract or token addresses.

## Recommended next milestones

1. Get frontend lint, TypeScript checks, build, and preview deployment green.
2. Complete desktop and mobile playtesting; refine board layouts, collision feel, feedback, and animation.
3. Add replay incentives that do not depend on wallet transactions: daily maze challenges, achievements, and an opt-in leaderboard with clear anti-cheat rules.
4. In a separate contract-focused branch, make the reward token injectable for tests, use safe ERC-20 transfers, correct reward-pool accounting, adopt a defensible randomness design (for example, Chainlink VRF), and add dedicated contract tests.
5. Only after the contract changes pass tests and review should paid/on-chain gameplay be promoted.
