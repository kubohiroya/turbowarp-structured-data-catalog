import type {DataValue} from '@kubohiroya/turbowarp-yaml-json/codec';

const views = ['array', 'bar', 'table', 'matrix', 'stack', 'queue', 'linked-list', 'heap', 'tree', 'graph'] as const;
const directions = ['top-down', 'bottom-up', 'left-right', 'right-left'] as const;
const cases = ['best', 'worst', 'average', 'amortized'] as const;
const types = ['array', 'object', 'number', 'integer', 'string', 'boolean', 'null'] as const;
type ValueType = typeof types[number];
type Label = {ja: string; en: string};

export interface Operation {
  id: string;
  arguments: {name: string; type: ValueType}[];
  returns: ValueType | 'void';
  precondition: string;
  failure: string;
  implementationRef?: string;
  practice?: boolean;
  complexity: {model: string; time: string; case: typeof cases[number]};
}

export interface Definition {
  id: string;
  version: string;
  name: Label;
  description: Label;
  schema: Record<string, DataValue>;
  initial: DataValue;
  operations: Operation[];
  invariants: {checkRef: string}[];
  visualization: {
    view: typeof views[number];
    direction?: typeof directions[number];
    highlight?: string;
    mapping?: Record<string, string>;
  };
  examples: string[];
  exercises: string[];
}

const text = {type: 'string', minLength: 1};
const array = (items: unknown) => ({type: 'array', items});
const record = (properties: Record<string, unknown>, required = Object.keys(properties)) =>
  ({type: 'object', properties, required, additionalProperties: false});
const label = record({ja: text, en: text});
const operation = record({
  id: text,
  arguments: array(record({name: text, type: {enum: types}})),
  returns: {enum: [...types, 'void']},
  precondition: text,
  failure: text,
  implementationRef: text,
  practice: {type: 'boolean'},
  complexity: record({model: text, time: text, case: {enum: cases}})
}, ['id', 'arguments', 'returns', 'precondition', 'failure', 'complexity']);

// Only the envelope. Each entry's own value schema is checked separately.
export const definitionSchema = record({
  id: text, version: text, name: label, description: label,
  schema: {type: 'object'}, initial: {},
  operations: {...array(operation), minItems: 1},
  invariants: array(record({checkRef: text})),
  visualization: record({
    view: {enum: views}, direction: {enum: directions}, highlight: text, mapping: {type: 'object'}
  }, ['view']),
  examples: array(text), exercises: array(text)
});
