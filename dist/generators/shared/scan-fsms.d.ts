import type { Project } from 'ts-morph';
import type { StateMachineArgs } from '../../attributes.js';
export interface ScannedFsmState {
    readonly name: string;
    readonly initial: boolean;
    readonly terminal: boolean;
}
export interface ScannedFsmTransition {
    readonly from: string;
    readonly to: string;
    readonly via: string;
    /** Method parameter list as `{ name: typeText }` pairs. Empty array
     * means the dispatcher payload is `Record<string, never>`. */
    readonly payload: ReadonlyArray<{
        readonly name: string;
        readonly typeText: string;
    }>;
}
export interface ScannedFsm {
    readonly className: string;
    readonly args: StateMachineArgs;
    readonly states: readonly ScannedFsmState[];
    readonly transitions: readonly ScannedFsmTransition[];
    readonly sourceFilePath: string;
}
export declare function scanFsms(project: Project): readonly ScannedFsm[];
//# sourceMappingURL=scan-fsms.d.ts.map