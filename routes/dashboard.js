const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/stats', async (req, res) => {
    try {
        const students = await pool.query('SELECT COUNT(*) FROM students');
        const employees = await pool.query('SELECT COUNT(*) FROM employees');
        const courses = await pool.query('SELECT COUNT(*) FROM courses');
        const classes = await pool.query('SELECT COUNT(*) FROM classes');

        res.json({
            userName: 'Mukund',
            studentsCount: parseInt(students.rows[0].count),
            employeesCount: parseInt(employees.rows[0].count),
            coursesCount: parseInt(courses.rows[0].count),
            classesCount: parseInt(classes.rows[0].count),
            birthdaysCount: 5,
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;