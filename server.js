const express = require('express');
const path = require('path');
const app = express();
const collectionsRouter = require("./routes/collections_routes");
const collectionsSectionsRouter = require("./routes/collections_sections_routes");
const sectionsRouter = require("./routes/sections_routes");
const sectionsTextsRouter = require("./routes/sections_texts_routes");
const textsRouter = require("./routes/texts_routes");
// const sectionsRouter = require("./routes/sections_routes")
const shoutLinksRouter = require("./routes/shoutlinks_routes");
const bibleLinksRouter = require("./routes/bible_links");
const collectionstitlesRouter = require("./routes/collections_titles_routes");
// const sitePagesRouter = require("./routes/site_pages");
let mysql2 = require('mysql2');
let ejs = require('ejs');
// set the view engine to ejs
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
// Pfad auf Public setzen
app.use(express.static(path.join(__dirname, 'public')));
// Wenn PDFS_OUTPUT_DIR gesetzt (Electron-Modus), pdfs aus userData ausliefern
if (process.env.PDFS_OUTPUT_DIR) {
  app.use('/pdfs', require('express').static(process.env.PDFS_OUTPUT_DIR));
}
// URLENCODED()
app.use(express.urlencoded({ extended: true }));
// JSON parser
app.use(express.json());


/////////////////////////////////////////////////////////////////////////////
// Middleware für Routen
/////////////////////////////////////////////////////////////////////////////
// Route Collections 
app.use("/", collectionsRouter);
// Route Collections Sectionsconst Database = require('better-sqlite3');
app.use("/", collectionsSectionsRouter);
// Route sections
app.use("/", sectionsRouter);
// Route sections_texts
app.use("/", sectionsTextsRouter);
// Route texts
app.use("/", textsRouter);
// Route shout links
app.use("/", shoutLinksRouter);
// Route bible links
app.use("/", bibleLinksRouter);
// Route Collections Titles
app.use("/", collectionstitlesRouter);

// Route site pages
//app.use("/", sitePagesRouter);
/* Error handler middleware */
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  console.error(err.message, err.stack); 
  res.status(statusCode).json({ message: err.message });
  return;
});

// index page
app.get('/', function(req, res) {
    // use res.render to load up an ejs view file
    res.render('pages/index');
});


// about page
app.get('/about', function(req, res) {
    res.render('pages/about');
});

app.listen(8080);
console.log('8080 is the magic port');



