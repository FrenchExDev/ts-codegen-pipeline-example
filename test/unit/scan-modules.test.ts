import { FeatureTest, Verifies } from '@frenchexdev/requirements-core';
import { expect } from 'vitest';
import { ScanModulesFeature } from '../../requirements/features/scan-modules.feature.js';
import { scanModules } from '../../src/generators/shared/scan-modules.js';
import { makeInMemoryProject, ATTRIBUTES_INLINE } from '../helpers/in-memory-project.js';

@FeatureTest(ScanModulesFeature)
class ScanModulesTests {
  @Verifies<ScanModulesFeature>('mergesAndSortsProvidesAndRequires')
  async stackedProvidesAndRequiresMerge() {
    const project = makeInMemoryProject({
      'src/attributes.ts': ATTRIBUTES_INLINE,
      'src/multi.module.ts': [
        `import { Module, Provides, Requires } from './attributes.js';`,
        `@Module({ kind: 'module', name: 'multi', version: '1.0.0' })`,
        `@Provides({ kind: 'provides', items: ['Z', 'A'] })`,
        `@Provides({ kind: 'provides', items: ['M'] })`,
        `@Requires({ kind: 'requires', modules: ['ext-b', 'ext-a'] })`,
        `export class MultiModule {}`,
      ].join('\n'),
    });
    const mods = scanModules(project);
    expect(mods).toHaveLength(1);
    expect(mods[0]!.provides).toEqual(['A', 'M', 'Z']);
    expect(mods[0]!.requires).toEqual(['ext-a', 'ext-b']);
  }

  @Verifies<ScanModulesFeature>('returnsModulesSortedByArgsName')
  async sortsByArgsName() {
    const project = makeInMemoryProject({
      'src/attributes.ts': ATTRIBUTES_INLINE,
      'src/zebra.module.ts': [
        `import { Module } from './attributes.js';`,
        `@Module({ kind: 'module', name: 'zebra', version: '1.0.0' })`,
        `export class ZebraModule {}`,
      ].join('\n'),
      'src/alpha.module.ts': [
        `import { Module } from './attributes.js';`,
        `@Module({ kind: 'module', name: 'alpha', version: '1.0.0' })`,
        `export class AlphaModule {}`,
      ].join('\n'),
    });
    const mods = scanModules(project);
    expect(mods.map(m => m.args.name)).toEqual(['alpha', 'zebra']);
  }

  @Verifies<ScanModulesFeature>('scanModulesReturnsEmptyOnEmptyProject')
  async emptyOnEmptyProject() {
    const project = makeInMemoryProject({ 'src/empty.ts': `export const X = 1;\n` });
    expect(scanModules(project)).toEqual([]);
  }
}

export { ScanModulesTests };
