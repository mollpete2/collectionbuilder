const dbsqlite = require('./dbsqlite');
const helper = require('../helper');
const sermons = require('./sermons_services');
const secttexts = require('../services/sectiontexts');


///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Collcetion_sections zur Collid (for translation)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllCollectionsSectionForCollIdToTranslate(collId){
  return new Promise(async (resolve) => {
    let sql = "SELECT id AS sectid, collection, type, sequence, copiedquote, style, authorid, gruppe, slug FROM collections_section WHERE collection = ?";
    let rows = await dbsqlite.query_collections_sections_list(sql,collId);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  });
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt alle Collcetion_sections (für Dropdown-Feld mit Id)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllCollectionsSectionTextsForCollidForF4(collid){
  return new Promise(async(resolve) => {
    let sql = "SELECT a.id, a.slug, a.gruppe, b.spras, b.counter "+
              "FROM collections_section as a INNER JOIN sectiontexts as b ON a.id = b.collsectionid "+
              "WHERE a.collection = ? ORDER BY  a.id, b.counter"
    let rows = await dbsqlite.query_collections_sections_list(sql,collid);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Collcetion_sections zur Collid (für Dropdown-Feld mit Id)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllCollectionsSectionForCollIdForF4(collId){
  return new Promise(async(resolve) => {
    let sql = "SELECT id, type FROM collections_section WHERE collection = ?";
    let rows = await dbsqlite.query_collections_sections_list(sql,collId);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}






///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// macht update auf eine existierende Collection Section
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updateCollectionSection(data){
  return new Promise(async(resolve) => {
    let sql = "UPDATE collections_section SET sequence = :sequence, copiedquote = :copiedquote, style = :style, authorid = :authorid, type = :type, gruppe = :gruppe, slug = :slug " +
    "WHERE id = :id";

    let values = new Array();
    values['id'] = data.id;
    values['collection'] = data.collection;
    values['type'] = data.type;
    values['sequence'] = data.sequence;
    values['copiedquote'] = data.copiedquote; 
    values['style'] = data.type_style;
    values['authorid'] = data.authorid;     
    values['gruppe'] = data.gruppe; 
    values['slug'] = data.slug;  
    const rows = await dbsqlite.query_collsect_update(sql,values);
    const rcdata = await helper.emptyOrRows(rows);
    return resolve(rcdata);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht eine collections_section (Texte müssen zuvor gelöscht sein)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteCollectionSection(id){
  return new Promise(async(resolve) => {
    let sql = "DELETE from collections_section WHERE id = :collsectid ";
    const rows = await dbsqlite.query_collsect_delete(sql,id);
    const rcdata = await helper.emptyOrRows(rows);
    return resolve(rcdata);
  })
}

////////////////////////////////////////////////////////////////////////////////////////////////////////
// prüft Eingangsfelder des Translation Forms auf Vollständigkeit und Richtigkeit
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function checkTranslationFormData(formdata){
  let data = {};
  data.rc = 0;

  // Prüfungen für collid
  let datacollid = checkCollId(formdata.collid);
  if (datacollid.rc === 8){
      data.rc = 8;
      data.messages = {collidmessages: datacollid.messages};
  }
  data.collid = formdata.collid;
  // Prüfungen für collection section
  let datasection = checkSection(formdata.section);
  if (datasection.rc === 8){
      data.rc = 8;
      data.messages = {sectionmessages: datasection.messages};
  }
  data.section = formdata.section;
  // Prüfungen für Sprache
  let dataspras = checkSpras(formdata.spras);
  if (dataspras.rc === 8){
      data.rc = 8;
      data.messages = {sprasmessages: dataspras.messages};
  }
  data.spras = parseInt(formdata.spras);
  if (data.rc === 0){
      data.messages = 'Alle Felder sind richtig befüllt';
  }
  return data;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// prüft collid
////////////////////////////////////////////////////////////////////////////////////////////////////////
function checkCollId(collid){
  let data = {};
  data.rc = 0;
  // Prüfung: Feld belegt
  if (collid === '' || collid === null || collid === 'undefined') {
     data.rc = 8;
     data.messages = {id: 1,message: 'Kein Wert für CollId gelesen'};
     return data;
  }
  // weitere Prüfungen
  return data;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// prüft Sprache
////////////////////////////////////////////////////////////////////////////////////////////////////////
function checkSpras(spras){
  let data = {};
  data.rc = 0;
  // Prüfung: Feld belegt
  if (spras === '' || spras === null || spras === 'undefined' ) {
     data.rc = 8;
     data.messages = {id: 1,message: 'Kein Wert für SPRAS gelesen'};
     return data;
  }
  // weitere Prüfungen
  return data;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// prüft Section
////////////////////////////////////////////////////////////////////////////////////////////////////////
function checkSection(section){
  let data = {};
  data.rc = 0;
  // Prüfung: Feld belegt
  if (section === '' || section === null || section === 'undefined') {
     data.rc = 8;
     data.messages = {id: 1,message: 'Kein Wert für SECTION gelesen'};
     return data;
  }
  // weitere Prüfungen
  return data;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// übersetzt eine Collection Section
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function translateCollectionSection(collid,spras,sectid){
  return new Promise( async (resolve) => {
      // Initialisierung
    let result = {};
    result.messages = [];
    // Collection Section einlesen (wegen collsect.data.secttypeTyp und sectgruppe, Abbruch, wenn keine Daten gefunden)
    let collsect = await getCollectionSection(collid,sectid);
    if (collsect === false){
      result.rc = 8;
      result.messages[0] = {code: 8, type: 'error', error: 'DB',message: 'Keine Daten auf DB für: ' + collid + '/' + sectid};
      return resolve(result);
    }
    result =  await secttexts.translateTextsFromCollSect(collsect,spras);
    return resolve(result);
  }) 
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// transform Bible link from Bible header
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function buildBibleLinkFromHeader(type,spras){
  return new Promise(async (resolve) => {
    let anzahl = 0;
    let result = {};
    result.rc = 0;
    result.changes = 0;
    //1. alle Sectiontexts mit type = 7 (Bibelvers) einlesen
    let texts = await secttexts.getSectTextForType(type,spras);
    //Loop über Verse
    for (const text of texts) {
      // King James: {"bibleid": "de4e12af7f28f599-02","bookid": "JOS", "chapter": "4", "versefr": "5", "verseto": "8"}
      //Header auslesen und Variable befüllen a)Bibel= fix KingJames b)If Unterscheidung bei books c)mit string Operation Kapitel, Versfr und Verseto ermitteln
      let bibleid = 'de4e12af7f28f599-02';
      let bookid = '';
      let chapter = '';
      let versefr = '';
      let verseto = '';
      let oldreference = text.header;
      let resulttexttodb = {};
      if ( oldreference.search('Revelation') > -1 ) {
        bookid = 'REV';
        oldreference = text.header.replace("Revelation","");
      } else if ( oldreference.search('Matthew') > -1 ) {
        bookid = 'MAT';
        oldreference = text.header.replace("Matthew","");
      } else if ( oldreference.search('John') > -1 ) {
        bookid = 'JHN';
        oldreference = text.header.replace("John","");
      } else if ( oldreference.search('Luke') > -1 ) {
        bookid = 'LUK';
        oldreference = text.header.replace("Luke","");
      } else if ( oldreference.search('Psalms') > -1 ) {
        bookid = 'PSA';
        oldreference = text.header.replace("Psalms","");
      } else if ( oldreference.search('Ezekiel') > -1 ) {
        bookid = 'EZK';
        oldreference = text.header.replace("Ezekiel","");
      } else if ( oldreference.search('Jeremiah') > -1 ) {
        bookid = 'JER';
        oldreference = text.header.replace("Jeremiah","");
      } else if ( oldreference.search('Daniel') > -1 ) {
        bookid = 'DAN';
        oldreference = text.header.replace("Daniel","");
      } else if ( oldreference.search('Isaiah') > -1 ) {
        bookid = 'ISA';
        oldreference = text.header.replace("Isaiah","");
      } else if ( oldreference.search('Genesis') > -1 ) {
        bookid = 'GEN';
        oldreference = text.header.replace("Genesis","");
      } else if ( oldreference.search('Judges') > -1 ) {
        bookid = 'JDG';
        oldreference = text.header.replace("Judges","");
      } else if ( oldreference.search('Amos') > -1 ) {
        bookid = 'AMO';
        oldreference = text.header.replace("Amos","");
      } else if ( oldreference.search('1 Corinthians') > -1 ) {
        bookid = '1CO';
        oldreference = text.header.replace("1 Corinthians","");
      } else if ( oldreference.search('Ecclesiastes') > -1 ) {
        bookid = 'ECC';
        oldreference = text.header.replace("Ecclesiastes","");
      } else if ( oldreference.search('2. Timothy') > -1 ) {
        bookid = '2TI';
        oldreference = text.header.replace("2. Timothy","");
      } else if ( oldreference.search('Jude') > -1 ) {
        bookid = 'JUD';
        oldreference = text.header.replace("Jude","");
      } else if ( oldreference.search('Numbers') > -1 ) {
        bookid = 'NUM';
        oldreference = text.header.replace("Numbers","");
      } else if ( oldreference.search('1 Kings') > -1 ) {
        bookid = '1KI';
        oldreference = text.header.replace("1.Kings","");
      } else if ( oldreference.search('2 Chronicles') > -1 ) {
        bookid = '2CH';
        oldreference = text.header.replace("2 Chronicles","");
      } else if ( oldreference.search('Micah') > -1 ) {
        bookid = 'MIC';
        oldreference = text.header.replace("Micah","");
      } else if ( oldreference.search('Job') > -1 ) {
        bookid = 'JOB';
        oldreference = text.header.replace("Job","");
      } else if ( oldreference.search('1 Thessalonians') > -1 ) {
        bookid = '1TH';
        oldreference = text.header.replace("1 Thessalonians","");
      } else if ( oldreference.search('Exodus') > -1 ) {
        bookid = 'EXO';
        oldreference = text.header.replace("Exodus","");
      } else if ( oldreference.search('Malachi') > -1 ) {
        bookid = 'MAL';
        oldreference = text.header.replace("Malachi","");
      } else if ( oldreference.search('Deuteronomy') > -1 ) {
        bookid = 'DEU';
        oldreference = text.header.replace("Deuteronomy","");
      } else if ( oldreference.search('Acts') > -1 ) {
        bookid = 'ACT';
        oldreference = text.header.replace("Acts","");
      } else if ( oldreference.search('1 John') > -1 ) {
        bookid = '1JN';
        oldreference = text.header.replace("1 John","");
      } else if ( oldreference.search('James') > -1 ) {
        bookid = 'JAS';
        oldreference = text.header.replace("James","");
      } else if ( oldreference.search('Mark') > -1 ) {
        bookid = 'MRK';
        oldreference = text.header.replace("Mark","");
      } else if ( oldreference.search('Hosea') > -1 ) {
        bookid = 'HOS';
        oldreference = text.header.replace("Hosea","");
      } else if ( oldreference.search('Zechariah') > -1 ) {
        bookid = 'ZEC';
        oldreference = text.header.replace("Zechariah","");
      } else if ( oldreference.search('Joel') > -1 ) {
        bookid = 'JOL';
        oldreference = text.header.replace("Joel","");
      } else if ( oldreference.search('Nahum') > -1 ) {
        bookid = 'NAM';
        oldreference = text.header.replace("Nahum","");
      } else if ( oldreference.search('Proverbs') > -1 ) {
        bookid = 'PRO';
        oldreference = text.header.replace("Proverbs","");
      }  else if ( oldreference.search('Joshua') > -1 ) {
        bookid = 'JOS';
        oldreference = text.header.replace("Joshua","");
      };
      // Leerzeichen vorne und hinten entfernen
      oldreference = oldreference.trim();
      // Doppelpunkt suchen und links davon = chapter
      let positiondoublepoint = oldreference.indexOf(':');
      chapter = oldreference.substring(0,positiondoublepoint);
      // - suchen
      let positionminus = oldreference.indexOf('-');
      if (positionminus > 0){
      // von Doppelpunkt bis - = versefr
      versefr = oldreference.substring(positiondoublepoint + 1,positionminus);
      // ab - bis Ende = verseto
      verseto = oldreference.substring(positionminus + 1);
      } else {
        // kein Minus also kein Verseto
        versefr = oldreference.substring(positiondoublepoint + 1);
      }
      // aus Variable neuen Link erstellen
      text.link ='{"bibleid": "de4e12af7f28f599-02","bookid": "' + bookid + '","chapter": "' + chapter + '","versefr": "' + versefr + '","verseto":"' + verseto + '"}';
      // Link einsetzen und auf DB speichern
      resulttexttodb = await secttexts.updateSectText(text);
      result.changes = result.changes + resulttexttodb.changes;
    };
    return resolve(result);
  });
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// transform <ul> to <ul><strong>
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addstrongtoul(collid,type){
  return new Promise(async (resolve) => {
    let anzahl = 0;
    let result = {};
    result.rc = 0;
    result.changes = 0;
    //1. alle Sectiontexts mit type = 7 (Bibelvers) einlesen
    let texts = await secttexts.getSectTextForCollidType(collid,type);
    //Loop über Sections
    for (const text of texts) {
      let newtext = '';
      let textnew = '';
      // <ul> vorhanden?
      let ulexist = text.text.indexOf('<u>');
      if (ulexist === -1){
        // <ul> nicht gefunden -> nächster Sectiontext
        continue;
      }
      // <strong> schon vorhanden -> nächster Sectiontext
      let strongexist = text.text.indexOf('<strong>');
      if (strongexist !== -1){
        // <strong> gefunden -> nächster Sectiontext
        continue;
      }
      newtext = text.text.replaceAll("<u>","<u><strong>");
      textnew = newtext.replaceAll("</u>", "</strong></u>");
      text.text = textnew;
      resulttexttodb = await secttexts.updateSectText(text);
      result.changes = result.changes + resulttexttodb.changes;
    };
    return resolve(result);
  });
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
  getAllCollectionsSectionForCollId,
  getAllCollectionsSectionForCollIdForF4,
  deleteCollectionSection,
  getCollectionSectionsToBuildList,
  getCollectionSectionkpl,
  getNewIdFromCollectionsSection,
  getMultipleCollectionSections,
  getNewSequenceFromCollectionsSection,
  getCollectionSection,
  createNewCollectionsSection,
  updateCollectionSection,
  getformdata,
  addCollSect,
  checkTranslationFormData,
  translateCollectionSection,
  buildBibleLinkFromHeader,
  getAllCollectionsSectionForCollIdToTranslate,
  addstrongtoul,
  getAllCollectionsSectionTextsForCollidForF4
}