const express = require('express')
const dotenv = require('dotenv')
dotenv.config()
const booksRouter = require('./books')
const usersRouter = require('./users')

const app = express()
app.use(express.json())
app.use("/books", booksRouter)
app.use("/users", usersRouter)

app.listen(process.env.PORT, (err) => {
    console.log(`Server started at port ${process.env.PORT}`)
})
