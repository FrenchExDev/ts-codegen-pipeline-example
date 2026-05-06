import { Module, Provides, Requires } from '../attributes.js';

@Module({ kind: 'module', name: 'shop', version: '1.0.0' })
@Provides({ kind: 'provides', items: ['User', 'Order', 'Product'] })
@Requires({ kind: 'requires', modules: ['Notification'] })
export class ShopModule {}
