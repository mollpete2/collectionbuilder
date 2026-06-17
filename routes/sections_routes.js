const express = require('express');
const path = require('path');
const router = express.Router();
const bodyParser = require('body-parser');
const servCollSects = require('../services/collections_sections_services');
const servSections = require('../services/sections_services');
const servSectionsTypes = require('../services/sections_types_services');
const servSectionsTexts = require('../services/sections_texts_services');
const servAuthors = require('../services/authors_services');
const servMessages = require('../services/messages_services');
const generals = require('../services/generals');
const servQuotes = require('../services/quotes_services');
const servSermons = require('../services/sermons_services');
const servTexts = require('../services/texts_services');
const servBibles = require('../services/bibles_services');
const servSprachen = require('../services/sprachen_services');
const servWordGenerator = require('../services/wordgenerator_services');
const apibible = {provider: 'API.Bible',key: 'ec37d0605dcd5f634b36eaacbfa769b4'};

const docx = require("docx");
const fs = require("fs");
const {Document} = require("docx");

const {Paragraph} = require("docx");
const {TextRun} = require("docx");
const {SectionType} = require("docx");
const {PageOrientation} = require("docx");
const {convertMillimetersToTwip} = require("docx");
const {Footer, Header} = require("docx");
const {PageNumber} = require("docx");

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
/////////////////////////////////////////////////////////////////////////////////////////////////////////////
//// Display Section (build HTML)
/////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/sectiondisplayhtml/:id/:lang?', async function(req, res, next) {
  // id given?
  let p_id = req.params.id;
  // langauge given (default = 1 = english)
  let spras = req.params.lang;
  // Init
  let htmltitle = '';
  
try {
  // Sprachen aus DB lesen
  let languages = await servSprachen.getAllSprachen();
  // Sections einlesen
  let sections = await servSections.getSectionsForId(p_id);
  // Menüeinträge und Texte holen
  let menuitems = await servCollSects.getMenuCollectionSection(p_id,spras,sections);
  // Collections Parameter lesen
  // let collection = await servCollections.getCollectionsForId(p_id);
  if (sections.length !== 0){
    // Title für HTML Header
    htmltitle = sections[0].colltitle;
  }
  if (sections.length !== 0){
    res.render('../views/pages/collection', { collsects: sections, menu: menuitems, sprachen: languages, collid: 0, spras: spras, title: 'Titel Section', cssfile: 'collections_modern.css' });
  } else {
    res.json({rc: 8,message: 'Keine Sections gefunden für Sprache '+ spras,data: p_id});
  }
  //res.json(await collectionSections.getMultiple(p_id,spras));
} catch (err) {
  console.error(`Error while getting collection sections `, err.message);
  next(err);
}
});
/ ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // Display Section (build FOLIO SHOW)
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/sectionbuildhtmlfolios/:id/:lang?/:notes?', async function(req, res, next) {
  // id given?
  let p_id = req.params.id;
  // langauge given (default = 1 = english)
  //let p_lang = req.params.lang;
  let spras = req.params.lang;
  // notes mit ausgeben
  let notes = req.params.notes;
  if (notes === undefined ){
    notes = false;
  } else {
    if (notes === 'true'){
      notes = true;
    } else if (notes === 'always'){
      notes = 'always';
    } else if (notes === 'false'){
      notes = false;
    } else if (notes !== 'true' && notes !== 'false' && notes !== 'always'){
      notes = false;
    }
  }
  
