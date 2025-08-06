/*import { Request, Response } from 'express';
import multer from 'multer';
import { insertImage, getImage } from '../services/image_operations';

const upload = multer({ storage: multer.memoryStorage() });

export const uploadImage = [
  upload.single('image'),
  async (req: Request, res: Response): Promise<void> => {
    const lessonId = parseInt(req.body.lessonId);
    if (!lessonId || !req.file) {
      res.status(400).send('Missing image or lessonId');
      return;
    }

    await insertImage(lessonId, req.file.buffer);
    res.send('Image uploaded');
  }
];
*/
import axios from 'axios';
import { Request, Response } from 'express';
import { insertImage, getImage } from '../services/image_operations';
import multer from 'multer';

const upload = multer();

export const uploadImage = [
  upload.single('image'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const lessonId = parseInt(req.body.lessonId);
      const imageUrl = req.body.imageUrl;
      let imageBuffer: Buffer | null = null;

      if (!lessonId) {
        res.status(400).send('Missing lessonId');
        return;
      }

      // 1️⃣ If file uploaded
      if (req.file) {
        imageBuffer = req.file.buffer;
      }
      // 2️⃣ If image URL given
      else if (imageUrl) {
        const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
        imageBuffer = Buffer.from(response.data  as ArrayBuffer);
      }

      if (!imageBuffer) {
        res.status(400).send('Missing image file or imageUrl');
        return;
      }

      await insertImage(lessonId, imageBuffer);
      res.send('Image uploaded');
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Error uploading image', error: err });
    }
  }
];

export const fetchImage = async (req: Request, res: Response) => {
  const lessonId = parseInt(req.params.lessonId);
  const image = await getImage(lessonId);
  if (!image) return res.status(404).send('Image not found');

  res.set('Content-Type', 'image/jpeg'); // or detect type
  res.send(image);
};
