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
let User = class User {
    id;
    email;
    createdAt;
};
__decorate([
    Field({ kind: 'field', name: 'id', type: 'string', pk: true }),
    __metadata("design:type", String)
], User.prototype, "id", void 0);
__decorate([
    Field({ kind: 'field', name: 'email', type: 'string', unique: true }),
    __metadata("design:type", String)
], User.prototype, "email", void 0);
__decorate([
    Field({ kind: 'field', name: 'createdAt', type: 'date' }),
    __metadata("design:type", Date)
], User.prototype, "createdAt", void 0);
User = __decorate([
    Entity({ kind: 'entity', name: 'user', table: 'users', module: 'shop' })
], User);
export { User };
//# sourceMappingURL=user.entity.js.map