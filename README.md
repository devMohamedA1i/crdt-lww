# web-crdt-lww

Lightweight Last-Write-Wins Register and Element-Set CRDT library for offline-first sync.
Built with TypeScript for browser-first web applications and edge runtimes, it is designed to run locally and be exercised entirely offline in tests.

## Problem

Offline-first apps need deterministic conflict resolution without a server. LWW registers and element sets converge by timestamp with actor-ID tie-breaking.

## Quickstart

1. Install:

```bash
npm install
```

2. Use registers and sets:

```ts
import { LwwElementSet, createRegister, mergeRegisters } from 'web-crdt-lww';

const tags = new LwwElementSet<string>('tab-a');
tags.add('sqlite', 1000);
tags.remove('draft', 1001);
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Every write carries `(timestamp, actorId)`. Registers keep the greater stamp; element sets keep per-element add/remove tombstones by the same ordering, so merges are commutative and idempotent.

## Usage

```ts
const merged = mergeRegisters(local, remote);
const changed = tags.merge(other.snapshot());
```

Exports are `createRegister`, `setRegister`, `mergeRegisters`, `mergeRegisterMaps`, `compareStamp`, and `LwwElementSet`.

## License

Apache-2.0. See [LICENSE](LICENSE).
