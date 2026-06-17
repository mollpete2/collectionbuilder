const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
const helper = require('../helper');
///////////////////////////////////////////////////////////////////////////////////////////////////
// alle Autoren einlesen
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllAuthors(){
    return new Promise( async (resolve,reject) => {
        let sql = "SELECT * FROM authors ORDER BY authors.id";
        const rows = await query_all_authors(sql); 
        const data = await helper.emptyOrRows(rows);
        return resolve(data);
    })
}

async function query_all_authors(sql) {
  return new Promise((resolve,reject) => {
    const result = dbcollections.prepare(sql).all();
    return resolve(result);
  });
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    getAllAuthors
}