const express = require('express');
const router = express.Router();
const sprachen = require('../services/sprachen')
const collectionsections = require('../services/collection_sections');
const siteservices = require('../services/site');


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// zeigt die How To Seite an
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/howto/:id/:lang?', async function(req, res) {
   // id given?
   let p_id = req.params.id;
   // langauge given (default = 1 = english)
   let spras = 1;
       spras = req.params.lang;
  //  if (p_lang === 'de' || p_lang === 'DE' || p_lang === 'De' || p_lang === 'dE') {
  //      spras = 2;
  //  }
  // locale
  let locale = req.get.locale; 
  let languages = await sprachen.getAllSprachen();
  // Menu 
  let sections = await collectionsections.getMultipleCollectionSections(p_id,spras);
  let menuitems = await siteservices.getMenuCollectionSection(p_id,spras,sections);
  // howto Text
  let text = await siteservices.getHowToText(p_id,spras);
  // render page
  res.render('../views/pages/howto', {sprachen: languages, menu: menuitems, collid: p_id, spras: spras, text: text});
 
});

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// zeigt die author Seite an
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/author/:id/:lang?', async function(req, res) {
  // id given?
  let p_id = req.params.id;
  // langauge given (default = 1 = english)
  let p_lang = req.params.lang;
  let spras = 1;
  spras = req.params.lang;
  // if (p_lang === 'de' || p_lang === 'DE' || p_lang === 'De' || p_lang === 'dE') {
  //     spras = 2;
  // }
  // locale
  let locale = req.get.locale; 
  let languages = await sprachen.getAllSprachen();

  let sections = await collectionsections.getMultipleCollectionSections(p_id,spras);
  let menuitems = await siteservices.getMenuCollectionSection(p_id,spras,sections);
  // author Text
  let text = await siteservices.getAuthorText(p_id,spras);
  // render page
  res.render('../views/pages/author', {sprachen: languages, menu: menuitems, collid: p_id, spras: spras, text: text});
 
});

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// zeigt die impressum Seite an
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
router.get('/impressum/:id/:lang?', async function(req, res) {
  // id given?
  let p_id = req.params.id;
  // langauge given (default = 1 = english)
  let p_lang = req.params.lang;
  let spras = 1;
  spras = req.params.lang;
  // if (p_lang === 'de' || p_lang === 'DE' || p_lang === 'De' || p_lang === 'dE') {
  //     spras = 2;
  // }
  // locale
  let locale = req.get.locale; 
  let languages = await sprachen.getAllSprachen();

  let sections = await collectionsections.getMultipleCollectionSections(p_id,spras);
  let menuitems = await siteservices.getMenuCollectionSection(p_id,spras,sections);
  // impressum Text
  let text = await siteservices.getImpressumText(p_id,spras);
  // render page
  res.render('../views/pages/impressum', {sprachen: languages, menu: menuitems, collid: p_id, spras: spras, text: text});
 
});


module.exports = router;