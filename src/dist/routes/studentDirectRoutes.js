"use strict";
// routes/studentDirectRoutes.ts - Defines direct student management routes
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const studentDirectController_1 = require("../controllers/studentDirectController");
const router = (0, express_1.Router)();
// GET all students directly
router.get('/', studentDirectController_1.getAllStudentsDirect);
// GET a single student directly by ID
router.get('/:sid', studentDirectController_1.getStudentDirectById);
// POST create a new student directly
router.post('/', studentDirectController_1.createStudentDirectController);
// PUT update an existing student directly by ID
router.put('/:sid', studentDirectController_1.updateStudentDirectController);
exports.default = router;
