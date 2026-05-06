var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Entity, Field } from '../attributes.js';
let Order = class Order {
    id;
    userId;
    total;
    status;
};
__decorate([
    Field({ kind: 'field', name: 'id', type: 'string', pk: true }),
    __metadata("design:type", String)
], Order.prototype, "id", void 0);
__decorate([
    Field({ kind: 'field', name: 'userId', type: 'string', ref: 'user' }),
    __metadata("design:type", String)
], Order.prototype, "userId", void 0);
__decorate([
    Field({ kind: 'field', name: 'total', type: 'number' }),
    __metadata("design:type", Number)
], Order.prototype, "total", void 0);
__decorate([
    Field({ kind: 'field', name: 'status', type: 'string', stateOf: 'OrderFsm' }),
    __metadata("design:type", String)
], Order.prototype, "status", void 0);
Order = __decorate([
    Entity({ kind: 'entity', name: 'order', table: 'orders', module: 'shop', lifecycle: 'OrderFsm' })
], Order);
export { Order };
//# sourceMappingURL=order.entity.js.map