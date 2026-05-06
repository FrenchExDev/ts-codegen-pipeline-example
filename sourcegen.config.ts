import { defineConfig } from '@frenchexdev/ts-codegen-pipeline';
import { EntityRegistryGenerator } from './src/generators/00-entity-registry.js';
import { ModuleScanGenerator } from './src/generators/10-module-scan.js';
import { EntityRepositoryGenerator } from './src/generators/20-entity-repository.js';
import { EntityDtoGenerator } from './src/generators/30-entity-dto.js';
import { FsmStatesGenerator } from './src/generators/40-fsm-states.js';
import { EntityMapperGenerator } from './src/generators/50-entity-mapper.js';
import { EntityValidatorGenerator } from './src/generators/60-entity-validator.js';
import { FsmDispatcherGenerator } from './src/generators/70-fsm-dispatcher.js';
import { ModuleWiringGenerator } from './src/generators/80-module-wiring.js';
import { IndexBarrelGenerator } from './src/generators/99-index-barrel.js';

export default defineConfig({
  tsconfigPath: './tsconfig.json',
  consumerPackageRoot: import.meta.dirname,
  generators: [
    new EntityRegistryGenerator(),
    new ModuleScanGenerator(),
    new EntityRepositoryGenerator(),
    new EntityDtoGenerator(),
    new FsmStatesGenerator(),
    new EntityMapperGenerator(),
    new EntityValidatorGenerator(),
    new FsmDispatcherGenerator(),
    new ModuleWiringGenerator(),
    new IndexBarrelGenerator(),
  ],
});
