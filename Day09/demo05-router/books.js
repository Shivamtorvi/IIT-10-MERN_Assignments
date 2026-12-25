const express = require('express')
const db = require('./db')
const {success, error} = require('./util')

const router = express.Router()

router.get("/", async (req, res) => {
    const sql = "SELECT * FROM books"
    const [rows] = await db.execute(sql)
    res.json(success(rows))
})

router.get("/:bookid", async (req, res) => {
    const sql = "SELECT * FROM books WHERE id=?"
    const [rows] = await db.execute(sql, [req.params.bookid])
    if(rows[0])
        res.json(success(rows[0]))
    else
        res.json(error("Book Not Found"))
})

router.post("/", async (req, res) => {
    const sql = "INSERT INTO books VALUES (?, ?, ?, ?, ?)"
    const {id, name, author, subject, price} = req.body
    const [result] = await db.execute(sql, [id, name, author, subject, price])
    if(result.affectedRows === 1)
        res.json(success({ id: result.insertId, name, author, subject, price}))
    else
        res.json(error("Book Not Saved"))
})

router.put("/:bookid", async (req, res) => {
    const sql = "UPDATE books SET name=?, author=?, subject=?, price=? WHERE id=?"
    const {name, author, subject, price} = req.body
    const [result] = await db.execute(sql, [name, author, subject, price, req.params.bookid])
    res.json(success({count: result.affectedRows}))
})

router.patch("/:bookid/changeprice/:newprice", async (req, res) => {
    const sql = "UPDATE books SET price=? WHERE id=?"
    const [result] = await db.execute(sql, [req.params.newprice, req.params.bookid])
    res.json(success({count: result.affectedRows}))
})

router.delete("/:bookid", async (req, res) => {
    const sql = "DELETE FROM books WHERE id=?"
    const [result] = await db.execute(sql, [req.params.bookid])
    res.json(success({count: result.affectedRows}))
})

module.exports = router
