const path = require('path');
const helper = require('../helper');
const Database = require('better-sqlite3');
const dbdata= new Database('./db/data.db');
const customizing = require('./customizing_services');
const { getTable } = require('officegen/lib/pptx/genofficetable');
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Paragraphentext aus Weckruf-Datenbank in englisch (Original)
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getMessageParagraph(sermon,paragraph){
  return new Promise(async(resolve) => {
    let sql = "select messages.id AS sermonid, paragraphs.number AS quotenr, paragraphs.text AS quotetext " + 
    "from messages LEFT JOIN paragraphs ON paragraphs.messageId = messages.id " +
    "where messages.slug = ? and paragraphs.translationId IS NULL and paragraphs.number = ?"; 
    const rows = await query_messages_paragraph(sql,sermon,paragraph);
    const data = helper.emptyOrRows(rows);

    return resolve(data);
  })
}

async function query_messages_paragraph(sql,sermon,paragraph) {
  return new Promise(async(resolve) => {
    const result = dbdata.prepare(sql).get(sermon,paragraph);
    return resolve(result);  
  }) 
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Paragraphentext aus Weckruf-Datenbank mit TranslatorId
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getMessageParagraphTranslator(sermonslug,paragraph,translatorslug = null){
  return new Promise(async(resolve,reject) => {
    let rows = '';
    let data = '';
    
      if (translatorslug !== null){
        let sql = "select messages.id AS sermonid, paragraphs.number AS quotenr, paragraphs.text AS quotetext, paragraphs.translationId AS translation, translations.slug AS creator  " + 
                "from messages LEFT JOIN translations ON messages.id = translations.messageId " +
                "LEFT JOIN paragraphs ON paragraphs.messageId = messages.id AND paragraphs.translationId = translations.id " +
                "where messages.slug = ? and paragraphs.number = ? and translations.slug = ? and paragraphs.text <> '' and paragraphs.text IS NOT NULL and paragraphs.state = 'published' ";
        rows = await query_messages_paragraph_translator(sql,sermonslug,paragraph,translatorslug);
        data = await helper.emptyOrRows(rows);
        //TODO: wenn kein Ergebnis de-1 vor Translatorslug stellen, kann entfernt werden wenn data.db bereinigt ist
        if (rows === undefined){
          let transcorrect = 'de-' + translatorslug;
          let sql = "select messages.id AS sermonid, paragraphs.number AS quotenr, paragraphs.text AS quotetext, paragraphs.translationId AS translation, translations.slug AS creator  " + 
                "from messages LEFT JOIN translations ON messages.id = translations.messageId " +
                "LEFT JOIN paragraphs ON paragraphs.messageId = messages.id AND paragraphs.translationId = translations.id " +
                "where messages.slug = ? and paragraphs.number = ? and translations.slug = ? and paragraphs.text <> '' and paragraphs.text IS NOT NULL and paragraphs.state = 'published' ";
          rows = await query_messages_paragraph_translator(sql,sermonslug,paragraph,transcorrect);
          data = helper.emptyOrRows(rows);
        }
      } else {
        // Kein Übersetzer mitgegeben, dann zunächst nach PetMol = 42 suchen und wenn leer, dann irgendwer
        let sql = "select messages.id AS sermonid, paragraphs.number AS quotenr, paragraphs.text AS quotetext, paragraphs.translationId AS translation, translations.slug AS creator " + 
                "from messages LEFT JOIN translations ON messages.id = translations.messageId " +
                "LEFT JOIN paragraphs ON paragraphs.messageId = messages.id AND paragraphs.translationId = translations.id " +
                "where messages.slug = ? and paragraphs.number = ? and translations.slug = ? and paragraphs.text <> '' and paragraphs.text IS NOT NULL and paragraphs.state = 'published' ";
        rows = await query_messages_paragraph_translator(sql,sermonslug,paragraph,'PetMol');
        if (!rows){
          let sql = "select messages.id AS sermonid, paragraphs.number AS quotenr, paragraphs.text AS quotetext, paragraphs.translationId AS translation, translations.slug AS creator  " + 
                "from messages LEFT JOIN translations ON messages.id = translations.messageId " +
                "LEFT JOIN paragraphs ON paragraphs.messageId = messages.id AND paragraphs.translationId = translations.id " +
                "where messages.slug = ? and paragraphs.number = ? and translations.slug IS NOT NULL and paragraphs.text <> '' and paragraphs.text IS NOT NULL and paragraphs.state = 'published' ";
          rows = await query_messages_paragraph_wotranslator(sql,sermonslug,paragraph);
        }
        data = helper.emptyOrRows(rows);
      }
    
    return resolve(data);
  })
}

async function query_messages_paragraph_translator(sql,sermon,paragraph,translator) {
  return new Promise((resolve,reject) => {
    const result = dbdata.prepare(sql).get(sermon,paragraph,translator);
    return resolve(result);   
  })
}

async function query_messages_paragraph_wotranslator(sql,sermon,paragraph) {
  return new Promise((resolve,reject) => {
    const result = dbdata.prepare(sql).get(sermon,paragraph);
    return resolve(result);  
  }) 
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Übersetzerkürzel über users.id
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSignumTranslatorById(id){
  return new Promise(async(resolve,reject) => {
      let sql = "select t2.slug AS creator from translations AS t2 where t2.id = ?" ;
      rows = await query_messages_paragraph_creator(sql,id);
      data = helper.emptyOrRows(rows);
    
    return resolve(data);
  })
}

async function query_messages_paragraph_creator(sql,id) {
  return new Promise((resolve,reject) => {
    const result = dbdata.prepare(sql).get(id);
    return resolve(result);  
  }) 
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// holt die Id aus der Tabelle data.users zur signum
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getTranslatorIdFromSignum(translator){
    return new Promise(async (resolve,reject) => {
      let sql = "select id from users where signum = ?" ;
      rows = await query_users_id_from_signum(sql,translator);
      data = helper.emptyOrRows(rows);
      return resolve(data);
    })  
      
}

async function query_users_id_from_signum(sql,translator) {
  return new Promise((resolve,reject) => {
    const result = dbdata.prepare(sql).get(translator);
    return resolve(result);  
  }) 
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// holt die Id aus der Tabelle messages 
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getIdFromSlug(slug){
    return new Promise(async (resolve,reject) => {
      let sql = "select id from messages where slug = ?" ;
      rows = await query_messages_id_from_slug(sql,slug);
      data = helper.emptyOrRows(rows);
      return resolve(data);
    })  
      
}

async function query_messages_id_from_slug(sql,slug) {
  return new Promise((resolve,reject) => {
    const result = dbdata.prepare(sql).get(slug);
    return resolve(result);  
  }) 
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// exports
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
  getMessageParagraph,
  getMessageParagraphTranslator,
  getSignumTranslatorById,
  getTranslatorIdFromSignum,
  getIdFromSlug
}