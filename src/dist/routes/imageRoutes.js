"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const imageController_1 = require("../controllers/imageController");
const router = (0, express_1.Router)();
router.post('/', imageController_1.uploadImage);
//router.get('/:lessonId', fetchImage);
router.get('/:lessonId', (req, res) => {
    (0, imageController_1.fetchImage)(req, res).catch(err => {
        console.error(err);
        res.status(500).send('Server error');
    });
});
exports.default = router;
