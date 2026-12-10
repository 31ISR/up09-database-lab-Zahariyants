const express = require('express')
const db = require('../db')

const router = express.Router()

const selectAll = db.prepare('SELECT id, course_id, title, rating, created_at FROM reviews ORDER BY id')
const selectById = db.prepare('SELECT id, course_id, title, rating, created_at FROM reviews WHERE id = ?')
const selectCourse = db.prepare('SELECT id FROM courses WHERE id = ?')

const insertReview = db.prepare('INSERT INTO reviews (course_id, title, rating) VALUES (?, ?, ?)')
const updateReview = db.prepare('UPDATE reviews SET title = ?, rating = ? WHERE id = ?')
const deleteReview = db.prepare('DELETE FROM reviews WHERE id = ?')

function parsePositiveInt(value) {
    const num = Number(value)
    return Number.isInteger(num) && num > 0 ? num : null
}

function validateTitle(value) {
    const title = String(value ?? "").trim()
    if (!title) return { error: "title обязателен!" }
    return { value: title }
}

function validateRating(value) {
    const rating = Number(value)
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return { error: "rating должно быть целым числом от 1 до 5" }
    }
    return { value: rating }
}

router.get('/', (req, res) => {
    res.json(selectAll.all())
})

router.post('/', (req, res) => {
    const course_id = parsePositiveInt(req.body?.course_id)
    if (!course_id) {
        return res.status(400).json({ error: 'Параметр course_id должен быть положительным числом' })
    }
    if (!selectCourse.get(course_id)) {
        return res.status(404).json({ error: `Курс ${course_id} не найден` })
    }

    const titleCheck = validateTitle(req.body?.title)
    if (titleCheck.error) {
        return res.status(400).json({ error: titleCheck.error })
    }

    const ratingCheck = validateRating(req.body?.rating)
    if (ratingCheck.error) {
        return res.status(400).json({ error: ratingCheck.error })
    }

    const result = insertReview.run(course_id, titleCheck.value, ratingCheck.value)
    res.status(201).json(selectById.get(result.lastInsertRowid))
})

router.get('/:id', (req, res) => {
    const id = parsePositiveInt(req.params.id)
    if (!id) {
        return res.status(400).json({ error: 'Параметр id должен быть положительным целым числом' })
    }

    const review = selectById.get(id)
    if (!review) {
        return res.status(404).json({ error: `Комментарий ${id} не найден` })
    }
    res.json(review)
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

    updateReview.run(nextTitle, nextRating, id)
    res.json(selectById.get(id))
})

router.delete('/:id', (req, res) => {
    const id = parsePositiveInt(req.params.id)
    if (!id) {
        return res.status(400).json({ error: 'Параметр id должен быть положительным целым числом' })
    }

    const result = deleteReview.run(id)
    if (result.changes === 0) {
        return res.status(404).json({ error: `Комментарий с id=${id} не найден` })
    }
    res.status(204).send()
})

module.exports = router