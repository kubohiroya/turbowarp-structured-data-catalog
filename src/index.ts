import {parseValue, type ParseFormat, type DataValue} from '@kubohiroya/turbowarp-yaml-json/codec';
import {validateAgainstSchema, validateSchemaDefinition} from '@kubohiroya/turbowarp-named-functions/composition';
import {definitionSchema, type Definition} from './definition.js';

export {definitionSchema, type Definition, type Operation} from './definition.js';

export interface References {
  functions?: readonly string[];
  examples?: readonly string[];
  exercises?: readonly string[];
}

export class CatalogError extends Error {
  constructor(readonly id: string, readonly path: string, detail: string) {
    super(`${id} at ${path}: ${detail}`);
    this.name = 'CatalogError';
  }
}

// Same identity grammar as structured-data and named-data. Never resolve version ranges.
const idPattern = /^[a-z][a-z0-9.-]{0,127}$/u;
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[A-Za-z-][\dA-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][\dA-Za-z-]*))*))?(?:\+([\dA-Za-z-]+(?:\.[\dA-Za-z-]+)*))?$/u;

function key(id: string, version: string): string {
  if (!idPattern.test(id)) throw new CatalogError(id, '$.id', 'Invalid ID');
  if (!versionPattern.test(version)) throw new CatalogError(id, '$.version', 'Expected complete SemVer');
  return `${id}@${version}`;
}

function checkValue(id: string, path: string, value: DataValue, schema: unknown) {
  const error = validateAgainstSchema(value, schema, path)[0];
  if (error) throw new CatalogError(id, error.split(' ')[0] || path, error);
}

export function parseDefinition(source: string, refs: References = {}, format: ParseFormat = 'auto'): Definition {
  const parsed = parseValue(source, format);
  if (!parsed.success) {
    const {line, column, message} = parsed.diagnostic;
    throw new CatalogError('<unparsed>', '$', `${line}:${column} ${message}`);
  }
  const candidate = parsed.value as Partial<Definition> | null;
  const id = typeof candidate?.id === 'string' ? candidate.id : '<unknown>';
  checkValue(id, '$', parsed.value, definitionSchema);
  const d = candidate as Definition;
  key(id, d.version);
  try {
    validateSchemaDefinition(d.schema, '$.schema');
  } catch (error) {
    throw new CatalogError(id, '$.schema', String(error));
  }
  checkValue(id, '$.initial', d.initial, d.schema);

  function resolve(kind: keyof References, ref: string, path: string) {
    if (!refs[kind]?.includes(ref)) throw new CatalogError(id, path, `Unknown ${kind} reference: ${ref}`);
  }
  const ids = new Set<string>();
  d.operations.forEach((op, index) => {
    const path = `$.operations[${index}]`;
    if (!/^[a-z][A-Za-z0-9.-]*$/u.test(op.id) || ids.has(op.id)) {
      throw new CatalogError(id, path + '.id', 'Invalid or duplicate operation ID');
    }
    ids.add(op.id);
    const names = new Set(op.arguments.map(arg => arg.name));
    if (names.size !== op.arguments.length) throw new CatalogError(id, path + '.arguments', 'Duplicate argument');
    if (op.practice) {
      if (op.implementationRef !== undefined) throw new CatalogError(id, path + '.implementationRef', 'Practice operation must be unimplemented');
    } else {
      if (!op.implementationRef) throw new CatalogError(id, path + '.implementationRef', 'Missing implementation or practice flag');
      resolve('functions', op.implementationRef, path + '.implementationRef');
    }
  });
  d.invariants.forEach(({checkRef}, i) => resolve('functions', checkRef, `$.invariants[${i}].checkRef`));
  for (const kind of ['examples', 'exercises'] as const) {
    d[kind].forEach((ref, i) => resolve(kind, ref, `$.${kind}[${i}]`));
  }
  for (const [field, target] of Object.entries(d.visualization.mapping ?? {})) {
    if (!field.trim() || typeof target !== 'string' || !target.trim()) {
      throw new CatalogError(id, '$.visualization.mapping.' + field, 'Expected field and target names');
    }
  }
  return d;
}

export class Catalog {
  readonly #entries = new Map<string, Definition>();

  register(source: string, refs: References = {}, format: ParseFormat = 'auto'): void {
    const entry = parseDefinition(source, refs, format);
    const identity = key(entry.id, entry.version);
    if (this.#entries.has(identity)) throw new CatalogError(entry.id, '$.version', `Already registered: ${identity}`);
    this.#entries.set(identity, entry);
  }

  list() {
    return Array.from(this.#entries.values(), ({id, version, name}) => ({id, version, name: {...name}}));
  }

  #lookup(id: string, version: string): Definition {
    const entry = this.#entries.get(key(id, version));
    if (!entry) throw new CatalogError(id, '$.version', `Unknown definition: ${id}@${version}`);
    return entry;
  }

  get(id: string, version: string): Definition {
    return structuredClone(this.#lookup(id, version));
  }

  initial(id: string, version: string): DataValue {
    return structuredClone(this.#lookup(id, version).initial);
  }
}
