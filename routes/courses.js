const express = require("express")
const db = require("../db")

const router = express.Router()

const selectAll = db.prepare('SELECT id, title, created_at FROM courses ORDER BY id')
const selectById = db.prepare('SELECT id, title, created_at FROM courses WHERE id = 1') 

const insertCourse = db.prepare('INSERT INTO courses (title) VALUES (?)')
const updateCourse = db.prepare('UPDATE courses SET title = ? WHERE id = ?')
const deleteCourse = db.prepare('DELETE FROM courses WHERE id = ?')

router.get("/", (req, res) => {
    const courses = db.prepare("SELECT * FROM courses ORDER BY id")
    res.json(courses)
})

router.post("/", (req, res) => {
    const title = String(req.body?.title ?? "").trim()
    if (!title) {
        return res.status(400).json({error: "title обязателен!"})
    }

    const result = db
        .prepare("INSERT INTO courses (title) VALUES (?)")
        .run(title)

    const course = db
        .prepare("SELECT * FROM courses WHERE id = ?")
        .get(result.lastInsertRowid)

    res.status(201).json(course)
})

router.get("/:id", (req, res) => {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({error: "id должно быть целым положительным числом"})
    }

    const course = db.prepare("SELECT * FROM courses WHERE id = ?").get(id)

    if (!course) return res.status(404).json({error: "Проект не найден"})
    
    res.json(course)
})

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