try {
  // Sprachen aus DB lesen
  let languages = await servSprachen.getAllSprachen();
  // Sections einlesen
  let sections = await servSections.getSectionsForId(p_id);
  // Menüeinträge und Texte holen
  let menuitems = await servCollSects.getMenuCollectionSection(p_id,spras,sections);
  // Collections Parameter lesen
  // let collection = await servCollections.getCollectionsForId(p_id);
  if (sections.length !== 0){
    // Title für HTML Header
    htmltitle = sections[0].colltitle;
  }
  if (sections.length !== 0){
    res.render('../views/pages/collectionfolio', { collsects: sections, menu: menuitems, sprachen: languages, collid: 0, spras: spras, colltitle: 'Folio Section', cssfile: 'collectionsfolio.css', notizen: notes });
    //res.render('../node_modules/reveal.js/demo', { collsects: sections, menu: menuitems, sprachen: languages, collid: p_id, spras: spras, title: htmltitle, cssfile: 'collectionsfolio.css' });
  } else {
    res.json({rc: 8,message: 'Keine Sections gefunden',data: p_id});
  }
  //res.json(await collectionSections.getMultiple(p_id,spras));
} catch (err) {
  console.error(`Error while getting collection sections `, err.message);
  next(err);
}
});
/////////////////////////////////////////////////////////////////////////////////////////////////////////////
//// build WORD from Collection (build Word)
/////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/sectionbuildword/:id/:lang?', async function(req, res, next) {
  // id given?
  let p_id = req.params.id;
  // TODO: Fehlerroutine
  // TODO: Abfrage auf Sprache, Format, Brochure
  
  // langauge given (default = 1 = english)
  let spras = req.params.lang;
  
