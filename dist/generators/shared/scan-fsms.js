import { findDecorated } from '@frenchexdev/ts-codegen-pipeline';
export function scanFsms(project) {
    const statesByOwner = new Map();
    for (const hit of findDecorated(project, 'State')) {
        if (hit.target.kind !== 'property')
            continue;
        const args = hit.args;
        if (args.kind !== 'state' || typeof args.name !== 'string')
            continue;
        const list = statesByOwner.get(hit.target.owner) ?? [];
        list.push({
            name: args.name,
            initial: args.initial === true,
            terminal: args.terminal === true,
        });
        statesByOwner.set(hit.target.owner, list);
    }
    const transitionsByOwner = new Map();
    for (const hit of findDecorated(project, 'Transition')) {
        if (hit.target.kind !== 'method')
            continue;
        const args = hit.args;
        if (args.kind !== 'transition' ||
            typeof args.from !== 'string' ||
            typeof args.to !== 'string' ||
            typeof args.via !== 'string') {
            continue;
        }
        const method = hit.target.node;
        const payload = method.getParameters().map(p => ({
            name: p.getName().replace(/^_/, ''),
            typeText: p.getType().getText(p),
        }));
        const list = transitionsByOwner.get(hit.target.owner) ?? [];
        list.push({ from: args.from, to: args.to, via: args.via, payload });
        transitionsByOwner.set(hit.target.owner, list);
    }
    const out = [];
    for (const hit of findDecorated(project, 'StateMachine')) {
        if (hit.target.kind !== 'class')
            continue;
        const args = hit.args;
        if (args.kind !== 'fsm' || typeof args.name !== 'string' || typeof args.entity !== 'string')
            continue;
        const cls = hit.target.node;
        const className = cls.getName();
        if (!className)
            continue;
        const states = [...(statesByOwner.get(cls) ?? [])].sort((a, b) => a.name.localeCompare(b.name));
        const transitions = [...(transitionsByOwner.get(cls) ?? [])].sort((a, b) => a.via.localeCompare(b.via));
        out.push({
            className,
            args: args,
            states,
            transitions,
            sourceFilePath: cls.getSourceFile().getFilePath(),
        });
    }
    out.sort((a, b) => a.args.name.localeCompare(b.args.name));
    return out;
}
//# sourceMappingURL=scan-fsms.js.map