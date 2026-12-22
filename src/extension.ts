import {Catalog, CatalogError, parseDefinition} from './catalog.js';
import {extensionConfig} from './config.js';
import definitions from './block-definitions.json' with {type: 'json'};
import japanese from './ja.json' with {type: 'json'};
import builtins from './builtins.json' with {type: 'json'};
import type {ScratchApi, TurboWarpExtension} from './runtime-api.js';

type Identity = {ID: unknown; VERSION: unknown};

const messageId = (key: string) => extensionConfig.id + '.' + key;

export class StructuredDataCatalogExtension implements TurboWarpExtension {
  private readonly catalog = new Catalog();

  constructor(private readonly scratch: ScratchApi) {
    scratch.translate.setup?.({
      ja: {
        [messageId('name')]: japanese.extensionName,
        ...Object.fromEntries(Object.entries(japanese.blocks).map(([key, value]) => [messageId(key), value.text]))
      }
    });
    for (const source of builtins.sources) this.catalog.register(source, builtins.references);
  }

  getInfo() {
    return {
      id: extensionConfig.id,
      name: this.scratch.translate({id: messageId('name'), default: definitions.extensionName}),
      docsURI: extensionConfig.docsURI,
      blockIconURI: extensionConfig.blockIconURI,
      blocks: definitions.blocks.map(block => ({
        opcode: block.opcode,
        blockType: this.scratch.BlockType.REPORTER,
        text: this.scratch.translate({id: messageId(block.opcode), default: block.text}),
        arguments: Object.fromEntries(Object.entries(block.arguments).map(([name, argument]) => [
          name, {type: this.scratch.ArgumentType.STRING, defaultValue: argument.defaultValue}
        ]))
      }))
    };
  }

  listDefinitions(): string {
    return JSON.stringify(this.catalog.list());
  }

  private lookup(args: Identity, render: (id: string, version: string) => string): string {
    try {
      return render(this.scratch.Cast.toString(args.ID), this.scratch.Cast.toString(args.VERSION));
    } catch (error) {
      if (error instanceof CatalogError) return error.message;
      throw error;
    }
  }

  getDefinition(args: Identity): string {
    return this.lookup(args, (id, version) => JSON.stringify(this.catalog.get(id, version)));
  }

  initialValue(args: Identity): string {
    return this.lookup(args, (id, version) => JSON.stringify(this.catalog.initial(id, version)));
  }

  operationIds(args: Identity): string {
    return this.lookup(args, (id, version) =>
      this.catalog.get(id, version).operations.map(op => op.id).join(', '));
  }

  validateDefinition(args: {SOURCE: unknown}): string {
    try {
      parseDefinition(this.scratch.Cast.toString(args.SOURCE), builtins.references);
      return 'OK';
    } catch (error) {
      if (error instanceof CatalogError) return error.message;
      throw error;
    }
  }
}
