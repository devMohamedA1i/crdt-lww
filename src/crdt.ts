export interface LwwRegister<T> {
  value: T;
  timestamp: number;
  actorId: string;
}

export function compareStamp(a: { timestamp: number; actorId: string }, b: { timestamp: number; actorId: string }): number {
  if (a.timestamp !== b.timestamp) return a.timestamp - b.timestamp;
  return a.actorId < b.actorId ? -1 : a.actorId > b.actorId ? 1 : 0;
}

export function createRegister<T>(value: T, actorId: string, timestamp = Date.now()): LwwRegister<T> {
  return { value, timestamp, actorId };
}

export function setRegister<T>(register: LwwRegister<T>, value: T, actorId: string, timestamp = Date.now()): LwwRegister<T> {
  const next = { value, timestamp, actorId };
  return compareStamp(next, register) > 0 ? next : register;
}

export function mergeRegisters<T>(a: LwwRegister<T>, b: LwwRegister<T>): LwwRegister<T> {
  return compareStamp(a, b) >= 0 ? a : b;
}

export interface ElementEntry {
  present: boolean;
  timestamp: number;
  actorId: string;
}

export class LwwElementSet<T extends string = string> {
  private entries = new Map<T, ElementEntry>();

  constructor(private actorId: string) {}

  add(element: T, timestamp = Date.now()): boolean {
    return this.write(element, true, timestamp);
  }

  remove(element: T, timestamp = Date.now()): boolean {
    return this.write(element, false, timestamp);
  }

  private write(element: T, present: boolean, timestamp: number): boolean {
    const next: ElementEntry = { present, timestamp, actorId: this.actorId };
    const current = this.entries.get(element);
    if (!current || compareStamp(next, current) > 0) {
      this.entries.set(element, next);
      return true;
    }
    return false;
  }

  has(element: T): boolean {
    return this.entries.get(element)?.present === true;
  }

  values(): T[] {
    return [...this.entries.entries()].filter(([, e]) => e.present).map(([el]) => el).sort();
  }

  merge(other: LwwElementSet<T> | Record<string, ElementEntry>): number {
    const source = other instanceof LwwElementSet ? other.entries : new Map(Object.entries(other) as Array<[T, ElementEntry]>);
    let changed = 0;
    for (const [element, entry] of source) {
      const current = this.entries.get(element);
      if (!current || compareStamp(entry, current) > 0) {
        this.entries.set(element, entry);
        changed += 1;
      }
    }
    return changed;
  }

  snapshot(): Record<string, ElementEntry> {
    return Object.fromEntries(this.entries);
  }

  static fromSnapshot<T extends string>(actorId: string, snapshot: Record<string, ElementEntry>): LwwElementSet<T> {
    const set = new LwwElementSet<T>(actorId);
    set.merge(snapshot);
    return set;
  }
}

export function mergeRegisterMaps<K extends string, V>(
  a: Map<K, LwwRegister<V>>,
  b: Map<K, LwwRegister<V>>,
): Map<K, LwwRegister<V>> {
  const out = new Map(a);
  for (const [key, value] of b) {
    const current = out.get(key);
    out.set(key, current ? mergeRegisters(current, value) : value);
  }
  return out;
}
