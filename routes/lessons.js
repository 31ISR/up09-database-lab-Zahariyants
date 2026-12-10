const express = require("express")
const db = require("../db")

const router = express.Router()

const selectAllByCourse = db.prepare('SELECT id, course_id, title, rating, created_at FROM lessons WHERE course_id = ? ORDER BY id')
const selectById = db.prepare('SELECT id, course_id, title, rating, created_at FROM lessons WHERE id = ?')
const selectCourse = db.prepare('SELECT id FROM courses WHERE id = ?')

const insertLesson = db.prepare('INSERT INTO lessons (course_id, title, rating) VALUES (?, ?, ?)')
const updateLesson = db.prepare('UPDATE lessons SET title = ? WHERE id = ?')
const deleteLesson = db.prepare('DELETE FROM lessons WHERE id = ?')

function parsePositiveInt(value) {
    const num = Number(value)
    return Number.isInteger(num) && num > 0 ? num : null
}

function validateRating(value) {
    const rating = Number(value)
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return null
    }
    return rating
}

router.get("/", (req, res) => {
    const course_id = parsePositiveInt(req.query.course_id)
    if (!course_id) {
        return res.status(400).json({ error: "Параметр course_id должен быть положительным целым числом" })
    }

    if (!selectCourse.get(course_id)) {
        return res.status(404).json({ error: `Курс ${course_id} не найден` })
    }

    res.json(selectAllByCourse.all(course_id))
})

router.post("/", (req, res) => {
    const course_id = parsePositiveInt(req.body?.course_id)
    if (!course_id) {
        return res.status(400).json({ error: "course_id должен быть целым положительным числом" })
    }

    const title = String(req.body?.title ?? "").trim()
    if (!title) {
        return res.status(400).json({ error: "title обязателен" })
    }

    if (!selectCourse.get(course_id)) {
        return res.status(404).json({ error: `Курс ${course_id} не найден` })
    }

    const rating = validateRating(req.body?.rating)
    if (rating === null) {
        return res.status(400).json({ error: "rating должно быть целым числом от 1 до 5" })
    }

    const result = insertLesson.run(course_id, title, rating)
    res.status(201).json(selectById.get(result.lastInsertRowid))
})

router.get("/:id", (req, res) => {
    const id = parsePositiveInt(req.params.id)
    if (!id) {
        return res.status(400).json({ error: "id должно быть целым положительным числом" })
    }

    const lesson = selectById.get(id)
    if (!lesson) {
        return res.status(404).json({ error: `Урок ${id} не найден` })
    }

    res.json(lesson)
})

router.patch("/:id", (req, res) => {
    const id = parsePositiveInt(req.params.id)
    if (!id) {
        return res.status(400).json({ error: "id должно быть целым положительным числом" })
    }

    const existing = selectById.get(id)
    if (!existing) {
        return res.status(404).json({ error: `Урок ${id} не найден` })
    }

    const title = String(req.body?.title ?? "").trim()
    if (!title) {
        return res.status(400).json({ error: "title обязателен" })
    }

    updateLesson.run(title, id)
    res.json(selectById.get(id))
})

router.delete("/:id", (req, res) => {
    const id = parsePositiveInt(req.params.id)
    if (!id) {
        return res.status(400).json({ error: "id должен быть положительным" })
    }

    const result = deleteLesson.run(id)
    if (result.changes === 0) {
        return res.status(404).json({ error: `Урок ${id} не найден` })
    }

    res.status(204).end()
})

module.exports = router