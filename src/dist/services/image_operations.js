"use strict";
// CREATE TABLE lesson_with_image (
//   lesson_id SERIAL PRIMARY KEY,
//   image_name BYTEA
// );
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
exports.insertImage = insertImage;
exports.getImage = getImage;
const db_1 = __importDefault(require("../utils/db"));
//const pool = new Pool(); // assumes config in env or db.ts
function insertImage(lessonId, buffer) {
    return __awaiter(this, void 0, void 0, function* () {
        const query = 'INSERT INTO lesson_with_image (lesson_id, image_name) VALUES ($1, $2)';
        yield db_1.default.query(query, [lessonId, buffer]);
    });
}
function getImage(lessonId) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        const result = yield db_1.default.query('SELECT image_name FROM lesson_with_image WHERE lesson_id = $1', [lessonId]);
        return ((_a = result.rows[0]) === null || _a === void 0 ? void 0 : _a.image_name) || null;
    });
}
