"use strict";
// services/studentDirectService.ts - Direct operations on studentmate.students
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
exports.findAllStudentsDirect = exports.findStudentDirectById = exports.updateStudentDirect = exports.createStudentDirect = exports.assignLessonsToStudentByLevel = void 0;
const db_1 = __importDefault(require("../utils/db"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const gurukulService_1 = require("./gurukulService"); // Reusing existing gurukul validation
const milestoneService_1 = require("./milestoneService"); // Reusing existing milestone validation
const assignLessonsToStudentByLevel = (studentId, studentLevel) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log(`Attempting to assign lessons to student ID: ${studentId} at level: ${studentLevel}`);
        // 1. Get all lessons that are status=2 and match the student's level,
        //    along with their associated journey IDs.
        const getEligibleLessonsQuery = `
            SELECT l.lid, l.lname, s.subid, s.level, j.jid
            FROM teachmate.lessons l
            JOIN teachmate.topics t ON l.tid = t.tid
            JOIN teachmate.subjects s ON t.subid = s.subid
            JOIN teachmate.journey j ON l.lid = j.lesson_id
            WHERE l.status = 2 AND s.level = $1;
        `;
        const eligibleLessonsResult = yield db_1.default.query(getEligibleLessonsQuery, [studentLevel]);
        if (eligibleLessonsResult.rowCount === 0) {
            console.log(`No eligible lessons (status=2, level=${studentLevel}) found for student ID: ${studentId}.`);
            return { message: `No eligible lessons found for student at level ${studentLevel}.`, newSlogsCount: 0 };
        }
        console.log(`${eligibleLessonsResult.rowCount} eligible lessons found for student ID: ${studentId}.`);
        // 2. Insert slog entries for each eligible lesson's journey ID against the student ID.
        //    Only insert if the slog entry does not already exist.
        const insertSlogQuery = `
            INSERT INTO studentmate.slog (sid, jid, starttime, status)
            VALUES ($1, $2, NOW(), 'In_progress')
        `;
        const checkSlogExistsQuery = `
            SELECT 1 FROM studentmate.slog WHERE sid = $1 AND jid = $2
        `;
        let newSlogsCreatedCount = 0;
        for (const lesson of eligibleLessonsResult.rows) {
            const { jid, lid, lname } = lesson; // Extract jid and other lesson info for logging
            // Check if a slog entry already exists for this student and journey
            const existsResult = yield db_1.default.query(checkSlogExistsQuery, [studentId, jid]);
            if (existsResult.rowCount === 0) {
                // If it doesn't exist, insert a new slog entry
                yield db_1.default.query(insertSlogQuery, [studentId, jid]);
                console.log(`Created new slog for student ID: ${studentId}, journey ID: ${jid} (Lesson: ${lname}, ID: ${lid}).`);
                newSlogsCreatedCount++;
            }
            else {
                console.log(`Slog already exists for student ID: ${studentId} and journey ID: ${jid} (Lesson: ${lname}, ID: ${lid}). Skipping insertion.`);
            }
        }
        console.log(`Finished assigning lessons. Total new slogs created: ${newSlogsCreatedCount}.`);
        return { message: `Successfully created ${newSlogsCreatedCount} new slogs for student ID ${studentId} at level ${studentLevel}.`, newSlogsCount: newSlogsCreatedCount };
    }
    catch (err) {
        console.error(`Error in assignLessonsToStudentByLevel for student ID ${studentId}, level ${studentLevel}:`, err);
        // Re-throw the error to be handled by the calling API endpoint or error middleware
        throw err;
    }
});
exports.assignLessonsToStudentByLevel = assignLessonsToStudentByLevel;
/**
 * Assigns a gurukul to a student directly in studentmate.sgurukul.
 * This function clears existing assignments and sets new ones.
 * @param sid The studentmate.students.sid of the student.
 * @param gurukulId The ID of the gurukul to assign, or null to clear.
 * @param queryClient The PG PoolClient object for transactional consistency.
 * @returns True if successful.
 */
