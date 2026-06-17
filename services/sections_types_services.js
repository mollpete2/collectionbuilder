const path = require('path');
const helper = require('../helper');
const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
const customizing = require('./customizing_services');
///////////////////////////////////////////////////////////////////////////////////////////////////
// alle Sections Typen einlesen
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllSectionsTypes(){
    return new Promise( async (resolve,reject) => {
        let sql = "SELECT * FROM sections_types";
        const rows = await query_all_sectiontypes(sql); 
        const data = await helper.emptyOrRows(rows);
        return resolve(data);
    })
}

async function query_all_sectiontypes(sql) {
    return new Promise((resolve,reject) => {
      const result = dbcollections.prepare(sql).all();
      return resolve(result);
    })
  }
///////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    getAllSectionsTypes
}