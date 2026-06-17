const express = require('express');
const router = express.Router();
const message = require('../services/messages');
const sprachen = require('../services/sprachen')
const sermons = require('../services/sermons');
const quotes = require('../services/quotes');
const quotetexts = require('../services/quotetexts');
const collectionsections = require('../services/collection_sections');
const sectiontexts = require('../services/sectiontexts');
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
  console.log(req.body);
  // Deklarationen
  let rcresult = {};
  let sermonslug;
  let sermon;
  let paragraph;
  let newquote = {};
  let newquotetext;
  let collection = 1;
  let spras = 1;
  let linkorig;
  let messagequote;
  let action = req.body.action;
  // Prüfung Link übergeben? 
  if (req.body.link === '') { 
    return res.send("Keinen Link empfangen....")
  }
  linkorig = req.body.link;
  // aus link sermon und paragraph extrahieren  
  // zuerst den Anfang wegschneiden
  let messagestring = linkorig.slice(34);
  // wenn ? dann autoplay vorhanden, sonst nach # suchen, alles links davon ist sermon
  let sucheFZ = messagestring.indexOf('?');
  let sucheGZ = messagestring.indexOf('#');
  if (sucheFZ > 0){
    // Fragezeichen vorhanden = autoplay vorhanden, String links davon extrahieren = sermon
    sermonslug = messagestring.slice(0,sucheFZ);
    paragraph = messagestring.slice(sucheFZ + 13);
  } else {
    // kein Fragezeichen, also #
    if (sucheGZ > 0){
      sermonslug = messagestring.slice(0,sucheGZ);
      paragraph = messagestring.slice(sucheGZ +2);
    } else {
      return res.send("Shoutlink enthält werder ? noch #")
    }
  }
  // TODO: Link mit Übersetzer: z.Bsp. https://www.the-shout.com/read/sermon-570901v/de-MarR%C3%B6d#p24
  // Prüfung Collection übergeben?
  if (req.body.collection === '') {
    return res.send("Keine Collection zur Zuordnung des Quotes empfangen....")
  }
  collection = req.body.collection;
  // Prüfung Sprache übergeben -> Sprache Id ermitteln
  if (req.body.sprache === '') { 
    return res.send("Keine Sprache empfangen....")
  }
  let language = req.body.sprache;
  let sprache = await sprachen.getSprachenIdfromDescription(language)
  spras = sprache.id;
  if (!spras) {
    return res.send("Keine SprachId aus Tabelle Sprachen für " + language + " ermittelt")
  }
  // Verarbeitung 
  try {
    // sermonid, quotenr, quotetext aus dbdata messages und paragraphs holen   
    messagequote = await message.getMessageParagraph(sermonslug,paragraph);
    if (messagequote === false){ 
      rcresult.rc = 8;
      rcresult.message = "Kein Zitat in Datenbank gefunden für Suchkriterien: Sermonslug: "+ sermonslug + " und Paragraph: " + paragraph;
      rcresult.error = 'DB'
      return res.json(rcresult);
    }
    console.log(messagequote);
    // Prüfung Satz in dbcollections quotes schon vorhanden -> Abbruch
    let rc = await quotes.quoteExist(messagequote);
    if ( rc.question === true) {
      let message = "Satz existiert bereits auf Datenbank Quotes: "+ messagequote.sermonid + '/' + messagequote.quotenr;
      console.log(message);
      newquote.newquoteid =rc.id;
      sermon = await sermons.getSermonData( messagequote.sermonid,spras)
      console.log(sermon);
    } else {
      // 1. Sermon aus dbcollection einlesen
      sermon = await sermons.getSermonData( messagequote.sermonid,spras);
      console.log(sermon);
      // 2. Nummer neues Quote ermitteln max(id) Funktion und Quotes + Quotestext in dbcollections füllen
      newquote = await quotes.addQuote(sermon,messagequote);
      console.log(newquote);
      // wenn erfolgreich quotetexts anlegen
      newquotetext = await quotetexts.createQuoteText(newquote.lastInsertRowid,spras,messagequote,linkorig);
      console.log(newquotetext);
    }
    if (sermon === false){
      console.log('Kein Eintrag in sermons für: ' + messagequote.data.sermonid);
    }
    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // neuen collectiion_section anlegen (Methode direkt, ohne Zwischenbearbeitung)
    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    let type = 1; //// Type per default auf 1 = Quote, muss später noch per Routine abgefragt 
    let style = 'quote'; // später über Schnittstelle übernehmen

    let authorid = 1; // später über Schnittstelle übernehmen
    let header = await sermons.buildSectTextHeader(sermon);
    let slug = header.slice(0,50)+'...';
    let newcollsect = await collectionsections.addCollSect(collection,newquote.newquoteid,type,style,authorid,slug);
    // Schnittstelle: collsectionid,spras,header,text,menutext,image,imagetext,imageposition,linktext,link
    let header_style = 'quoteheader text50 opa7';
    let type_style = 'quote grid_area_quote r-fit-text';
    let rcdata = await sectiontexts.addSectTextFromShoutLink(newcollsect.id,spras,messagequote, linkorig,header,header_style,type_style);
    //res.send("Collection: "+ collection +"<br />Sermon: "+ messagequote.data.sermonid + "<br /> Paragraph: "+ messagequote.data.quotenr + "<br /> Quotetext: " + messagequote.data.quotetext);
  
    ///////////////////////////////////////////////////////////////////////////////////////////////////////////
    // Neues Collection_section zur Editierung aufrufen
    //////////////////////////////////////////////////////////////////////////////////////////////////////////
    let collsect = await collectionsections.getCollectionSection(newcollsect.collection,newcollsect.id,spras);
    // Abbruch, wenn nichts gefunden
    if (collsect.length === 0){
      rcresult.rc = 8;
      rcresult.message = 'No data found in dbcollections';
      return res.json(rcresult);
    }
    // Formular aufrufen mit Daten
    //console.log(collsect.data)
    //if (action === 'EDIT'){
      //let targeturl = "/editcollsect/" + newcollsect.collection + '/' + newcollsect.id 
      rcresult.rc = 0;
      rcresult.message = 'Collection Section aus Shout Link wurde angelegt: ' + newcollsect.collection + '/' + newcollsect.id ;
      rcresult.collection = newcollsect.collection;
      rcresult.newcollsectid = newcollsect.id; 
      return res.json(rcresult);
      //res.render('../views/pages/collectionsection', {collsect: collsect.data,targeturl: targeturl});
    //} else {
    //  res.render('../views/pages/shoutlink');
    //}
  
   
    //res.json(await collectionSections.getMultiple(p_id,spras));
  } catch (err) {
    console.error(`Error while getting collection sections `, err);
  }

});

module.exports = router;