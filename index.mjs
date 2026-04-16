import express from "express";
import mysql from "mysql2/promise";
const app = express();
app.set("view engine", "ejs");
app.use(express.static("public"));
//for Express to get values using the POST method
app.use(express.urlencoded({ extended: true }));
//setting up database connection pool, replace values in red
const pool = mysql.createPool({
  host: "qn66usrj1lwdk1cc.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
  user: "b0589239c7nv145h",
  password: "nrh9rqyl16x46m8n",
  database: "qpnkqmddnq4cb6wq",
  connectionLimit: 10,
  waitForConnections: true,
});

async function getHomeData() {
  let authorSql = `
       SELECT authorId, firstName, lastName
       FROM authors
       ORDER BY lastName
   `;
  const [authors] = await pool.query(authorSql);

  let categorySql = `
       SELECT DISTINCT category AS name
       FROM quotes
       ORDER BY category
   `;
  const [categories] = await pool.query(categorySql);

  return { authors, categories };
}

//routes
// app.get('/', (req, res) => {
//    res.render('home.ejs');
// });
app.get("/dbTest", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT CURDATE()");
    res.send(rows);
  } catch (err) {
    console.error("Database error:", err);
    res.status(500).send("Database error!");
  }
}); //dbTest
//
app.get("/", async (req, res) => {
  const { authors, categories } = await getHomeData();
  res.render("home.ejs", {
    authors,
    categories,
    keyword: "",
    keywordError: "",
  });
});

//search by keyword route
app.get("/searchByKeyword", async (req, res) => {
  try {
    let keyword = (req.query.keyword || "").trim();
    if (keyword.length < 3) {
      const { authors, categories } = await getHomeData();
      return res.render("home.ejs", {
        authors,
        categories,
        keyword,
        keywordError: "Keyword must be at least 3 characters.",
      });
    }

    let sql = `SELECT authorId, quote, firstName, lastName FROM quotes NATURAL JOIN authors WHERE quote LIKE ?`;
    let sqlParams = [`%${keyword}%`];
    //never have user input enters in SQL to prevent SQL injection ex:`SELECT quote, firstName, lastName FROM quotes WHERE quote LIKE '%${keyword}%'`
    //how to sanative use ? then add parameter in array as second parameter of query function
    //Natural join is used to combine tables based on common columns, in this case, it combines the quotes and authors tables based on the authorID column, allowing us to retrieve the quote along with the author's first and last name in a single query.
    const [rows] = await pool.query(sql, sqlParams);
    res.render("quotes.ejs", { rows });
  } catch (err) {
    console.error("Database error:", err);
    res.status(500).send("Database error!");
  }
});
//search by author
app.get("/searchByAuthor", async (req, res) => {
  try {
    let authorId = req.query.authorId;
    let authorSql = `SELECT authorId, firstName, lastName FROM authors WHERE authorId = ?`;
    const [authorRows] = await pool.query(authorSql, [authorId]);
    let quoteSql = `SELECT quote FROM quotes WHERE authorId = ?`;
    const [quotes] = await pool.query(quoteSql, [authorId]);

    res.render("authors.ejs", {
      author: authorRows[0],
      selectedAuthorId: authorId,
      quotes,
    });
  } catch (err) {
    console.error("Database error:", err);
    res.status(500).send("Database error!");
  }
});
//search by category
app.get("/searchByCategory", async (req, res) => {
  try {
    let category = req.query.category;

    let sql = `
            SELECT authorId, quote, firstName, lastName
            FROM quotes
            NATURAL JOIN authors
            WHERE category = ?
        `;

    const [rows] = await pool.query(sql, [category]);

    res.render("quotes.ejs", { rows });
  } catch (err) {
    console.error("Database error:", err);
    res.status(500).send("Database error!");
  }
});

//search by likes
app.get("/searchByLikes", async (req, res) => {
  try {
    let minLikes = Number(req.query.minLikes.trim());
    let maxLikes = Number(req.query.maxLikes.trim());

    let sql = `
            SELECT authorId, quote, firstName, lastName, likes
            FROM quotes
            NATURAL JOIN authors
            WHERE likes BETWEEN ? AND ?
        `;

    const [rows] = await pool.query(sql, [minLikes, maxLikes]);

    res.render("likes.ejs", { rows });
  } catch (err) {
    console.error("Database error:", err);
    res.status(500).send("Database error!");
  }
});

app.get("/api/author/:id", async (req, res) => {
  let authorId = req.params.id;
  let sql = `SELECT *
                        FROM authors
                        WHERE authorId = ?`;
  let [rows] = await pool.query(sql, [authorId]);
  res.json(rows);
});

app.listen(4000, () => {
  console.log("Express server running");
});
