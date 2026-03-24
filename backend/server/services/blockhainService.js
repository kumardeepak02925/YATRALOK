require("dotenv").config();
const Web3 = require("web3");
const DigitalIDArtifact = require("../../build/contracts/DigitalID.json");

// Connect to Ganache
const web3 = new Web3(process.env.RPC_URL || "http://127.0.0.1:8545");

// Load deployed contract
const contractAddress = process.env.CONTRACT_ADDRESS;
const contract = new web3.eth.Contract(DigitalIDArtifact.abi, contractAddress);

// Load account using private key
const account = web3.eth.accounts.wallet.add(process.env.PRIVATE_KEY);

// -------------------
// Service Functions
// -------------------

// Mint Digital ID (mobile + aadhaar)
async function mintDigitalID(mobile, aadhaar) {
  try {
    const tx = await contract.methods
      .mintDigitalID(mobile, aadhaar) // adjust function name if different in Solidity
      .send({ from: account.address, gas: 3000000 });

    return {
      success: true,
      txHash: tx.transactionHash,
      tokenId: tx.events.Transfer.returnValues.tokenId, // ERC721 emits Transfer event
    };
  } catch (err) {
    console.error("Minting error:", err);
    return { success: false, error: err.message };
  }
}

// Fetch Digital ID details by tokenId
async function getDigitalID(tokenId) {
  try {
    const result = await contract.methods.getDigitalID(tokenId).call();
    return result;
  } catch (err) {
    console.error("Fetch error:", err);
    return null;
  }
}

module.exports = {
  contract,
  web3,
  account,
  mintDigitalID,
  getDigitalID,
};


