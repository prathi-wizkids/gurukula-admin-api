"use strict";
// controllers/subtopicController.ts
// This file contains the route handler logic for subtopic operations.
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSubtopic = exports.createSubtopic = exports.getAllSubtopics = exports.getSubtopicsByTopicId = void 0;
const subtopicService = __importStar(require("../services/subtopicService")); // Import the service functions
/**
 * Handles GET request to retrieve all subtopics for a specific topic ID.
 * Route: GET /subtopics/by-topic/:topicId
 */
const getSubtopicsByTopicId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const topicId = parseInt(req.params.topicId, 10);
    if (isNaN(topicId)) {
        res.status(400).json({ message: 'Invalid topic ID provided.' });
        return;
    }
    try {
        console.log("I am in controller getSubtopicsByTopicId ");
        const subtopics = yield subtopicService.getSubtopicsByTopicId(topicId);
        res.status(200).json(subtopics);
    }
    catch (error) {
        console.error('Controller Error: getSubtopicsByTopicId', error);
        res.status(500).json({ message: error.message || 'Failed to retrieve subtopics.' });
    }
});
exports.getSubtopicsByTopicId = getSubtopicsByTopicId;
/**
 * Handles GET request to retrieve all subtopics.
 * Route: GET /subtopics
 * This is a new controller function.
 */
const getAllSubtopics = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const subtopics = yield subtopicService.getAllSubtopics();
        res.status(200).json(subtopics);
    }
    catch (error) {
        console.error('Controller Error: getAllSubtopics', error);
        res.status(500).json({ message: error.message || 'Failed to retrieve all subtopics.' });
    }
});
exports.getAllSubtopics = getAllSubtopics;
/**
 * Handles POST request to create a new subtopic.
 * Route: POST /subtopics
 */
const createSubtopic = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { topicId, subtopicName, imageUrl } = req.body;
    // Basic validation
    if (topicId === undefined || isNaN(parseInt(topicId, 10)) || !subtopicName) {
        res.status(400).json({ message: 'Missing or invalid topicId or subtopicName.' });
        return;
    }
    try {
        const newSubtopic = yield subtopicService.createSubtopic(parseInt(topicId, 10), subtopicName, imageUrl);
        if (newSubtopic === null) {
            // This indicates either parent topic not found or duplicate name
            res.status(409).json({ message: 'Subtopic creation failed: Parent topic not found or subtopic name already exists for this topic.' });
            return;
        }
        res.status(201).json(newSubtopic);
    }
    catch (error) {
        console.error('Controller Error: createSubtopic', error);
        res.status(500).json({ message: error.message || 'Failed to create subtopic.' });
    }
});
exports.createSubtopic = createSubtopic;
/**
 * Handles PUT request to update an existing subtopic.
 * Route: PUT /subtopics/:subtId
 */
const updateSubtopic = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        const updatedSubtopic = yield subtopicService.updateSubtopic(subtId, subtopicName, imageUrl);
        if (updatedSubtopic === null) {
            res.status(404).json({ message: 'Subtopic not found.' });
            return;
        }
        if (updatedSubtopic === false) {
            res.status(409).json({ message: 'Update failed: A subtopic with the same name already exists under this topic.' });
            return;
        }
        res.status(200).json(updatedSubtopic);
    }
    catch (error) {
        console.error('Controller Error: updateSubtopic', error);
        res.status(500).json({ message: error.message || 'Failed to update subtopic.' });
    }
});
exports.updateSubtopic = updateSubtopic;
