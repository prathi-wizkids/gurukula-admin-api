"use strict";
// routes/subtopicRoutes.ts
// This file defines the Express routes for subtopic management.
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const subtopicController_1 = require("../controllers/subtopicController");
const router = (0, express_1.Router)();
// Define routes and map them to controller functions
router.get('/', subtopicController_1.getAllSubtopics); // THIS IS THE CRUCIAL LINE FOR GETTING ALL SUBTOPICS
router.get('/by-topic/:topicId', subtopicController_1.getSubtopicsByTopicId);
router.post('/', subtopicController_1.createSubtopic);
router.put('/:subtId', subtopicController_1.updateSubtopic);
exports.default = router;
