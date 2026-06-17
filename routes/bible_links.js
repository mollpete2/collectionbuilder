const express = require('express');
const router = express.Router();
const path = require('path');
const bodyParser = require('body-parser');
const sprachen = require('../services/sprachen_services');
const bibleservices = require('../services/bibles_services');
const collectionsections = require('../services/collections_sections_services');
const sectiontexts = require('../services/sections_texts_services');
const { getBibleVersions } = require('../services/bibles_services');
const { getBooksToBibleVersion } = require('../services/bibles_services');
const { getBibleVerse } = require('../services/bibles_services');
const apibible = {provider: 'API.Bible',key: 'ec37d0605dcd5f634b36eaacbfa769b4'};
var multer = require('multer');
var upload = multer();
var app = express();
let XMLHttpRequest = require("xmlhttprequest").XMLHttpRequest;
// set the view engine to ejs
app.set('view engine', 'ejs');
// Pfad auf Public setzen
app.use(express.static(path.join(__dirname, 'public')));
// Body Parser
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
// for parsing multipart/form-data
app.use(upload.array()); 

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Bible API Interface: sendet Formular an User Interface um gewünschte Bibelstellen zu holen
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/getbibleverse/:collid', async function(req, res) {
    let collid = req.params.collid;
    let result = await bibleservices.getBibleVersions(apibible.key);
  
    res.render('../views/pages/biblelink', { versions: result.versions, rc: result.rc,collid: collid, error: result.error, message: result.message });

});
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Bible API Interface: Aufruf über fetchAPI, enthält Formulardaten
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createbibleverse', multer().none(), async function(req, res, next) {
    // Initialisierungen
    let rcresult = {};
    let rcverse = {};
    // get Form Values
    console.log(JSON.stringify(req.body));
    let data = {};
    data.rc = 8;
    let followup = req.body.action;
    let rcupdcollsect;
    // Formdaten prüfen
    let datacheck = await bibleservices.checkFormData(req.body,apibible.provider);
    if (!datacheck.rc === 0) {
       rcresult.rc = datacheck.rc;
       rcresult.message = datacheck.messages;
       res.json(rcresult);
    }
    try {
        // Bibelvers von API holen
        rcverse = await getBibleVerse(apibible.key,req.body.bibles,req.body.books,req.body.chapters,req.body.versefr,req.body.verseto);
    } catch (error) {
        res.json(error);
    }
    if (rcverse.rc === 0){
        // Anlage auf der Datenbank
        let collection = req.body.collid;
        let newquote = null;
        let type = 7;
        let type_style = 'bibleverse bibleframe';
        let authorid = 7;
        let slug = rcverse.reference;
        let spras = req.body.spras;
        let bibleobject = {};
        bibleobject.bibleid = req.body.bibles;
        bibleobject.bookid = req.body.books;
        bibleobject.chapter = req.body.chapters;
        bibleobject.versefr = req.body.versefr;
        bibleobject.verseto = req.body.verseto;
        let biblecodesecond = JSON.stringify(bibleobject);
        let biblecode = '{"bibleid": "' + req.body.bibles + '","bookid": "' + req.body.books + '","chapter": "' + req.body.chapters + '","versefr": "' + req.body.versefr + '","verseto": "' + req.body.verseto + '","API-Provider": "' + apibible.provider + '"}';
        let newcollsect = await collectionsections.addCollSect(collection,newquote,type,type_style,authorid,slug);
        // TODO: prüfen, ob angelegt
        let rcdata = await sectiontexts.addSectionsTextsFromBible(newcollsect,spras,rcverse.reference,rcverse.verse,bibleobject,type_style);
        console.log(newcollsect);
        rcresult.rc = 0;
        rcresult.message = 'Collection Section aus Bible API wurde angelegt: ' + newcollsect.collection + '/' + newcollsect.id ;
        rcresult.collection = newcollsect.collection;
        rcresult.newcollsectid = newcollsect.id; 
        return res.json(rcresult);
    }

});

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// wenn im Formular die Bibel gewählt wird, erfolgt der Aufruf, um die Kapitel(Bücher) der gewählten Bibel zu lesen
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/getbiblebooks/:bibleid', multer().none(), async function(req, res, next) {
    // bibleid in Variable ablegen
    let bibleid = req.params.bibleid;
    let result = { rc: 8 };
    if (bibleid){
        let books = await bibleservices.getBooksToBibleVersion(apibible.key,bibleid);
        if (books){
            result.rc = books.rc;
            result.books = books.books;
            result.message = books.message;
        }
    }

     res.json(result);

});
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt die verfügbaren Bibelversionen
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/getbibles', multer().none(), async function(req, res, next) {
    let result = await bibleservices.getBibleVersions(apibible.key);
    res.json(result);
});

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt die verfügbaren Bibelversionen anhnad der übermittelten Sprache (3-stellig)
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/getbiblesforlanguage/:sprache', multer().none(), async function(req, res, next) {
    let sprache = req.params.sprache;
    let result = await bibleservices.getBibleVersionsForLanguage(apibible.key,sprache);
    res.json(result);
});

module.exports = router;