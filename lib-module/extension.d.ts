import type { ScratchApi, TurboWarpExtension } from './runtime-api.js';
type Identity = {
    ID: unknown;
    VERSION: unknown;
};
export declare class StructuredDataCatalogExtension implements TurboWarpExtension {
    private readonly scratch;
    private readonly catalog;
    constructor(scratch: ScratchApi);
    getInfo(): {
        id: string;
        name: string;
        docsURI: string;
        blockIconURI: string;
        blocks: {
            opcode: string;
            blockType: string;
            text: string;
            arguments: {
                [k: string]: {
                    type: string;
                    defaultValue: string;
                };
            };
        }[];
    };
    listDefinitions(): string;
    private lookup;
    getDefinition(args: Identity): string;
    initialValue(args: Identity): string;
    operationIds(args: Identity): string;
    validateDefinition(args: {
        SOURCE: unknown;
    }): string;
}
export {};
