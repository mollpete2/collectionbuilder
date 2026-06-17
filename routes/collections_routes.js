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
const servCollSections = require('../services/collections_sections_services');
const servSections = require('../services/sections_services');
const servSectionTexts = require('../services/sections_texts_services');
const servWordGenerator = require('../services/wordgenerator_services');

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
const { pathToFileURL } = require('url');
var upload = multer();

const col_comment = '00008b';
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
// Display Collection List
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/listcollections', async function(req, res, next) {
  // Definitions
  // program flow
  try {
    let result = await servCollections.prepareDataForListCollections();
    result.messages = await servProtocol.displayMessagesAll(result.messages);
    if (result.messages === false){
      result.messages = [];
    }
    res.render('../views/pages/listcollections', { daten: result.data, 
                                                   mess: result.messages });
  } catch (err) {
    console.error(`Error while getting collections `, err.message);
    next(err);
  }
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////
// create a collection
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/createcollection', async function(req, res, next) {
  try {
    // Initialisierung
    let collection = [];
    // neue CollId holen
    let collid = await servCollections.getNewCollId();
    collection['data'] = {id: collid,author: null,slug: null};
    let selauthors = await servAuthors.getAllAuthors(); 
    let selspras = await servSprachen.getAllSprachen();
    // render the form
    res.render('../views/pages/collectionform', {mode: 'create', 
                                                 collection: collection, 
                                                 titles: null,
                                                 selauthors: selauthors, 
                                                 selspras: selspras,                                              
                                                });
  } catch (err) {
    console.error(`Error while creating collection`, err.message);
    next(err);
  }
  

});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// display collection form
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/updatecollection/:id', async function(req, res, next) {
  try {
    // neue CollId holen
    let collid = req.params.id;
    // get Selection Fields
    let selauthors = await servAuthors.getAllAuthors(); 
    let selspras = await servSprachen.getAllSprachen();
    // get Collections + collections_titles
    let coll = await servCollections.getCollectionsForId(collid);
    if (coll.length === 0){
      try {
        let message = {};
        message.rc = 8;
        message.type = 'error';
        message.text = 'Kein Datensatz in collections für ID '+collid+' gefunden';

        let result = await servCollections.prepareDataForListCollections();
        result.messages.push(message);
        res.render('../views/pages/listcollections', { daten: result.data, mess: result.messages });
      } catch (err) {
        console.error(`Error while getting collections `, err.message);
        next(err);
      }
    }
    let collection = {};
    collection['data'] = coll;
    let collection_titles = await servCollTitles.getAllCollectionsTitlesForCollId(collid);
    // render the form
    res.render('../views/pages/collectionform', {mode: 'update', 
                                                 collection: collection, 
                                                 titles: collection_titles,
                                                 selauthors: selauthors, 
                                                 selspras: selspras,                                              
                                                });
  } catch (err) {
    console.error(`Error while creating collection`, err.message);
    next(err);
  }
});
///////////////////////////////////////////////////////////////////////////////////////////////////////////
// post collection form data
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/updatecollection/:id/:mode?',multer().none(), async function(req, res, next) {
  try {
    console.log(JSON.stringify(req.body));
    // Initialisierungen
    let data = {};
    let rcupdcollection;
    // neue CollId holen
    let collid = req.params.id;
    let mode = req.params.mode;
    // Formulardaten einlesen
    let formdata = await servCollections.checkCollectionsFormData(req.body);
    // Verbuchung collections_section
    switch(mode){
      case 'update':
        rcupdcollection = await servCollections.updateCollections(formdata);
        break;
      case 'create':
        rcupdcollection = await servCollections.createCollections(formdata); 
        break;
    }
    if (rcupdcollection.rc === 0){
      data.rc = 0;
      data.messages = rcupdcollection.messages;
    }
    // Rückgabe
    console.log(data);
    res.json(data);

  } catch (err) {
    let data = {};
    data.rc = 8;
    data.message = 'Error while posting collection form';
    data.error = err.code;
    res.json(data);
  }
  

});

/////////////////////////////////////////////////////////////////////////////////////////////////////////////
//// Display Collection (build HTML)
/////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/display/:id/:lang?/:notes?', async function(req, res, next) {
  // id given?
  let p_id = req.params.id;
  // language given (default = 1 = english)
  let spras = req.params.lang;
  // notes mit ausgeben
  let notes = req.params.notes;
  if (notes === undefined ){
    notes = false;
  } else {
    if (notes === 'true'){
      notes = true;
    } else if (notes === 'false'){
      notes = false;
    } else if (notes !== 'true' && notes !== 'false'){
      notes = false;
    }
  }
  // Init
  let htmltitle = '';
  
