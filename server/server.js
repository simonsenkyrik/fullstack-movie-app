import express from "express";
import cors from "cors";
import { movies } from "./data.js"; //naimportuji filmy ze souboru

const app = express();
const PORT = 5000;

app.use(cors());

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Movies API běží");
});

app.listen(PORT, () => {
  console.log("Server běží na http://localhost:" + PORT);
});



app.get("/api/movies", (req, res) => {
    let result = movies;
    const { search, limit } = req.query;

    if (search) {
        const searchText = search.toLowerCase();
        result = result.filter(movie =>
        movie.title.toLowerCase().includes(searchText)
      );
    }

    if (limit) {
        const num = parseInt(limit);
        
        if (num > 0) {
            result = result.slice(0, num);
        } 
        
        else {
            return res.status(400).json({
                error: "Limit musí být kladné číslo"
            });
        }
    }

    res.json(result);
});



app.get("/api/movies/:id", (req, res) => {
    const id = Number(req.params.id);
    const findMovie = movies.find(movie => movie.id === id);

    if (!findMovie) {
        return res.status(404).json({
            error: "Film nebo seriál nebyl nalezen"
        });
    }

    res.json(findMovie);
});



let nextID = movies.length + 1;

app.post("/api/movies", (req, res) => {
    const title = req.body.title;
    const type = req.body.type;
    const year = req.body.year;
    
    if (!title || title === "") {
        return res.status(400).json({
            error: "Název filmu/seriálu je povinný"
        });
    }

    const newMovie = {
        id: nextID,
        title: title,
        type: type ? type: "",
        year: year ? Number(year) : null
    };

    nextID++;

    movies.push(newMovie);

    res.status(201).json(newMovie);
});



app.put("/api/movies/:id", (req, res) => {
    const id = Number(req.params.id);
    const putMovie = movies.find(movie => movie.id === id);
    
    if (!putMovie) {
        return res.status(404).json({
            error: "Film nebo seriál nebyl nalezen",
        });
    }

    const title = req.body.title;
    const type = req.body.type;
    const year = req.body.year;

    if (title !== undefined) {
        if (title === "") {
            return res.status(400).json({
                error: "Název filmu/seriálu nemůže být prázdný"
            });
        }
        putMovie.title = title;
    }

    if (type !== undefined) {
        putMovie.type = type;
    }

    if (year !== undefined) {
        putMovie.year = Number(year);
    }

    res.json(putMovie);
});


app.delete("/api/movies/:id", (req, res) => {
    const id = Number(req.params.id);
    const numIndex = movies.findIndex(movie => movie.id === id);

    if (numIndex === -1) {
        return res.status(404).json({
            error: "Film nebo seriál nebyl nalezen",
        });
    }

    movies.splice(numIndex, 1);
    res.status(204).send();

});