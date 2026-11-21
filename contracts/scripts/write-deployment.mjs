/**
 * Reads the latest Deploy.s.sol broadcast for Arbitrum Sepolia
 * (contracts/broadcast/Deploy.s.sol/421614/run-latest.json) and writes
 * the deployed contract addresses into app/src/lib/deployment.json.
 *
 * Usage: node scripts/write-deployment.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const broadcastPath = resolve(
  here,
  '../broadcast/Deploy.s.sol/421614/run-latest.json'
);
const outPath = resolve(here, '../../app/src/lib/deployment.json');

const broadcast = JSON.parse(readFileSync(broadcastPath, 'utf8'));

const findAddress = (contractName) => {
  const tx = broadcast.transactions.find(
    (t) => t.contractName === contractName && t.transactionType === 'CREATE'
  );
  if (!tx) throw new Error(`No CREATE transaction found for ${contractName}`);
  return tx.contractAddress;
};

const deployment = {
  chainId: 421614,
  chainName: 'Arbitrum Sepolia',
  leaderboard: findAddress('OneRunLeaderboard'),
  streakBadge: findAddress('StreakBadge'),
  deployer: broadcast.transactions[0]?.transaction?.from ?? null,
  deployedAt: new Date().toISOString(),
  explorer: 'https://sepolia.arbiscan.io',
};

writeFileSync(outPath, `${JSON.stringify(deployment, null, 2)}\n`);
console.log(`Wrote ${outPath}:`);
console.log(JSON.stringify(deployment, null, 2));
