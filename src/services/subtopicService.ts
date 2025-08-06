// services/subtopicService.ts
// This service handles CRUD operations for subtopics in the teachmate.subtopics table.

import pool from '../utils/db'; // Assuming your PostgreSQL connection pool is in utils/db.ts

/**
 * Retrieves all subtopics for a specific topic ID.
 * @param topicId The ID of the parent topic.
 * @returns A Promise that resolves to an array of Subtopic objects.
 */
export const getSubtopicsByTopicId = async (topicId: number): Promise<any[]> => {
    try {
        console.log("I am in getSubtopicsByTopicId Service");
        const result = await pool.query(
            `SELECT subtid, topic_id, subtopic_name, image_url
            FROM teachmate.subtopics
            WHERE topic_id = $1
            ORDER BY subtid ASC`,
            [topicId]
        );
        console.log(`Fetched ${result.rowCount} subtopics for topic ID ${topicId}.`);
        return result.rows;
    } catch (error) {
        console.error(`Error in getSubtopicsByTopicId (Topic ID: ${topicId}):`, error);
        throw new Error(`Could not retrieve subtopics for topic ID ${topicId}`);
    }
};

/**
 * Retrieves all subtopics from the teachmate.subtopics table.
 * This is a new function added for the UI filtering requirement.
 * @returns A Promise that resolves to an array of all Subtopic objects.
 */
export const getAllSubtopics = async (): Promise<any[]> => {
    try {
        const result = await pool.query(
            `SELECT subtid, topic_id, subtopic_name, image_url
            FROM teachmate.subtopics
            ORDER BY subtopic_name ASC`
        );
        console.log(`Fetched all (${result.rowCount}) subtopics.`);
        return result.rows;
    } catch (error) {
        console.error('Error in getAllSubtopics:', error);
        throw new Error('Could not retrieve all subtopics.');
    }
};

/**
 * Creates a new subtopic in the teachmate.subtopics table.
 * @param topicId The ID of the parent topic.
 * @param subtopicName The name of the new subtopic.
 * @param imageUrl Optional: An image URL for the subtopic.
 * @returns A Promise that resolves to the newly created Subtopic object.
 * Returns null if the parent topic does not exist or if a subtopic with the same name already exists under this topic.
 */
export const createSubtopic = async (topicId: number, subtopicName: string, imageUrl?: string): Promise<any | null> => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1. Check if the parent topic exists
        const topicExists = await client.query('SELECT tid FROM teachmate.topics WHERE tid = $1', [topicId]);
        if (topicExists.rowCount === 0) {
            await client.query('ROLLBACK');
            console.warn(`Cannot create subtopic: Parent topic with ID ${topicId} not found.`);
            return null; // Or throw a specific error
        }

        // 2. Check for duplicate subtopic name under the same topic
        const duplicateCheck = await client.query(
            'SELECT subtid FROM teachmate.subtopics WHERE topic_id = $1 AND subtopic_name = $2',
            [topicId, subtopicName]
        );
         if ((duplicateCheck.rowCount ?? 0) > 0) {
            await client.query('ROLLBACK');
            console.warn(`Subtopic with name '${subtopicName}' already exists for topic ID ${topicId}.`);
            return null; // Indicate duplicate
        }

        // 3. Insert the new subtopic
        const result = await client.query(
            `INSERT INTO teachmate.subtopics (topic_id, subtopic_name, image_url)
            VALUES ($1, $2, $3)
            RETURNING subtid, topic_id, subtopic_name, image_url`,
            [topicId, subtopicName, imageUrl || null] // Use null if imageUrl is undefined/empty
        );

        await client.query('COMMIT');
        console.log(`Created new subtopic: ${subtopicName} (ID: ${result.rows[0].subtid}) for topic ID ${topicId}.`);
        return result.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(`Error in createSubtopic (Topic ID: ${topicId}, Name: ${subtopicName}):`, error);
        throw new Error('Could not create subtopic');
    } finally {
        client.release();
    }
};

/**
 * Updates an existing subtopic in the teachmate.subtopics table.
 * @param subtid The ID of the subtopic to update.
 * @param subtopicName Optional: The new name for the subtopic.
 * @param imageUrl Optional: The new image URL for the subtopic.
 * @returns A Promise that resolves to the updated Subtopic object if successful,
 * null if the subtopic is not found, or false if a duplicate name would be created.
 */
export const updateSubtopic = async (subtid: number, subtopicName?: string, imageUrl?: string): Promise<any | null | false> => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1. Fetch current subtopic details to get topic_id and current name
        const currentSubtopicRes = await client.query('SELECT subtid, topic_id, subtopic_name FROM teachmate.subtopics WHERE subtid = $1', [subtid]);
        const currentSubtopic = currentSubtopicRes.rows[0];
        //console.log('UPDATE SUBTOPIC: fetch subtopic details');

        if (!currentSubtopic) {
            await client.query('ROLLBACK');
            //console.warn(`Subtopic with ID ${subtid} not found for update.`);
            return null; // Subtopic not found
        }

        const { topic_id: currentTopicId, subtopic_name: currentSubtopicName } = currentSubtopic;

        // 2. Check for duplicate name if subtopicName is provided and is different from current
        if (subtopicName !== undefined && subtopicName !== currentSubtopicName) {
            //console.log('UPDATE SUBTOPIC: duplicate check');
            const duplicateCheck = await client.query(
                'SELECT subtid FROM teachmate.subtopics WHERE topic_id = $1 AND subtopic_name = $2 AND subtid != $3',
                [currentTopicId, subtopicName, subtid]
            );
            if ((duplicateCheck.rowCount ?? 0) > 0) {
                await client.query('ROLLBACK');
                console.warn(`Update failed: Subtopic with name '${subtopicName}' already exists for topic ID ${currentTopicId}.`);
                return false; // Indicate duplicate name
            }
        }

        // 3. Construct the update query dynamically
        const fields: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        if (subtopicName !== undefined) {
            fields.push(`subtopic_name = $${paramIndex++}`);
            values.push(subtopicName);
        }
        if (imageUrl !== undefined) { // Allow updating to empty string or null
            fields.push(`image_url = $${paramIndex++}`);
            values.push(imageUrl || null);
        }

        if (fields.length === 0) {
            await client.query('ROLLBACK');
            console.log(`No fields to update for subtopic ID ${subtid}.`);
            return currentSubtopic; // No changes, return current object
        }

        values.push(subtid); // Add subtid for the WHERE clause
        const updateQuery = `UPDATE teachmate.subtopics SET ${fields.join(', ')} WHERE subtid = $${paramIndex} RETURNING subtid, topic_id, subtopic_name, image_url`;
        console.log('UPDATE SUBTOPICS: query is : ',updateQuery);
        const result = await client.query(updateQuery, values);

        await client.query('COMMIT');
        console.log(`Updated subtopic ID ${subtid}.`);
        return result.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        console.error(`Error in updateSubtopic (Subtopic ID: ${subtid}):`, error);
        throw new Error('Could not update subtopic');
    } finally {
        client.release();
    }
};

// Note: No deleteSubtopic function as per user's request.
