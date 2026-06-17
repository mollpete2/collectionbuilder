const path = require('path');
const helper = require('../helper');
const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
const customizing = require('./customizing_services');
const servSprachen = require('./sprachen_services');

///////////////////////////////////////////////////////////////////////////////////////////////////
// Formulardaten eines Collection Titles prüfen
///////////////////////////////////////////////////////////////////////////////////////////////////
function checkformdata(data){
  // Returnwerte initialisieren  
  let formdata = [];
  // Formulardaten auslesen
  formdata['collectionid'] = data.id;
  formdata['spras'] = data.spras;
  formdata['title'] = data.title;
  formdata['foliobackgroundimage'] = data.foliobackgroundimage;
  formdata['imgcss'] = data.imgcss;
  formdata['folioisvideo'] = data.folioisvideo;
  
  return formdata;
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// holt alle Collections Titles zur Collid
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllCollectionsTitlesForCollId(collid) {
  return new Promise(async(resolve) => {
    let sql = "SELECT * FROM collections_titles WHERE collectionid = ?";
    const rows = await query_collectiontitles_collid(sql,collid);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}

async function query_collectiontitles_collid(sql,id){
  return new Promise((resolve) => {
    const result = dbcollections.prepare(sql).all(id);
    return resolve(result);  
  })             
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// holt Collections Title zur Collid zur Sprache
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getCollectionTitleForCollIdForSpras(collid,spras) {
  return new Promise(async(resolve) => {
    let sql = "SELECT * FROM collections_titles WHERE collectionId = :id AND spras = :spras ";
    let values = {id: collid,spras: spras};
    const rows = await query_collectiontitles_collid_spras(sql,values);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}

async function query_collectiontitles_collid_spras(sql,values){
  return new Promise((resolve) => {
    const result = dbcollections.prepare(sql).all(values);
    return resolve(result);  
  })             
}

///////////////////////////////////////////////////////////////////////////////////////////////////
// legt einen neuen Collection Title an
///////////////////////////////////////////////////////////////////////////////////////////////////
async function createCollectionTitle(values){
  return new Promise(async (resolve) => {
    let result = {};
    let message = {};
    result.messages = [];
    // Felder prüfen und ggf. ergänzen
    values = await checkFieldValues(values);
    // let values = {collsectionid: i_collsectionid,spras: i_spras, header: i_header, text: i_text, menutext: i_menutext, image: i_image, imagetext: i_imagetext, imageposition: i_imageposition, linktext: i_linktext, link: i_link};
    let sql = "INSERT INTO collections_titles VALUES ( :collectionid, :spras, :title, :foliobackgroundimage, :imgcss, :folioisvideo)";
    const rows = await query_collectiontitle_insert(sql,values);
    const data = await helper.emptyOrRows(rows);
    if (rows.changes === 1){
      result.rc = 0;
      message.rc = 0;
      message.type = 'success';
      message.text = rows.changes + ' Datensatz auf DB Tabelle collections_titles mit ID '+values.collectionid+ '/' + values.titlespras +' angelegt';
      result.messages.push(message);
    } else {
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Datensatzanlage auf DB Tabelle collections_titles mit ID '+values.collectionid+ '/' + values.titlespras +' fehlgeschlagen';
      result.messages.push(message);
    }
    return resolve(result);
  })
 
}

async function query_collectiontitle_insert(sql,values){
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ collectionid: values.collectionid,
                              spras: values.spras,
                              title: values.title,
                              foliobackgroundimage: values.foliobackgroundimage,
                              imgcss: values.imgcss,
                              folioisvideo: values.folioisvideo
                            });
    return resolve(result);   
  })            
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// macht update auf einen Collections Title
///////////////////////////////////////////////////////////////////////////////////////////////////
async function updateCollectionTitle(values){
  return new Promise(async(resolve) => {
    let result = {};
    let message = {};
    result.messages = [];
    // let values = {collsectionid: i_collsectionid,spras: i_spras, header: i_header, text: i_text, menutext: i_menutext, image: i_image, imagetext: i_imagetext, imageposition: i_imageposition, linktext: i_linktext, link: i_link};
    let sql = "UPDATE collections_titles SET collectionid = :collectionid, spras = :spras, title = :title, foliobackgroundimage = :foliobackgroundimage, imgcss = :imgcss, folioisvideo = :folioisvideo WHERE collectionid = :collectionid AND spras = :spras";
    const rows = await query_collectiontitle_update(sql,values);
    const data = await helper.emptyOrRows(rows);
    if (rows.changes === 1){
      result.rc = 0;
      message.rc = 0;
      message.type = 'success';
      message.text = rows.changes + ' Änderung auf DB Tabelle collections_titles mit ID '+values.collectionid+ '/' + values.spras +' durchgeführt';
      result.messages.push(message);
    } else {
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Änderung auf DB Tabelle collections_titles mit ID '+values.collectionid+ '/' + values.spras +' fehlgeschlagen';
      result.messages.push(message);
    }
    return resolve(result);
  })
}
// update collection title
async function query_collectiontitle_update(sql,values){
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ collectionid: values.collectionid,
                            spras: values.spras,
                            title: values.title,
                            foliobackgroundimage: values.foliobackgroundimage,
                            imgcss: values.imgcss, 
                            folioisvideo: values.folioisvideo
                          });
  return resolve(result);             
  })
     
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// löscht einen Collections Title
///////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteCollectionTitle(values) {
  return new Promise(async (resolve) => {
    let result = {};
    let message = {};
    result.messages = [];
    let sql = "DELETE from collections_titles WHERE collectionid = :collectionid AND spras = :spras ";
    const rows = await query_collectiontitle_delete(sql,values);
    const data = await helper.emptyOrRows(rows);
    if (rows.changes === 1){
      result.rc = 0;
      message.rc = 0;
      message.type = 'success';
      message.text = rows.changes + ' Datensatz auf DB Tabelle collections_titles mit ID '+values.collectionid+ '/' + values.spras +' gelöscht';
      result.messages.push(message);
    } else {
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Löschung auf DB Tabelle collections_titles mit ID '+values.collectionid+ '/' + values.spras +' fehlgeschlagen';
      result.messages.push(message);
    }
    return resolve(result);
  })
}
async function query_collectiontitle_delete(sql,values){
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ collectionid: values.collectionid,
                              spras: values.spras
                            });
    return resolve(result);     
  })           
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// löscht alle Titles Texte zu einer Collection
///////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteCollectionTitles(id) {
  return new Promise(async(resolve) => {
    let sql = "DELETE from collections_titles WHERE collectionid = :collectionid ";
    const rows = await query_collectiontitles_delete(sql,id);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}
async function query_collectiontitles_delete(sql,id){
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ collectionid: id });
    return resolve(result);                
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// gibt die Anzahl der Collection Titles zu einer Collid zurück
///////////////////////////////////////////////////////////////////////////////////////////////////
function getNumberTitlesForCollectionId(id){
  let sql = "SELECT COUNT(*) AS anzahl FROM collections_titles WHERE collectionid = :collectionid";
  const rows = query_collectiontitles_count(sql,id);
    return rows;
}
function query_collectiontitles_count(sql,id){
  const stmt = dbcollections.prepare(sql);
  const result = stmt.get({ collectionid: id });
  return result;                
}