try {
  // Sprachen aus DB lesen
  let languages = await servSprachen.getAllSprachen();
  // Sections einlesen
  let sections = await servCollSections.getCollectionSectionsTextsForIdSpras(p_id,spras);
  // Menüeinträge und Texte holen
  let menuitems = await servCollSections.getMenuCollectionSection(p_id,spras,sections);
  // Collections Parameter lesen
  let collection = await servCollections.getCollectionsForId(p_id);
  if (sections.length !== 0){
    // Title für HTML Header
    htmltitle = sections[0].colltitle;
  }
  if (sections.length !== 0){
    res.render('../views/pages/collection', { collsects: sections, menu: menuitems, sprachen: languages, collid: p_id, spras: spras, title: htmltitle, cssfile: collection.cssfile, notes: notes });
  } else {
    res.json({rc: 8,message: 'Keine Sections gefunden für Sprache '+ spras,data: p_id});
  }
  //res.json(await collectionSections.getMultiple(p_id,spras));
} catch (err) {
  console.error(`Error while getting collection sections `, err.message);
  next(err);
}
});
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // Display Collection (build FOLIO SHOW)
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/buildhtmlfolios/:id/:lang?/:notes?', async function(req, res, next) {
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
  // get customizing
  const customizing = await servCustomizing.getFieldValuesForClass('buildhtmlfolios');
  
