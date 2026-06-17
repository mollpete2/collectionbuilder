const express = require('express');
const path = require('path');
const router = express.Router();
const bodyParser = require('body-parser');
const servCollSects = require('../services/collections_sections_services');
const servSections = require('../services/sections_services');
const servSectionsTexts = require('../services/sections_texts_services');
const generals = require('../services/generals');
const servTexts =  require('../services/texts_services');
const servQuotes = require('../services/quotes_services');
const servSermons = require('../services/sermons_services');
const servBibles = require('../services/bibles_services');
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
// Display Texts List 
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/listtexts', async function(req, res, next) {
  // Definitions
  let messages = [];
  let message = {};
  
  let texts = await servTexts.getTextsAll(2);

  res.render('../views/pages/listtexts', { texts: texts.data, mess: texts.messages });
});
//////////////////////////////////////////////////////////////////////////////////////////////////////////
// display text
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/displaytext/:id', async function(req, res, next) {
  // Prüfungen übergebene Daten vorhanden
  let p_textid = req.params.id;
  let spras = 1; // TODO: nur für selopts sections_texts: prüfen
  let section = {};
  // program flow
  try {
    // Texte einlesen
    let texts = await servTexts.getTextsForId(p_textid);
    // Abbruch, wenn keine Texte gefunden
    if (texts.rc === 8){
      res.send('No data found in DB texts for ' + p_textid);
    }
    // // Auswahllisten für Selectionsfelder aufbauen    
    let selopts = await servTexts.getSelOptionsTexts();
    let languages = selopts.languages;
    let css = selopts.css;
    let texttypes = selopts.sectypes;
    
    // Formular aufrufen mit Daten
    res.render('../views/pages/textform', {mode: 'update', 
                                           texts: texts, 
                                           selspras: languages, 
                                           seltypes: texttypes,
                                           selcss: css,
                                           mess: texts.messages,
                                           textid: p_textid
                                        });
    

  } catch (err) {
    console.error(`Error while getting texts `, err.message);
    next(err);
  }
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// get select options for texts via AJAX
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/selopttext/:spras',  async function(req, res, next) {
  let spras = req.params.spras;
  let selopts = await servTexts.getSelOptionsTexts(spras);
  res.json(selopts);
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// update/save text
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/updatetext', multer().none(), async function(req, res, next) {
  // Definitions
  let result = {};
  result.messages = [];
  let message = {};
  result.rc = 8;
  // Formulardaten einlesen
  let formdata = await servTexts.getFormData(req.body);
  // Verbuchung texts
  let rcupdtext = await servTexts.updateText(formdata);
  result.messages.push(rcupdtext.message);
  result.rc = rcupdtext.rc;
  // Rückgabe
  res.json(result);
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// update/save text
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createTextFromTranslation', multer().none(), async function(req, res, next) {
  // Definitions
  let result = {};
  result.messages = [];
  let message = {};
  result.rc = 8;
  // Formulardaten einlesen
  let reqdata = req.body;
  let formdata = await servTexts.getFormData(req.body);
  // Übersetzung texts
  let rctranstext = await servTexts.translateText(formdata,reqdata);
  // bei Fehler Ausstieg
  if (rctranstext.rc !== 0){
    result.messages = result.messages.concat(rctranstext.messages);
    result.rc = 8;
    message.rc = 8;
    message.type = 'error';
    message.text = 'Anlage Datensatz in Tabelle texts fehlgeschlagen: ' + reqdata.id + '/' + reqdata.sprasto;
    result.messages.push(message);
    message = {};
    return res.json(result);
  } 

  result.rc = 0;
  message.rc = 0;
  message.type = 'success';
  message.text = 'Datensatz in Tabelle texts angelegt: ' + rctranstext.newtext.id + '/' + rctranstext.newtext.spras;
  result.messages.push(message);
  message = {};
  // Auf DB anlegen rctranstext.newtext
  let rccreatetext = await servTexts.createText(rctranstext.newtext);
  // Rückgabe
  result.texttoopen = rctranstext.newtext.id;
  result.sprastoopen = rctranstext.newtext.spras;
  res.json(result);
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// create text from shoutlink via Fetch Request
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createTextFromShoutlink', multer().none(), async function(req, res, next) {
  // Definitions
  let data = {};
  data.messages = [];
  let message = {};
  
  
  try {
    // Formdaten einlesen
    let formdata = req.body;
    // Verprobung der übergebenen Formdaten
    if (!(formdata.link !== '' && formdata.link)){
      message.rc = 8;
      message.type = 'error';
      message.text = 'Keine Daten übergeben: Link = ' + formdata.link ;
      data.messages.push(message);
      return res.json(data);
    }
    // Link prüfen und sermon und paragraph ermitteln
    let linkdata = await servQuotes.checkShoutLink(formdata.link);
    if (linkdata.rc !== 0){
      data.messages = data.messages.concat(linkdata.messages);
      return res.json(data);
    }
    // Ziel Sprache übernehmen
    linkdata.zielspras =  formdata.spras;
    // text aus shoutlink anlegen
    let textdata = await servTexts.m_createTextFromShoutlink(linkdata);
    data.rc = textdata.createquotetext.rc;
    data.messages = data.messages.concat(textdata.messages);
    if (data.rc !== 0){
      return res.json(data);
    }
    // sections_texts anlegen
    let rc_secttext = await servSectionsTexts.m_createSectionsTexts(formdata.sectid,textdata.createquotetext.data)
    //res.redirect(formdata.reroute);
    if (rc_secttext.changes > 0){
      message.rc = 0;
      message.type = 'success';
      message.text = 'Eintrag in sections_texts erfolgreich';
      data.messages.push(message);
    }
    data.sectiontoopen = formdata.sectid;
    data.texttoopen = formdata.id;
    return res.json(data);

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
// create text from Bibleverse via Fetch Request
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createTextFromBible', multer().none(), async function(req, res, next) {
  // Definitions
  let data = {};
  data.messages = [];
  let message = {};
  // Ablauf
     try {
      // Formdaten einlesen
      let formdata = req.body;
      // Formdaten prüfen
      let datacheck = await servBibles.checkFormData(formdata,apibible.provider);
      if (!(datacheck.rc === 0 )){
        data.rc = 8;
        data.messages = datacheck.messages;
        return res.json(data);
      }
      data.rc = 0;
      // Sections Texts mit Text aus Bibelvers anlegen
      let resulttext = await servTexts.m_createTextFromBibleverse(formdata);
      data.rc = resulttext.rc;
      data.messages = data.messages.concat(resulttext.messages);

      // sections_texts anlegen
      let rc_secttext = await servSectionsTexts.m_createSectionsTexts(formdata.sectid,resulttext.data)

      if (rc_secttext.changes > 0){
      message.rc = 0;
      message.type = 'success';
      message.text = 'Eintrag in sections_texts erfolgreich';
      data.messages.push(message);
      }
      data.sectiontoopen = formdata.sectid;
      data.texttoopen = formdata.id;
      return res.json(data);  
   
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
// create text from header via Fetch Request
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createTextFromHeader', multer().none(), async function(req, res, next) {
  // Definitions
  let data = {};
  data.rc = 0;
  data.messages = [];
  let message = {};
  // Ablauf
     try {
      // Formdaten einlesen
      let formdata = req.body;
      // Verprobung der übergebenen Formdaten
      if (!(formdata.sectid !== '' && formdata.sectid)){
        message.rc = 8;
        message.type = 'error';
        message.text = 'Keine Daten übergeben: Sectionsid ' ;
        data.messages.push(message);
        return res.json(data);
      }
      // Text aus Header anlegen
      let rc_createheadertext = await servTexts.m_createTextFromHeader(formdata);
      data.rc = rc_createheadertext.rc;
      data.messages = data.messages.concat(rc_createheadertext.messages);

      // Anlage sections_texts
      let rc_sectionstexts = await servSectionsTexts.m_createSectionsTexts(formdata.sectid,rc_createheadertext.data) 
      data.messages = data.messages.concat(rc_sectionstexts.messages);
      data.rc = rc_sectionstexts.rc;
      data.sectiontoopen = formdata.sectid;
      data.texttoopen = formdata.id;
      return res.json(data);
   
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
// create comment from header via Fetch Request
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createTextFromComment', multer().none(), async function(req, res, next) {
  // Definitions
  let data = {};
  data.rc = 0;
  data.messages = [];
  let message = {};
  // Ablauf
     try {
      // Formdaten einlesen
      let formdata = req.body;
      // Verprobung der übergebenen Formdaten
      if (!(formdata.sectid !== '' && formdata.sectid)){
        message.rc = 8;
        message.type = 'error';
        message.text = 'Keine Daten übergeben: Sectionsid ' ;
        data.messages.push(message);
        return res.json(data);
      }
     
      // Text aus Header anlegen
      let rc_createcommenttext = await servTexts.m_createTextFromComment(formdata);
      data.rc = rc_createcommenttext.rc;
      data.messages = data.messages.concat(rc_createcommenttext.messages);

      // Anlage sections_texts
      let rc_sectionstexts = await servSectionsTexts.m_createSectionsTexts(formdata.sectid,rc_createcommenttext.data) 
      data.messages = data.messages.concat(rc_sectionstexts.messages);
      data.rc = rc_sectionstexts.rc;
      data.sectiontoopen = formdata.sectid;
      data.texttoopen = formdata.id;
      return res.json(data);
      //res.redirect('/displaycollectionsection/1497/9/40')
   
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
// delete text
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/deletetext', multer().none(), async function(req, res, next) {
  // Definitions
  let result = {};
  result.messages = [];
  let message = {};
  result.rc = 8;
  // Formulardaten einlesen
  let formdata = await servTexts.getFormData(req.body);
  // Verbuchung texts
  let values = {};
  formdata['keyfields'].forEach((wert, schlüssel) => {
    values[schlüssel] = wert;
  });
  let rcupdtext = await servTexts.deleteTextForIdSpras(values);
  if (rcupdtext.changes === 1){
    result.rc = 0;
    message.rc = 0;
    message.type = 'success';
    message.text = 'Datensatz in Tabelle texts gelöscht: ' + values.id + '/' + values.spras;
    result.messages.push(message);
    message = {};
  } else {
    result.rc = 8;
    message.rc = 8;
    message.type = 'error';
    message.text = 'Löschung Datensatz in Tabelle texts fehlgeschlagen: ' + formdata.id + '/' + formdata.spras;
    result.messages.push(message);
    message = {};
  }
  // Rückgabe
  res.json(result);
});

// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // get select options for section texts via AJAX
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.get('/seloptsecttext/:sectionsid/:spras',  async function(req, res, next) {
//   let spras = req.params.spras;
//   let sectionsid = req.params.sectionsid;
//   let selopts = await servSectionsTexts.getSelOptionsSectionsTexts(sectionsid,spras);
//   res.json(selopts);
// });
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // create/save neuen Sectiontext
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.post('/createsectiontext', multer().none(), async function(req, res, next) {
//   // Definitions
//   let result = {};
//   result.messages = [];
//   let message = {};
//   result.rc = 8;
//   // Formulardaten einlesen
//   let formdata = await servSectionsTexts.getFormData(req.body);
//   // Verbuchung sections_texts
//   let rcupdsecttext = await servSectionsTexts.createSectionText(formdata);
//   if (rcupdsecttext.changes === 1){
//     result.rc = 0;
//     message.rc = 0;
//     message.type = 'success';
//     message.text = 'Datensatz in Tabelle sections_texts angelegt: ' + formdata.collsectionid + '/' + formdata.spras + '/' + formdata.counter;
//     result.messages.push(message);
//   } else {
//     result.rc = 8;
//     message.rc = 8;
//     message.type = 'error';
//     message.text = 'Anlage Datensatz in Tabelle sections_texts fehlgeschlagen: ' + formdata.collsectionid + '/' + formdata.spras + '/' + formdata.counter;
//     result.messages.push(message);
//   }
//   // Rückgabe
//   res.json(result);
// });
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // update/save Sectiontext
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.post('/updatesectiontext', multer().none(), async function(req, res, next) {
//   // Definitions
//   let result = {};
//   result.messages = [];
//   let message = {};
//   result.rc = 8;
//   // Formulardaten einlesen
//   let formdata = await servSectionsTexts.getFormData(req.body);
//   // Verbuchung sections_texts
//   let rcupdsecttext = await servSectionsTexts.updateSectionText(formdata);
//   if (rcupdsecttext.changes === 1){
//     result.rc = 0;
//     message.rc = 0;
//     message.type = 'success';
//     message.text = 'Datensatz in Tabelle sections_texts geändert: ' + formdata.collsectionid + '/' + formdata.spras + '/' + formdata.counter;
//     result.messages.push(message);
//   } else {
//     result.rc = 8;
//     message.rc = 8;
//     message.type = 'error';
//     message.text = 'Änderung Datensatz in Tabelle sections_texts fehlgeschlagen: ' + formdata.collsectionid + '/' + formdata.spras + '/' + formdata.counter;
//     result.messages.push(message);
//   }
//   // Rückgabe
//   res.json(result);
// });
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Übersetzung eines Text in Zielsprache
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/translatetext/', multer().none(), async function(req, res, next) {
  // Initialisierungen
  let result = {};
  result.rc = 8;
  result.messages = [];
  let message = {};
  // Formulardaten einlesen
  let formdata = req.body;
  let translatedform = await servTexts.translateText(formdata,0);
  result.rc = translatedform.rc;
  result.translatedtext = translatedform.newtext;
  result.messages = translatedform.messages;
  res.json(result);
});
// // ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // // Verbuchung re-assign Sectiontext
// // ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // router.post('/assignsectiontext', multer().none(), async function(req, res, next) {
// //   console.log(JSON.stringify(req.body));
// //   let data = {};
// //   data.rc = 8;
// //   // Verbuchung collections_section
// //   let rcupdsecttext = await sectiontexts.assignSectText(req.body);
  
// //   // Rückgabe
// //   console.log(rcupdsecttext);
// //   res.json(rcupdsecttext);
// // });
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // get sections_texts per sections Id (collsectionid) via AJAX
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.get('/getsectionstextspercollsectionid/:collsectionid',  async function(req, res, next) {
//   let collsectionid = req.params.collsectionid;
//   let resultsectionstexts = await servSectionsTexts.getAllTextsForId(collsectionid);
//   res.json(resultsectionstexts);
// });

////////////////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = router;
