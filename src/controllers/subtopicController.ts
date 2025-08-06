// controllers/subtopicController.ts
// This file contains the route handler logic for subtopic operations.

import { Request, Response } from 'express';
import * as subtopicService from '../services/subtopicService'; // Import the service functions

/**
 * Handles GET request to retrieve all subtopics for a specific topic ID.
 * Route: GET /subtopics/by-topic/:topicId
 */
export const getSubtopicsByTopicId = async (req: Request, res: Response): Promise<void> => {
    const topicId = parseInt(req.params.topicId, 10);
    if (isNaN(topicId)) {
        res.status(400).json({ message: 'Invalid topic ID provided.' });
        return;
    }
    try {
        console.log("I am in controller getSubtopicsByTopicId ");
        const subtopics = await subtopicService.getSubtopicsByTopicId(topicId);
        res.status(200).json(subtopics);
    } catch (error: any) {
        console.error('Controller Error: getSubtopicsByTopicId', error);
        res.status(500).json({ message: error.message || 'Failed to retrieve subtopics.' });
    }
};

/**
 * Handles GET request to retrieve all subtopics.
 * Route: GET /subtopics
 * This is a new controller function.
 */
export const getAllSubtopics = async (req: Request, res: Response): Promise<void> => {
    try {
        const subtopics = await subtopicService.getAllSubtopics();
        res.status(200).json(subtopics);
    } catch (error: any) {
        console.error('Controller Error: getAllSubtopics', error);
        res.status(500).json({ message: error.message || 'Failed to retrieve all subtopics.' });
    }
};

/**
 * Handles POST request to create a new subtopic.
 * Route: POST /subtopics
 */
export const createSubtopic = async (req: Request, res: Response): Promise<void> => {
    const { topicId, subtopicName, imageUrl } = req.body;

    // Basic validation
    if (topicId === undefined || isNaN(parseInt(topicId, 10)) || !subtopicName) {
        res.status(400).json({ message: 'Missing or invalid topicId or subtopicName.' });
        return;
    }

    try {
        const newSubtopic = await subtopicService.createSubtopic(parseInt(topicId, 10), subtopicName, imageUrl);
        if (newSubtopic === null) {
            // This indicates either parent topic not found or duplicate name
            res.status(409).json({ message: 'Subtopic creation failed: Parent topic not found or subtopic name already exists for this topic.' });
            return;
        }
        res.status(201).json(newSubtopic);
    } catch (error: any) {
        console.error('Controller Error: createSubtopic', error);
        res.status(500).json({ message: error.message || 'Failed to create subtopic.' });
    }
};

/**
 * Handles PUT request to update an existing subtopic.
 * Route: PUT /subtopics/:subtId
 */
export const updateSubtopic = async (req: Request, res: Response): Promise<void> => {
    const subtId = parseInt(req.params.subtId, 10);
    const { subtopicName, imageUrl } = req.body; // Allow partial updates

    if (isNaN(subtId)) {
        res.status(400).json({ message: 'Invalid subtopic ID provided.' });
        return;
    }

    // Ensure at least one field is provided for update
    if (subtopicName === undefined && imageUrl === undefined) {
        res.status(400).json({ message: 'No update fields provided.' });
        return;
    }

    try {
        const updatedSubtopic = await subtopicService.updateSubtopic(subtId, subtopicName, imageUrl);
        if (updatedSubtopic === null) {
            res.status(404).json({ message: 'Subtopic not found.' });
            return;
        }
        if (updatedSubtopic === false) {
            res.status(409).json({ message: 'Update failed: A subtopic with the same name already exists under this topic.' });
            return;
        }
        res.status(200).json(updatedSubtopic);
    } catch (error: any) {
        console.error('Controller Error: updateSubtopic', error);
        res.status(500).json({ message: error.message || 'Failed to update subtopic.' });
    }
};
