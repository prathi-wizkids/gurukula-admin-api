"use strict";
// routes/teacherDirectRoutes.ts - Defines direct teacher management routes
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const teacherDirectController_1 = require("../controllers/teacherDirectController");
const router = (0, express_1.Router)();
// GET all teachers directly
router.get('/', teacherDirectController_1.getAllTeachersDirect);
// GET a single teacher directly by ID
router.get('/:teachid', teacherDirectController_1.getTeacherDirectById);
// POST create a new teacher directly
router.post('/', teacherDirectController_1.createTeacherDirectController);
// PUT update an existing teacher directly by ID
router.put('/:teachid', teacherDirectController_1.updateTeacherDirectController);
exports.default = router;
