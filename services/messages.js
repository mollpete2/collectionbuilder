const helper = require('../helper');
const dbsqlite = require('../services/dbsqlite');
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Paragraphentext aus Weckruf-Datenbank in englisch (Original)
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getMessageParagraph(sermon,paragraph){
  return new Promise((resolve) => {
    let sql = "select messages.id AS sermonid, paragraphs.number AS quotenr, paragraphs.text AS quotetext " + 
    "from messages LEFT JOIN paragraphs ON paragraphs.messageId = messages.id " +
    "where messages.slug = ? and paragraphs.translationId IS NULL and paragraphs.number = ?"; 
    const rows = dbsqlite.query_messages_paragraph(
    sql,sermon,paragraph
    );
    const data = helper.emptyOrRows(rows);

    return resolve(data);
  })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Paragraphentext aus Weckruf-Datenbank mit TranslatorId
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getMessageParagraphTranslator(sermonslug,paragraph,translatorid){
  return new Promise((resolve,reject) => {
    let rows = '';
    let data = '';
    if (translatorid > 0){
      let sql = "select messages.id AS sermonid, paragraphs.number AS quotenr, paragraphs.text AS quotetext, paragraphs.translationId AS creator " + 
              "from messages LEFT JOIN paragraphs ON paragraphs.messageId = messages.id " +
              "where messages.slug = ? and paragraphs.number = ? and paragraphs.createdById = ? ";
      rows = dbsqlite.query_messages_paragraph_translator(sql,sermonslug,paragraph,translatorid);
      data = helper.emptyOrRows(rows);
    } else {
      // Kein Übersetzer mitgegeben, dann zunächst nach PetMol = 42 suchen und wenn leer, dann irgendwer
      let sql = "select messages.id AS sermonid, paragraphs.number AS quotenr, paragraphs.text AS quotetext, paragraphs.translationId AS creator " + 
              "from messages LEFT JOIN paragraphs ON paragraphs.messageId = messages.id " +
              "where messages.slug = ? and paragraphs.number = ? and paragraphs.createdById = ? ";
      rows = dbsqlite.query_messages_paragraph_translator(sql,sermonslug,paragraph,42);
      if (!rows){
        let sql = "select messages.id AS sermonid, paragraphs.number AS quotenr, paragraphs.text AS quotetext, paragraphs.translationId AS creator " + 
        "from messages LEFT JOIN paragraphs ON paragraphs.messageId = messages.id " +
        "where messages.slug = ? and paragraphs.number = ? and paragraphs.translationId IS NOT NULL and paragraphs.text <> '' and paragraphs.text IS NOT NULL and paragraphs.state = 'published' ";
        rows = dbsqlite.query_messages_paragraph_wotranslator(sql,sermonslug,paragraph);
      }
      data = helper.emptyOrRows(rows);
    }
    return resolve(data);
  })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Übersetzerkürzel über users.id
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSignumTranslatorById(id){
  return new Promise((resolve,reject) => {
      let sql = "select t2.slug AS creator from translations AS t2 where t2.id = ?" ;
      rows = dbsqlite.query_messages_paragraph_creator(sql,id);
      data = helper.emptyOrRows(rows);
    
    return resolve(data);
  })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// exports
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
  getMessageParagraph,
  getMessageParagraphTranslator,
  getSignumTranslatorById
}