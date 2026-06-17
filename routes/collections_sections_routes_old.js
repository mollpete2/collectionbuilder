// const express = require('express');
// const path = require('path');
// const router = express.Router();
// const bodyParser = require('body-parser');
// const collectionSections = require('../services/collections_sections');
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
// // delete Collections Sections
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
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////
// // EXPORTS
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////
// module.exports = router;
