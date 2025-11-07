# Counter Subgraph Example

A complete example demonstrating how to build a subgraph with The Graph Protocol, including a simple Counter smart contract for testing.

## Project Structure

```
.
├── contracts/
│   └── Counter.sol          # Simple counter contract with events
├── scripts/
│   └── deploy.js            # Deployment script
├── src/
│   └── mapping.ts           # Subgraph event handlers
├── abis/
│   └── Counter.json         # Contract ABI (generated)
├── schema.graphql           # GraphQL schema
├── subgraph.yaml           # Subgraph manifest
├── networks.json           # Network configurations
├── docker-compose.yml      # Local graph-node setup
└── hardhat.config.js       # Hardhat configuration
```

## Prerequisites

- Node.js (v18+ recommended)
- npm or yarn
- Docker and Docker Compose

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Local Graph Node

In a separate terminal, start the Graph node infrastructure:

```bash
docker-compose up
```

Wait until you see logs indicating all services are running (graph-node, IPFS, PostgreSQL).

### 3. Start Hardhat Node

In another terminal, start the local Hardhat blockchain:

```bash
npm run node
```

Keep this running in the background.

### 4. Deploy the Counter Contract

In a new terminal:

```bash
npm run compile
npm run deploy
```

This will:
- Compile the Counter contract
- Deploy it to the local Hardhat network
- Make some test transactions (3 increments)
- Save deployment info to `deployments.json`

**Important:** Note the deployed contract address and start block from the output. Update these values in `subgraph.yaml` if they differ from the defaults.

### 5. Prepare ABIs for Subgraph

```bash
npm run prepare-abis
```

This copies the compiled contract ABI to the `abis/` directory.

### 6. Update Subgraph Configuration

Open `subgraph.yaml` and update the contract address and startBlock with values from the deployment:

```yaml
source:
  address: "0x5FbDB2315678afecb367f032d93F642f64180aa3"  # Use your deployed address
  startBlock: 0  # Use your deployment block number
```

### 7. Generate Subgraph Code

```bash
npm run codegen
```

This generates TypeScript types from your schema and ABI.

### 8. Build the Subgraph

```bash
npm run build
```

### 9. Create and Deploy Subgraph

```bash
npm run create-local
npm run deploy-local
```

When prompted for a version label, you can use `v0.0.1` or press Enter for default.

## Querying the Subgraph

Once deployed, your subgraph will be available at:

**GraphQL Playground:** http://localhost:8000/subgraphs/name/counter-subgraph/graphql

### Example Queries

#### Get Current Counter State

```graphql
{
  counterEntity(id: "1") {
    value
    totalIncrements
    totalDecrements
    resets
    lastUpdatedAt
  }
}
```

#### Get All Increment Events

```graphql
{
  incrementEvents(first: 10, orderBy: timestamp, orderDirection: desc) {
    id
    newValue
    caller
    timestamp
    blockNumber
    transactionHash
  }
}
```

#### Get All Events

```graphql
{
  incrementEvents(first: 5, orderBy: timestamp, orderDirection: desc) {
    newValue
    caller
    timestamp
  }
  decrementEvents(first: 5, orderBy: timestamp, orderDirection: desc) {
    newValue
    caller
    timestamp
  }
  resetEvents(first: 5, orderBy: timestamp, orderDirection: desc) {
    caller
    timestamp
  }
}
```

## Testing the Subgraph

### Interact with the Counter Contract

You can use Hardhat console to interact with the contract:

```bash
npx hardhat console --network localhost
```

Then in the console:

```javascript
const Counter = await ethers.getContractFactory("Counter");
const counter = Counter.attach("0x5FbDB2315678afecb367f032d93F642f64180aa3"); // Use your address

// Increment
await counter.increment();

// Decrement
await counter.decrement();

// Get current count
await counter.getCount();

// Reset (only owner)
await counter.reset();
```

After making transactions, wait a few seconds and query the subgraph to see the indexed data.

## Smart Contract Details

### Counter.sol

The Counter contract includes:

**Functions:**
- `increment()` - Increments counter by 1
- `decrement()` - Decrements counter by 1 (requires count > 0)
- `reset()` - Resets counter to 0 (only owner)
- `getCount()` - Returns current count value

**Events:**
- `Incremented(uint256 indexed newValue, address indexed caller, uint256 timestamp)`
- `Decremented(uint256 indexed newValue, address indexed caller, uint256 timestamp)`
- `Reset(address indexed caller, uint256 timestamp)`

## Subgraph Schema

The subgraph tracks:

1. **CounterEntity** - Main counter state with aggregated statistics
2. **IncrementEvent** - Individual increment transactions
3. **DecrementEvent** - Individual decrement transactions
4. **ResetEvent** - Individual reset transactions

## Troubleshooting

### Graph Node Not Starting

If docker-compose fails:
- Ensure Docker is running
- Check ports 8000, 8020, 5001, 5432 are not in use
- Try `docker-compose down -v` to clean volumes and restart

### Deployment Fails

If subgraph deployment fails:
- Verify Hardhat node is running
- Check contract address in `subgraph.yaml` matches deployed address
- Ensure ABIs are copied: `npm run prepare-abis`
- Rebuild: `npm run codegen && npm run build`

### No Data in Subgraph

If queries return null:
- Verify contract address and startBlock in `subgraph.yaml`
- Make some transactions with the contract
- Check graph-node logs: `docker-compose logs -f graph-node`
- The subgraph might need a few blocks to index

### Redeploying

To redeploy the subgraph after changes:

```bash
npm run build
npm run deploy-local
```

To start fresh:

```bash
npm run remove-local
npm run create-local
npm run deploy-local
```

## Cleaning Up

Stop all services:

```bash
# Stop docker services
docker-compose down

# Stop Hardhat node (Ctrl+C in the terminal where it's running)

# Optional: Remove docker volumes to clear all data
docker-compose down -v
```

## Learn More

- [The Graph Documentation](https://thegraph.com/docs/)
- [AssemblyScript API](https://thegraph.com/docs/en/developing/assemblyscript-api/)
- [Hardhat Documentation](https://hardhat.org/docs)

## License

MIT
