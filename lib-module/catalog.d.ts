import { type ParseFormat, type DataValue } from '@kubohiroya/turbowarp-yaml-json/codec';
import { type Definition } from './definition.js';
export { definitionSchema, type Definition, type Operation } from './definition.js';
export interface References {
    functions?: readonly string[];
    examples?: readonly string[];
    exercises?: readonly string[];
}
export declare class CatalogError extends Error {
    readonly id: string;
    readonly path: string;
    constructor(id: string, path: string, detail: string);
}
export declare function parseDefinition(source: string, refs?: References, format?: ParseFormat): Definition;
export declare class Catalog {
    #private;
    register(source: string, refs?: References, format?: ParseFormat): void;
    list(): {
        id: string;
        version: string;
        name: {
            ja: string;
            en: string;
        };
    }[];
    get(id: string, version: string): Definition;
    initial(id: string, version: string): DataValue;
}
