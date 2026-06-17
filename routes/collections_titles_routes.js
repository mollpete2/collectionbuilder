const express = require('express');
var app = express();
const path = require('path');
const router = express.Router();
const bodyParser = require('body-parser');
const servProtocol = require('../services/protocol_services');
const servCustomizing = require('../services/customizing_services');
const servCollections = require('../services/collections_services');

const server = require('http').createServer(app);
const io = require('socket.io')(server, {
  cors: {
    origin: ["*"],
  },
});

const servAuthors = require('../services/authors_services');
const servSprachen = require('../services/sprachen_services');
const servCollTitles = require('../services/collections_titles_services');

const fs = require("fs");

var multer = require('multer');
const { pathToFileURL } = require('url');
var upload = multer();

// set the view engine to ejs
app.set('view engine', 'ejs');
// Pfad auf Public setzen
app.use(express.static(path.join(__dirname, 'public')));
// Body Parser
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
// for parsing multipart/form-data
app.use(upload.array()); 


///////////////////////////////////////////////////////////////////////////////////////////////////////////
// delete collections_title
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/deletetitle', async function(req, res, next) {
  console.log(JSON.stringify(req.body));
  // Verbuchung collections_section
  let rcdeletetitle = await servCollTitles.deleteCollectionTitle(req.body);
  // Rückgabe
  console.log(rcdeletetitle);
  res.json(rcdeletetitle);
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// create collections_title
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createtitle',multer().none(), async function(req, res, next) {
  console.log(JSON.stringify(req.body));
  // Verbuchung collections_section
  let rccreatetitle = await servCollTitles.createCollectionTitle(req.body);
  // Rückgabe
  console.log(rccreatetitle);
  res.json(rccreatetitle);
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// update collections_title
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/updatetitle',multer().none(),  async function(req, res, next) {
  console.log(JSON.stringify(req.body));
  // Verbuchung collections_section
  let rcupdatetitle = await servCollTitles.updateCollectionTitle(req.body);
  // Rückgabe
  console.log(rcupdatetitle);
  res.json(rcupdatetitle);
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt die möglichen Sprachen für Titel zur CollectionId
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/getSprasForCollectionTitle/:collid',  multer().none(), async function(req, res, next) {
  
  let collid = req.params.collid;
  
  let zielsprachen = await servCollTitles.getSprasForCollectionTitleForCollection(collid);
  
  res.json(zielsprachen);
});

////////////////////////////////////////////////////////////////////////////////////////////////////////////

////////////////////////////////////////////////////////////////////////////////////////////////////////////

module.exports = router;