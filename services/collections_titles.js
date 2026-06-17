const dbsqlite = require('./dbsqlite');
const helper = require('../helper');
const sprachen = require('./sprachen');


// Formulardaten eines Collection Titles einlesen
function getformdata(data){
  // Returnwerte initialisieren  
  let formdata = [];
  // Formulardaten auslesen
  formdata['collectionid'] = data.id;
  formdata['spras'] = data.spras;
  formdata['title'] = data.title;
  formdata['foliobackgroundimage'] = data.foliobackgroundimage;
  formdata['imgcss'] = data.imgcss;
  
  return formdata;
}
// holt alle Collections Titles zur Collid
async function getAllCollectionsTitlesForCollId(collid) {
  return new Promise(async(resolve) => {
    let sql = "SELECT * FROM collections_titles WHERE collectionid = ?";
    const rows = await dbsqlite.query_collectiontitles_collid(sql,collid);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
  
}


// legt einen neuen Collection Title an
async function createCollectionTitle(values){
  return new Promise(async (resolve) => {
       // let values = {collsectionid: i_collsectionid,spras: i_spras, header: i_header, text: i_text, menutext: i_menutext, image: i_image, imagetext: i_imagetext, imageposition: i_imageposition, linktext: i_linktext, link: i_link};
      let sql = "INSERT INTO collections_titles VALUES ( :collectionid, :spras, :title, :foliobackgroundimage, :imgcss)";
      const rows = await dbsqlite.query_collectiontitle_insert(sql,values);
      const data = await helper.emptyOrRows(rows);
      return resolve(data);
  })
 
}
// macht update auf einen Sectiontext
async function updateCollectionTitle(values){
  return new Promise(async(resolve) => {
    // let values = {collsectionid: i_collsectionid,spras: i_spras, header: i_header, text: i_text, menutext: i_menutext, image: i_image, imagetext: i_imagetext, imageposition: i_imageposition, linktext: i_linktext, link: i_link};
    let sql = "UPDATE collections_titles SET collectionid = :collectionid, spras = :spras, title = :title, foliobackgroundimage = :foliobackgroundimage, imgcss = :imgcss WHERE collectionid = :collectionid AND spras = :spras";
    const rows = await dbsqlite.query_collectiontitle_update(sql,values);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}
// löscht einen Sectionn Text
async function deleteCollectionTitle(values) {
  return new Promise(async (resolve) => {
    let sql = "DELETE from collections_titles WHERE collectionid = :collectionid AND spras = :spras ";
    const rows = await dbsqlite.query_collectiontitle_delete(sql,values);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
  
}

// löscht alle Titles Texte zu einer Collection
async function deleteCollectionTitles(id) {
  return new Promise(async(resolve) => {
    let sql = "DELETE from collections_titles WHERE collectionid = :collectionid ";
    const rows = await dbsqlite.query_collectiontitles_delete(sql,id);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}
// gibt die Anzahl der Texte zu einer Section zurück
function getNumberTitlesForCollectionId(id){
  let sql = "SELECT COUNT(*) AS anzahl FROM collections_titles WHERE collectionid = :collectionid";
  const rows = dbsqlite.query_collectiontitles_count(sql,id);
    return rows;
}

// löscht Section Texte zu einer Section Id
function deleteCollectionTitlesForCollectionId(id) {
  let sql = "DELETE from collections_titles WHERE collectionid = :collectionid";
  const rows = dbsqlite.query_collectiontitles_delete(sql,id);
  const data = helper.emptyOrRows(rows);
  return data;
}
// holt select options für section text form
async function getSelOptionsCollectionTitles(spras) {
  return new Promise(async (resolve) => {
    let result = {};
    let languages = await sprachen.getAllSprachen();
    result.languages = languages;
    return resolve(result);
  })
}


module.exports = {
  deleteCollectionTitlesForCollectionId,
  getSelOptionsCollectionTitles,
  getNumberTitlesForCollectionId,
  getformdata,
  getAllCollectionsTitlesForCollId,
  deleteCollectionTitles,
  createCollectionTitle,
  updateCollectionTitle,
  deleteCollectionTitle
}