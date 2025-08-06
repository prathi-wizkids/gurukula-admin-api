import { Router } from 'express';
import { uploadImage, fetchImage } from '../controllers/imageController';

const router = Router();

router.post('/', uploadImage);
//router.get('/:lessonId', fetchImage);
router.get('/:lessonId', (req, res) => {
  fetchImage(req, res).catch(err => {
    console.error(err);
    res.status(500).send('Server error');
  });
});


export default router;
