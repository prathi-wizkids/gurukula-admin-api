"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchImage = exports.uploadImage = void 0;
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
const axios_1 = __importDefault(require("axios"));
const image_operations_1 = require("../services/image_operations");
const multer_1 = __importDefault(require("multer"));
const upload = (0, multer_1.default)();
exports.uploadImage = [
    upload.single('image'),
    (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const lessonId = parseInt(req.body.lessonId);
            const imageUrl = req.body.imageUrl;
            let imageBuffer = null;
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
                const response = yield axios_1.default.get(imageUrl, { responseType: 'arraybuffer' });
                imageBuffer = Buffer.from(response.data);
            }
            if (!imageBuffer) {
                res.status(400).send('Missing image file or imageUrl');
                return;
            }
            yield (0, image_operations_1.insertImage)(lessonId, imageBuffer);
            res.send('Image uploaded');
        }
        catch (err) {
            console.error(err);
            res.status(500).json({ message: 'Error uploading image', error: err });
        }
    })
];
const fetchImage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const lessonId = parseInt(req.params.lessonId);
    const image = yield (0, image_operations_1.getImage)(lessonId);
    if (!image)
        return res.status(404).send('Image not found');
    res.set('Content-Type', 'image/jpeg'); // or detect type
    res.send(image);
});
exports.fetchImage = fetchImage;