///////////////////////////////////////////////////////////////////////////////////////////////////
// löscht Collection Titles zu einer Id
function deleteCollectionTitlesForCollectionId(id) {
  let sql = "DELETE from collections_titles WHERE collectionid = :collectionid";
  const rows = query_collectiontitles_delete(sql,id);
  const data = helper.emptyOrRows(rows);
  return data;
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// holt select options für Sprachen eines Collection Titles
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getSelOptionsCollectionTitles(spras) {
  return new Promise(async (resolve) => {
    let result = {};
    let languages = await servSprachen.getAllSprachen();
    result.languages = languages;
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// holt alle noch nicht verwendeten Titel Sprachen zur Collid
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getSprasForCollectionTitleForCollection(collid){
  return new Promise( async (resolve,reject) => {
        let result = {};
        result.sprachen = [];
        result.rc = 1;
        result.messages = [];
        // 1. Sprachen total einlesen (sprachentotal[Object: id,spras,...])
        let sprachentotal = await servSprachen.getAllSprachen();
        // 2. Sprachen des Text einlesen, die bislang vorhanden sind (sprachentext.data[object: spras])
        let sprachentitles = await getTitlesSprasForCollId(collid);
        // wenn keine Texte bisher erfasst
        if (sprachentitles.rc !== 0){
          result.sprachen = sprachentotal;
          result.rc = 0;
          return resolve(result);
        }
        
        // 3. Differenz als Array zurückgeben
        result.sprachen = await servSprachen.buildDifferenceForTranslation(sprachentotal,sprachentitles.data);
        //Rückgabe
        if (result.sprachen.length > 0){
          result.rc = 0;
        }
        return resolve(result);
      })
}

async function getTitlesSprasForCollId(collid){
  return new Promise( async (resolve,reject) => {
      //Definitions
      let result = {};
      let message = {};
      result.rc = 8;
      result.messages = new Array();
      let sql = "SELECT spras FROM collections_titles WHERE collectionid = ? ";
      let rows = await query_titlespras_for_collid(sql,collid);
      const data = await helper.emptyOrRows(rows);
      if (data.length > 0){
        result.rc = 0;
        result.data = data;     
      } else {
        result.rc = 4;
        message.rc = 4;
        message.type = 'info';
        message.text = 'Keine Datensätze in Tabelle collections_titles vorhanden';
        result.messages.push(message);
        message = {};
      }
      return resolve(result);
  })
}

async function query_titlespras_for_collid(sql,collid) {
  return new Promise((resolve,reject) => {
    const result = dbcollections.prepare(sql).all(collid);
    return resolve(result);  
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// prüft Felder und ergänzt fehlende Felder mit NULL
///////////////////////////////////////////////////////////////////////////////////////////////////
async function checkFieldValues(values){
  return new Promise((resolve,reject) => {
    //title,foliobackgroundimage,imgcss,folioisvideo
    if (!values.title){
      values.title = null;
    }
    if (!values.foliobackgroundimage){
      values.foliobackgroundimage = null;
    }
    if (!values.imgcss){
      values.imgcss = null;
    }
    if (!values.folioisvideo){
      values.folioisvideo = null;
    }

    return resolve(values);  
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
  deleteCollectionTitlesForCollectionId,
  getSelOptionsCollectionTitles,
  getNumberTitlesForCollectionId,
  checkformdata,
  getAllCollectionsTitlesForCollId,
  getCollectionTitleForCollIdForSpras,
  deleteCollectionTitles,
  createCollectionTitle,
  updateCollectionTitle,
  deleteCollectionTitle,
  getSprasForCollectionTitleForCollection
}