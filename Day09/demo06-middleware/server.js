const express = require('express')
const app = express()

app.use((req, res, next) => {
    console.log("MW1: pre-processing...", req.url)
    next()
    console.log("MW1: post-processing...")
})


app.use((req, res, next) => {
    console.log("MW2: pre-processing...")
    next()
    console.log("MW2: post-processing...")
})

app.use((req, res, next) => {
    console.log("MW3: pre-processing...")
    next()
    console.log("MW3: post-processing...")
})

app.get("/", (req, res) => {
    res.send("Hello, Express!")
})

app.get("/test", (req, res) => {
    throw new Error("Some error occurred.")
})

// simplified exception handling "post-processing" middleware
//  - will be executed only if exception occurrs in any route
//  - register it at the end - after all routes
app.use((err, req, res, next) => {
    console.log("ERROR:", err)
    res.json({status: "error", "message": err.message})
})

app.listen(5000, (err) => {
    console.log("server started at port 5000.")
})
