var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { StateMachine, State, Transition } from '../attributes.js';
let OrderFsm = class OrderFsm {
    pending;
    paid;
    shipped;
    pay(_amount) {
        /* declarative — payload type is inferred from this signature */
    }
    ship() {
        /* declarative */
    }
};
__decorate([
    State({ kind: 'state', name: 'pending', initial: true }),
    __metadata("design:type", void 0)
], OrderFsm.prototype, "pending", void 0);
__decorate([
    State({ kind: 'state', name: 'paid' }),
    __metadata("design:type", void 0)
], OrderFsm.prototype, "paid", void 0);
__decorate([
    State({ kind: 'state', name: 'shipped', terminal: true }),
    __metadata("design:type", void 0)
], OrderFsm.prototype, "shipped", void 0);
__decorate([
    Transition({ kind: 'transition', from: 'pending', to: 'paid', via: 'pay' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], OrderFsm.prototype, "pay", null);
__decorate([
    Transition({ kind: 'transition', from: 'paid', to: 'shipped', via: 'ship' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrderFsm.prototype, "ship", null);
OrderFsm = __decorate([
    StateMachine({ kind: 'fsm', name: 'OrderFsm', entity: 'order' })
], OrderFsm);
export { OrderFsm };
//# sourceMappingURL=order-fsm.js.map