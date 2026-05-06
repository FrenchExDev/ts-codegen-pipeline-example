import { Requirement, Priority } from '@frenchexdev/requirements-core';
import type { DefaultStyleType } from '@frenchexdev/requirements-styles';

/**
 * Requirement: the pipeline output is deterministic across runs,
 * verifiable against disk, prunes orphans on input deletion, fails
 * fast on producer conflicts, and produces type-sound TypeScript.
 */
export abstract class ReqDeterminismAndVerifiabilityRequirement extends Requirement<DefaultStyleType> {
  readonly id = 'REQ-SGE-DETERMINISM-AND-VERIFIABILITY';
  readonly title = 'Determinism + verify-mode + prune-on-delete + conflict detection + type-soundness';
  readonly priority = Priority.High;
  readonly status = 'Approved' as const;
  readonly kind = 'Functional' as const;

  readonly statement = {
    pattern: 'ubiquitous' as const,
    response:
      'Five consecutive `runFixpoint` invocations on identical inputs shall produce byte-identical disk state. `verifyOnly: true` after a clean run shall return `ok: true, diagnostics: []`; if any generated file is hand-edited, verify-mode shall surface `SG0010`. Deleting an input source shall remove its generated children on the next commit. Two distinct producers writing different contents to the same `relPath` shall surface `SG0020` and abort. The full generated tree under `outDir` shall pass `tsc --noEmit`.',
  };

  readonly rationale = {
    claim:
      'These properties together encode the trust contract of a Roslyn-style codegen: cacheable (deterministic), auditable (verifiable), tidy (prune), safe (conflict-detection), and consumable (typechecks).',
    kind: 'principle' as const,
    evidence: [
      {
        kind: 'expert-opinion' as const,
        expert: 'Stéphane Erard — sourcegen industrial plan 2026-05-06',
        recordedAt: '2026-05-06',
      },
    ],
  };

  readonly fitCriteria = [
    { kind: 'unit-test' as const, describes: 'Five runs produce identical sha256 per file.', binds: ['fiveRunsByteIdentical'] },
    { kind: 'unit-test' as const, describes: 'verify-only after clean run returns ok=true, diagnostics=[].', binds: ['verifyAfterRunIsClean'] },
    { kind: 'unit-test' as const, describes: 'Hand-editing a generated file then verify-only surfaces SG0010.', binds: ['verifyDetectsHandEdit'] },
    { kind: 'unit-test' as const, describes: 'Deleting an input entity file removes its generated children on next commit.', binds: ['deletedInputRemovesGenerated'] },
    { kind: 'unit-test' as const, describes: 'Two producers writing different contents on same relPath fail with SG0020 and outcome.ok=false.', binds: ['conflictingProducersFailWithSG0020'] },
    { kind: 'unit-test' as const, describes: 'tsc --noEmit on outDir + src returns zero semantic diagnostics.', binds: ['generatedOutputTypechecks'] },
  ];

  readonly verificationMethod = 'Test' as const;
  readonly source = { type: 'stakeholder' as const, role: 'maintainer', date: '2026-05-06' };
  readonly risk = {
    level: 'High' as const,
    ifNotMet:
      'The pipeline cannot be trusted in production: nondeterministic output breaks caching, missing verify breaks auditing, no prune leaves stale files, no conflict detection silently corrupts output.',
  };
}
