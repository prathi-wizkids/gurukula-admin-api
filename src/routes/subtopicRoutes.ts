// routes/subtopicRoutes.ts
// This file defines the Express routes for subtopic management.

import { Router } from 'express';
import { getSubtopicsByTopicId, getAllSubtopics, createSubtopic, updateSubtopic } from '../controllers/subtopicController'; 

const router = Router();

// Define routes and map them to controller functions
router.get('/', getAllSubtopics); // THIS IS THE CRUCIAL LINE FOR GETTING ALL SUBTOPICS
router.get('/by-topic/:topicId', getSubtopicsByTopicId);
router.post('/', createSubtopic);
router.put('/:subtId', updateSubtopic);

export default router;
