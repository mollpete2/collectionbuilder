// const express = require('express');
// const path = require('path');
// const router = express.Router();
// const bodyParser = require('body-parser');
// const collectionSections = require('../services/collection_sections');
// const servCollectionTitles = require('../services/collections_titles_services');
// const collections = require('../services/collections_services');
// const sectiontexts = require('../services/sectiontexts');
// const authors = require('../services/authors');
// const sprachen = require('../services/sprachen');
// const sectiontypes = require('../services/section_types');
// const quotes = require('../services/quotes');
// const styles = require('../services/styles');
// const generals = require('../services/generals');
// var multer = require('multer');
// var upload = multer();
// var app = express();
// // set the view engine to ejs
// app.set('view engine', 'ejs');
// // Pfad auf Public setzen
// app.use(express.static(path.join(__dirname, 'public')));
// // Body Parser
// app.use(bodyParser.urlencoded({ extended: false }));
// app.use(bodyParser.json());
// // for parsing multipart/form-data
// app.use(upload.array()); 


// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // Display Collection Sections List for a collection
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.get('/listcollsects/:id/:lang?', async function(req, res, next) {
//   // Definitions
//   let spras = 0;
//   // id given?
//   let p_id = req.params.id;
//   // langauge given (default = 1 = english)
//   let p_lang = req.params.lang;
//   if (p_lang !== undefined){
//         spras = 1;
//     if (p_lang === 'de' || p_lang === 'DE' || p_lang === 'De' || p_lang === 'dE') {
//         spras = 2;
//     }
//   } else {
//     spras = 0;
//   } 
  
//     let sections = await collectionSections.getCollectionSectionsToBuildList(p_id);
//     let collectiontitle = await servCollectionTitles.getCollectionTitleForCollIdForSpras(p_id,spras);

//     console.log('Test');
// });

// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // create Collection Sections Text 
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.get('/createcollsect/:coll/:type?', async function(req, res, next) {
//   // TODO: Prüfungen übergebene Daten  einbauen + Customizing Werte holen
//   let p_collid = req.params.coll * 1;
//   // Collection einlesen

//   let p_type = req.params.type;
//   let spras = 1;
//   let authorid = 2;
//   let sectgroup = 0;


//   ////////////////////////////////////
//   let data = {};
//   let rcresult = {};
//   try {
//     // Collection Title einlesen
//     let colltitle = await collections.getCollection(p_collid,spras);
//     // nächste Collection Sections Id holen
//     let sectid = await collectionSections.getNewIdFromCollectionsSection();
//     // nächste Sequence ermitteln
//     let sectsequence = await collectionSections.getNewSequenceFromCollectionsSection(p_collid);
//     // Wenn Type vorgegeben und gültig, Leerfeldersatz mit Vorbelegungen
//     if (p_type !== undefined){
//       switch (p_type) {
//         case 'comment':
//           data = {collid: p_collid, 
//                   colltitle: colltitle.slug, 
//                   sectid: sectid, 
//                   //TODO: aus Customizing lesen
//                   sectauthorid: colltitle.author, 
//                   secttype: 2, 
//                   sectsequence: sectsequence, 
//                   sectquote: '', 
//                   sectclass: 'comment', 
//                   sectgruppe: sectgroup,
//                   sectslug: ''
//                 };
//           break;
//           case 'commentbackground':
//             data = {collid: p_collid, 
//                     colltitle: colltitle.slug, 
//                     sectid: sectid, 
//                     //TODO: aus Customizing lesen
//                     sectauthorid: colltitle.author,  
//                     secttype: 2, 
//                     sectsequence: sectsequence, 
//                     sectquote: '', 
//                     sectclass: 'comment_backgroundcolor', 
//                     sectgruppe: sectgroup,
//                     sectslug: ''
//                   };
//             break;  
//             case 'commentframed':
//               data = {collid: p_collid, 
//                       colltitle: colltitle.slug, 
//                       sectid: sectid, 
//                       //TODO: aus Customizing lesen
//                       sectauthorid: colltitle.author, 
//                       secttype: 2, 
//                       sectsequence: sectsequence, 
//                       sectquote: '', 
//                       sectclass: 'comment_framed', 
//                       sectgruppe: sectgroup,
//                       sectslug: ''
//                     };
//               break;      
//         case 'header':
//             data = {collid: p_collid, 
//                     colltitle: colltitle.slug, 
//                     sectid: sectid, 
//                     //TODO: aus Customizing lesen
//                     sectauthorid: colltitle.author, 
//                     secttype: 3, 
//                     sectsequence: sectsequence, 
//                     sectquote: '', 
//                     sectclass: 'header', 
//                     sectgruppe: sectgroup,
//                     sectslug: ''
//                   };
//           break;
//         case 'subheader':
//             data = {collid: p_collid, 
//                     colltitle: colltitle.slug, 
//                     sectid: sectid, 
//                     //TODO: aus Customizing lesen
//                     sectauthorid: colltitle.author, 
//                     secttype: 4, 
//                     sectsequence: sectsequence, 
//                     sectquote: '', 
//                     sectclass: 'subheader', 
//                     sectgruppe: sectgroup,
//                     sectslug: ''
//                   };
//           break;
//         default:

//       }

//     } else {
//       //Leerfeldersatz ohne Vorbelegungen
//       data = {collid: p_collid, 
//               colltitle: colltitle.slug, 
//               sectid: sectid, 
//               sectauthorid: colltitle.author, 
//               secttype: '', 
//               sectsequence: sectsequence, 
//               sectquote: '', 
//               sectclass: '', 
//               sectgruppe: sectgroup,
//               sectslug: ''
//             };
//     }
//     // Vorbelegung der Felder anhand type 

//     // Auswahllisten für Selectionsfelder aufbauen    
//     let selcollections = await collections.getAllCollections(spras);
//     let selopts = await sectiontexts.getSelOptionsSectionText(spras);
//     let languages = selopts.languages;
//     let secttypes = selopts.secttypes;
//     let selquotes = selopts.selquotes;
//     let css = selopts.css;
//     let selauthors = selopts.selauthors;
//     // Formular aufrufen mit Vorbelegungsdaten
//     //console.log(collsect.data)
//     if (p_type === undefined){
//       res.render('../views/pages/collectionsection', {mode: 'create', 
//                                                       collsect: data, 
//                                                       selcoll: selcollections, 
//                                                       selauthors: selauthors, 
//                                                       sectypes: secttypes, 
//                                                       selquotes: selquotes,
//                                                       css: css  ,
//                                                       selspras: languages,
//                                                       spras: spras                                                
//                                                     });
//     } else {
//       res.render('../views/pages/comments_headers', {mode: 'create', 
//                                                      collsect: data, 
//                                                      selcoll: selcollections, 
//                                                      selauthors: selauthors, 
//                                                      sectypes: secttypes, 
//                                                      selquotes: selquotes,
//                                                      css: css,
//                                                      selspras: languages,
//                                                      spras: spras                                                 
//                                                     });
//     }
    

//   } catch (err) {
//     console.error(`Error while getting collection section `, err.message);
//     next(err);
//   }


// });
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // create Collection Sections Text 
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.post('/createcollsect/:coll/:type?', async function(req, res, next) {
//   console.log(JSON.stringify(req.body));
//   let rcstring = '';
//   let p_collid = req.params.coll;
//   let spras = 1;
  
//   let action = req.body.action;
//   // Formulardaten einlesen
//   let formdata = await collectionSections.getformdata(req.body);
//   // slug aus Text erzeugen
//   let textslug = formdata.text.slice(0,40) + '...';
//   formdata.slug = generals.strip(textslug);
//   // Verbuchung collections_section function createNewCollectionsSection(newcollsectid,collectionid,newquote,type,style,authorid,sequence){
//   //let rcupdcollsect = collectionSections.createNewCollectionsSection(formdata['collsectionid'],formdata['collection'],formdata['copiedquote'],formdata['type'],formdata['style'],formdata['authorid'],formdata['sequence'], formdata['gruppe'], formdata['slug'] );
//   let rcupdcollsect = await collectionSections.createNewCollectionsSection(formdata);
//   rcstring = "Änderungen in Tabelle collections_section gebucht."
  
//   // Verbuchung 
//   formdata.collsectionid = formdata.id;
//   formdata.counter = formdata.gruppe;
//   // Vorbelegungen pro type
//   if (formdata.type === 1){
//     // Quote
//     formdata.type_style = 'quote grid_area_quote r-fit-text';
//     formdata.header_style = 'quoteheader text50 opa7';
//   }
//   let rcupdsecttext = await sectiontexts.createSectText(formdata);
//   if (rcupdsecttext.changes === 1){
//     rcstring = rcstring + " / Änderungen in Tabelle sectiontexts gebucht.";
//   };

//   if ( rcstring === '' ) {
//     rcstring = "Keine Änderungen gebucht";
//   }
//   // Rückgabe
//   console.log(rcstring);
//   // Routing
//   res.redirect('/listcollsects/'+p_collid);
// });
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // edit Collection Sections Text 
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.get('/editcollsect/:coll?/:section?/:lang?', async function(req, res, next) {
//   // Prüfungen übergebene Daten vorhanden
//   let p_collid = req.params.coll;
//   let p_sectid = req.params.section;
//   let p_lang = req.params.lang;
//   let spras = 1;
//   if (p_lang === 'de' || p_lang === 'DE' || p_lang === 'De' || p_lang === 'dE') {
//       spras = 2;
//   }
//   try {
//     // Collection Sections einlesen, dabei Texte als Unterarray
//     let collsect = await collectionSections.getCollectionSectionkpl(p_collid,p_sectid);
//     // Abbruch, wenn keine Texte gefunden
//     // if (collsect.texts.length === 0){
//     //   res.send('No data found in dbcollections')
//     // }
//     // Auswahllisten für Selectionsfelder aufbauen    
//     let selcollections = await collections.getAllCollections(spras);
//     let autoren = await authors.getAllAuthors();
//     let selopts = await sectiontexts.getSelOptionsSectionText(spras);
//     let languages = selopts.languages;
//     let secttypes = selopts.secttypes;
//     let selquotes = selopts.selquotes;
//     let css = selopts.css;
//     // 1. Collids mit slug für POPUP zum re-assign von sectiontexts
//     let sel_collids = await collections.getAllCollections();
//     // Formular aufrufen mit Daten
//     //console.log(collsect.data)
//     res.render('../views/pages/collectionsection', {mode: 'update', 
//                                                     collsect: collsect, 
//                                                     selcoll: selcollections, 
//                                                     selauthors: autoren, 
//                                                     selspras: languages, 
//                                                     sectypes: secttypes, 
//                                                     selquotes: selquotes,
//                                                     css: css,
//                                                     selcolls: sel_collids 
//                                                   });

//   } catch (err) {
//     console.error(`Error while getting collection section `, err.message);
//     next(err);
//   }


// });
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // save Collection Sections Text (TODO: prüfen, ob überhaupt noch verwendet)
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.post('/editcollsect/:coll?/:section?/:lang?', async function(req, res, next) {
//   let rcstring = '';
//   let p_collid = req.params.coll;
//   let p_sectid = req.params.section;
//   let p_lang = req.params.lang;
//   let spras = 1;
//   if (p_lang === 'de' || p_lang === 'DE' || p_lang === 'De' || p_lang === 'dE') {
//       spras = 2;
//   }
//   let action = req.body.action;
//   // Formulardaten einlesen
//   let formdata = await collectionSections.getformdata(req.body);
//   // Verbuchung collections_section
//   let rcupdcollsect = await collectionSections.updateCollectionSection(formdata,spras);
//   if (rcupdcollsect.changes === 1){
//     rcstring = "Änderungen in Tabelle collections_section gebucht."
//   }
//   // Verbuchung sectiontexts
//   let rcupdsecttext = await sectiontexts.updateSectText(formdata,spras);
//   if (rcupdsecttext.changes === 1){
//     rcstring = rcstring + " / Änderungen in Tabelle sectiontexts gebucht.";
//   };

//   if ( rcstring === '' ) {
//     rcstring = "Keine Änderungen gebucht";
//   }
//   // Rückgabe
//   console.log(rcstring);
//   // Routing
//   // if (action === '/listcollsects'){
//   //   res.redirect('/listcollsects/');
//   // } else {
//     res.redirect(action);
//   // }
  

// });
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // save Collection Sections 
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.post('/updatecollsect/:mode', multer().none(),async function(req, res, next) {
//   console.log(JSON.stringify(req.body));
//   let data = {};
//   data.rc = 8;
//   let mode = req.params.mode;
//   let rcupdcollsect;
//   try {
//     //let action = req.body.action;
//     // Formulardaten einlesen
//     let formdata = await collectionSections.getformdata(req.body);

//     // Verbuchung collections_section
//     switch(mode){
//       case 'update':
//         rcupdcollsect = await collectionSections.updateCollectionSection(formdata);
//         break;
//       case 'create':
//         rcupdcollsect = await collectionSections.createNewCollectionsSection(formdata); 
//         break;
//     }
//     if (rcupdcollsect.changes === 1){
//       data.rc = 0;
//       data.message = "Änderungen in Tabelle collections_section gebucht."
//     }
//     // Rückgabe
//     console.log(data);
//     res.json(data);
// } catch (err) {
//     data.rc = 8;
//     data.error = err.message;
//     data.message = 'Fehler beim Speichern auf der DB';
//     res.json(data);
// }
// });
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // delete Collections Section
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.post('/deletecollsect/:id',  async function(req, res, next) {
//   let id = req.params.id;
//   let data = {};
//   let anzahltextedel = 0;
//   //zuerst Texte löschen 
//   let rcnumbertxt = await sectiontexts.getNumberTextsForSectId(id);
//   let anzahltexte = rcnumbertxt.anzahl;
//   if (anzahltexte > 0){
//     let rctextdel = await sectiontexts.deleteSectTextsForSectId(id); 
//     anzahltextedel = rctextdel.changes;
//   }
//   let rccollsect = await collectionSections.deleteCollectionSection(id);
//   if (rccollsect.changes > 0) {
//     data.rc = 0;
//     data.delcoll = rccollsect.changes;
//     data.message = 'Gelöschte Texte: ' + anzahltextedel + ' Gelöschte Collsection: ' + rccollsect.changes;
//       res.json(data);
//   } else {
//     data.rc = 8;
//     data.message = 'Keine Sätze gelöscht';
//     res.json(data);
//   }
// });
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // save Sectiontext
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.post('/updatesectiontext', multer().none(), async function(req, res, next) {
//   console.log(JSON.stringify(req.body));
//   let data = {};
//   data.rc = 8;
//   //let action = req.body.action;
//   // Formulardaten einlesen
//   let formdata = await sectiontexts.getformdata(req.body);

//   // Verbuchung collections_section
//   let rcupdsecttext = await sectiontexts.updateSectText(formdata);
//   if (rcupdsecttext.changes === 1){
//     data.rc = 0;
//     data.message = "Änderungen in Tabelle sectiontexts gebucht."
//   }
//   // Rückgabe
//   console.log(data);
//   res.json(data);
// });

// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // save neuen Sectiontext
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.post('/createsectiontext', multer().none(), async function(req, res, next) {
//   console.log(JSON.stringify(req.body));
//   let data = {};
//   data.rc = 8;
//   //let action = req.body.action;
//   // Formulardaten einlesen
//   let formdata = await sectiontexts.getformdata(req.body);

//   // Verbuchung collections_section
//   let rcupdsecttext = await sectiontexts.createSectText(formdata);
//   if (rcupdsecttext.changes === 1){
//     data.rc = 0;
//     data.message = "Änderungen in Tabelle sectiontexts gebucht."
//   }
//   // Rückgabe
//   console.log(data);
//   res.json(data);
// });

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
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // delete Sectiontext
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.post('/deletesectiontext', async function(req, res, next) {
//   console.log(JSON.stringify(req.body));
//   let data = {};
//   data.rc = 8;
//   // Verbuchung collections_section
//   let rcdeletesecttext = await sectiontexts.deleteSectText(req.body);
//   if (rcdeletesecttext.changes === 1){
//     data.rc = 0;
//     data.message = "Satz in Tabelle sectiontexts gelöscht."
//   }
//   // Rückgabe
//   console.log(data);
//   res.json(data);
// });

// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // get select options for section texts via AJAX
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.get('/seloptsecttext/:collsectid/:spras',  async function(req, res, next) {
//   let spras = req.params.spras;
//   let collsectionid = req.params.collsectid;
//   let selopts = await sectiontexts.getSelOptionsSectionText(collsectionid,spras);
//   res.json(selopts);
// });
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// // get collections sections per collid via AJAX
// ///////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.get('/getsectionspercollid/:collid',  async function(req, res, next) {
//   let collid = req.params.collid;
//   let resultsections = await collectionSections.getAllCollectionsSectionTextsForCollidForF4(collid);
//   res.json(resultsections);
// });
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// // translate collection_section: sendet Formular mit collection, collection_section, Zielsprache
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.get('/getcollectionsection/:collid?/:sectid?', async function(req, res) {
//   let collid = req.params.collid;
//   let sectid = req.params.sectid;
//   let resultcollections = await collections.getAllCollections();
//   if (resultcollections.length > 0){
//     resultcollections.rc = 0;
//   } else {
//     resultcollections.rc = 8;
//   }
//   let resultsprachen = await sprachen.getAllSprachenF4();
//   if (resultsprachen.length > 0) {
//     resultsprachen.rc = 0;
//   } else {
//     resultsprachen.rc = 8;
//   }
//   res.render('../views/pages/choosecollsecttotranslate', { collId: collid, sectId: sectid, collections: resultcollections , collectionsrc: resultcollections.rc, collid: collid, sprachenrc: resultsprachen.rc, sprachen: resultsprachen });

// });
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// // Bible API Interface: Aufruf über fetchAPI, enthält Formulardaten
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.post('/createsectiontranslation', multer().none(), async function(req, res, next) {
//   // Initialisierungen
//   let rcresult = {};
//   let rcupdcollsect = {};
//   // get Form Values
//   console.log(JSON.stringify(req.body));
//   let data = {};
//   data.rc = 8;
//   let followup = req.body.action;
//   // Formdaten prüfen
//   let datacheck = await collectionSections.checkTranslationFormData(req.body);
//   if (datacheck.rc !== 0) {
//      rcresult.rc = datacheck.rc;
//      rcresult.message = datacheck.messages;
//      res.json(rcresult);
//   }
//   // Aufruf Translation Methoden
//   rcupdcollsect = await collectionSections.translateCollectionSection(datacheck.collid,datacheck.spras,datacheck.section);
//   rcupdcollsect.collid = datacheck.collid;
//   rcupdcollsect.sectid = datacheck.section;
//   // Rückgabe
//   res.json(rcupdcollsect);
// });
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// // Umsetzung von Bible Header nach Link
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.get('/createbiblelink/:type?/:spras?', multer().none(), async function(req, res, next) {
//   // Initialisierungen
//   let rcresult = {};
//   let type = req.params.type;
//   let spras = req.params.spras;
//   // Aufruf FB
//   rcresult = await collectionSections.buildBibleLinkFromHeader(type,spras);
//   console.log('geänderte Section Texts: ' + rcresult.changes);
//   // Rückgabe
//   res.json(rcresult);
// });
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// // Übersetzung aller Sectiontexts einer Collection in Zielsprache
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.get('/translateallsectiontexts/:collid/:zielspras/:translator', multer().none(), async function(req, res, next) {
//   // Initialisierungen
//   let rcresult = {};
//   rcresult.changes = 0;
//   let rctext = {};
//   let collid = req.params.collid;
//   let zielspras = parseInt(req.params.zielspras);
//   let translator = parseInt(req.params.translator);
//   // TODO: Eingaben prüfen / nur 1=englisch und 2=deutsch sind erlaubt, später aus Sprachtabelle holen

//   // Holen alle Collection Sections zur Collid
//   let collsecttotranslate = await collectionSections.getAllCollectionsSectionForCollIdToTranslate(collid);
//   for (const section of collsecttotranslate) {
//     // Aufruf FB
//     rctext = await sectiontexts.translateTextsFromCollSect(section,zielspras,translator);
//     rcresult.changes = rcresult.changes + rctext.changes;
//   }
//   console.log('übersetzte Section Texts: ' + rcresult.changes);
//   // Rückgabe
//   res.json(rcresult);
// });
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// // Übersetzung einer Section in Zielsprache
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.post('/translatesection/', multer().none(), async function(req, res, next) {
//   console.log(JSON.stringify(req.body));
//   // Initialisierungen
//   let rcresult = {};
//   rcresult.rc = 8;
//   let rctranslatedsection = {};
//   // Formulardaten einlesen
//   let formdata = req.body;
//   let translatedform = await sectiontexts.translateText(formdata,0);
//   rcresult.rc = translatedform.rc;
//   rcresult.translatedtext = translatedform.newtext;
//   rcresult.messages = translatedform.messages;
//   res.json(rcresult);
// });
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// // Einfügen der Bibel Links
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.get('/addbiblelink/:collid', multer().none(), async function(req, res, next) {
//   // Initialisierungen
//   let rcresult = {};
//   rcresult.changes = 0;
//   let rctext = {};
//   let collid = req.params.collid;

//   // Holen alle Collection Sections zur Collid
//   let collsecttoaddbiblelink = await collectionSections.getAllCollectionsSectionForCollIdToTranslate(collid);
//   for (const section of collsecttoaddbiblelink) {
//     // Aufruf FB
//     if (section.type === 7) {
//       rctext = await sectiontexts.addBibleLinkToSection(section);
//       rcresult.changes = rcresult.changes + rctext.changes;
//     }
//   }
//   console.log('Hinzugefügte Bible Links: ' + rcresult.changes);
//   // Rückgabe
//   res.json(rcresult);
// });
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// // Tausche <ul> in <ul><strong>
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// router.get('/addstrongtoul/:collid/:type', multer().none(), async function(req, res, next) {
//   // Initialisierungen
//   let rcresult = {};
//   rcresult.changes = 0;
//   let rctext = {};
//   let collid = req.params.collid;
//   let type = req.params.type;
//   // Aufruf FB
//   rcresult = await collectionSections.addstrongtoul(collid,type);
  
//   console.log('Geänderte Sectiontexts: ' + rcresult.changes);
//   // Rückgabe
//   res.json(rcresult);
// });
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////
// module.exports = router;
