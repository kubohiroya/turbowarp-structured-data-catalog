var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _Catalog_instances, _Catalog_entries, _Catalog_lookup;
import { parseValue } from '@kubohiroya/turbowarp-yaml-json/codec';
import { validateAgainstSchema, validateSchemaDefinition } from '@kubohiroya/turbowarp-named-functions/composition';
import { definitionSchema } from './definition.js';
export { definitionSchema } from './definition.js';
export class CatalogError extends Error {
    constructor(id, path, detail) {
        super(`${id} at ${path}: ${detail}`);
        this.id = id;
        this.path = path;
        this.name = 'CatalogError';
    }
}
// Same identity grammar as structured-data and named-data. Never resolve version ranges.
const idPattern = /^[a-z][a-z0-9.-]{0,127}$/u;
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[A-Za-z-][\dA-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][\dA-Za-z-]*))*))?(?:\+([\dA-Za-z-]+(?:\.[\dA-Za-z-]+)*))?$/u;
function key(id, version) {
    if (!idPattern.test(id))
        throw new CatalogError(id, '$.id', 'Invalid ID');
    if (!versionPattern.test(version))
        throw new CatalogError(id, '$.version', 'Expected complete SemVer');
    return `${id}@${version}`;
}
function checkValue(id, path, value, schema) {
    const error = validateAgainstSchema(value, schema, path)[0];
    if (error)
        throw new CatalogError(id, error.split(' ')[0] || path, error);
}
export function parseDefinition(source, refs = {}, format = 'auto') {
    const parsed = parseValue(source, format);
    if (!parsed.success) {
        const { line, column, message } = parsed.diagnostic;
        throw new CatalogError('<unparsed>', '$', `${line}:${column} ${message}`);
    }
    const candidate = parsed.value;
    const id = typeof candidate?.id === 'string' ? candidate.id : '<unknown>';
    checkValue(id, '$', parsed.value, definitionSchema);
    const d = candidate;
    key(id, d.version);
    try {
        validateSchemaDefinition(d.schema, '$.schema');
    }
    catch (error) {
        throw new CatalogError(id, '$.schema', String(error));
    }
    checkValue(id, '$.initial', d.initial, d.schema);
    function resolve(kind, ref, path) {
        if (!refs[kind]?.includes(ref))
            throw new CatalogError(id, path, `Unknown ${kind} reference: ${ref}`);
    }
    const ids = new Set();
    d.operations.forEach((op, index) => {
        const path = `$.operations[${index}]`;
        if (!/^[a-z][A-Za-z0-9.-]*$/u.test(op.id) || ids.has(op.id)) {
            throw new CatalogError(id, path + '.id', 'Invalid or duplicate operation ID');
        }
        ids.add(op.id);
        const names = new Set(op.arguments.map(arg => arg.name));
        if (names.size !== op.arguments.length)
            throw new CatalogError(id, path + '.arguments', 'Duplicate argument');
        if (op.practice) {
            if (op.implementationRef !== undefined)
                throw new CatalogError(id, path + '.implementationRef', 'Practice operation must be unimplemented');
        }
        else {
            if (!op.implementationRef)
                throw new CatalogError(id, path + '.implementationRef', 'Missing implementation or practice flag');
            resolve('functions', op.implementationRef, path + '.implementationRef');
        }
    });
    d.invariants.forEach(({ checkRef }, i) => resolve('functions', checkRef, `$.invariants[${i}].checkRef`));
    for (const kind of ['examples', 'exercises']) {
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
    constructor() {
        _Catalog_instances.add(this);
        _Catalog_entries.set(this, new Map());
    }
    register(source, refs = {}, format = 'auto') {
        const entry = parseDefinition(source, refs, format);
        const identity = key(entry.id, entry.version);
        if (__classPrivateFieldGet(this, _Catalog_entries, "f").has(identity))
            throw new CatalogError(entry.id, '$.version', `Already registered: ${identity}`);
        __classPrivateFieldGet(this, _Catalog_entries, "f").set(identity, entry);
    }
    list() {
        return Array.from(__classPrivateFieldGet(this, _Catalog_entries, "f").values(), ({ id, version, name }) => ({ id, version, name: { ...name } }));
    }
    get(id, version) {
        return structuredClone(__classPrivateFieldGet(this, _Catalog_instances, "m", _Catalog_lookup).call(this, id, version));
    }
    initial(id, version) {
        return structuredClone(__classPrivateFieldGet(this, _Catalog_instances, "m", _Catalog_lookup).call(this, id, version).initial);
    }
}
_Catalog_entries = new WeakMap(), _Catalog_instances = new WeakSet(), _Catalog_lookup = function _Catalog_lookup(id, version) {
    const entry = __classPrivateFieldGet(this, _Catalog_entries, "f").get(key(id, version));
    if (!entry)
        throw new CatalogError(id, '$.version', `Unknown definition: ${id}@${version}`);
    return entry;
};
