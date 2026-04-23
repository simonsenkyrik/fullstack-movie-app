import React, { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    type: "Film",
    year: ""
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Po načtení stránky si aplikace stáhne data z backendu.
  useEffect(() => {
    fetchMovies();
  }, []);

  // Když uživatel píše do hledání, seznam se znovu načte.
  useEffect(() => {
    fetchMovies();
  }, [search]);

  async function fetchMovies() {
    try {
      let url = "http://localhost:5000/api/movies";

      if (search.trim() !== "") {
        url += `?search=${encodeURIComponent(search)}`;
      }

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Nepodařilo se načíst data.");
      }

      const data = await response.json();
      setMovies(data);
      setError("");
    } catch (err) {
      setError("Nepodařilo se spojit s backendem. Zkontroluj, jestli běží server na portu 5000.");
    }
  }

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  // Formulář slouží pro přidání i úpravu filmu.
  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    const currentYear = new Date().getFullYear();
    const year = Number(formData.year);
    
    if (formData.title.trim() === "") {
      setError("Název filmu nebo seriálu je povinný.");
      return;
    }

    if (formData.year.length !== 4) {
      setError("Rok musí mít přesně 4 číslice.");
      return;
    }

    if (year < 1900 || year > currentYear) {
      setError(`Rok musí být mezi 1900 a ${currentYear}.`);
      return;
    }

    const movieData = {
      title: formData.title.trim(),
      type: formData.type,
      year: formData.year ? Number(formData.year) : null
    };

    try {
      if (editingId) {
        const response = await fetch(`http://localhost:5000/api/movies/${editingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(movieData)
        });

        if (!response.ok) {
          throw new Error("Úprava se nepodařila.");
        }

        setMessage("Film byl upraven.");
      } else {
        const response = await fetch("http://localhost:5000/api/movies", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(movieData)
        });

        if (!response.ok) {
          throw new Error("Přidání se nepodařilo.");
        }

        setMessage("Film byl přidán.");
      }

      setFormData({
        title: "",
        type: "Film",
        year: ""
      });
      setEditingId(null);
      fetchMovies();
    } catch (err) {
      setError("Operace se nepodařila. Zkus to znovu.");
    }
  }

  function handleEdit(movie) {
    setFormData({
      title: movie.title,
      type: movie.type,
      year: movie.year || ""
    });

    setEditingId(movie.id);
    setMessage("Upravuješ vybraný záznam.");
    setError("");
  }

  async function handleDelete(id) {
    try {
      const response = await fetch(`http://localhost:5000/api/movies/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Mazání se nepodařilo.");
      }

      setMessage("Film byl smazán.");
      fetchMovies();
    } 
    
    catch (err) {
      setError("Film se nepodařilo smazat.");
    }
  }

  function handleCancelEdit() {
    setEditingId(null);
    setFormData({
      title: "",
      type: "Film",
      year: ""
    });
    setMessage("Úprava byla zrušena.");
    setError("");
  }

  return (
    <div className="app">
      <div className="overlay"></div>

      <div className="container">
        <header className="hero">
          <p className="label">Movie/Serial Library</p>
          <h1>Seznam filmů a seriálů</h1>
          <p className="subtitle">Fullstack aplikace v Reactu a Expressu.</p>
        </header>

        <section className="panel">
          <h2>{editingId ? "Upravit film / seriál" : "Přidat film / seriál"}</h2>
          
<form onSubmit={handleSubmit} className="form">
  <input
    type="text"
    name="title"
    placeholder="Název filmu nebo seriálu"
    value={formData.title}
    onChange={handleChange}
    required
  />

  <select name="type" value={formData.type} onChange={handleChange}>
    <option value="Film">Film</option>
    <option value="Seriál">Seriál</option>
  </select>

  <input
    type="text"
    name="year"
    placeholder="Rok vydání"
    inputMode="numeric"
    pattern="[0-9]*"
    maxLength={4}
    value={formData.year}
    onChange={(e) => {
      const value = e.target.value.replace(/[^0-9]/g, "").slice(0, 4);
      setFormData((prev) => ({
        ...prev,
        year: value
      }));
    }}
    required
  />

  <div className="button-row">
    <button type="submit" className="primary-btn">
      {editingId ? "Uložit změny" : "Přidat"}
    </button>

    {editingId && (
      <button type="button" className="secondary-btn" onClick={handleCancelEdit}>
        Zrušit úpravu
      </button>
    )}
  </div>
</form>

          {message && <p className="message success">{message}</p>}
          {error && <p className="message error">{error}</p>}
        </section>

        <section className="panel">
          <h2>Vyhledávání</h2>
          <input
            type="text"
            placeholder="Hledat podle názvu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </section>

        <section className="panel">
          <h2>Seznam</h2>

          {movies.length === 0 ? (
            <p className="empty">Žádné filmy nebo seriály nebyly nalezeny.</p>
          ) : (
            <div className="movie-list">
              {movies.map((movie) => (
                <div key={movie.id} className="movie-card">
                  <div className="movie-top">
                    <h3>{movie.title}</h3>
                    <span className="badge">{movie.type}</span>
                  </div>

                  <p><strong>Rok:</strong> {movie.year || "Neuvedeno"}</p>

                  <div className="button-row">
                    <button className="primary-btn" onClick={() => handleEdit(movie)}>
                      Upravit
                    </button>
                    <button className="danger-btn" onClick={() => handleDelete(movie.id)}>
                      Smazat
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;