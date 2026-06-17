const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
const helper = require('../helper');
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt zu einem Sprachkürzel die Id
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSprachenIdfromDescription(description){
  return new Promise( async (resolve) => {
    let sql = "SELECT id FROM sprachen WHERE spras = ?";
    const rows = await query_sprachenid_from_description(sql,description);
    const data = await helper.emptyOrRows(rows);
    // id lesen
    return resolve(data);
  })
}

async function query_sprachenid_from_description(sql,description) {
  return new Promise(async (resolve) => {
    const result = await dbcollections.prepare(sql).get(description);
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt zu einem Set die Id
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSprasFromSet(iso3){
  return new Promise( async (resolve) => {
    let sql = "SELECT id FROM sprachen WHERE iso3 = ? ";
    const rows = await query_sprachenid_from_set(sql,iso3);
    const data = await helper.emptyOrRows(rows);
    // id lesen
    return resolve(data);
  })
}

async function query_sprachenid_from_set(sql,iso3) {
  return new Promise(async (resolve) => {
    const result = await dbcollections.prepare(sql).get(iso3);
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt zu einer Id das Sprachkürzel 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSprasfromId(id){
  return new Promise( async (resolve) => {
    let sql = "SELECT spras FROM sprachen WHERE id = ?";
    const rows = await query_spras_from_id(sql,id);
    const data = await helper.emptyOrRows(rows);
    // id lesen
    return resolve(data);
  })
}

async function query_spras_from_id(sql,id) {
  return new Promise(async (resolve) => {
    const result = await dbcollections.prepare(sql).get(id);
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt alle Sprachen
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllSprachen() {
  return new Promise( async (resolve,reject) => {
    let sql = "SELECT * FROM sprachen";
    const rows = await query_all_sprachen(sql);
    const data = await helper.emptyOrRows(rows);
      // id lesen
      return resolve(data);
  })
}

async function query_all_sprachen(sql) {
  return new Promise((resolve,reject) => {async function query_all_sprachen(sql) {
    return new Promise((resolve,reject) => {
      const result = dbcollections.prepare(sql).all();
      return resolve(result);
    })
    
  }
    const result = dbcollections.prepare(sql).all();
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt alle Sprachen für Dropdown
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllSprachenF4() {
  return new Promise(async (resolve,reject) => {
    let sql = "SELECT id,spras FROM sprachen";
    const rows = await query_all_sprachen(sql);
    const data = await helper.emptyOrRows(rows);
    // id lesen
    return resolve(data);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// bildet die Differenz zwischen zwei Arrays mit Sprachen
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function buildDifferenceForTranslation(total,texts) {
  return new Promise(async (resolve,reject) => {
    let result = [];
    // über total iterieren
    total.forEach((itemtotal) => { 
      let vorhanden = false;
      texts.forEach((text) => {
        if (text.spras === itemtotal.id) {
          vorhanden = true;
        }
      });
      if (vorhanden === false){
        result.push(itemtotal);
      }
    })
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
  getSprachenIdfromDescription,
  getSprasFromSet,
  getSprasfromId,
  getAllSprachen, 
  getAllSprachenF4,
  buildDifferenceForTranslation
}