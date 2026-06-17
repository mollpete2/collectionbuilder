const express = require('express');
const router = express.Router();
const servQuotes = require('../services/quotes_services');
const servSprachen = require('../services/sprachen_services');
const servMessages = require('../services/messages_services');
const servSermons = require('../services/sermons_services');
const servQuotetexts = require('../services/quotetexts_services');
const servSections = require('../services/sections_services');
const servCollsSects = require('../services/collections_sections_services');
const servSectionsTexts = require('../services/sections_texts_services');
// const quotes = require('../services/quotes');

// const collectionsections = require('../services/collection_sections');

var multer = require('multer');
var upload = multer();

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Paragraphen aus der Shoutdatenbank (sermon-id und paragraph), bereitet sie auf und speichert sie in der CollectionDB ab
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/getshoutlink/:collid', async function(req, res) {
  let collid = req.params.collid;
  // Auswahl der Collections über dropdown Inputfield
  res.render('../views/pages/shoutlink', {collid: collid});
});
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Verarbeitet Formular
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/getshoutlink', multer().none(), async function(req,res)  {
  // Deklarationen
  let result = {};
  result.rc = 0;
  result.messages = [];
  let message = {};
  let newquote = {};
  let sermon;
  let newquotetext;
  let spras = 1;
  let linkorig = req.body.link;
  let messagequote;
  let action = req.body.action;
  /////////////////////////////////////////////////////////////////////////////////////////////////
  // Formularprüfungen
  /////////////////////////////////////////////////////////////////////////////////////////////////
  // Prüfung Link übergeben? 
  if (req.body.link === '') { 
    return res.send("Keinen Link empfangen....")
  }
  // Link prüfen und sermon und paragraph ermitteln
  let linkdata = await servQuotes.checkShoutLink(linkorig);
  if (linkdata.rc === 8){
    return res.send(linkdata.messages[0]);
  }
  // Prüfung Collection übergeben?
  if (req.body.collection === '') {
    return res.send("Keine Collection zur Zuordnung des Quotes empfangen....")
  }
  let collection = req.body.collection;
  // Prüfung Sprache übergeben -> Sprache Id ermitteln
  if (req.body.sprache === '') { 
    return res.send("Keine Sprache empfangen....")
  }
  let language = req.body.sprache;
  let sprache = await servSprachen.getSprachenIdfromDescription(language)
  spras = sprache.id;
  if (!spras) {
    return res.send("Keine SprachId aus Tabelle Sprachen für " + language + " ermittelt")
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
    // Prüfung Satz in dbcollections quotes schon vorhanden -> Abbruch
    let rcquoteexist = await servQuotes.quoteExist(messagequote);
    if ( rcquoteexist.question === true) {
      message.rc = 0;
      message.type = 'info';
      message.text = "Satz existiert bereits auf Datenbank Quotes: "+ messagequote.sermonid + '/' + messagequote.quotenr;
      result.messages.push(message);
      message = {};
      newquote.newquoteid = rcquoteexist.id;
      sermon = await servSermons.getSermonData( messagequote.sermonid,spras)
    } else {
      // 1. Sermon aus dbcollection einlesen
      sermon = await servSermons.getSermonData( messagequote.sermonid,spras);
      // 2. Nummer neues Quote ermitteln max(id) Funktion und Quotes + Quotestext in dbcollections füllen
      newquote = await servQuotes.addQuote(sermon,messagequote);
      // wenn erfolgreich quotetexts anlegen
      newquotetext = await servQuotetexts.createQuoteText(newquote.lastInsertRowid,spras,messagequote,linkorig);
    }
    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // neue sections + sections_texts + collections_sections anlegen (Methode direkt, ohne Zwischenbearbeitung)
    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    let type = 1; //// Type per default auf 1 = Quote, muss später noch per Routine abgefragt 
    let style = 'quote'; // später über Schnittstelle übernehmen

    let authorid = 1; // später über Schnittstelle übernehmen
    let header = await servSermons.buildQuoteTextHeader(sermon);
    let slug = header.slice(0,50)+'...';
    // Anlage auf Sections
    let newsection = await servSections.addSectionFromShoutLink(collection,newquote.newquoteid,type,style,authorid,slug);
    result.messages.push(newsection.messages[0]);
    if (newsection.rc === 8){
      return res.json(result);
    }
    // Anlage auf collections_sections
    let newcollectionssections = await servCollsSects.addCollectionsSectionsFromShoutLink(collection,newsection.newrecord.id);
    result.messages.push(newcollectionssections.messages[0]);
    if (newcollectionssections.rc === 8){
      return res.json(result);
    }
    // Anlage auf sections_texts
    let header_style = 'quoteheader text50 opa7';
    let type_style = 'quote grid_area_quote r-fit-text';
    let newsectionstexts = await servSectionsTexts.addSectionsTextsFromShoutLink(newsection.newrecord.id,spras,messagequote, linkdata,header,header_style,type_style);
    result.messages.push(newsectionstexts.messages[0]);
    if (newsectionstexts.rc === 8){
      return res.json(result);
    }
    ///////////////////////////////////////////////////////////////////////////////////////////////////////////
    // für Aufruf Collection_section zur Editierung collection und collsectionid mitgeben
    //////////////////////////////////////////////////////////////////////////////////////////////////////////
    // Datensatz von DB einlesen
    let collsect = await servCollsSects.getCollectionSectionSequence(newcollectionssections.keys.collection,
                                                                      newcollectionssections.keys.id,
                                                                      newcollectionssections.keys.sequence);
    // Abbruch, wenn nichts gefunden
    if (collsect.length < 1){
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Keinen Datensatz auf collections_sections gefunden für ' + newcollectionssections.keys.collection + '/'
                                                                               + newcollectionssections.keys.id + '/'
                                                                               + newcollectionssections.keys.sequence;
      result.messages.push(message);
      messge = {};
      return res.json(result);
    }
    // Formular aufrufen mit Daten
    result.rc = 0;
    result.collection = newcollectionssections.keys.collection;
    result.newcollsectid = newcollectionssections.keys.id; 
    result.sequence = newcollectionssections.keys.sequence;
    return res.json(result);
  } catch (err) {
    console.error(`Error while getting collection sections `, err);
  }

});


module.exports = router;