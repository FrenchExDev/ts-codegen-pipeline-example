import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import * as ts from 'typescript';
import { runFixpoint } from '@frenchexdev/ts-codegen-pipeline';
import { ModuleWiringFeature } from '../../requirements/features/module-wiring.feature.js';
import { makeIndustrialSandbox, DEFAULT_INPUT_FILES } from '../helpers/industrial-sandbox.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

@FeatureTest(ModuleWiringFeature)
class ModuleWiringTests {
  @Verifies<ModuleWiringFeature>('providesResolvedToEntityClasses')
  async providesListMatchesDecoratorArgs() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const wiring = fs.readFileSync(path.join(sb.outDir, 'wiring.generated.ts'), 'utf8');
      expect(wiring).toContain(`shop: ShopModuleManifest,`);
      expect(wiring).toContain(`export type ModuleName = keyof typeof ModuleGraph;`);
      expect(wiring).toContain(`TopologicalOrder: readonly ModuleName[]`);

      const manifest = fs.readFileSync(
        path.join(sb.outDir, 'ShopModule.module.generated.ts'),
        'utf8',
      );
      expect(manifest).toContain(`provides: ['Order', 'Product', 'User'] as const`);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<ModuleWiringFeature>('requiresValidatedAgainstKnownModules')
  async unknownExternalDepIsTolerated() {
    // Default sandbox: ShopModule requires 'Notification' which has no @Module — must not abort.
    const sb = makeIndustrialSandbox();
    try {
      const outcome = await runFixpoint(sb.cfg);
      expect(outcome.ok).toBe(true);
      const cycleDiags = outcome.diagnostics.filter(d => d.code === 'SG-WIRING-CYCLE');
      expect(cycleDiags).toEqual([]);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<ModuleWiringFeature>('cycleDetectionFailsFast')
  async cyclicGraphAborts() {
    const sb = makeIndustrialSandbox({
      omitDefaultInputs: true,
      extraSources: {
        'modules/alpha.module.ts': [
          `import { Module, Provides, Requires } from '../attributes.js';`,
          `@Module({ kind: 'module', name: 'alpha', version: '1.0.0' })`,
          `@Provides({ kind: 'provides', items: ['A'] })`,
          `@Requires({ kind: 'requires', modules: ['beta'] })`,
          `export class AlphaModule {}`,
          ``,
        ].join('\n'),
        'modules/beta.module.ts': [
          `import { Module, Provides, Requires } from '../attributes.js';`,
          `@Module({ kind: 'module', name: 'beta', version: '1.0.0' })`,
          `@Provides({ kind: 'provides', items: ['B'] })`,
          `@Requires({ kind: 'requires', modules: ['alpha'] })`,
          `export class BetaModule {}`,
          ``,
        ].join('\n'),
      },
    });
    try {
      const outcome = await runFixpoint(sb.cfg);
      expect(outcome.ok).toBe(false);
      const cycleDiag = outcome.diagnostics.find(d => d.code === 'SG-WIRING-CYCLE');
      expect(cycleDiag).toBeDefined();
      expect(cycleDiag!.severity).toBe('error');
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<ModuleWiringFeature>('wiringTypechecks')
  async wiringFileIsTypeSound() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const sandboxRoot = sb.root;
      const allTsFiles: string[] = [];
      collectTsFiles(path.join(sandboxRoot, 'src'), allTsFiles);
      collectTsFiles(sb.outDir, allTsFiles);

      const program = ts.createProgram({
        rootNames: allTsFiles,
        options: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.ESNext,
          moduleResolution: ts.ModuleResolutionKind.Bundler,
          strict: true,
          experimentalDecorators: true,
          skipLibCheck: true,
          noEmit: true,
        },
      });
      const wiringSf = program.getSourceFile(path.join(sb.outDir, 'wiring.generated.ts'));
      expect(wiringSf).toBeDefined();
      const semantic = program.getSemanticDiagnostics(wiringSf);
      const messages = semantic.map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n'));
      expect(messages).toEqual([]);
    } finally {
      sb.cleanup();
    }
  }
}

function collectTsFiles(dir: string, out: string[]): void {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectTsFiles(full, out);
    else if (entry.isFile() && entry.name.endsWith('.ts')) out.push(full);
  }
}

// Re-export DEFAULT_INPUT_FILES users — silences unused-import lint on it.
void DEFAULT_INPUT_FILES;

export { ModuleWiringTests };