const assignGurukulToStudentDirect = (sid, gurukulId, queryClient) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const student = yield queryClient.query('SELECT sid FROM studentmate.students WHERE sid = $1', [sid]);
        if (student.rowCount === 0) {
            console.warn(`Student with SID ${sid} not found. Cannot assign gurukul.`);
            return false;
        }
        yield queryClient.query('DELETE FROM studentmate.sgurukul WHERE sid = $1', [sid]);
        if (gurukulId !== null) {
            const gurukulExists = yield (0, gurukulService_1.findGurukulById)(gurukulId); // This uses global 'pool'
            if (!gurukulExists) {
                console.warn(`Gurukul with ID ${gurukulId} not found during assignment to student ${sid}. Skipping.`);
                return false;
            }
            yield queryClient.query('INSERT INTO studentmate.sgurukul (sid, gid, status, starttime) VALUES ($1, $2, $3, NOW())', [sid, gurukulId, 'Started']);
        }
        return true;
    }
    catch (error) {
        console.error(`Error in assignGurukulToStudentDirect (Student ID: ${sid}, Gurukul ID: ${gurukulId}):`, error);
        throw new Error('Could not assign gurukul to student directly');
    }
});
/**
 * Assigns a milestone to a student directly in studentmate.smilestones.
 * This function clears existing assignments and sets new ones.
 * @param sid The studentmate.students.sid of the student.
 * @param milestoneId The ID of the milestone to assign, or null to clear.
 * @param queryClient The PG PoolClient object for transactional consistency.
 * @returns True if successful.
 */
const assignMilestoneToStudentDirect = (sid, milestoneId, queryClient) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const student = yield queryClient.query('SELECT sid FROM studentmate.students WHERE sid = $1', [sid]);
        if (student.rowCount === 0) {
            console.warn(`Student with SID ${sid} not found. Cannot assign milestone.`);
            return false;
        }
        yield queryClient.query('DELETE FROM studentmate.smilestones WHERE sid = $1', [sid]);
        if (milestoneId !== null) {
            const milestoneExists = yield (0, milestoneService_1.findMilestoneById)(milestoneId); // This uses global 'pool'
            if (!milestoneExists) {
                console.warn(`Milestone with ID ${milestoneId} not found during assignment to student ${sid}. Skipping.`);
                return false;
            }
            yield queryClient.query('INSERT INTO studentmate.smilestones (sid, mid, status, starttime) VALUES ($1, $2, $3, NOW())', [sid, milestoneId, 'Started']);
        }
        return true;
    }
    catch (error) {
        console.error(`Error in assignMilestoneToStudentDirect (Student ID: ${sid}, Milestone ID: ${milestoneId}):`, error);
        throw new Error('Could not assign milestone to student directly');
    }
});
/**
 * Retrieves gurukul details assigned to a specific student.
 * @param sid The studentmate.students.sid of the student.
 * @returns A Promise that resolves to an array of Gurukul objects assigned to the student.
 */
const findGurukulsAssignedToStudentDirect = (sid) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const result = yield db_1.default.query(`SELECT
                g.gid,
                g.gname,
                sg.starttime,
                sg.endtime,
                sg.status
            FROM
                public.gurukul g
            JOIN
                studentmate.sgurukul sg ON g.gid = sg.gid
            WHERE
                sg.sid = $1`, [sid]);
        return result.rows;
    }
    catch (error) {
        console.error(`Error in findGurukulsAssignedToStudentDirect (Student ID: ${sid}):`, error);
        throw new Error(`Could not retrieve gurukuls for student ID ${sid}`);
    }
});
/**
 * Retrieves milestone details assigned to a specific student.
 * @param sid The studentmate.students.sid of the student.
 * @returns A Promise that resolves to an array of Milestone objects assigned to the student.
 */
