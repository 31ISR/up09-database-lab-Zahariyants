const express = require("express")
const db = require("../db")

const router = express.Router()

const selectAll = db.prepare('SELECT id, title, created_at FROM lessons ORDER BY id')
const selectById = db.prepare('SELECT id, title, created_at FROM lessons WHERE id = 1') 

const insertLesson = db.prepare('INSERT INTO lessons (title) VALUES (?)')
const updateLesson = db.prepare('UPDATE lessons SET title = ? WHERE id = ?')
const deleteLesson = db.prepare('DELETE FROM lessons WHERE id = ?')

const selectParent = db.prepare('SELECT id FROM lessons WHERE id = ?')

router.get("/:id", (req, res) => {
    const course_id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({error: "id должно быть целым положительным числом"})
    }

    const parent = selectParent.get(id)
    if (!parent) {
        return res.status(404).json({error: `Курс ${id} не найден`})
    }
})

router.post("/", (req, res) => {
    const course_id = Number(req.body?.id)
    if (!Number.isInteger(course_id) || course_id <= 0) {
        return res.status(400).json({error: "id должно быть целым положительным числом"})
    }

    const title = String(req.body?.title ?? "").trim()
    if (!title) {
        return res.status(400).json({error: "title обязателен"})
    }

    const course = db.prepare("SELECT * FROM course WHERE id = ?").get(course_id)
    if (!course) {
        return res.status(404).json({error: "Проект не найден"})
    }
})

const result = db.prepare("INSERT INTO courses (title, course_id) values (?, ?)").run(title, course_id)

const lessons = db.prepare("INSERT INTO courses (title, course_id)")

    router.delete("/:id", (req, res) => {
        const id = Number(req.params.id)

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({error: "id должен быть положительным"})
        }

    const results = db.prepare("DELETE FROM courses WHERE id = ?").run(id)

    if (results.changes === 0) {
        return res.status(404).json({error: `Курс ${id} не найден`})
    }

    res.status(204).end()
})

module.exports = router