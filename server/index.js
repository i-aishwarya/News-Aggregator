require("dotenv").config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    console.error("❌ ERROR: API_KEY is missing from .env");
    process.exit(1);
}

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

function fetchNews(url, res) {
    axios.get(url)
        .then(response => {
            if (response.data.totalResults > 0) {
                res.status(200).json({
                    success: true,
                    message: "Successfully fetched the data",
                    data: response.data
                });
            } else {
                res.status(200).json({
                    success: true,
                    message: "No more results to show"
                });
            }
        })
        .catch(error => {
            res.status(500).json({
                success: false,
                message: "Failed to fetch data from the API",
                error: error.message
            });
        });
}

app.get("/all-news", (req, res) => {
    const pageSize = parseInt(req.query.pageSize) || 40;
    const page = parseInt(req.query.page) || 1;
    const query = req.query.q || "technology";
    const url = `https://newsapi.org/v2/everything?q=${query}&page=${page}&pageSize=${pageSize}&apiKey=${API_KEY}`;
    fetchNews(url, res);
});

app.get("/top-headlines", (req, res) => {
    const pageSize = parseInt(req.query.pageSize) || 20;
    const page = parseInt(req.query.page) || 1;
    const category = req.query.category || "business";
    const url = `https://newsapi.org/v2/top-headlines?category=${category}&language=en&page=${page}&pageSize=${pageSize}&apiKey=${API_KEY}`;
    fetchNews(url, res);
});

app.get("/country", (req, res) => {
    const pageSize = parseInt(req.query.pageSize) || 20;
    const page = parseInt(req.query.page) || 1;
    const country = req.query.iso || "us";
    const url = `https://newsapi.org/v2/top-headlines?country=${country}&language=en&page=${page}&pageSize=${pageSize}&apiKey=${API_KEY}`;
    fetchNews(url, res);
});

app.get("/search", (req, res) => {
    const query = req.query.q;
    const pageSize = parseInt(req.query.pageSize) || 20;
    const page = parseInt(req.query.page) || 1;
    if (!query) {
        return res.status(400).json({
            success: false,
            message: "Query parameter 'q' is required"
        });
    }
    const url = `https://newsapi.org/v2/everything?q=${query}&page=${page}&pageSize=${pageSize}&language=en&apiKey=${API_KEY}`;
    fetchNews(url, res);
});

app.use(express.static(path.join(__dirname, "../frontend/build")));

app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/build", "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
