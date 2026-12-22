// Trusted teaching harness. In an editor project the corresponding blocks belong
// to the host. Nothing here is imported by the catalog or evaluated from YAML.
export const stackFunctions = new Map([
  ['stack.push', (values, value) => {
    if (!Number.isInteger(value)) throw new TypeError('Integer required');
    values.push(value);
  }],
  ['stack.peek', values => {
    if (values.length === 0) throw new RangeError('Underflow');
    return values.at(-1);
  }],
  ['stack.pop', values => {
    if (values.length === 0) throw new RangeError('Underflow');
    return values.pop();
  }],
  ['stack.isEmpty', values => values.length === 0],
  ['stack.check', values => Array.isArray(values) && values.every(Number.isInteger)]
]);
