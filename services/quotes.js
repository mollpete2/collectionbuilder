const dbsqlite = require('./dbsqlite');
const helper = require('../helper');

// prüft, ob Kombination idext und sermon schon vorhanden ist
async function quoteExist(messagequote){
    return new Promise( async (resolve) => {
        let rc ;
        let question = true;
        let idext = 'W-' + messagequote.quotenr;
        let sermonid = messagequote.sermonid;
        let values = {idext: idext, sermon: sermonid};
        let sql = 'SELECT * FROM quotes WHERE idext = :idext AND sermon = :sermon';
        const rows = await dbsqlite.query_QuoteByIdextSermon(sql,values);
        const data = await helper.emptyOrRows(rows);
        if (data === false){
            rc = {question: false};
        } else {
            rc = {question: true, id: data.id}
        }
        return resolve(rc);
    })
    
}

// legt ein neues Quote in dbcollection an
async function addQuote(sermon,messagequote) {
    return new Promise( async (resolve) => {
        // neue Nummer festlegen
        let newquoteid =  await getNewIdFromQuotes();
        // neuen Satz für Quote speichern (id,idext,sermon)
        let newquote = await createNewQuote(newquoteid,messagequote);
        return resolve(newquote); 
    })
  
}
// ermittelt höchste iD Nummer in quotes addiert 1 und gibt neue Nummer zurück
async function getNewIdFromQuotes() {   
    return new Promise(async(resolve) => {
        let maxid = await getMaxIdFromQuotes();
        let newid = maxid.Id + 1;
        resolve(newid);
    })
}
// ermittelt höchste Id in quotes
async function getMaxIdFromQuotes() {
    return new Promise( async (resolve) => {
        let sql = "SELECT max(id) AS Id FROM quotes";
        const rows = await dbsqlite.query_quotes_maxid(sql);
        const data = await helper.emptyOrRows(rows);
        return resolve(data);
    })
   
}

// legt neuen Satz in Quote an
async function createNewQuote(newquoteid,messagequote) {
    return new Promise(async (resolve) => {
        let newquote;
        let id = newquoteid;
        let idext = 'W-' + messagequote.quotenr;
        let sermon = messagequote.sermonid;
        let values = {id: id,idext: idext, sermon: sermon};
        let sql = "INSERT INTO quotes VALUES (:id, :idext, :sermon)";
        const rows = await dbsqlite.query_quotes_insert(sql,values);
        const data = await helper.emptyOrRows(rows);
        data.newquoteid = data.lastInsertRowId;
        return resolve(data);
    })
}

// liest alle Quotes ein (für Auswahlfenster in Formular bei manueller Anlage)
async function getAllQuotes(spras){
    return new Promise( async (resolve,reject) => {
        let sql = "SELECT quotes.id AS qid, quotes.idext AS qidext, quotes.sermon AS qsermonid, sermonstitle.title AS stitle " +
                  "FROM quotes LEFT JOIN sermonstitle ON sermonstitle.id = quotes.sermon " +
                  "WHERE sermonstitle.spras = ? " +
                  "ORDER by quotes.sermon, quotes.idext"
        const rows = await dbsqlite.query_quotes_all_spras(sql,spras);
        const data = await helper.emptyOrRows(rows);
        return resolve(data);    
    })
          
}

// Module Export
module.exports = {
    addQuote,
    quoteExist,
    getAllQuotes
}