try {
  // Sprachen aus DB lesen
  let languages = await servSprachen.getAllSprachen();
  // Sections einlesen
  let sections = await servCollSections.getCollectionSectionsTextsForIdSpras(p_id,spras);
  // In sections 
  // Menüeinträge und Texte holen
  let menuitems = await servCollSections.getMenuCollectionSection(p_id,spras,sections);
  // Collections Parameter lesen
  let colltitle = await servCollections.getAllCollectionsTitlesForCollIdSpras(p_id,spras);
  if (colltitle) {
    if (colltitle.imgcss !== null && colltitle.imgcss !== ''){
      colltitle.imgcss = JSON.parse(colltitle.imgcss);
    } else {
      if (customizing !== false){
        colltitle.imgcss = JSON.parse(customizing.imgcss);
      }
    }
    if (colltitle.foliobackgroundimage === null ||  colltitle.foliobackgroundimage === '' ){
      if (customizing !== false){
        colltitle.foliobackgroundimage = customizing.foliobackgroundimage;
      }
    } 
  }
  // Title für HTML Header
  let htmltitle = sections[0].colltitle;
  if (sections.length !== 0){
    res.render('../views/pages/collectionfolio', { collsects: sections, menu: menuitems, sprachen: languages, collid: p_id, spras: spras, colltitle: colltitle, cssfile: 'collectionsfolio.css',notizen: notes });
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
router.get('/buildword/:id/:lang?', async function(req, res, next) {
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
  let sections = await servCollSections.getCollectionSectionsTextsForIdSpras(p_id,spras);
  // In sections 
  // Menüeinträge und Texte holen
  let menuitems = await servCollSections.getMenuCollectionSection(p_id,spras,sections);
  // Collections Parameter lesen
  let colltitle = await servCollections.getAllCollectionsTitlesForCollIdSpras(p_id,spras);
  if (colltitle) {
    if (colltitle.imgcss !== '' && colltitle.imgcss !== null){
      colltitle.imgcss = JSON.parse(colltitle.imgcss);
    }
    // Title für HTML Header
    htmltitle = colltitle.title;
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
          if (item.stype === 5){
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
          if (item.stype === 6){
            resultparagraphs = await servWordGenerator.defineTitleSub(item);  
            let sectiontitlemain = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
            wordsections.push({children: sectiontitlemain,properties: {type: SectionType.CONTINUOUS}});
          }
          // header 3
          if (item.stype === 3){
            resultparagraphs = await servWordGenerator.defineHeader(item);  
            let sectiontitlemain = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
            wordsections.push({children: sectiontitlemain,properties: {type: SectionType.NEXT_PAGE}});
          }
          // subheader 4
          if (item.stype === 4){
            resultparagraphs = await servWordGenerator.defineSubHeader(item);  
            let sectiontitlemain = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
            wordsections.push({children: sectiontitlemain,properties: {type: SectionType.CONTINUOUS}});
          }
          // Quote
          if (item.stype === 1){
            resultparagraphs = await servWordGenerator.defineQuote(item);  
            let sectionquotes = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections)
            wordsections.push({ children: sectionquotes,
                                properties: {type: SectionType.CONTINUOUS},
            });
          }
          // Bibleverse 7
          if (item.stype === 7){
            resultparagraphs = await servWordGenerator.defineBibleVerse(item);  
            if (resultparagraphs !== false){
              let sectionbibleverses = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
              wordsections.push({children: sectionbibleverses,properties: {type: SectionType.CONTINUOUS}});
            }
          }
          // comment 2
          if (item.stype === 2){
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
          if (item.stype === 8){
            resultparagraphs = await servWordGenerator.defineImagesGroup(item,'A4');  
            let sectionimagegroup = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
            wordsections.push({ children: sectionimagegroup,
                                properties: { type: SectionType.CONTINUOUS }
                                }
            );
          }
          // texts 9 (meistens Text senkrechte Linie Text, letzter darf kein Border rechts haben)
          if (item.stype === 9){
            resultparagraphs = await servWordGenerator.defineTextsGroup(item,'A4',olinstance);  
            let sectionimagegroup = await servWordGenerator.defineSection(resultparagraphs,properties,wordsections) 
            wordsections.push({ children: sectionimagegroup,
                                properties: { type: SectionType.CONTINUOUS }
                                }
            );
          }
          // mixed 10 (meist comment bild comment = row:3)
          if (item.stype === 10){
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
// get select options for collection titles via AJAX
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/seloptscollections/:spras?', async function(req, res, next) {
  let spras = req.params.spras;
  let selopts = await servCollTitles.getSelOptionsCollectionTitles(spras);
  res.json(selopts);
});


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
// delete collection with titles, collection_sections and sectiontexts
///////////////////////////////////////////////////////////////////////////////////////////////////////////
router.post('/deletecollection/:id', multer().none(), async function(req, res, next) {
  console.log(JSON.stringify(req.body));
  let delsections = req.body.delsections;
  let data = {};
  let message = {};
  data.messages = [];
  data.rc = 8;
  let collid = req.params.id;
  let cntdelcollsects = 0;
  let cntdeltexts = 0;
  let cntdelsects = 0;
  let cntdeltitles = 0;
  let cntdelcollection = 0;
  // Lösch Reihenfolge: Zuordnung collections_section,collections_titles,collections
  let coll = await servCollections.getCollectionsForId(collid);
  let titles = await servCollTitles.getAllCollectionsTitlesForCollId(collid);
  let collsects = await servCollSections.getAllCollectionsSectionForCollId(collid);
  if (collsects && collsects.length > 0){
    for (const collsect of collsects){
      let rccollsecttotal = await servCollSections.deleteCollectionsSectionsTotal(collsect,delsections);
      // TODO: Übernahme Ergebnis
      cntdelcollsects = cntdelcollsects + rccollsecttotal.counter.cntdelcollsects;
      cntdeltexts = cntdeltexts + rccollsecttotal.counter.cntdeltexts;
      cntdelsects = cntdelsects + rccollsecttotal.counter.cntdelsects;
    }
  }
  if (titles && titles.length > 0) {
    for (const title of titles){
      let rctitles = await servCollTitles.deleteCollectionTitles(title.collectionId);
      cntdeltitles = cntdeltitles + rctitles.changes;
    }
  }
  if (coll){
    let rccoll = await servCollections.deleteCollections(collid);
    cntdelcollection = cntdelcollection + rccoll.changes;
  }
  if (cntdelcollection > 0){
    data.rc = 0;
    message.rc = 0;
    message.type = 'success';
    message.text = cntdelcollection + " Collection mit allen Einträgen in collections_titles und collections_sections gelöscht (Titel: " + cntdeltitles + ",Collection Sections: " + cntdelcollsects + ")";
    data.messages.push(message);
    message = {};
  } else {
    data.rc = 8;
    message.rc = 8;
    message.type = 'error';
    message.text = "Collection konnte nicht gelöscht werden";
    data.messages.push(message);
    message = {};
  }
  // Rückgabe
  console.log(data);
  res.json(data);
});

////////////////////////////////////////////////////////////////////////////////////////////////////////////

////////////////////////////////////////////////////////////////////////////////////////////////////////////

module.exports = router;