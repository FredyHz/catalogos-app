import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { listImages, uploadImage, deleteImage } from '../controllers/image.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { uploadLimiter } from '../middleware/rateLimit';

const router = Router();

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB
  fileFilter: (_req, file, cb) => cb(null, ALLOWED.includes(file.mimetype)),
});

// Convierte los errores de multer (archivo muy grande, etc.) en mensajes claros
const handleUpload = (req: Request, res: Response, next: NextFunction) => {
  upload.single('image')(req, res, (err: any) => {
    if (err) {
      const msg = err.code === 'LIMIT_FILE_SIZE' ? 'La imagen pesa más de 8 MB' : 'No se pudo leer la imagen';
      return res.status(400).json({ error: msg });
    }
    if (!req.file) return res.status(400).json({ error: 'Solo se permiten imágenes JPG, PNG, WebP o GIF' });
    next();
  });
};

router.get('/', requireAuth, listImages);
router.post('/', requireAuth, uploadLimiter, handleUpload, uploadImage);
router.delete('/:id', requireAuth, deleteImage);

export default router;
