const helper = require('../helper');
const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
///////////////////////////////////////////////////////////////////////////////////////////////////
// legt ein neues Quote in dbcollection an
///////////////////////////////////////////////////////////////////////////////////////////////////
async function createQuoteText(quoteid,spras,messagequote,linkorig) {
    return new Promise(async (resolve) => {
        let link = linkorig;
        let text = messagequote.quotetext;
        let values = {id: quoteid,spras: spras, link: link, text: text};
        let sql = "INSERT INTO quotetexts VALUES (:id, :spras, :link, :text )";
        const rows = await query_quotetext_insert(sql,values);
        const data = await helper.emptyOrRows(rows);
        return resolve(data);
    })
 }
 
 async function query_quotetext_insert(sql,values){
    return new Promise((resolve) => {
      const stmt = dbcollections.prepare(sql);
      const result = stmt.run({ id: values.id,
                                spras: values.spras,
                                link: values.link,
                                text: values.text
                              });
      return resolve(result);     
    })           
  }
 ///////////////////////////////////////////////////////////////////////////////////////////////////
 // Module Export
 ///////////////////////////////////////////////////////////////////////////////////////////////////
 module.exports = {
     createQuoteText
 }