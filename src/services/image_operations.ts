// CREATE TABLE lesson_with_image (
//   lesson_id SERIAL PRIMARY KEY,
//   image_name BYTEA
// );

//import { Pool } from 'pg';
import fs from 'fs';
import pool from '../utils/db';

//const pool = new Pool(); // assumes config in env or db.ts

export async function insertImage(lessonId: number, buffer: Buffer) {
  const query = 'INSERT INTO lesson_with_image (lesson_id, image_name) VALUES ($1, $2)';
  await pool.query(query, [lessonId, buffer]);
}

export async function getImage(lessonId: number) {
  const result = await pool.query('SELECT image_name FROM lesson_with_image WHERE lesson_id = $1', [lessonId]);
  return result.rows[0]?.image_name || null;
}
