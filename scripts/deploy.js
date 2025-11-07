const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying Counter contract...");

  const Counter = await hre.ethers.getContractFactory("Counter");
  const counter = await Counter.deploy();

  await counter.waitForDeployment();

  const address = await counter.getAddress();
  console.log(`Counter deployed to: ${address}`);

  // Get the deployment block number
  const deploymentReceipt = await counter.deploymentTransaction().wait();
  const startBlock = deploymentReceipt.blockNumber;
  console.log(`Deployment block: ${startBlock}`);

  // Save deployment info
  const deploymentInfo = {
    address: address,
    startBlock: startBlock,
    network: hre.network.name,
    chainId: hre.network.config.chainId,
    deployer: (await hre.ethers.getSigners())[0].address,
    timestamp: new Date().toISOString()
  };

  const deploymentsPath = path.join(__dirname, "..", "deployments.json");
  fs.writeFileSync(deploymentsPath, JSON.stringify(deploymentInfo, null, 2));
  console.log(`Deployment info saved to deployments.json`);

  // Make some test transactions
  console.log("\nMaking test transactions...");

  await counter.increment();
  console.log("Incremented counter");

  await counter.increment();
  console.log("Incremented counter");

  await counter.increment();
  console.log("Incremented counter");

  const count = await counter.getCount();
  console.log(`Current count: ${count}`);

  console.log("\nSetup complete! Use these values in subgraph.yaml:");
  console.log(`  address: "${address}"`);
  console.log(`  startBlock: ${startBlock}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
