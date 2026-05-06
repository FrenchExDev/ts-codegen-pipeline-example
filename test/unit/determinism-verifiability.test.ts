import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import * as ts from 'typescript';
import * as crypto from 'node:crypto';
import {
  runFixpoint,
  withBanner,
  type GenerationContext,
  type GenerationResult,
  type SourceGenerator,
} from '@frenchexdev/ts-codegen-pipeline';
import { DeterminismVerifiabilityFeature } from '../../requirements/features/determinism-verifiability.feature.js';
import { makeIndustrialSandbox } from '../helpers/industrial-sandbox.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

class RogueProducerA implements SourceGenerator {
  readonly id = 'rogue-a.shared';
  async execute(ctx: GenerationContext): Promise<GenerationResult> {
    const r = ctx.virtFs.addSource({
      relPath: 'shared.generated.ts',
      contents: withBanner('export const X = 1;\n', { producerId: this.id }),
      producerId: this.id,
    });
    return { emittedSomething: r.newOrChanged, diagnostics: r.diagnostics ?? [] };
  }
}

class RogueProducerB implements SourceGenerator {
  readonly id = 'rogue-b.shared';
  async execute(ctx: GenerationContext): Promise<GenerationResult> {
    const r = ctx.virtFs.addSource({
      relPath: 'shared.generated.ts',
      contents: withBanner('export const X = 2;\n', { producerId: this.id }),
      producerId: this.id,
    });
    return { emittedSomething: r.newOrChanged, diagnostics: r.diagnostics ?? [] };
  }
}

@FeatureTest(DeterminismVerifiabilityFeature)
class DeterminismVerifiabilityTests {
  @Verifies<DeterminismVerifiabilityFeature>('fiveRunsByteIdentical')
  async fiveConsecutiveRunsIdentical() {
    const sb = makeIndustrialSandbox();
    try {
      const hashes: string[] = [];
      for (let i = 0; i < 5; i++) {
        await runFixpoint(sb.cfg);
        hashes.push(hashTree(sb.outDir));
      }
      for (let i = 1; i < hashes.length; i++) {
        expect(hashes[i]).toBe(hashes[0]);
      }
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<DeterminismVerifiabilityFeature>('verifyAfterRunIsClean')
  async verifyImmediatelyAfterRunPasses() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const verifyOutcome = await runFixpoint(sb.cfg, { verifyOnly: true });
      expect(verifyOutcome.ok).toBe(true);
      expect(verifyOutcome.diagnostics).toEqual([]);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<DeterminismVerifiabilityFeature>('verifyDetectsHandEdit')
  async verifyCatchesHandEditedFile() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const target = path.join(sb.outDir, 'User.repository.generated.ts');
      const before = fs.readFileSync(target, 'utf8');
      fs.writeFileSync(target, before + '// rogue edit\n');
      const verifyOutcome = await runFixpoint(sb.cfg, { verifyOnly: true });
      expect(verifyOutcome.ok).toBe(false);
      expect(verifyOutcome.diagnostics.some(d => d.code === 'SG0010')).toBe(true);
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<DeterminismVerifiabilityFeature>('deletedInputRemovesGenerated')
  async deletingInputPrunesGeneratedChildren() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const productFiles = [
        'Product.repository.generated.ts',
        'Product.dto.generated.ts',
        'Product.mapper.generated.ts',
        'Product.validator.generated.ts',
      ];
      for (const f of productFiles) {
        expect(fs.existsSync(path.join(sb.outDir, f))).toBe(true);
      }

      fs.unlinkSync(path.join(sb.root, 'src', 'entities', 'product.entity.ts'));
      const outcome = await runFixpoint(sb.cfg);
      expect(outcome.ok).toBe(true);

      for (const f of productFiles) {
        expect(
          fs.existsSync(path.join(sb.outDir, f)),
          `${f} should have been pruned`,
        ).toBe(false);
      }
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<DeterminismVerifiabilityFeature>('conflictingProducersFailWithSG0020')
  async twoProducersOnSamePathTriggerSg0020() {
    const sb = makeIndustrialSandbox({
      omitDefaultInputs: true,
      generators: [new RogueProducerA(), new RogueProducerB()],
    });
    try {
      const outcome = await runFixpoint(sb.cfg);
      expect(outcome.ok).toBe(false);
      const conflict = outcome.diagnostics.find(d => d.code === 'SG0020');
      expect(conflict).toBeDefined();
      expect(conflict!.severity).toBe('error');
    } finally {
      sb.cleanup();
    }
  }

  @Verifies<DeterminismVerifiabilityFeature>('generatedOutputTypechecks')
  async generatedTreeIsTypeSound() {
    const sb = makeIndustrialSandbox();
    try {
      await runFixpoint(sb.cfg);
      const allTsFiles: string[] = [];
      collectTsFiles(path.join(sb.root, 'src'), allTsFiles);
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
      const allDiagnostics = [
        ...program.getSyntacticDiagnostics(),
        ...program.getSemanticDiagnostics(),
      ].filter(d => {
        const f = d.file?.fileName ?? '';
        // Only assert on generated files; src/ is hand-written and out of scope here.
        return f.includes('.generated.ts');
      });
      const messages = allDiagnostics.map(
        d => `${d.file?.fileName}:${d.start}: ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`,
      );
      expect(messages).toEqual([]);
    } finally {
      sb.cleanup();
    }
  }
}

function hashTree(outDir: string): string {
  if (!fs.existsSync(outDir)) return 'EMPTY';
  const h = crypto.createHash('sha256');
  for (const f of fs.readdirSync(outDir).sort()) {
    h.update(f);
    h.update('\0');
    h.update(fs.readFileSync(path.join(outDir, f)));
    h.update('\0');
  }
  return h.digest('hex');
}

function collectTsFiles(dir: string, out: string[]): void {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectTsFiles(full, out);
    else if (entry.isFile() && entry.name.endsWith('.ts')) out.push(full);
  }
}

export { DeterminismVerifiabilityTests };
