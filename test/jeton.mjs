// node test/jeton.mjs <secret> <email> : fabrique un jeton ManaShop valide (5 min), comme le fera ManaShop.
import { sign } from '../src/lib.js';
const [secret, e] = process.argv.slice(2);
console.log(await sign({ e, n: 'Boutique Test', u: 'https://manashop.app/b/test', v: 1, exp: Date.now() + 300000 }, secret));
