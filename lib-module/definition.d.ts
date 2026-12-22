import type { DataValue } from '@kubohiroya/turbowarp-yaml-json/codec';
declare const views: readonly ["array", "bar", "table", "matrix", "stack", "queue", "linked-list", "heap", "tree", "graph"];
declare const directions: readonly ["top-down", "bottom-up", "left-right", "right-left"];
declare const cases: readonly ["best", "worst", "average", "amortized"];
declare const types: readonly ["array", "object", "number", "integer", "string", "boolean", "null"];
type ValueType = typeof types[number];
type Label = {
    ja: string;
    en: string;
};
export interface Operation {
    id: string;
    arguments: {
        name: string;
        type: ValueType;
    }[];
    returns: ValueType | 'void';
    precondition: string;
    failure: string;
    implementationRef?: string;
    practice?: boolean;
    complexity: {
        model: string;
        time: string;
        case: typeof cases[number];
    };
}
export interface Definition {
    id: string;
    version: string;
    name: Label;
    description: Label;
    schema: Record<string, DataValue>;
    initial: DataValue;
    operations: Operation[];
    invariants: {
        checkRef: string;
    }[];
    visualization: {
        view: typeof views[number];
        direction?: typeof directions[number];
        highlight?: string;
        mapping?: Record<string, string>;
    };
    examples: string[];
    exercises: string[];
}
export declare const definitionSchema: {
    type: string;
    properties: Record<string, unknown>;
    required: string[];
    additionalProperties: boolean;
};
export {};
