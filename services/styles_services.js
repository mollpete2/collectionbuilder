const helper = require('../helper');
const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
///////////////////////////////////////////////////////////////////////////////////////////////////
// alle Styles einlesen
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllStyles(){
    return new Promise( async (resolve,reject) => {
        let sql = "SELECT * FROM styles ORDER BY styles.class";
        const rows = await query_all_styles(sql); 
        const data = await helper.emptyOrRows(rows);
        return resolve(data);
    }) 
}

async function query_all_styles(sql) {
    return new Promise((resolve,reject) => {
      const result = dbcollections.prepare(sql).all();
      return resolve(result);
    })
  }
  
///////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    getAllStyles
}