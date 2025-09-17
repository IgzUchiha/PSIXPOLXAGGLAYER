import 'dotenv/config';
import fetch from 'node-fetch';
import fs from 'fs';

const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY;
const CONTRACT_ADDRESS = '0x930EFf6A4464C4fA0Bef28dA541343d5E6069767';
const CHAIN_ID = 137; // Polygon Mainnet
const CONTRACT_NAME = 'PSI';
const SOLIDITY_FILE = './src/PSI.sol';
const OPTIMIZATIONS = 200;
const CONSTRUCTOR_ARGS_FILE = './args.txt';

const constructorArgs = fs.readFileSync(CONSTRUCTOR_ARGS_FILE, 'utf8').trim();

async function verifyContract() {
  if (!ETHERSCAN_API_KEY) {
    console.error('Error: Please set ETHERSCAN_API_KEY in your .env');
    process.exit(1);
  }

  console.log('ETHERSCAN_API_KEY from .env:', ETHERSCAN_API_KEY);

  // V2 endpoint with chainId query parameter
  const url = `https://api.etherscan.io/v2/api?chainId=${CHAIN_ID}`;

  const body = {
    module: 'contract',
    action: 'verifysourcecode',
    apikey: ETHERSCAN_API_KEY,
    contractaddress: CONTRACT_ADDRESS,
    sourceCode: fs.readFileSync(SOLIDITY_FILE, 'utf8'),
    contractname: CONTRACT_NAME,
    compilerversion: 'v0.8.20+commit.7df6d0f1',
    optimizationUsed: 1,
    runs: OPTIMIZATIONS,
    constructorArguements: constructorArgs // keep the typo as required
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    const data = await response.json();
    console.log('Etherscan Response:', data);

    if (data.status === '1') {
      console.log('✅ Contract verification submitted successfully.');
    } else {
      console.error('❌ Verification failed:', data.result);
    }
  } catch (err) {
    console.error('Error verifying contract:', err);
  }
}

verifyContract();
