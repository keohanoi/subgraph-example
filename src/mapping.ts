import { BigInt, Bytes } from "@graphprotocol/graph-ts";
import {
  Incremented,
  Decremented,
  Reset
} from "../generated/Counter/Counter";
import {
  CounterEntity,
  IncrementEvent,
  DecrementEvent,
  ResetEvent
} from "../generated/schema";

const COUNTER_ID = "1";

function getOrCreateCounter(): CounterEntity {
  let counter = CounterEntity.load(COUNTER_ID);

  if (counter == null) {
    counter = new CounterEntity(COUNTER_ID);
    counter.value = BigInt.fromI32(0);
    counter.lastUpdatedAt = BigInt.fromI32(0);
    counter.totalIncrements = BigInt.fromI32(0);
    counter.totalDecrements = BigInt.fromI32(0);
    counter.resets = BigInt.fromI32(0);
  }

  return counter;
}

export function handleIncremented(event: Incremented): void {
  let counter = getOrCreateCounter();

  counter.value = event.params.newValue;
  counter.lastUpdatedAt = event.params.timestamp;
  counter.totalIncrements = counter.totalIncrements.plus(BigInt.fromI32(1));
  counter.save();

  let incrementEvent = new IncrementEvent(
    event.transaction.hash.toHex() + "-" + event.logIndex.toString()
  );
  incrementEvent.counter = counter.id;
  incrementEvent.newValue = event.params.newValue;
  incrementEvent.caller = event.params.caller;
  incrementEvent.timestamp = event.params.timestamp;
  incrementEvent.blockNumber = event.block.number;
  incrementEvent.transactionHash = event.transaction.hash;
  incrementEvent.save();
}

export function handleDecremented(event: Decremented): void {
  let counter = getOrCreateCounter();

  counter.value = event.params.newValue;
  counter.lastUpdatedAt = event.params.timestamp;
  counter.totalDecrements = counter.totalDecrements.plus(BigInt.fromI32(1));
  counter.save();

  let decrementEvent = new DecrementEvent(
    event.transaction.hash.toHex() + "-" + event.logIndex.toString()
  );
  decrementEvent.counter = counter.id;
  decrementEvent.newValue = event.params.newValue;
  decrementEvent.caller = event.params.caller;
  decrementEvent.timestamp = event.params.timestamp;
  decrementEvent.blockNumber = event.block.number;
  decrementEvent.transactionHash = event.transaction.hash;
  decrementEvent.save();
}

export function handleReset(event: Reset): void {
  let counter = getOrCreateCounter();

  counter.value = BigInt.fromI32(0);
  counter.lastUpdatedAt = event.params.timestamp;
  counter.resets = counter.resets.plus(BigInt.fromI32(1));
  counter.save();

  let resetEvent = new ResetEvent(
    event.transaction.hash.toHex() + "-" + event.logIndex.toString()
  );
  resetEvent.counter = counter.id;
  resetEvent.caller = event.params.caller;
  resetEvent.timestamp = event.params.timestamp;
  resetEvent.blockNumber = event.block.number;
  resetEvent.transactionHash = event.transaction.hash;
  resetEvent.save();
}
