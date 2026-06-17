const path = require('path');
const helper = require('../helper');
const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
const customizing = require('./customizing_services');
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// bereitet Ausgabe einer Collections Liste vor
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function prepareDataForListCollections() {
  return new Promise(async(resolve,reject) => {
    //Definitions
    let result = {};
    let message = {};
    result.rc = 8;
    result.messages = new Array();
    //Flow
    let data = await getAllCollections();
    if (data.length < 1){
      result.rc = 8;
      message.rc = 4;
      message.type = 'info';
      message.text = 'Keine Daten gefunden';
      return resolve(result);
    }
    result.data = data;
    const successmessage = await customizing.getFieldValue('successmessage','collections_services');
    if (successmessage * 1 === 1){
      result.rc = 0;
      message.rc = 0;
      message.type = 'success';
      message.text = '' + data.length + ' Saetze aus DB collections gelesen';
      result.messages.push(message);
    } 
    return resolve(result);
  })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// getCollectionsForId = gibt genau eine Collection zur Id zurück
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getCollectionsForId(collId){
  return new Promise( async (resolve,reject) => {
    let rows;
    let sql = "SELECT c.* ,a.slug AS authorslug " +
              "FROM collections AS c " +  
              "LEFT JOIN authors AS a ON a.id = c.author " +                     
              "WHERE c.id = ? "; 
    rows = await query_collections_collid(sql,collId);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}
async function query_collections_collid(sql,collid) {
  return new Promise((resolve,reject) => {
    const result = dbcollections.prepare(sql).get(collid);
    return resolve(result);   
  })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// getAllCollections = gibt alle Collections zurück
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllCollections(){
  return new Promise( async (resolve,reject) => {
    let sql = "SELECT c.*, a.slug AS authorslug " +
    "FROM collections AS c " + 
    "LEFT JOIN authors AS a ON a.id = c.author ";
    rows = await query_collections_all(sql);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);     
    }) 
}
async function query_collections_all(sql) {
  return new Promise((resolve,reject) => {
    const result = dbcollections.prepare(sql).all();
    return resolve(result);   
  })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// getAllCollectionsTitlesForCollectionsId = gibt alle Titel zur CollectionsId zurück
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllCollectionsTitlesForCollId(id){
  return new Promise(async (resolve) => {
    let sql = "SELECT t.*, s.spras AS language " +
    "FROM collections_titles AS t LEFT JOIN sprachen AS s ON s.id = t.spras " +
    "where t.collectionId = ?";
    rows = await query_collections_titles_for_collid(sql,id);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);    
  })   
}
async function query_collections_titles_for_collid(sql,collid) {
  return new Promise((resolve) => {
    const result = dbcollections.prepare(sql).all(collid);
    return resolve(result);   
  })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// getAllCollectionsTitlesForCollectionsIdSpras = gibt alle Titel zur CollectionsId und Sprache zurück
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllCollectionsTitlesForCollIdSpras(id,spras){
  return new Promise(async (resolve) => {
    let sql = "SELECT t.*, s.spras AS language " +
              "FROM collections_titles AS t LEFT JOIN sprachen AS s ON s.id = t.spras " +
              "where t.collectionid = ? and t.spras = ?";
    rows = await query_collections_titles_for_collid_spras(sql,id,spras);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);    
  })   
}
async function query_collections_titles_for_collid_spras(sql,collid,spras) {
  return new Promise((resolve) => {
    const result = dbcollections.prepare(sql).get(collid,spras);
    return resolve(result);   
  })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// getNewCollId = ermittelt nächste collectionsId
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getNewCollId() {
    return new Promise(async(resolve) => {
      let maxid = await getMaxIdFromCollections();
      return resolve(maxid.Id + 1);
    })
    
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// getMaxIdFromCollections = liest die grösste vergebene Id aus Tabelle collections
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getMaxIdFromCollections(){
  return new Promise(async (resolve) => {
    let sql = "SELECT max(id) AS Id FROM collections";
    const rows = await query_collections_maxid(sql);
    const data = await helper.emptyOrRows(rows);
    return resolve(data)
  }) 
}
async function query_collections_maxid(sql) {
  return new Promise((resolve) => {
    const result = dbcollections.prepare(sql).get();
    return resolve(result);
  })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// prüft Collections Formulardaten 
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function checkCollectionsFormData(data){
  return new Promise(async (resolve) => {
    // Returnwerte initialisieren  
    let formdata = [];
    // Formulardaten auslesen
    formdata['id'] = data.collid;
    formdata['author'] = data.authorid;
    formdata['cssfile'] = data.cssfile;
    formdata['slug'] = data.slug;
    return resolve(formdata);
  })
}  
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// macht update auf eine existierende Collection
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updateCollections(data){
  return new Promise(async (resolve) => {
    let sql = "UPDATE collections SET id = :id, author = :author, cssfile = :cssfile, slug = :slug " +
    "WHERE id = :id";
    let result = {};
    let message = {};
    result.messages = [];
    let values = new Array();
    values['id'] = data.id;
    values['author'] = data.author;
    values['slug'] = data.slug;  
    values['cssfile'] = data.cssfile;
    const rows = await query_collections_update(sql,values);
    const rcdata = helper.emptyOrRows(rows);

    if (rows.changes === 1){
      result.rc = 0;
      message.rc = 0;
      message.type = 'success';
      message.text = rows.changes + ' Änderung auf DB Tabelle collections mit ID '+data.id+ ' durchgeführt';
      result.messages.push(message);
    } else {
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Änderung Datensatz auf DB Tabelle collections mit ID ' + data.id * ' fehlgeschlagen';
      result.messages.push(message);
    }
    return resolve(result);
  })
}
async function query_collections_update(sql,values) {
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ id: values.id,
                              author: values.author,
                              cssfile: values.cssfile,
                              slug: values.slug
                            });
    return resolve(result);   
  })                   
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// erstellt neue Collection
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createCollections(data){
  return new Promise(async (resolve) => {
    let sql = "INSERT INTO collections VALUES(:id, :author, :cssfile,:slug) ";
    let values = new Array();
    let result = {};
    let message = {};
    result.messages = [];

    values['id'] = data.id;
    values['author'] = data.author;
    values['slug'] = data.slug;  
    values['cssfile'] = data.cssfile;

    const rows = await query_collections_insert(sql,values);
    const rcdata = helper.emptyOrRows(rows);

    if (rows.changes === 1){
      result.rc = 0;
      message.rc = 0;
      message.type = 'success';
      message.text = rows.changes + ' Änderung auf DB Tabelle collections durchgeführt; neue Collection mit ID ' +data.id+' angelegt';
      result.messages.push(message);
    } else {
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Anlage Datensatz auf DB Tabelle collections mit ID ' + data.id * ' fehlgeschlagen';
      result.messages.push(message);
    }
    return resolve(result);
  })
}
async function query_collections_insert(sql,values) {
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ id: values.id,
                              author: values.author,
                              cssfile: values.cssfile,
                              slug: values.slug
                            });
    return resolve(result);     
  })                 
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht Collection (Unterobjekte müssen zuvor gelöscht sein)
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteCollections(id){
  return new Promise(async(resolve) => {
    let sql = "DELETE from collections WHERE id = ?";
    const rows = await query_collection_delete(sql,id);
    const rcdata = await helper.emptyOrRows(rows);
    return resolve(rcdata);
  })
}
async function query_collection_delete(sql,id){
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run(id);
    return resolve(result);
  })
}  
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Module exports
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
  prepareDataForListCollections,
  deleteCollections,
  getCollectionsForId,
  getAllCollections,
  getAllCollectionsTitlesForCollId,
  getAllCollectionsTitlesForCollIdSpras,
  checkCollectionsFormData,
  updateCollections,
  createCollections,
  getNewCollId
}  