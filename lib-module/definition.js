const views = ['array', 'bar', 'table', 'matrix', 'stack', 'queue', 'linked-list', 'heap', 'tree', 'graph'];
const directions = ['top-down', 'bottom-up', 'left-right', 'right-left'];
const cases = ['best', 'worst', 'average', 'amortized'];
const types = ['array', 'object', 'number', 'integer', 'string', 'boolean', 'null'];
const text = { type: 'string', minLength: 1 };
const array = (items) => ({ type: 'array', items });
const record = (properties, required = Object.keys(properties)) => ({ type: 'object', properties, required, additionalProperties: false });
const label = record({ ja: text, en: text });
const operation = record({
    id: text,
    arguments: array(record({ name: text, type: { enum: types } })),
    returns: { enum: [...types, 'void'] },
    precondition: text,
    failure: text,
    implementationRef: text,
    practice: { type: 'boolean' },
    complexity: record({ model: text, time: text, case: { enum: cases } })
}, ['id', 'arguments', 'returns', 'precondition', 'failure', 'complexity']);
// Only the envelope. Each entry's own value schema is checked separately.
export const definitionSchema = record({
    id: text, version: text, name: label, description: label,
    schema: { type: 'object' }, initial: {},
    operations: { ...array(operation), minItems: 1 },
    invariants: array(record({ checkRef: text })),
    visualization: record({
        view: { enum: views }, direction: { enum: directions }, highlight: text, mapping: { type: 'object' }
    }, ['view']),
    examples: array(text), exercises: array(text)
});
