import { Catalog, CatalogError, parseDefinition } from './catalog.js';
import { extensionConfig } from './config.js';
import definitions from './block-definitions.json' with { type: 'json' };
import japanese from './ja.json' with { type: 'json' };
import builtins from './builtins.json' with { type: 'json' };
const messageId = (key) => extensionConfig.id + '.' + key;
export class StructuredDataCatalogExtension {
    constructor(scratch) {
        this.scratch = scratch;
        this.catalog = new Catalog();
        scratch.translate.setup?.({
            ja: {
                [messageId('name')]: japanese.extensionName,
                ...Object.fromEntries(Object.entries(japanese.blocks).map(([key, value]) => [messageId(key), value.text]))
            }
        });
        for (const source of builtins.sources)
            this.catalog.register(source, builtins.references);
    }
    getInfo() {
        return {
            id: extensionConfig.id,
            name: this.scratch.translate({ id: messageId('name'), default: definitions.extensionName }),
            docsURI: extensionConfig.docsURI,
            blockIconURI: extensionConfig.blockIconURI,
            blocks: definitions.blocks.map(block => ({
                opcode: block.opcode,
                blockType: this.scratch.BlockType.REPORTER,
                text: this.scratch.translate({ id: messageId(block.opcode), default: block.text }),
                arguments: Object.fromEntries(Object.entries(block.arguments).map(([name, argument]) => [
                    name, { type: this.scratch.ArgumentType.STRING, defaultValue: argument.defaultValue }
                ]))
            }))
        };
    }
    listDefinitions() {
        return JSON.stringify(this.catalog.list());
    }
    lookup(args, render) {
        try {
            return render(this.scratch.Cast.toString(args.ID), this.scratch.Cast.toString(args.VERSION));
        }
        catch (error) {
            if (error instanceof CatalogError)
                return error.message;
            throw error;
        }
    }
    getDefinition(args) {
        return this.lookup(args, (id, version) => JSON.stringify(this.catalog.get(id, version)));
    }
    initialValue(args) {
        return this.lookup(args, (id, version) => JSON.stringify(this.catalog.initial(id, version)));
    }
    operationIds(args) {
        return this.lookup(args, (id, version) => this.catalog.get(id, version).operations.map(op => op.id).join(', '));
    }
    validateDefinition(args) {
        try {
            parseDefinition(this.scratch.Cast.toString(args.SOURCE), builtins.references);
            return 'OK';
        }
        catch (error) {
            if (error instanceof CatalogError)
                return error.message;
            throw error;
        }
    }
}