try {
  // Titel
  let htmltitle = '';
  let languages = await servSprachen.getAllSprachen();
  // Sections einlesen
  let sections = await servSections.getSectionsForId(p_id);
  // In sections 
  // Menüeinträge und Texte holen
  let menuitems = await servCollSects.getMenuCollectionSection(p_id,spras,sections);
  
  if (sections.length !== 0){
    // Title für HTML Header
    htmltitle = sections[0].slug;
  }
  
  if (sections.length > 0){
    ///////////////////////////////////////////////////////////////////////////////////
    // Start Word definition
    /////////////////////////////////////////////////////////////////////////////////// 
    let wordsections = [];
    let properties = {};
    let filename = htmltitle;
    let olinstance = 1;
    
    for (item of sections){
      // Initialisierung
      let resultparagraphs = [];
      // Dateiname für Word / PDF / etc.
      //filename = item.colltitle;
      // Prüfung, ob groupitems vorhanden, z.Bsp. weil in gewählter Sprache kein sectiontext vorhanden ist
      if (item.groupitems){
          // title 5 title_main
          if (item.type === 5){
          resultparagraphs = await servWordGenerator.defineTitleMain(item);  
          let sectiontitlemain = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
          wordsections.push({ children: sectiontitlemain,
                              properties: { type: SectionType.CONTINUOUS,
                                            titlePage: true,
                              },
                              footers: {
                                default: new Footer({
                                  children: [
                                      new Paragraph({
                                          children: [
                                            new TextRun({
                                              children: [PageNumber.CURRENT],
                                            }),
                                            new TextRun({
                                                children: [" - ", PageNumber.TOTAL_PAGES],
                                            }),
                                          ],
                                          alignment: docx.AlignmentType.RIGHT,
                                          border: {
                                            top: {
                                                color: "auto",
                                                space: 1,
                                                style: "single",
                                                size: 6,
                                            },
                                          }
                                      }),
                                  ],
                                }),
                                even: new Footer({
                                    children: [
                                        new Paragraph({
                                          children: [
                                            new TextRun({
                                              children: [PageNumber.CURRENT],
                                            }),
                                            new TextRun({
                                                children: [" - ", PageNumber.TOTAL_PAGES],
                                            }),
                                          ],
                                          alignment: docx.AlignmentType.LEFT,
                                          border: {
                                            top: {
                                                color: "auto",
                                                space: 1,
                                                style: "single",
                                                size: 6,
                                            },
                                          }
                                        }),
                                    ],
                                }),
                              },
          });
          }
          // subtitle 6 title_sub
          if (item.type === 6){
            resultparagraphs = await servWordGenerator.defineTitleSub(item);  
            let sectiontitlemain = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
            wordsections.push({children: sectiontitlemain,properties: {type: SectionType.CONTINUOUS}});
          }
          // header 3
          if (item.type === 3){
            resultparagraphs = await servWordGenerator.defineHeader(item);  
            let sectiontitlemain = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
            wordsections.push({children: sectiontitlemain,properties: {type: SectionType.NEXT_PAGE}});
          }
          // subheader 4
          if (item.type === 4){
            resultparagraphs = await servWordGenerator.defineSubHeader(item);  
            let sectiontitlemain = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
            wordsections.push({children: sectiontitlemain,properties: {type: SectionType.CONTINUOUS}});
          }
          // Quote
          if (item.type === 1){
            resultparagraphs = await servWordGenerator.defineQuote(item);  
            let sectionquotes = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections)
            wordsections.push({ children: sectionquotes,
                                properties: {type: SectionType.CONTINUOUS},
            });
          }
          // Bibleverse 7
          if (item.type === 7){
            resultparagraphs = await servWordGenerator.defineBibleVerse(item);  
            if (resultparagraphs !== false){
              let sectionbibleverses = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
              wordsections.push({children: sectionbibleverses,properties: {type: SectionType.CONTINUOUS}});
            }
          }
          // comment 2
          if (item.type === 2){
            resultparagraphs = await servWordGenerator.defineCommentTable(item,olinstance);  
            let sectioncomments = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
            wordsections.push({ children: sectioncomments,
                                properties: {
                                    type: SectionType.CONTINUOUS,
                                },
                              }
                            );
            olinstance++;
          }
          // images 8
          if (item.type === 8){
            resultparagraphs = await servWordGenerator.defineImagesGroup(item,'A4');  
            let sectionimagegroup = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
            wordsections.push({ children: sectionimagegroup,
                                properties: { type: SectionType.CONTINUOUS }
                                }
            );
          }
          // texts 9 (meistens Text senkrechte Linie Text, letzter darf kein Border rechts haben)
          if (item.type === 9){
            resultparagraphs = await servWordGenerator.defineTextsGroup(item,'A4',olinstance);  
            let sectionimagegroup = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
            wordsections.push({ children: sectionimagegroup,
                                properties: { type: SectionType.CONTINUOUS }
                                }
            );
          }
          // mixed 10 (meist comment bild comment = row:3)
          if (item.type === 10){
            resultparagraphs = await servWordGenerator.defineMixedGroup(item,'A4',olinstance);  
            let sectionimagegroup = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
            wordsections.push({ children: sectionimagegroup,
                                properties: { type: SectionType.CONTINUOUS }
                                }
            );
          }

          // video 15
      }
    }

    
    // Definitions of document (pagesize, styles,....) 
    let resultdoc = await servWordGenerator.defineDoc(wordsections);
    resultword = await servWordGenerator.generateWORD(resultdoc,filename + '.docx');
  } else {
    resultword = 'Keine Sätze gefunden';
  }

  res.json({message: resultword});
 
} catch (err) {
  
  console.error(`Error while getting collection sections `, err.message);
  next(err);
}
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// Display Sections List 
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/listsections', async function(req, res, next) {
  // Definitions
  let messages = [];
  let message = {};
  
  
  
  let sections = await servSections.getSectionsAll();

  res.render('../views/pages/listsections', { sections: sections.data, mess: sections.messages });
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// Get Sections For Data List
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/getSectionsForDataList', async function(req, res, next) {
  // Definitions
  let messages = [];
  let message = {};
  
  let sections = await servSections.getSectionsAllForDataList();

  return res.json(sections);
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// create section 
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/createsection', async function(req, res, next) {
  // Definitions
  let messages = [];
  let message = {};
  let sectiontype = req.query.type;
  let collectionid = req.query.collid;
  let action = req.query.action;
  let rc_createcollsects = {};
  let formdata = {};
  // Verarbeitung
  // 1. section anlegen
  let rc_createsection = await servSections.createSection(sectiontype);
  messages = messages.concat(rc_createsection.messages);
  if (collectionid !== undefined && rc_createsection.rc === 0){
    // Verknüpfung in collections_sections anlegen mit Sequence
    let newsequence = await servCollSects.getNewSequenceFromCollectionsSections(collectionid);
    formdata.id = rc_createsection.newrecord.id;
    formdata.collectionid = collectionid;
    formdata.sequence = newsequence;
    rc_createcollsects = await servCollSects.insertCollectionsSections(formdata);
    messages = messages.concat(rc_createcollsects.messages);
  }
  
  if (action !== undefined && action === 'display'){
    if (collectionid !== undefined){
      res.redirect('/displaycollectionsection/'+ formdata.id + '/' + formdata.collectionid + '/' + formdata.sequence);
    } else {
      res.redirect('/displaysection/'+ rc_createsection.id  );
    }
  } else {
    if (collectionid !== undefined){
      res.redirect('/listcollsects/'+ formdata.collectionid);
    } else {
      res.redirect('/listsections');
    }
  }
})
//////////////////////////////////////////////////////////////////////////////////////////////////////////
// create section from bibleverse via ajax call 
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createsectionfrombibleverse', multer().none(), async function(req, res, next) {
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
    // Section mit Text aus Bibelvers anlegen
    data = await servSections.m_createSectionFromBibleverse(formdata);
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
//////////////////////////////////////////////////////////////////////////////////////////////////////////
// create section from shoutlink via ajax call 
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createsectionfromshoutlink', multer().none(), async function(req, res, next) {
  // Definitions
  let data = {};
  data.messages = [];
  let message = {};
   
   // Ablauf
  try {
      // Formdaten einlesen
      let formdata = req.body;
      // Verbuchung in DB sections und sections_texts
      if (!(formdata.link !== '' && formdata.link )){
        message.rc = 8;
        message.type = 'error';
        message.text = 'Keine korrekten Daten übergeben: Link = ' + formdata.link;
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
      // section und text aus shoutlink anlegen
      let sectiontextdata = await servSections.m_createSectionFromShoutlink(linkdata);

      if (sectiontextdata.rc !== 0){
        message.rc = 8;
        message.type = 'error';
        message.text = 'Konnte keine Section in DB anlegen';
        data.messages.push(message);
        return res.json(data);
      }
      data.rc = 0;
      data.messages = data.messages.concat(sectiontextdata.messages);
      data.sectionid = sectiontextdata.sectionid;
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
//////////////////////////////////////////////////////////////////////////////////////////////////////////
// create section from comment via ajax call 
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createsectionfromcomment', multer().none(), async function(req, res, next) {
  // Definitions
  let data = {};
  data.messages = [];
  let message = {};
   
   // Ablauf
  try {
      // Formdaten einlesen
      let formdata = req.body;
      // Verbuchung in DB sections und sections_texts
      // Verbuchung in DB collections_sections and sections 
      if (!(formdata.comment !== '' && formdata.comment )){
        message.rc = 8;
        message.type = 'error';
        message.text = 'Keine korrekten Daten übergeben: Kommentar = ' + formdata.comment ;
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
      data.rc = 0;
      data.messages = data.messages.concat(sectiontextdata.messages);
      data.sectionid = sectiontextdata.sectionid;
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
//////////////////////////////////////////////////////////////////////////////////////////////////////////
// create section from header via ajax call 
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/createsectionfromheader', multer().none(), async function(req, res, next) {
  // Definitions
  let data = {};
  data.messages = [];
  let message = {};
   
   // Ablauf
  try {
      // Formdaten einlesen
      let formdata = req.body;
      // Verbuchung in DB sections und sections_texts
      // Verbuchung in DB collections_sections and sections 
      if (!(formdata.header !== '' && formdata.header )){
        message.rc = 8;
        message.type = 'error';
        message.text = 'Keine korrekten Daten übergeben: Kommentar = ' + formdata.header ;
        data.messages.push(message);
        return res.json(data);
      }
      // section und text aus comment anlegen
      let sectiontextdata = await servSections.m_createSectionFromHeader(formdata);
      if (sectiontextdata.rc !== 0){
        message.rc = 8;
        message.type = 'error';
        message.text = 'Konnte keine Section in DB anlegen';
        data.messages.push(message);
        return res.json(data);
      }
      data.rc = 0;
      data.messages = data.messages.concat(sectiontextdata.messages);
      data.sectionid = sectiontextdata.sectionid;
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
// save Collection Sections 
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/updatesection/:mode', multer().none(),async function(req, res, next) {
  console.log(JSON.stringify(req.body));
  let data = {};
  data.messages = [];
  let message = {};
  data.rc = 8;
  let mode = req.params.mode;
  let rcupdsection ;
  try {
    // Formdaten einlesen
    let formdata = await servSections.getFormData(req.body);
    // Verbuchung in DB collections_sections and sections 
    switch(mode){
      case 'update':
        rcupdsection = await servSections.updateSection(formdata);
        break;
      case 'create':
        rcupdsection = await servSections.insertSection(formdata); 
        break;
    }
    if (rcupdsection.changes === 1){
      data.rc = 0;
      message.rc = 0;
      message.type = 'success';
      message.text = 'Änderung auf der Tabelle sections verbucht';
      data.messages.push(message);
      message = {};
    }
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
//////////////////////////////////////////////////////////////////////////////////////////////////////////
// display section with texts
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/displaysection/:id', async function(req, res, next) {
  // Definitions
    let data = {};
    data.messages = [];
    let message = {};
    let spras = 1;
    
    
    try {
      let p_sectid = req.params.id;
      // Verprobung der übergebenen Formdaten
      // section id mit Texten als Unterarray lesen
      // Daten lesen sections
      let sections = await servSections.getSectionsForId(p_sectid);
      data.sections = sections[0];
      // Daten lesen section_texts
      let sections_texts = await servTexts.getAllSectionsTextsForSectionsId(p_sectid);
      data.sections['sectionstexts'] = sections_texts;
      
      // Daten lesen texts
      for (let item of data.sections['sectionstexts']){
        let texts = await servTexts.getTextsForId2(item.textsid);
        item.texts = texts.data;
      }
      // Auswahllisten für Selectionsfelder aufbauen    
      let autoren = await servAuthors.getAllAuthors();
      //let selopts = await servTexts.getSelOptionsSectionsTexts(p_sectid,spras);
      let selopts = await servSectionsTexts.getSelOptionsSectionsTexts(p_sectid,spras);
          
      let selsectionsF4 =  await servSections.getSectionsAll();
      let languages = selopts.languages;
      let secttypes = selopts.secttypes;
      let selquotes = selopts.selquotes;
      let css = selopts.css;

      // Formular aufrufen mit Daten
      res.render('../views/pages/section', {mode: 'update', 
                                            sect: data.sections, 
                                            selauthors: autoren, 
                                            selspras: languages, 
                                            sectypes: secttypes, 
                                            selquotes: selquotes,
                                            selsections: selsectionsF4.data,
                                            css: css,
                                            mess: data.messages 
                                          });

      
      
  
    } catch (err) {
      data.rc = 8;
      message.rc = 8;
      message.type = 'error'; 
      message.text = err.message.concat(" / ", err.stack);
      data.messages.push(message);
      return res.json(data);
    }
    
  // // Prüfungen übergebene Daten vorhanden
  // let p_sectid = req.params.id;
  // let spras = 1; // TODO: nur für selopts sections_texts: prüfen
  // let p_collection = req.params.collid;
  // let p_sequence = req.params.sequence;
  // // program flow
  // try {
  //   // Collection Section einlesen
  //   let collsect = null;
  //   if (p_collection !== undefined && p_sequence !== undefined) {
  //     collsect = await servCollSects.getCollectionSectionSequence(p_collection,p_sectid,p_sequence);
  //   }

  //   // Section einlesen, dabei Texte als Unterarray
  //   let section = await servSections.getSectionsWithTextsForId(p_sectid);
  //   // Abbruch, wenn keine Texte gefunden
  //   if (section.rc === 8){
  //     res.send('No data found in DB sections for ' + p_sectid);
  //   }
  //   // // Auswahllisten für Selectionsfelder aufbauen    
  //   let autoren = await servAuthors.getAllAuthors();
  //   let selopts = await servSectionsTexts.getSelOptionsSectionsTexts(p_sectid,spras);
  //   let languages = selopts.languages;
  //   let secttypes = selopts.secttypes;
  //   let selquotes = selopts.selquotes;
  //   let selsectionsF4 =  await servSections.getSectionsAll();
  //   let css = selopts.css;
  //   // Formular aufrufen mit Daten
  //   if (collsect !== null){
  //     res.render('../views/pages/section', {mode: 'update', 
  //                                           collsect: collsect[0],
  //                                           sect: section, 
  //                                           selauthors: autoren, 
  //                                           selspras: languages, 
  //                                           sectypes: secttypes, 
  //                                           selquotes: selquotes,
  //                                           selsections: selsectionsF4.data,
  //                                           css: css,
  //                                           mess: section.messages 
  //                                         });
  //   } else {
  //     res.render('../views/pages/section', {mode: 'update', 
  //                                           collsect: null,
  //                                           sect: section, 
  //                                           selauthors: autoren, 
  //                                           selspras: languages, 
  //                                           sectypes: secttypes, 
  //                                           selquotes: selquotes,
  //                                           selsections: selsectionsF4.data,
  //                                           css: css,
  //                                           mess: section.messages 
  //                                         });
  //   }

  // } catch (err) {
  //   console.error(`Error while getting collection section `, err.message);
  //   next(err);
  // }
});
//////////////////////////////////////////////////////////////////////////////////////////////////////////
// delete section: ermitteln der zu löschenden Objekte
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/deletesectionsafty/:id', multer().none(),async function(req, res, next) {
  // Definitions
  // let message = {};
  // let data = {};
  // data.messages = [];
  // data.rc = 8;
  const sectionsid = req.params.id;
  // Prüfung aller zu löschenden Objekte
  const rc_check = await servTexts.getObjectsForDeleteSectionId(sectionsid);
  
  res.json(rc_check);
});
//////////////////////////////////////////////////////////////////////////////////////////////////////////
// delete section 
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/deletesection/:id', multer().none(),async function(req, res, next) {
  // Definitions
  let message = {};
  let data = {};
  data.messages = [];
  data.rc = 0;
  // übergebene Daten
  const sectionsid = req.params.id;
  const subobjects = req.body;
  // Löschen der Objekte
  let rc_deletesection = await servSections.deleteObjectsForSectionId(sectionsid,subobjects);
  // Rückgabe
  data.rc = rc_deletesection.rc;
  let text = 'Folgende Objekte wurden gelöscht: ';
  if (rc_deletesection.objects) {
    for (const [key, value] of Object.entries(rc_deletesection.objects)) {
		text = text + key + ': ' + value + ' / ';
	}
  message.rc = 0;
  message.text = text;
  message.type = 'info';
  data.messages.push(message);
  }
  res.json(data);
});
//////////////////////////////////////////////////////////////////////////////////////////////////////////
// liefert alle Einträge der DB sections_types
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/getAllSectionsTypes', multer().none(),async function(req, res, next) {
  // Definitions
  let message = {};
  let result = {};
  result.messages = [];
  result.data = [];
  result.rc = 0;
  // übergebene Daten
  
  // Lesen der DB Sections_Types
  let rc_sectionstypes = await servSectionsTypes.getAllSectionsTypes();
  // Rückgabe
  if (rc_sectionstypes.length > 0){
    result.rc = 0;
    result.data = rc_sectionstypes;
  }
  
 
  res.json(result);
});
///////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = router;