const findMilestonesAssignedToStudentDirect = (sid) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const result = yield db_1.default.query(`SELECT
        m.mid,
        m.class,
        m.level,
        sm.starttime,
        sm.endtime,
        sm.status,
        sm.score
      FROM
        public.milestones m
      JOIN
        studentmate.smilestones sm ON m.mid = sm.mid
      WHERE
        sm.sid = $1`, [sid]);
        return result.rows;
    }
    catch (error) {
        console.error(`Error in findMilestonesAssignedToStudentDirect (Student ID: ${sid}):`, error);
        throw new Error('Could not retrieve milestones for student ID ${sid}');
    }
});
/**
 * Creates a new student directly in studentmate.students.
 * @param sname The name of the student.
 * @param email The email of the student (must be unique).
 * @param gurukulId Optional: The ID of the gurukul to assign the student to.
 * @param milestoneId Optional: The ID of the milestone to assign the student to.
 * @returns A Promise that resolves to the newly created Student object.
 * Returns false if a student with the same email already exists.
 */
const createStudentDirect = (sname, email, gurukulId, milestoneId) => __awaiter(void 0, void 0, void 0, function* () {
    const client = yield db_1.default.connect();
    try {
        yield client.query('BEGIN');
        // Check for duplicate email in studentmate.students
        const existingStudent = yield client.query('SELECT sid FROM studentmate.students WHERE email = $1', [email]);
        if (existingStudent.rowCount != null && existingStudent.rowCount > 0) {
            yield client.query('ROLLBACK');
            return false;
        }
        const defaultPassword = 'password123'; // Assuming a default password for direct creation
        const passwordHash = yield bcryptjs_1.default.hash(defaultPassword, 10);
        const studentResult = yield client.query('INSERT INTO studentmate.students (sname, email, password_hash) VALUES ($1, $2, $3) RETURNING sid, sname, email', [sname, email, passwordHash]);
        const newStudent = studentResult.rows[0];
        const newSid = newStudent.sid;
        if (gurukulId !== null && gurukulId !== undefined) {
            yield assignGurukulToStudentDirect(newSid, gurukulId, client);
        }
        if (milestoneId !== null && milestoneId !== undefined) {
            yield assignMilestoneToStudentDirect(newSid, milestoneId, client);
            // After assigning milestone, attempt to assign lessons based on the milestone's level
            /*const assignedMilestone = await findMilestoneById(milestoneId);
            if (assignedMilestone && assignedMilestone.level) {
                console.log(`New student ${newSid} assigned milestone ${milestoneId} with level ${assignedMilestone.level}. Attempting to assign lessons.`);
                await assignLessonsToStudentByLevel(newSid, assignedMilestone.level);
            } else {
                console.log(`New student ${newSid} assigned milestone ${milestoneId}, but could not retrieve level or level is missing. Skipping lesson assignment.`);
            }*/
        }
        yield client.query('COMMIT');
        // Re-fetch to include assigned gurukuls and milestones
        return yield (0, exports.findStudentDirectById)(newSid);
    }
    catch (error) {
        yield client.query('ROLLBACK');
        console.error('Error in createStudentDirect:', error);
        throw new Error('Could not create student directly');
    }
    finally {
        client.release();
    }
});
exports.createStudentDirect = createStudentDirect;
/**
 * Updates an existing student directly in studentmate.students.
 * @param sid The ID of the student to update.
 * @param studentData Object containing optional sname, email, gurukulId, and milestoneId.
 * @returns A Promise that resolves to the updated Student object if successful, undefined if not found.
 * Returns false if the update would create a duplicate email.
 * Returns '404' string if student not found.
 */
