const dbsqlite = require('./dbsqlite');
const helper = require('../helper');

// legt ein neues Quote in dbcollection an
async function createQuoteText(quoteid,spras,messagequote,linkorig) {
    return new Promise(async (resolve) => {
        let link = linkorig;
        let text = messagequote.quotetext;
        let values = {id: quoteid,spras: spras, link: link, text: text};
        let sql = "INSERT INTO quotetexts VALUES (:id, :spras, :link, :text )";
        const rows = await dbsqlite.query_quotetext_insert(sql,values);
        const data = await helper.emptyOrRows(rows);
        return resolve(data);
    })
 }
 
 
 
 // Module Export
 module.exports = {
     createQuoteText
 }