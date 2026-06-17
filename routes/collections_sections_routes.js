const express = require('express');
const path = require('path');
const router = express.Router();
const bodyParser = require('body-parser');
const servSections = require('../services/sections_services');
const servCollections = require('../services/collections_services');
const servCollectionsTitles = require('../services/collections_titles_services');
const servProtocol = require('../services/protocol_services');
const servCollSects = require('../services/collections_sections_services');
const servSectionsTexts = require('../services/sections_texts_services');
const servAuthors = require('../services/authors_services');
const servTexts = require('../services/texts_services');
const servMessages = require('../services/messages_services');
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
// Display Collection Sections List for a collection
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/listcollsects/:id/:lang?', async function(req, res, next) {
  // Definitions
  let spras = 0;
  let messages = [];
  let message = {};
  // id given?
  let p_id = parseInt(req.params.id);
  // langauge given (default = 1 = english)
  let p_lang = req.params.lang;
  if (p_lang !== undefined){
        spras = 1;
    if (p_lang === 'de' || p_lang === 'DE' || p_lang === 'De' || p_lang === 'dE') {
        spras = 2;
    }
  } else {
    spras = 2;
  } 
    let collection = await servCollections.getCollectionsForId(p_id);
    let sections = await servSections.getCollectionSectionsToBuildList(p_id);
    let collectiontitle = await servCollectionsTitles.getCollectionTitleForCollIdForSpras(p_id,spras);

    if (sections.rc !== 0){
      // Protokoll schreiben
      message.origin = '/listcollsects';
      message.rc = sections.rc;
      message.type = 'info';
      message.text = 'Keine zugeordneten Sections gefunden für Collection Id: ' + p_id;
      //let rcdbinsert = servProtocol.insertMessage(message);
      messages.push(message);
    }

    res.render('../views/pages/listcollectionsection', { collection: collection, collsects: sections.data, title: collectiontitle[0], mess: messages });
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// create collection section TODO: Type section im POPup abfragen
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createCollectionSection', multer().none(), async function(req, res, next) {
  // Definitions
    let data = {};
    data.rc = 0;
    data.messages = [];
    let message = {};
    let formcollsect = {};
    let newsequence = null;
    // Ablauf
       try {
        // Formdaten einlesen
        let formdata = req.body;
        // Formdaten prüfen
        
        // Ablauf: 1. sections 2. collections_sections 
        // 1. section anlegen 
        let rc_createsection = await servSections.createSection(formdata.type*1,formdata.slug);
        data.messages = data.messages.concat(rc_createsection.messages);
        if (rc_createsection.rc !== 0){
          data.rc = rc_createsection.rc;
          return res.json(data);
        }
        if (formdata.collectionid !== undefined && rc_createsection.rc === 0){
          // 2. Verknüpfung in collections_sections anlegen mit neuer Sequence
          newsequence = await servCollSects.getNewSequenceFromCollectionsSections(formdata.collectionid);
          formcollsect.id = rc_createsection.newrecord.id;
          formcollsect.collectionid = formdata.collectionid;
          formcollsect.sequence = newsequence;
          rc_createcollsects = await servCollSects.insertCollectionsSections(formcollsect);
          data.messages = data.messages.concat(rc_createcollsects.messages);
        }
        data.rc = rc_createcollsects.rc;
        // wegen rerouting 
        data.sectionid = rc_createsection.newrecord.id;
        data.collectionid = formdata.collectionid;
        data.sequence = newsequence;
  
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
// insert collection section 
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/insertCollectionSection', multer().none(), async function(req, res, next) {
  // Definitions
    let data = {};
    data.rc = 0;
    data.messages = [];
    let message = {};
    let formcollsect = {};
    let newsequence = null;
    // Ablauf
       try {
        // Formdaten einlesen
        let formdata = req.body;
        // Formdaten prüfen
        if (formdata.collectionid !== undefined && formdata.sectionid !== undefined){
          // 2. Verknüpfung in collections_sections anlegen mit neuer Sequence
          newsequence = await servCollSects.getNewSequenceFromCollectionsSections(formdata.collectionid);
          formcollsect.id = formdata.sectionid;
          formcollsect.collectionid = formdata.collectionid;
          formcollsect.sequence = newsequence;
          rc_createcollsects = await servCollSects.insertCollectionsSections(formcollsect);
          data.messages = data.messages.concat(rc_createcollsects.messages);
        }
        data.rc = rc_createcollsects.rc;
        // wegen rerouting 
        data.sectionid = formdata.sectionid;
        data.collectionid = formdata.collectionid;
        data.sequence = newsequence;
  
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
// create Collection Sections Text TODO: prüfen, ob gelöscht werden kann
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/createcollsect/:coll/:type?', async function(req, res, next) {
  // TODO: Prüfungen übergebene Daten  einbauen + Customizing Werte holen
  // Definitions / Vorgabewerte
  let p_collid = req.params.coll * 1;
  let p_type = req.params.type;
  let spras = 1;
  let authorid = 2;
  let sectgroup = 0;
  let data = {};
  let rcresult = {};
  // Verarbeitung
  try {
    // Collection Title einlesen
    let collections = await servCollections.getCollectionsForId(p_collid);
    // nächste Collection Sections Id holen
    let sectid = await servSections.getNewIdFromCollectionsSection();
    // nächste Sequence ermitteln
    let sectsequence = await servCollSects.getNewSequenceFromCollectionsSections(p_collid);
    // Wenn Type vorgegeben und gültig, Leerfeldersatz mit Vorbelegungen
    if (p_type !== undefined){
      switch (p_type) {
        case 'comment':
          data = {};
          data.collsect = {};
          data.sections = {};
          data.collsect.collectionsId = p_collid;
          data.collsect.sequence = sectsequence;
          data.sections.id = sectid;
          data.sections.authorid = collections[0].author;
          data.sections.type = 2;
          data.sections.copiedquote = '';
          data.sections.style = 'comment';
          data.sections.gruppe = sectgroup;
          data.sections.slug = '';
          break;
        case 'commentbackground':
          data = {};
          data.collsect = {};
          data.sections = {};
          data.collsect.collectionsId = p_collid;
          data.collsect.sequence = sectsequence;
          data.sections.id = sectid;
          data.sections.authorid = collections[0].author;
          data.sections.type = 2;
          data.sections.copiedquote = '';
          data.sections.style = 'comment_backgroundcolor';
          data.sections.gruppe = sectgroup;
          data.sections.slug = '';
          break;  
        case 'commentframed':
          data = {};
          data.collsect = {};
          data.sections = {};
          data.collsect.collectionsId = p_collid;
          data.collsect.sequence = sectsequence;
          data.sections.id = sectid;
          data.sections.authorid = collections[0].author;
          data.sections.type = 2;
          data.sections.copiedquote = '';
          data.sections.style = 'comment_framed';
          data.sections.gruppe = sectgroup;
          data.sections.slug = '';
          break;      
        case 'header':
          data = {};
          data.collsect = {};
          data.sections = {};
          data.collsect.collectionsId = p_collid;
          data.collsect.sequence = sectsequence;
          data.sections.id = sectid;
          data.sections.authorid = collections[0].author;
          data.sections.type = 3;
          data.sections.copiedquote = '';
          data.sections.style = 'header';
          data.sections.gruppe = sectgroup;
          data.sections.slug = '';
          break;
        case 'subheader':
          data = {};
          data.collsect = {};
          data.sections = {};
          data.collsect.collectionsId = p_collid;
          data.collsect.sequence = sectsequence;
          data.sections.id = sectid;
          data.sections.authorid = collections[0].author;
          data.sections.type = 4;
          data.sections.copiedquote = '';
          data.sections.style = 'subheader';
          data.sections.gruppe = sectgroup;
          data.sections.slug = '';
          break;
        default:
      }

    } else {
      //Leerfeldersatz ohne Vorbelegungen
      data = {};
      data.collsect = {};
      data.sections = {};
      data.collsect.collectionsId = p_collid;
      data.collsect.sequence = sectsequence;
      data.sections.id = sectid;
      data.sections.authorid = collections[0].author;
      data.sections.type = '';
      data.sections.copiedquote = '';
      data.sections.style = '';
      data.sections.gruppe = sectgroup;
      data.sections.slug = '';
    }
    // Vorbelegung der Felder anhand type 

    // Auswahllisten für Selectionsfelder aufbauen    
    let selcollections = await servCollections.getAllCollections(spras);
    let selopts = await servSectionsTexts.getSelOptionsSectionsTexts(spras);
    let selsectionsF4 =  await servSections.getSectionsAll();
    let languages = selopts.languages;
    let secttypes = selopts.secttypes;
    let selquotes = selopts.selquotes;
    let css = selopts.css;
    let selauthors = selopts.selauthors;
    // Formular aufrufen mit Vorbelegungsdaten
    //console.log(collsect.data)
    if (p_type === undefined){
      res.render('../views/pages/collectionsection', {mode: 'create', 
                                                      collsect: data, 
                                                      selcoll: selcollections, 
                                                      selauthors: selauthors, 
                                                      sectypes: secttypes, 
                                                      selquotes: selquotes,
                                                      css: css  ,
                                                      selspras: languages,
                                                      spras: spras,
                                                      selsections: selsectionsF4.data                                                
                                                    });
    } else {
      res.render('../views/pages/comments_headers', {mode: 'create', 
                                                     collsect: data, 
                                                     selcoll: selcollections, 
                                                     selauthors: selauthors, 
                                                     sectypes: secttypes, 
                                                     selquotes: selquotes,
                                                     css: css,
                                                     selspras: languages,
                                                     spras: spras,
                                                     selsections: selsectionsF4.data                                                  
                                                    });
    }
  } catch (err) {
    console.error(`Error while getting collection section `, err.message);
    next(err);
  }
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// create collectionsection from shoutlink via Fetch Request
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createCollectionSectionFromShoutlink', multer().none(), async function(req, res, next) {
  // Definitions
  let data = {};
  data.messages = [];
  let message = {};
  let formdatacollsect = {};
  let out = false;
  
  try {
    // Formdaten einlesen
    let formdata = req.body;
    // Verbuchung in DB collections_sections and sections 
    if (!(formdata.link !== '' && formdata.link && formdata.collectionid !== '' && formdata.collectionid)){
      message.rc = 8;
      message.type = 'error';
      message.text = 'Keine korrekten Daten übergeben: Link = ' + formdata.link + ' / Collection Id: ' + formdata.collectionid ;
      data.messages.push(message);
      return res.json(data);
    }
    // Link prüfen und sermon und paragraph ermitteln
    // https://www.the-shout.com/de/read/sermon-640802v/JosBra#p3 = Übersetzung de oder 
    // https://www.the-shout.com/de/read/sermon-640802v#p3 = Original en
    // https://www.the-shout.com/de/read/sermon-570825v/PetMol-1#p8
    let linkdata = await servQuotes.checkShoutLink(formdata.link);
    if (linkdata.rc !== 0){
      data.messages = data.messages.concat(linkdata.messages);
      return res.json(data);
    }
    // Ziel Sprache übernehmen
    linkdata.zielspras =  formdata.spras;
    // wenn Sprache der Shout Instanz Sprache = Zielsprache , dann mit TranslatorId nach Übersetzungen suchen
    // wenn keine TranslatorSlug mitgegeben, dann nach PetMol suchen, wenn kein Ergebnis, irgendein Übersetzer,
    // wenn kein Ergebnis, Übersetzung des Originals mit deepl
    let sectiontextdata = await servSections.m_createSectionFromShoutlink(linkdata);
    if (sectiontextdata.rc !== 0){
      sectiontextdata.messages.forEach((message) => {
        data.messages.push(message);
      });
      data.rc = sectiontextdata.rc;
      return res.json(data);
    }
    // Verknüpfung in collections_sections anlegen mit Sequence
    let newsequence = await servCollSects.getNewSequenceFromCollectionsSections(formdata.collectionid);
    formdatacollsect.id = sectiontextdata.sectionid;
    formdatacollsect.collectionid = formdata.collectionid;
    formdatacollsect.sequence = newsequence;
    rc_createcollsects = await servCollSects.insertCollectionsSections(formdatacollsect);
    data.messages = data.messages.concat(rc_createcollsects.messages);
    if (rc_createcollsects.rc !== 0){
      message.rc = 8;
      message.type = 'error';
      message.text = 'Konnte keine Collection Section in DB anlegen';
      data.messages.push(message);
      return res.json(data);
    }
    data.rc = 0;
    data.sectionid = sectiontextdata.sectionid;
    data.collectionid = formdata.collectionid;
    data.sequence = newsequence;
    //res.redirect('/displaysection/'+newsectionid+'/'+formdata.collectionid+'/'+newsequence)
    return res.json(data);

  } catch (err) {
    data.rc = 8;
    message.rc = 8;
    message.type = 'error'; 
    message.text = err.message.concat(" / ", err.stack);
    data.messages.push(message);
    return res.json(data);
  }
  
  // let sections = await servSections.getSectionsAll();
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// create collectionsection from BibleVerse via Fetch Request
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createCollectionSectionFromBible', multer().none(), async function(req, res, next) {
  // Definitions
  let data = {};
  data.messages = [];
  let message = {};
  let formdatacollsect = {};
  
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
    
    // section mit Text aus Bibleverse und Verknüpfung in sections_texts auf DB anlegen
    let rc_sectiontext = await servSections.m_createSectionFromBibleverse(formdata);
    if (!(rc_sectiontext.rc === 0 )){
        return res.json(rc_sectiontext);
    }
    // Verknüpfung in collections_sections anlegen mit Sequence
    let newcollectionsectionsequence = await servCollSects.getNewSequenceFromCollectionsSections(formdata.collectionid);
    formdatacollsect.id = rc_sectiontext.sectionid;
    formdatacollsect.collectionid = formdata.collectionid;
    formdatacollsect.sequence = newcollectionsectionsequence;
    rc_createcollsects = await servCollSects.insertCollectionsSections(formdatacollsect);
    data.messages = data.messages.concat(rc_createcollsects.messages);
    if (rc_createcollsects.rc !== 0){
      message.rc = 8;
      message.type = 'error';
      message.text = 'Konnte keine Collection Section in DB anlegen';
      data.messages.push(message);
      return res.json(data);
    }

    //Rückgabe mit sectionid,collectionid,sequence
    data.rc = 0;
    message.rc = 0;
    message.type = 'info';
    message.text = "Anlage Datensatz in collections_sections erfolgreich: sectionsid = "+ data.sectionid + " / collectionId = " + formdata.collectionid + " sequence = " + newcollectionsectionsequence;
    data.messages.push(message); 
    message = {};
    data.collectionid =  formdata.collectionid;
    data.sectionid = rc_sectiontext.sectionid;
    data.sequence = newcollectionsectionsequence;
    return res.json(data);

  } catch (err) {
    data.rc = 8;
    message.rc = 8;
    message.type = 'error'; 
    message.text = err.message.concat(" / ", err.stack);
    data.messages.push(message);
    return res.json(data);
  }
  
  // let sections = await servSections.getSectionsAll();
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// create collectionsection from comment via Fetch Request
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createcollectionsectionfromcomment', multer().none(), async function(req, res, next) {
  // Definitions
  let data = {};
  data.messages = [];
  let message = {};
  let formdatacollsect = {};
  
  try {
    // Formdaten einlesen
    let formdata = req.body;
    // Verbuchung in DB collections_sections and sections 
    if (!(formdata.comment !== '' && formdata.comment && formdata.collectionid !== '' && formdata.collectionid)){
      message.rc = 8;
      message.type = 'error';
      message.text = 'Keine korrekten Daten übergeben: Kommentar = ' + formdata.comment + ' / Collection Id: ' + formdata.collectionid ;
      data.messages.push(message);
      return res.json(data);
    }
    
    // section und text aus comment anlegen
    let sectiontextdata = await servSections.m_createSectionFromComment(formdata);
    if (sectiontextdata.rc !== 0){
        message.rc = 8;
        message.type = 'error';
        message.text = 'Konnte keine Section in DB anlegen';
        data.messages.push(message);
        return res.json(data);
    }
    // Verknüpfung in collections_sections anlegen mit Sequence
    let newsequence = await servCollSects.getNewSequenceFromCollectionsSections(formdata.collectionid);
    formdatacollsect.id = sectiontextdata.sectionid;
    formdatacollsect.collectionid = formdata.collectionid;
    formdatacollsect.sequence = newsequence;
    rc_createcollsects = await servCollSects.insertCollectionsSections(formdatacollsect);
    data.messages = data.messages.concat(rc_createcollsects.messages);
    if (rc_createcollsects.rc !== 0){
      message.rc = 8;
      message.type = 'error';
      message.text = 'Konnte keine Collection Section in DB anlegen';
      data.messages.push(message);
      return res.json(data);
    }
    data.rc = 0;
    data.sectionid = sectiontextdata.sectionid;
    data.collectionid = formdata.collectionid;
    data.sequence = newsequence;
    //res.redirect('/displaysection/'+newsectionid+'/'+formdata.collectionid+'/'+newsequence)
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
// create collectionsection from header via Fetch Request
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createCollectionSectionFromHeader', multer().none(), async function(req, res, next) {
  // Definitions
  let data = {};
  data.messages = [];
  let message = {};
  let formdatacollsect = {};
  
  try {
    // Formdaten einlesen
    let formdata = req.body;
    // Verbuchung in DB collections_sections and sections 
    if (!(formdata.header !== '' && formdata.header && formdata.collectionid !== '' && formdata.collectionid)){
      message.rc = 8;
      message.type = 'error';
      message.text = 'Keine korrekten Daten übergeben: Kommentar = ' + formdata.header + ' / Collection Id: ' + formdata.collectionid ;
      data.messages.push(message);
      return res.json(data);
    }
    
    // Text aus Header anlegen
    let rc_createheadertext = await servSections.m_createSectionFromHeader(formdata);
    data.rc = rc_createheadertext.rc;
    data.messages = data.messages.concat(rc_createheadertext.messages);

    // Verknüpfung in collections_sections anlegen mit Sequence
    let newsequence = await servCollSects.getNewSequenceFromCollectionsSections(formdata.collectionid);
    formdatacollsect.id = rc_createheadertext.sectionid;
    formdatacollsect.collectionid = formdata.collectionid;
    formdatacollsect.sequence = newsequence;
    rc_createcollsects = await servCollSects.insertCollectionsSections(formdatacollsect);
    data.messages = data.messages.concat(rc_createcollsects.messages);
    if (rc_createcollsects.rc !== 0){
      message.rc = 8;
      message.type = 'error';
      message.text = 'Konnte keine Collection Section in DB anlegen';
      data.messages.push(message);
      return res.json(data);
    }
    data.rc = 0;
    data.sectionid = rc_createheadertext.sectionid;
    data.collectionid = formdata.collectionid;
    data.sequence = newsequence;
    //res.redirect('/displaysection/'+newsectionid+'/'+formdata.collectionid+'/'+newsequence)
    return res.json(data);

  } catch (err) {
    data.rc = 8;
    message.rc = 8;
    message.type = 'error'; 
    message.text = err.message.concat(" / ", err.stack);
    data.messages.push(message);
    return res.json(data);
  }
  
  // let sections = await servSections.getSectionsAll();
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// edit Collection Sections Text 
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/displaycollectionsection/:section?/:coll?/:sequence?/:lang?', async function(req, res, next) {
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
    // Collection Sections einlesen, dabei sections_texts als Unterarray
    let collsect = await servCollSects.getDataOfCollectionsSectionsId(p_collid,p_sectid,p_sequence);
    // Abbruch, wenn keine Texte gefunden
    if (collsect.rc === 8){
      res.send('No data found in DB collections_sections for ' + p_collid + '/' + p_sectid);
    }
    // // Auswahllisten für Selectionsfelder aufbauen    
    let selcollections = await servCollections.getAllCollections();
    let autoren = await servAuthors.getAllAuthors();
    //let selopts = await servTexts.getSelOptionsSectionsTexts(p_sectid,spras);
    let selopts = await servSectionsTexts.getSelOptionsSectionsTexts(p_sectid,spras);
        
    let selsectionsF4 =  await servSections.getSectionsAll();
    let languages = selopts.languages;
    let secttypes = selopts.secttypes;
    let selquotes = selopts.selquotes;
    let css = selopts.css;
    // Formular aufrufen mit Daten
    res.render('../views/pages/collectionsection', {mode: 'update', 
                                            collsect: collsect.collsect,
                                            sect: collsect, 
                                            selauthors: autoren, 
                                            selspras: languages, 
                                            sectypes: secttypes, 
                                            selquotes: selquotes,
                                            selsections: selsectionsF4.data,
                                            css: css,
                                            mess: collsect.messages 
                                          });

  } catch (err) {
    console.error(`Error while getting collection section `, err.message);
    next(err);
  }


});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// save Collection Sections 
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/updatecollsect/:mode', multer().none(),async function(req, res, next) {
  console.log(JSON.stringify(req.body));
  let data = {};
  data.messages = [];
  let message = {};
  data.rc = 8;
  let mode = req.params.mode;
  let rcupdcollsect;
  try {
    // Formdaten einlesen
    let formdata = await servCollSects.getFormDataCollectionSection(req.body);
    // Verbuchung in DB collections_sections 
    switch(mode){
      case 'update':
        rcupdcollsect = await servCollSects.updateCollectionsSections(formdata);
        break;
      case 'create':
        rcupdcollsect = await servCollSects.createNewCollectionsSections(formdata); 
        break;
    }
    
    data.rc = rcupdcollsect.rc;
    data.messages = rcupdcollsect.messages;

    // Rückgabe
    console.log(data);
    res.json(data);
} catch (err) {
    data.rc = 8;
    message.rc = 8;
    message.type = 'error'; 
    message.text = err.message;
    data.messages.push(message);
    res.json(data);
}
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// delete Collections Section
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/deletecollsect/:collectionsid/:sectionsid/:sequence',  multer().none(), async function(req, res, next) {
  let delsections = req.body.delsections;
  let collectionsid = req.params.collectionsid;
  let sectionsid = req.params.sectionsid;
  let sequence = req.params.sequence;
  let values = {};
  values.collectionsId = collectionsid;
  values.sectionsId = sectionsid;
  values.sequence = sequence;
  let result = {};
  result.rc = 0;
  result.messages = [];
  let message = {};
 
  // Zuordnung in collections_sections löschen 
  let rcdelcollectionssectionstotal = await servCollSects.deleteCollectionsSectionsTotal(values,delsections);
  // rcdelcollectionssectionstotal.counter.cntdelcollsects;
  // rcdelcollectionssectionstotal.counter.cntdeltexts;
  // rcdelcollectionssectionstotal.counter.cntdelsects;
  
  if (rcdelcollectionssectionstotal.rc === 0){
    result.rc = 0;
    message.rc = 0;
    message.type = 'success';
    message.text = 'Datensatz auf Tabelle collections_sections gelöscht: ' + collectionsid + '/' + sectionsid + '/' + sequence;
    result.messages.push(message);
    message = {};
    if (rcdelcollectionssectionstotal.counter.cntdelsection > 0){
      message.rc = 0;
      message.type = 'success';
      message.text = rcdelcollectionssectionstotal.counter.cntdelsection + ' Datensätze auf Tabelle sections gelöscht!';
      result.messages.push(message);
      message = {};
    }
     if (rcdelcollectionssectionstotal.counter.cntdeltexts > 0){
      message.rc = 0;
      message.type = 'success';
      message.text = rcdelcollectionssectionstotal.counter.cntdeltexts + ' Datensätze auf Tabelle texts gelöscht!';
      result.messages.push(message);
      message = {};
    }
  } else {
    result.rc = 8;
    message.rc = 8;
    message.type = 'error';
    message.text = 'Löschung Datensatz auf Tabelle collections_sections fehlgeschlagen: ' + collectionsid + '/' + sectionsid + '/' + sequence;
    result.messages.push(message);
    message = {};
  }
  
  res.json(result);
});

////////////////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = router;
