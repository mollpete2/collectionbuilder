const express = require('express');
const path = require('path');
const router = express.Router();
const bodyParser = require('body-parser');
const servCollSects = require('../services/collections_sections_services');
const servSections = require('../services/sections_services');
const servSectionsTexts = require('../services/sections_texts_services');
const servSprachen = require('../services/sprachen_services');
const servTexts = require('../services/texts_services');
const servBibles = require('../services/bibles_services');
const servQuotes = require('../services/quotes_services');
const servMessages = require('../services/messages_services');
const servSermons = require('../services/sermons_services');
const generals = require('../services/generals');
const apibible = {provider: 'API.Bible',key: 'ec37d0605dcd5f634b36eaacbfa769b4'};
var multer = require('multer');
var upload = multer();
var app = express();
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
// display Sections Texts
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/displaysectiontexts/:coll?/:section?/:sequence?/:lang?', async function(req, res, next) {
  // Prüfungen übergebene Daten vorhanden
  let p_collid = req.params.coll;
  let p_sectid = req.params.section;
  let p_sequence = req.params.sequence;
  let p_lang = req.params.lang;
  let spras = 1;
  if (p_lang === 'de' || p_lang === 'DE' || p_lang === 'De' || p_lang === 'dE') {
      spras = 2;
  }
  try {
    // Collection Sections einlesen, dabei Texte als Unterarray
    let collsect = await servCollSects.getDataOfCollectionsSectionsId(p_collid,p_sectid,p_sequence);
    // Abbruch, wenn keine Texte gefunden
    if (collsect.rc === 8){
      res.send('No data found in DB collections_sections for ' + p_collid + '/' + p_sectid);
    }
    // // Auswahllisten für Selectionsfelder aufbauen    
    let selcollections = await servCollections.getAllCollections();
    let autoren = await servAuthors.getAllAuthors();
    let selopts = await servSectionsTexts.getSelOptionsSectionsTexts(p_sectid,spras);
    let selsectionsF4 =  await servSections.getSectionsAll();
    let languages = selopts.languages;
    let secttypes = selopts.secttypes;
    let selquotes = selopts.selquotes;
    let css = selopts.css;
    // Formular aufrufen mit Daten
    res.render('../views/pages/collectionsection', {mode: 'update', 
                                                    collsect: collsect, 
                                                    selcoll: selcollections, 
                                                    selauthors: autoren, 
                                                    selspras: languages, 
                                                    sectypes: secttypes, 
                                                    selquotes: selquotes,
                                                    css: css,
                                                    selsections: selsectionsF4.data  
                                                  });

  } catch (err) {
    console.error(`Error while getting collection section `, err.message);
    next(err);
  }


});
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Zitat für section text Anlage
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/getshoutlinkforsection', multer().none(), async function(req,res)  {
  // Deklarationen
  let result = {};
  result.rc = 0;
  result.messages = [];
  let message = {};
  let newquote = {};
  let sermon;
  let spras = 1;
  let linkorig = req.body.link;
  let messagequote;
  
  /////////////////////////////////////////////////////////////////////////////////////////////////
  // Formularprüfungen
  /////////////////////////////////////////////////////////////////////////////////////////////////
  // Prüfung Link übergeben? 
  if (req.body.link === '' || typeof req.body.link == 'undefined') { 
    return res.send("Keinen Link empfangen....")
  }
  // Link prüfen und sermon und paragraph ermitteln
  let linkdata = await servQuotes.checkShoutLink(linkorig);
  if (linkdata.rc === 8){
    return res.send(linkdata.messages[0]);
  }
  /////////////////////////////////////////////////////////////////////////////////////////////////
  // Verarbeitung 
  /////////////////////////////////////////////////////////////////////////////////////////////////
  try {
    // sermonid, quotenr, quotetext aus dbdata messages und paragraphs holen   
    messagequote = await servMessages.getMessageParagraph(linkdata.sermonslug,linkdata.paragraph);
    if (messagequote === false){ 
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = "Kein Zitat in Datenbank gefunden für Suchkriterien: Sermonslug: "+ linkdata.sermonslug + " und Paragraph: " + linkdata.paragraph;
      result.messages.push(message); 
      message = {};
      return res.json(result);
    }
    // Vorbelegungen Text 
    // Sermon aus dbcollection einlesen
    sermon = await servSermons.getSermonData( messagequote.sermonid,spras);
    let header = await servSermons.buildQuoteTextHeader(sermon);
    let header_style = 'quoteheader text50 opa7';
    let type_style = 'quote grid_area_quote r-fit-text';
    let formdata = await servSectionsTexts.setTextFromQuote(spras,messagequote, linkdata,header,header_style,type_style);
    formdata.rc = 0;
    return res.json(formdata);
  } catch (err) {
    console.error(`Error while getting collection sections `, err);
  }
});
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// bereitet übergebene Header Felder zur Anlage auf dem Screen vor
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/getheaderforsection', multer().none(), async function(req,res,next)  {
    // Deklarationen
    let data = {};
    data.rc = 0;
    data.messages = [];
    let message = {};
    let spras = 1;
    try {
        // Formdaten einlesen
        let formdata = req.body;
        // Verprobung Formdaten
        if (!(formdata.header !== '' && formdata.header )){
            data.rc = 8;
            message.rc = 8;
            message.type = 'error';
            message.text = 'Keine korrekten Daten übergeben: Kommentar = ' + formdata.header ;
            data.messages.push(message);
        return res.json(data);
        }
        // neue Text Id
        let newTextId = await servTexts.getNewTextId();
        // Formularfelder vorbereiten
        let fields = await servTexts.prepareFormDataFromHeader(newTextId,formdata);
        fields.rc = 0;
        return res.json(fields);

    } catch (err) {
        data.rc = 8;
        message.rc = 8;
        message.type = 'error'; 
        message.text = err.message.concat(" / ", err.stack);
        data.messages.push(message);
        return res.json(data);
    } 
  
 
});
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Bible API Interface: Aufruf über fetchAPI, enthält Formulardaten
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/getbibleverseforsection', multer().none(), async function(req, res, next) {
    // Initialisierungen
    let rcresult = {};
    let rcverse = {};
    // get Form Values
    console.log(JSON.stringify(req.body));
    let data = {};
    data.rc = 8;
    // Formdaten prüfen
    let datacheck = await servBibles.checkFormData(req.body,apibible.provider);
    if (!datacheck.rc === 0) {
       rcresult.rc = datacheck.rc;
       rcresult.message = datacheck.messages;
       res.json(rcresult);
    }
    try {
        // Bibelvers von API holen
        rcverse = await servBibles.getBibleVerse(apibible.key,req.body.bibles,req.body.books,req.body.chapters,req.body.versefr,req.body.verseto);
    } catch (error) {
        res.json(error);
    }
     if (rcverse.rc === 0){
        console.log(rcverse);
        let type = 7;
        let type_style = 'bibleverse bibleframe r-fit-text';
        let authorid = 7;
        let slug = rcverse.reference;
        let bibleobject = {};
        bibleobject.bibleid = req.body.bibles;
        bibleobject.bookid = req.body.books;
        bibleobject.chapter = req.body.chapters;
        bibleobject.versefr = req.body.versefr;
        bibleobject.verseto = req.body.verseto;
        let biblecodesecond = JSON.stringify(bibleobject);
        let biblecode = '{"bibleid": "' + req.body.bibles + '","bookid": "' + req.body.books + '","chapter": "' + req.body.chapters + '","versefr": "' + req.body.versefr + '","verseto": "' + req.body.verseto + '","API-Provider": "' + apibible.provider + '"}';
        
        let rcdata = await servSectionsTexts.setTextFromBible(rcverse.reference,rcverse.verse,bibleobject,type_style,req.body.spras);
        rcdata.rc = 0;
        return res.json(rcdata);
     }

});
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// bereitet neutralen Text zur Anlage auf dem Screen vor
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/getemptytextforsection', multer().none(), async function(req,res,next)  {
    // Deklarationen
    let data = {};
    data.rc = 0;
    data.messages = [];
    let message = {};
    let spras = 1;
    try {
      // Formdaten einlesen (nur sectionsid)
      let formdata = req.body;
      // Verprobung Formdaten
      if (!(formdata.sectionsid !== '' && formdata.sectionsid )){
          data.rc = 8;
          message.rc = 8;
          message.type = 'error';
          message.text = 'Keine korrekten Daten übergeben: Kommentar = ' + formdata.sectionsid ;
          data.messages.push(message);
      return res.json(data);
      }
      // neue Text Id
      let newTextId = await servTexts.getNewTextId();
      let section = await servSections.getSectionsForId(formdata.sectionsid);
      
      // Formularfelder vorbereiten
      let fields = await servTexts.prepareFormDataNeutralText(newTextId,section[0]);
      fields.rc = 0;
      return res.json(fields);

    } catch (err) {
        data.rc = 8;
        message.rc = 8;
        message.type = 'error'; 
        message.text = err.message.concat(" / ", err.stack);
        data.messages.push(message);
        return res.json(data);
    } 
});
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// bereitet übergebene Comment Felder zur Anlage auf dem Screen vor
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/getcommentforsection', multer().none(), async function(req,res,next)  {
    // Deklarationen
    let data = {};
    data.rc = 0;
    data.messages = [];
    let message = {};
    let spras = 1;
    try {
        // Formdaten einlesen
        let formdata = req.body;
        // Verprobung Formdaten
        if (!(formdata.comment !== '' && formdata.comment )){
            data.rc = 8;
            message.rc = 8;
            message.type = 'error';
            message.text = 'Keine korrekten Daten übergeben: Kommentar = ' + formdata.comment ;
            data.messages.push(message);
        return res.json(data);
        }
        // neue Text Id
        let newTextId = await servTexts.getNewTextId();
        // Formularfelder vorbereiten
        let fields = await servTexts.prepareFormDataFromComment(newTextId,formdata);
        fields.rc = 0;
        return res.json(fields);

    } catch (err) {
        data.rc = 8;
        message.rc = 8;
        message.type = 'error'; 
        message.text = err.message.concat(" / ", err.stack);
        data.messages.push(message);
        return res.json(data);
    } 
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// get select options for section texts via AJAX
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/seloptsecttext/:sectionsid/:spras',  async function(req, res, next) {
  let spras = req.params.spras;
  let sectionsid = req.params.sectionsid;
  let selopts = await servSectionsTexts.getSelOptionsSectionsTexts(sectionsid,spras);
  selopts.sequence = await servSectionsTexts.getNewSequenceFromSectionsTexts(sectionsid);
  return res.json(selopts);
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt die Zielsprachen, in die übersetzt werden kann
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/getSprasForSectionTextTranslation/:textid/:textspras',  async function(req, res, next) {
  let textid = req.params.textid;
  
  let zielsprachen = await servSectionsTexts.getSprasForSectionTextTranslation(textid);
  
  res.json(zielsprachen);
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt alle zugelassenen Sprachen (derzeit: fra/eng/spa/deu)
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/getSprasForSectionText',  async function(req, res, next) {
  let result = {};
  result.sprachen = [];
  result.rc = 1;
  result.messages = [];
  result.sprachen = await servSprachen.getAllSprachen();
  if (result.sprachen.length > 0){
    result.rc = 0;
  }
  res.json(result);
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// create neuen Sectiontext from Translation Request
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createNewSectionTextFromTranslation', multer().none(), async function(req, res, next) {
  // Definitions
  let result = {};
  result.messages = [];
  let message = {};
  result.rc = 8;
  // Formulardaten einlesen
  let requestdata = req.body;
  if (!requestdata || Object.keys(requestdata).length === 0 ){
     message.text = "Formular wurde nicht richtig ausgefüllt";
     message.rc = 8;
     message.type = "error";
     result.messages.push(message);
     message = {};
     return res.json(result);
  }
  // get the original text
  let resulttextorig = await servTexts.getTextsForIdSpras(requestdata.textid,requestdata.sprasfr);
  if (!resulttextorig.rc === 0){
    result.messages = resulttextorig.messages;
    result.rc = 8;
    return res.json(result);
  }
  // kann nur ein Satz sein, in Variable extrahieren
  let textorig = resulttextorig.data[0];
  let transresult = {};
  transresult.rc = 8;
  transresult.messages = [];
  // je nach Type unterschiedliche Methoden aufrufen
  if (textorig.type === 1){
    // Quote translaten
    transresult = await servQuotes.translateQuote(textorig,requestdata.sprasto,requestdata.sprasfr);
  } else if (textorig.type === 7){
    // Bibelvers translaten
    transresult = await servBibles.translateBible(apibible.key,textorig,requestdata.sprasto,requestdata.sprasfr,requestdata.bibleversion);
  } else {
    // alle anderen Typen
  }



  //let formdata = await servSectionsTexts.getFormData(req.body);
  // // zuerst Verbuchung texts
  // let rcupdtext = await servTexts.createText(formdata);
  // if (rcupdtext.changes === 1){
  //   result.rc = 0;
  //   message.rc = 0;
  //   message.type = 'success';
  //   message.text = 'Datensatz in Tabelle texts angelegt: ' + formdata.id + '/' + formdata.spras;
  //   result.messages.push(message);
  //   message = {};
  //   // Verbuchung sections_texts
  //   let rcupdsecttext = await servSectionsTexts.createSectionText(formdata);
  //   if (rcupdsecttext.changes === 1){
  //     result.rc = 0;
  //     message.rc = 0;
  //     message.type = 'success';
  //     message.text = 'Datensatz in Tabelle sections_texts angelegt: ' + formdata.sectionsid + '/' + formdata.id + '/' + formdata.sequence;
  //     result.messages.push(message);
  //   } else {
  //     result.rc = 8;
  //     message.rc = 8;
  //     message.type = 'error';
  //     message.text = 'Anlage Datensatz in Tabelle sections_texts fehlgeschlagen: ' + formdata.sectionsid + '/' + formdata.id + '/' + formdata.sequence;
  //     result.messages.push(message);
  //   }
  // } else {
  //   result.rc = 8;
  //   message.rc = 8;
  //   message.type = 'error';
  //   message.text = 'Anlage Datensatz in Tabelle texts fehlgeschlagen: ' + formdata.textsid + '/' + formdata.spras ;
  //   result.messages.push(message);
  //   message = {};
  // }
  
  // Rückgabe
  res.json(transresult);
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// create/save neuen Sectiontext
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createsectiontext', multer().none(), async function(req, res, next) {
  // Definitions
  let result = {};
  result.messages = [];
  let message = {};
  result.rc = 8;
  // Formulardaten einlesen
  let formdata = await servSectionsTexts.getFormData(req.body);
  // zuerst Verbuchung texts
  let rcupdtext = await servTexts.createText(formdata);
  if (rcupdtext.changes === 1){
    result.rc = 0;
    message.rc = 0;
    message.type = 'success';
    message.text = 'Datensatz in Tabelle texts angelegt: ' + formdata.id + '/' + formdata.spras;
    result.messages.push(message);
    message = {};
    // Verbuchung sections_texts
    // TODO: zuerst prüfen, ob Satz schon besteht (z.B. bei Anlage von Translations)
    let secttextexistondb = await servSectionsTexts.checkSectionTextExist(formdata);
    if (secttextexistondb.length >0){
      result.rc = 0;
      message.rc = 0;
      message.type = 'info';
      message.text = 'Datensatz in Tabelle sections_texts existiert bereits: ' + formdata.sectionsid + '/' + formdata.id + '/' + formdata.sequence;
      result.messages.push(message);
    } else {
      let rcupdsecttext = await servSectionsTexts.createSectionText(formdata);
      if (rcupdsecttext.changes === 1){
        result.rc = 0;
        message.rc = 0;
        message.type = 'success';
        message.text = 'Datensatz in Tabelle sections_texts angelegt: ' + formdata.sectionsid + '/' + formdata.id + '/' + formdata.sequence;
        result.messages.push(message);
      } else {
        result.rc = 8;
        message.rc = 8;
        message.type = 'error';
        message.text = 'Anlage Datensatz in Tabelle sections_texts fehlgeschlagen: ' + formdata.sectionsid + '/' + formdata.id + '/' + formdata.sequence;
        result.messages.push(message);
      }
    }
  } else {
    result.rc = 8;
    message.rc = 8;
    message.type = 'error';
    message.text = 'Anlage Datensatz in Tabelle texts fehlgeschlagen: ' + formdata.textsid + '/' + formdata.spras ;
    result.messages.push(message);
    message = {};
  }
  
  // Rückgabe
  res.json(result);
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// update/save Sectiontext
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/updatesectiontext', multer().none(), async function(req, res, next) {
  // Definitions
  let result = {};
  result.messages = [];
  let message = {};
  result.rc = 8;
  // Formulardaten einlesen
  let formdata = await servSectionsTexts.getFormData(req.body);
  // Verbuchung sections_texts
  let rcupdsecttext = await servSectionsTexts.updateSectionText(formdata);
  if (rcupdsecttext.changes === 1){
    result.rc = 0;
    message.rc = 0;
    message.type = 'success';
    message.text = 'Datensatz in Tabelle sections_texts geändert: ' + formdata.sectionsid + '/' + formdata.id + '/' + formdata.sequence;
    result.messages.push(message);
    message = {};
  } else {
    result.rc = 8;
    message.rc = 8;
    message.type = 'error';
    message.text = 'Änderung Datensatz in Tabelle sections_texts fehlgeschlagen: ' + formdata.sectionsid + '/' + formdata.sequence +  '/' + formdata.id ;
    result.messages.push(message);
    message = {};
  }
  // Rückgabe
  res.json(result);
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// delete Sectiontext
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/deletesectiontext', async function(req, res, next) {
  // Definitions
  let result = {};
  result.messages = [];
  let message = {};
  result.rc = 8;
  // Verbuchung collections_section
  let rcdeletesecttext = await servSectionsTexts.deleteSectionText(req.body);
  if (rcdeletesecttext.changes > 0){
    result.rc = 0;
    message.rc = 0;
    message.type = 'success';
    message.text = 'Datensatz in Tabelle sections_texts gelöscht: ' + req.body.sectionsid + '/' + req.body.textsid ;
    result.messages.push(message);
    message = {};
    // Löschen evtl. vorhandener Texte
    let rcdeltexts = await servTexts.deleteTextsForId(req.body.textsid);
    if (rcdeltexts.changes > 0){
      message.rc = 0;
      message.type = 'success';
      message.text = 'Löschungen in Tabelle texts: ' + req.body.textsid ;
      result.messages.push(message);
      message = {};
    }
  } else {
    result.rc = 8;
    message.rc = 8;
    message.type = 'error';
    message.text = 'Löschung Datensatz in Tabelle sections_texts fehlgeschlagen: ' + req.body.sectionsid + '/' + req.body.textsid ;
    result.messages.push(message);
  }
  // Rückgabe
  res.json(result);
});
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Übersetzung eines Section Text in Zielsprache
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/translatesectiontext/', multer().none(), async function(req, res, next) {
  // Initialisierungen
  let result = {};
  result.rc = 8;
  result.messages = [];
  let message = {};
  // Formulardaten einlesen
  let formdata = req.body;
  let translatedform = await servSectionsTexts.translateSectionText(formdata,0);
  result.rc = translatedform.rc;
  result.translatedtext = translatedform.newtext;
  result.messages = translatedform.messages;
  res.json(result);
});
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // Verbuchung re-assign Sectiontext
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.post('/assignsectiontext', multer().none(), async function(req, res, next) {
//   console.log(JSON.stringify(req.body));
//   let data = {};
//   data.rc = 8;
//   // Verbuchung collections_section
//   let rcupdsecttext = await sectiontexts.assignSectText(req.body);
  
//   // Rückgabe
//   console.log(rcupdsecttext);
//   res.json(rcupdsecttext);
// });
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// get sections_texts per sections Id (collsectionid) via AJAX
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/getsectionstextspercollsectionid/:collsectionid',  async function(req, res, next) {
  let collsectionid = req.params.collsectionid;
  let resultsectionstexts = await servSectionsTexts.getAllTextsForId(collsectionid);
  res.json(resultsectionstexts);
});



////////////////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = router;
