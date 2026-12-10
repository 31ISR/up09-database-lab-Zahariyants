const express = require("express")
const db = require("../db")

const router = express.Router()

const selectAll = db.prepare('SELECT id, title, created_at FROM courses ORDER BY id')
const selectById = db.prepare('SELECT id, title, created_at FROM courses WHERE id = ?')

const insertCourse = db.prepare('INSERT INTO courses (title) VALUES (?)')
const updateCourse = db.prepare('UPDATE courses SET title = ? WHERE id = ?')
const deleteCourse = db.prepare('DELETE FROM courses WHERE id = ?')

router.get("/", (req, res) => {
    res.json(selectAll.all())
})

router.post("/", (req, res) => {
    const title = String(req.body?.title ?? "").trim()
    if (!title) {
        return res.status(400).json({ error: "title обязателен!" })
    }

    const result = insertCourse.run(title)
    const course = selectById.get(result.lastInsertRowid)

    res.status(201).json(course)
})

router.get("/:id", (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "id должно быть целым положительным числом" })
    }

    const course = selectById.get(id)
    if (!course) {
        return res.status(404).json({error: "Проект не найден"})
    }

    res.json(course)
})

router.delete("/:id", (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "id должен быть положительным" })
    }

    const result = deleteCourse.run(id)
    if (result.changes === 0) {
        return res.status(404).json({ error: `Курс ${id} не найден` })
    }

    res.status(204).end()
})

module.exports = router