const updateStudentDirect = (sid, studentData) => __awaiter(void 0, void 0, void 0, function* () {
    const { sname, email, gurukulId, milestoneId } = studentData;
    const client = yield db_1.default.connect();
    try {
        yield client.query('BEGIN');
        const currentStudentResult = yield client.query('SELECT sid, sname, email FROM studentmate.students WHERE sid = $1', [sid]);
        const currentStudent = currentStudentResult.rows[0];
        if (!currentStudent) {
            yield client.query('ROLLBACK');
            return '404'; // Student not found
        }
        const targetEmail = email !== undefined ? email : currentStudent.email;
        if (email !== undefined && email !== currentStudent.email) {
            const existingDuplicateStudent = yield client.query('SELECT sid FROM studentmate.students WHERE email = $1 AND sid != $2', [targetEmail, sid]);
            if (existingDuplicateStudent.rowCount != null && existingDuplicateStudent.rowCount > 0) {
                yield client.query('ROLLBACK');
                return false; // Email already exists for another student
            }
        }
        const fields = [];
        const values = [];
        let paramIndex = 1;
        if (sname !== undefined) {
            fields.push(`sname = $${paramIndex++}`);
            values.push(sname);
        }
        if (email !== undefined) {
            fields.push(`email = $${paramIndex++}`);
            values.push(email);
        }
        if (fields.length > 0) {
            values.push(sid);
            const updateQuery = `UPDATE studentmate.students SET ${fields.join(', ')} WHERE sid = $${paramIndex} RETURNING sid`;
            const updateResult = yield client.query(updateQuery, values);
            if (updateResult.rows.length === 0) {
                yield client.query('ROLLBACK');
                return '404';
            }
        }
        if (gurukulId !== undefined) {
            yield assignGurukulToStudentDirect(sid, gurukulId, client);
        }
        if (milestoneId !== null && milestoneId !== undefined) {
            yield assignMilestoneToStudentDirect(sid, milestoneId, client);
            // After assigning milestone, attempt to assign lessons based on the milestone's level
            const assignedMilestone = yield (0, milestoneService_1.findMilestoneById)(milestoneId);
            if (assignedMilestone && assignedMilestone.level) {
                console.log(`Student ${sid} updated with milestone ${milestoneId} (level: ${assignedMilestone.level}). Attempting to assign lessons.`);
                yield (0, exports.assignLessonsToStudentByLevel)(sid, assignedMilestone.level);
            }
            else {
                console.log(`Student ${sid} updated with milestone ${milestoneId}, but could not retrieve level or level is missing. Skipping lesson assignment.`);
            }
        }
        yield client.query('COMMIT');
        // Re-fetch to include assigned gurukuls and milestones
        return yield (0, exports.findStudentDirectById)(sid);
    }
    catch (error) {
        yield client.query('ROLLBACK');
        console.error(`Error in updateStudentDirect (Student ID: ${sid}):`, error);
        throw new Error(`Could not update student with ID ${sid} directly`);
    }
    finally {
        client.release();
    }
});
exports.updateStudentDirect = updateStudentDirect;
/**
 * Retrieves a single student by their ID from studentmate.students.
 * @param sid The ID of the student.
 * @returns A Promise that resolves to the Student object if found, otherwise undefined.
 */
const findStudentDirectById = (sid) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const result = yield db_1.default.query(`SELECT sid, sname, email FROM studentmate.students WHERE sid = $1`, [sid]);
        const student = result.rows[0];
        if (student) {
            student.assigned_gurukuls = yield findGurukulsAssignedToStudentDirect(student.sid);
            student.assigned_milestones = yield findMilestonesAssignedToStudentDirect(student.sid);
        }
        return student;
    }
    catch (error) {
        console.error(`Error in findStudentDirectById (Student ID: ${sid}):`, error);
        throw new Error(`Could not retrieve student with ID ${sid} directly`);
    }
});
exports.findStudentDirectById = findStudentDirectById;
/**
 * Retrieves all students from studentmate.students.
 * @returns A Promise that resolves to an array of Student objects.
 */
const findAllStudentsDirect = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const result = yield db_1.default.query(`SELECT sid, sname, email FROM studentmate.students ORDER BY sname ASC`);
        const students = result.rows;
        const enhancedStudents = [];
        for (const student of students) {
            student.assigned_gurukuls = yield findGurukulsAssignedToStudentDirect(student.sid);
            student.assigned_milestones = yield findMilestonesAssignedToStudentDirect(student.sid);
            // ### CHANGE END: Fetch assigned milestones
            enhancedStudents.push(student);
        }
        return enhancedStudents;
    }
    catch (error) {
        console.error('Error in findAllStudentsDirect:', error);
        throw new Error('Could not retrieve students directly');
    }
});
exports.findAllStudentsDirect = findAllStudentsDirect;
