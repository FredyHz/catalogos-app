import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { addProduct, addProductsBulk, reorderProducts, updateProduct, deleteProduct } from '../controllers/product.controller';

const router = Router();

router.post('/', requireAuth, addProduct);
router.post('/bulk', requireAuth, addProductsBulk);
// "/reorder" va antes que "/:id", si no Express lo confundiría con un id
router.put('/reorder', requireAuth, reorderProducts);
router.put('/:id', requireAuth, updateProduct);
router.delete('/:id', requireAuth, deleteProduct);

export default router;
