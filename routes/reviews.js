const express = require('express')
const db = require('../db')

const router = express.Router()

const selectAll = db.prepare('SELECT id, course_id, title, rating, created_at FROM reviews ORDER BY id')
const selectById = db.prepare('SELECT id, course_id, title, rating, created_at FROM reviews WHERE id = ?')
const selectLesson = db.prepare('SELECT id FROM tasks WHERE id = ?')
const insertReview = db.prepare('INSERT INTO reviews (course_id, title, rating) VALUES (?, ?, ?)')
const updateReview = db.prepare('UPDATE reviews SET title = ?, rating = ? WHERE id = ?')
const deleteReview = db.prepare('DELETE FROM reviews WHERE id = ?')

function parsePositiveInt(value) {
    const num = Number(value)
    return Number.isInteger(num) && num > 0 ? num : null
}

router.get("/:id", (req, res) => {
    const course_id = Number(req.params.id)

    const title = String(req.body?.title ?? "").trim()
    if (!title) {
        return res.status(400).json({error: "title обязателен!"})
    }

    const rating = Number(req.body?.rating)
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({error: "rating должно быть целым числом от 1 до 5"})
    }

    res.status(201).json(courses)
})

router.get('/', (req, res) => {
    res.json(selectAll.all())
})

router.post('/', (req, res) => {
    const lesson_id = parsePositiveInt(req.body?.id)
    if (!lesson_id) {
        return res.status(400).json({error: 'Параметр lesson_id должен быть положительным числом'})
    }
    if (!selectLesson.get(lesson_id)) {
        return res.status(404).json({error: `Курс ${lesson_id} не найден`})
    }

    const titleCheck = validateTitle(req.body?.title)
    if (titleCheck.error) {
        return res.status(400).json({error: titleCheck.error})
    }

    const ratingCheck = validateRating(req.body?.rating)
    if (ratingCheck.error) {
        return res.status(400).json({error: ratingCheck.error})
    }

    const lastInsertRowid = insertComment.run(lesson_id, titleCheck.value,ratingCheck.value)
    res.status(201).json(selectById.get(lastInsertRowid))
})

router.get('/:id', (req, res) => {
    const id = parsePositiveInt(req.params.id)
    if (!id) {
        return res.status(400).json({ error: 'Параметр id должен быть положительным целым числом' })
    }

    const review_id = selectById.get(id)
    if (!review_id) {
        return res.status(404).json({ error: `Комментарий ${id} не найден` })
    }
    res.json(review_id)
})

router.patch('/:id', (req, res) => {
    const id = parsePositiveInt(req.params.id)
    if (!id) {
        return res.status(400).json({ error: 'Параметр id должен быть положительным целым числом' })
    }
    const existing = selectById.get(id)
    if (!existing) {
        return res.status(404).json({ error: `Комментарий с id=${id} не найден` })
    }
    const body = req.body ?? {}
    const hasTitle = Object.prototype.hasOwnProperty.call(body, 'title')
    const hasRating = Object.prototype.hasOwnProperty.call(body, 'rating')

    if (!hasTitle && !hasRating) {
        return res.status(400).json({ error: 'Передайте хотя бы одно поле: title или rating' })
    }
    let nextTitle = existing.title
    if (hasTitle) {
        const titleCheck = validateTitle(body.title)
        if (titleCheck.error) {
            return res.status(400).json({ error: titleCheck.error })
        }
        nextTitle = titleCheck.value
    }
    let nextRating = existing.rating
    if (hasRating) {
        const ratingCheck = validateRating(body.rating)
        if (ratingCheck.error) {
            return res.status(400).json({ error: ratingCheck.error })
        }
        nextRating = ratingCheck.value
    }
    updateComment.run(nextTitle, nextRating, id)
    res.json(selectById.get(id))
})

router.delete('/:id', (req, res) => {
    const id = parsePositiveInt(req.params.id)
    if (!id) {
        return res.status(400).json({ error: 'Параметр id должен быть положительным целым числом' })
    }
    const result = deleteComment.run(id)
    if (result.changes === 0) {
        return res.status(404).json({ error: `Комментарий с id=${id} не найден` })
    }
    res.status(204).send()
})

module.exports = router