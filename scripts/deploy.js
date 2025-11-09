const hre = require("hardhat");

async function main() {
  const DigiKoin = await hre.ethers.getContractFactory("DigiKoin");
  const digikoin = await DigiKoin.deploy();

  await digikoin.deployed();
  console.log("DigiKoin deployed to:", digikoin.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
