import {describe, expect, it, vi} from 'vitest';
import {bundleModuleMetadata, createExtension, type ScratchApi} from '../src/bundle-module.js';
import config from '../src/extension-config.json';
import builtins from '../src/builtins.json';
import definitions from '../src/block-definitions.json';
import japanese from '../src/ja.json';
import sample from '../samples/stack-operations/project.json';
import manifest from '../samples/manifest.json';

function host(language = 'en'): ScratchApi {
  let translations: Record<string, string> = {};
  return {
    extensions: {unsandboxed: false, register: vi.fn()},
    Cast: {toString: String, toBoolean: Boolean, toNumber: Number},
    BlockType: {COMMAND: 'command', REPORTER: 'reporter', BOOLEAN: 'Boolean', HAT: 'hat'},
    ArgumentType: {STRING: 'string', NUMBER: 'number', BOOLEAN: 'Boolean'},
    translate: Object.assign(
      (m: string | {id?: string; default: string}) =>
        typeof m === 'string' ? m : translations[m.id ?? ''] ?? m.default,
      {setup: (locales: Record<string, Record<string, string>>) => {translations = locales[language] ?? {};}}
    )
  };
}

describe('catalog blocks', () => {
  it('uses the host translator and preserves opcode and input identity in Japanese', () => {
    const scratch = host('ja');
    const extension = createExtension(scratch);
    expect(scratch.extensions.register).not.toHaveBeenCalled();
    expect(bundleModuleMetadata).toMatchObject({id: config.id, unsandboxed: 'not-needed'});
    const info = extension.getInfo();
    expect(info).toMatchObject({name: japanese.extensionName, docsURI: config.docsURI, blockIconURI: config.blockIconURI});
    for (const block of info.blocks) {
      const source = definitions.blocks.find(b => b.opcode === block.opcode)!;
      expect(typeof extension[block.opcode as keyof typeof extension]).toBe('function');
      expect(block.text).toEqual(japanese.blocks[block.opcode as keyof typeof japanese.blocks].text);
      expect(block.text.match(/\[\w+\]/g)).toEqual(source.text.match(/\[\w+\]/g));
    }
  });
  it('reports exact versions and diagnostics without changing the inventory', () => {
    const extension = createExtension(host());
    expect(JSON.parse(extension.listDefinitions())).toHaveLength(4);
    const stack = {ID:'stack', VERSION:'1.0.0'};
    expect(JSON.parse(extension.getDefinition(stack)).visualization.view).toBe('stack');
    expect(extension.initialValue(stack)).toBe('[]');
    expect(extension.initialValue({...stack, VERSION:'latest'})).toContain('$.version');
    for (const SOURCE of builtins.sources) expect(extension.validateDefinition({SOURCE})).toBe('OK');
    expect(extension.validateDefinition({SOURCE:'id: stack'})).toContain('$.version');
    expect(JSON.parse(extension.listDefinitions())).toHaveLength(4);
  });
  it('runs the reporter wired to the stage monitor using the editable project inputs', () => {
    const target = sample.targets[0]!;
    const {lookup, show} = target.blocks;
    expect(show.inputs.VALUE[1]).toBe('lookup');
    expect(lookup.opcode).toBe(config.id + '_operationIds');
    const value = (input: (number | (number | string)[])[]) => (input[1] as unknown[])[1];
    expect(createExtension(host()).operationIds({
      ID: value(lookup.inputs.ID), VERSION: value(lookup.inputs.VERSION)
    })).toBe(manifest.samples[0]!.expected.operations);
  });
});
