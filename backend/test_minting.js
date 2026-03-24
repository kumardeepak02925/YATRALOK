const { ethers } = require("ethers");
const DigitalIDJson = require("./build/contracts/DigitalID.json");
require("dotenv").config();

async function testMinting() {
  try {
    console.log("🧪 Testing direct minting...");

    const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY.trim(), provider);
    const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, DigitalIDJson.abi, wallet);

    console.log("📞 Minting digital ID...");
    const tx = await contract.mintDigitalID("9905709638", "123456789012");
    console.log("⏳ Waiting for transaction...");
    await tx.wait();
    console.log("✅ Minting successful!");
    console.log("   TX Hash:", tx.hash);

    const tokenCounter = await contract.tokenCounter();
    console.log("   Token Counter:", Number(tokenCounter));

    const tokenId = Number(tokenCounter) - 1;
    const digitalID = await contract.getDigitalID(tokenId);
    console.log("   Token ID:", tokenId);
    console.log("   Digital ID:", digitalID.toString());

  } catch (err) {
    console.error("❌ Minting failed:", err.message);
    console.error("   Error:", err);
  }
}

testMinting();