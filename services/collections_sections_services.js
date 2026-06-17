const path = require('path');
const helper = require('../helper');
const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
const servCustomizing = require('./customizing_services');
const servSprachen = require('./sprachen_services');
const servCollections = require('./collections_services');
const servSections = require('./sections_services');
const servSectionsTexts = require('./sections_texts_services');
const servTexts = require('./texts_services');
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// macht update auf eine existierende Collections Sections
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updateCollectionsSections(formdata){
  return new Promise(async(resolve) => {
    // Definitions
    let result = {};
    result.rc = 8;
    result.messages = [];
    let message = {};
    // Daten für Update vorbereiten

    // let id = formdata.id;
    // let collection = formdata.collection;
    // // erst DB sections updaten, dann DB collections_sections updaten
    // let rcupdatesections = await servSections.updateSection(formdata);
    // if (rcupdatesections.changes !== 1){
    //   result.rc = 8;
    //   message.rc = 8;
    //   message.type = 'error';
    //   message.text = 'updateSection mit ID: ' + id + ' auf DB fehlgeschlagen';
    //   result.messages.push(message);
    //   message = {};
    //   return resolve(result);
    // } else {
    //   result.rc = 0;
    //   message.rc = 0;
    //   message.type = 'success';
    //   message.text = 'updateSection mit ID: ' + id + ' auf DB erfolgreich';
    //   result.messages.push(message);
    //   message = {};
    // }
    let rcupdatecollectionssections = await updateCollectionSection(formdata);
    if (rcupdatecollectionssections.rc === 8){
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'updateCollectionsSections mit SectionID: ' + formdata.sectionsId + ' /CollectionsID: ' + formdata.collectionsId + ' auf DB fehlgeschlagen';
      result.messages.push(message);
    } else {
      result.rc = 0;
      message.rc = 0;
      message.type = 'success';
      message.text = 'updateCollectionsSections mit SectionID: ' + formdata.sectionsId + ' /CollectionsID: ' + formdata.collectionsId + ' auf DB erfolgreich';
      result.messages.push(message);
    }
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt nächste Sequenz für neue Collections Section
////////////////////////////////////////getNewSequenceFromCollectionsSection///////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getNewSequenceFromCollectionsSections(collId){
  return new Promise(async (resolve) => {
    let newsequence;
    let iteration = 10; // TODO: aus config lesen
    let maxsequence = await getMaxSequenceFromCollectionsSections(collId);
    newsequence = maxsequence + iteration;
    return resolve(newsequence);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt höchste Sequence Nummer aus Collections Section für die Collection Id
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getMaxSequenceFromCollectionsSections(collId){
  return new Promise(async (resolve) => {
    let maxid = 0;
    let sql = "SELECT max(sequence) AS maxseq FROM collections_sections WHERE collectionsId = " + collId + "";
    const rows = await query_collectionssections_maxsequence(sql);
    const data = await helper.emptyOrRows(rows);
    return resolve(data.maxseq);
  })
}

async function query_collectionssections_maxsequence(sql) {
  return new Promise(async (resolve) => {
    const result = await dbcollections.prepare(sql).get();
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt neue Collection Section auf der DB an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createNewCollectionsSections(formdata){
  return new Promise(async (resolve) => {
    // Definitions
    let result = {};
    result.rc = 8;
    result.messages = [];
    let message = {};
    // Daten für Insert vorbereiten
    let id = formdata.id;
    let collection = formdata.collection;
    // erst DB sections inserten, dann DB collections_sections inserten (Fremdschlüsselprüfung)
    let rcinsertsections = await servSections.insertSection(formdata);
    if (rcinsertsections.changes !== 1){
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'insertSection mit ID: ' + id + ' auf DB fehlgeschlagen';
      result.messages.push(message);
      message = {};
      return resolve(result);
    } else {
      result.rc = 0;
      message.rc = 0;
      message.type = 'success';
      message.text = 'insertSection mit ID: ' + id + ' auf DB erfolgreich';
      result.messages.push(message);
      message = {};
    }
    let rcinsertcollectionssections = await insertCollectionsSections(formdata);
    if (rcinsertcollectionssections.rc === 8){
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'insertCollectionsSections mit SectionID: ' + id + ' /CollectionsID: ' + collection + ' auf DB fehlgeschlagen';
      result.messages.push(message);
    } else {
      result.rc = 0;
      message.rc = 0;
      message.type = 'success';
      message.text = 'insertCollectionsSections mit SectionID: ' + id + ' /CollectionsID: ' + collection + ' auf DB erfolgreich';
      result.messages.push(message);
    }
    return resolve(result);
  })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// insert Collections Sections
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function insertCollectionsSections(formdata) {
  return new Promise(async (resolve) => {
    // Definitions
    let result = {};
    result.rc = 8;
    result.messages = [];
    let message = {};
    // Verarbeitung
    let sectionsId = formdata.id;
    let collectionsId = formdata.collectionid;
    let i_sequence = formdata.sequence;
    let valuescollsect = {sectionsId: sectionsId,collectionsId: collectionsId, sequence: i_sequence};
    let sql = "INSERT INTO collections_sections VALUES (:collectionsId, :sectionsId, :sequence )";
    const rows = await query_collsect_insert(sql,valuescollsect);
    const data = await helper.emptyOrRows(rows);
    if (data.changes !== 1){
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Datensatz auf DB collections_sections nicht angelegt: ' + sectionsId + ' / ' + collectionsId + ' / ' + i_sequence;
      result.messages.push(message);
      message = {};
    } else {
      result.rc = 0;
      message.rc = 0;
      message.type = 'info';
      message.text = 'Datensatz auf DB collections_sections angelegt: ' + sectionsId + ' / ' + collectionsId + ' / ' + i_sequence;
      result.messages.push(message);
      message = {};
    }
    return resolve(result);
  })
}

async function query_collsect_insert(sql,values) {
  return new Promise(async (resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ sectionsId: values.sectionsId,
                              collectionsId: values.collectionsId,
                              sequence: values.sequence                  
                            });
    return resolve(result);                        
  })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// updated Collections Sections
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updateCollectionSection(formdata) {
  return new Promise(async (resolve) => {
    // Definitions
    let result = {};
    result.rc = 8;
    result.messages = [];
    let message = {};
    // Verarbeitung
    let sectionsId = formdata.sectionsId;
    let collectionsId = formdata.collectionsId;
    let i_sequence = formdata.sequence;
    let valuescollsect = {sectionsId: sectionsId,collectionsId: collectionsId, sequence: i_sequence};
    let sql = "UPDATE collections_sections SET sequence = :sequence WHERE sectionsId = :sectionsId AND collectionsId = :collectionsId";
    const rows = await query_collsect_update(sql,valuescollsect);
    const data = await helper.emptyOrRows(rows);
    if (data.changes !== 1){
      result.rc = 8;
    } else {
      result.rc = 0;
    }
    return resolve(result);
  })
}

async function query_collsect_update(sql,values) {
  return new Promise(async (resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ sectionsId: values.sectionsId,
                              collectionsId: values.collectionsId,
                              sequence: values.sequence                  
                            });
    return resolve(result);                        
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Formulardaten einlesen
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getFormData(data){
  return new Promise((resolve) => {
        // Returnwerte initialisieren  
    let formdata = [];
    // Formulardaten auslesen
    formdata['id'] = data.sectid;
    formdata['collection'] = data.collid;
    formdata['type'] = data.secttype;
    formdata['gruppe'] = data.sectgruppe;
    if (!data.sectsequence || data.sectsequence === ''){
      formdata['sequence'] = null;
    } else {
      formdata['sequence'] = data.sectsequence;
    }
    if (!data.sectquote || data.sectquote === ''){
      formdata['copiedquote'] = null;
    } else {
      formdata['copiedquote'] = data.sectquote;
    }
    if (!data.style || data.style === ''){
      formdata['style'] = null;
    } else {
      formdata['style'] = data.style;
    }
    if (!data.sectauthorid || data.sectauthorid === ''){
      formdata['authorid'] = null;
    } else {
      formdata['authorid'] = data.sectauthorid;
    }
    if (!data.sectslug || data.sectslug === ''){
      formdata['slug'] = null;
    } else {
      formdata['slug'] = data.sectslug;
    }
  
    return resolve(formdata);
    })
    
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Formulardaten CollectionsSection (form_collectionsection) einlesen
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getFormDataCollectionSection(data){
  return new Promise((resolve) => {
        // Returnwerte initialisieren  
    let formdata = [];
    // Formulardaten auslesen
    formdata['collectionsId'] = data.collectionsId;
    formdata['sectionsId'] = data.sectionsId;
    formdata['sequence'] = data.sequence;
    
    return resolve(formdata);
    })
    
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt genau eine Collection Section mit allen dazugehörigen Daten aus sections sections_texts in allen Sprachen
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getDataOfCollectionsSectionsId(collectionsId,sectionsId,sequence){
  return new Promise(async (resolve,reject) => {
    // Definitions
    let result = {};
    result.rc = 8;
    result.messages = [];
    let message = {};
    // Daten lesen collections_sections
    let collsect = await getCollectionSectionSequence(collectionsId,sectionsId,sequence);
    if (collsect.length < 1){
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Keinen Datensatz auf DB collections_sections gefunden mit ' + collectionsId + '/' + sectionsId + '/' + sequence;
      result.messages.push(message);
      return resolve(result);
    }
    result.collsect = collsect[0];
    // Daten lesen collections
    let collections = await servCollections.getCollectionsForId(collectionsId);
    result.collections = collections;
    // Daten lesen sections
    let sections = await servSections.getSectionsForId(sectionsId);
    result.sections = sections[0];
    // Daten lesen section_texts
    let sections_texts = await servSectionsTexts.getAllForSectionsId(sectionsId);
    result.sectionstexts = sections_texts;
    
    // Daten lesen texts
    for (let item of result.sectionstexts){
      let texts = await servTexts.getTextsForId2(item.textsid);
      item.texts = texts.data;
    }
    
    //result.sectiontexts.texts = texts;
    
    result.rc = 0;

    
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt genau eine Collection Section TODO: Umbau auf collections collections_sections sections
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getCollectionSection(collectionsId,sectionsId){
  return new Promise( async (resolve,reject) => {
    let sql = "SELECT * from collections_sections WHERE collectionsId = :collectionsId AND sectionsId = :sectionsId";
    let values = {collectionsId: collectionsId, sectionsId: sectionsId};
    const rows = await query_sections_to_collectionssections(sql,values);
    const data = await helper.emptyOrRows(rows);
    resolve(data);
  })
}

async function query_sections_to_collectionssections(sql,values) {
  return new Promise(async (resolve) => {
    const rows = dbcollections.prepare(sql).all(values);
    return resolve(rows);                        
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt einen neuen Satz auf collections_sections an aus Shout Link
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addCollectionsSectionsFromShoutLink(collectionsId,sectionsId){
  return new Promise( async (resolve,reject) => {
    // Definitions
    let result = {};
    result.rc = 0;
    result.messages = [];
    let message = {};
    // Beginn Verarbeitung
    // Ermitteln der nächsten Sequence
    let sequence = await getNewSequenceFromCollectionsSections(collectionsId);
    // Anlage neuer Datensatz
    let formdata = {};
    formdata.collection = collectionsId;
    formdata.id = sectionsId;
    formdata.sequence = sequence;
    let newcollsect = await insertCollectionsSections(formdata);
    if (newcollsect.rc !== 0){
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Anlage Datensatz auf DB collections_sections gescheitert (CollectionsID: ' + collectionsId + '/ sectionsId: ' + sectionsId;
      result.messages.push(message);
      message = {};
      return resolve(result);
    }
    result.rc = 0;
    message.rc = 0;
    message.type = 'success';
    message.text = 'Anlage Datensatz auf DB collections_sections erfolgreich (CollectionsID: ' + collectionsId + '/ sectionsId: ' + sectionsId;
    result.messages.push(message);
    message = {};
    result.keys = formdata;
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt genau einen Satz von collections_sections 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getCollectionSectionSequence(collId,sectId,seq){
  return new Promise( async (resolve,reject) => {
    let sql = "SELECT * from collections_sections WHERE collectionsId = :collectionsId AND sectionsId = :sectionsId AND sequence = :sequence";
    let values = {collectionsId: collId, sectionsId: sectId, sequence: seq};
    const rows = await query_collsectsequence(sql,values);
    const data = await helper.emptyOrRows(rows);
    resolve(data);
  })
}

async function query_collsectsequence(sql,values) {
  return new Promise(async (resolve) => {
    const rows = dbcollections.prepare(sql).all(values);
    return resolve(rows);                        
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht Eintrag in Tabelle collections_sections mit Löschung aller Unterobjekte 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteCollectionsSectionsTotal(collsect,delsections){
  return new Promise(async(resolve) => {
    // Init
    let data = {};
    data.rc = 8;
    data.counter = {};
    data.counter.cntdelsecttexts = 0;
    data.counter.cntdeltexts = 0;
    data.counter.cntdelsection = 0;
    data.messages = [];
    let message = {};
    // Zuordnung Section zu Collection löschen
    let rccollsect = await deleteCollectionsSections(collsect);
    data.counter.cntdelcollsects = rccollsect.changes;
    // Section löschen
    if (delsections === 'true'){
      // Section auf Mehrfachverwendung prüfen
      let rcusesection = await checkMultiUseSection(collsect);
      if (rcusesection.length > 0){
        for (const section of rcusesection){
          // Zuordnung Section zu Collection löschen
          let rcsection = await deleteCollectionsSections(section);
          data.counter.cntdelcollsects = data.counter.cntdelcollsects + rcsection.changes;
        }
      }
      // Section mit Texten und sections_texts löschen
      let rcdelsection = await servSections.deleteSectionTotal(collsect.sectionsId);
      data.counter.cntdelsecttexts = rcdelsection.counter.cntdelsecttexts;
      data.counter.cntdeltexts = rcdelsection.counter.cntdeltexts;
      data.counter.cntdelsection = rcdelsection.counter.cntdelsection;
      
    }
    if (data.counter.cntdelcollsects > 0 ){
      data.rc = 0;
    }
    return resolve(data);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht Eintrag in Tabelle collections_sections
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteCollectionsSections(values){
  return new Promise(async(resolve) => {
    let data = {};
    let sql = "DELETE from collections_sections WHERE collectionsId = :collectionsid AND sectionsId = :sectionsid AND sequence = :sequence ";
    try {
      const rows = await query_collsect_delete(sql,values);
      data = await helper.emptyOrRows(rows);
    } catch (error) {
      data.rc = 8;
      data.message = error.message;
      return resolve(data);
    }
    return resolve(data);
  })
}

async function query_collsect_delete(sql,values){
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ collectionsid: values.collectionsId,
                              sectionsid: values.sectionsId,
                              sequence: values.sequence
     });
    return resolve(result);
  })
}  
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht Einträge in Tabelle collections_sections zur sectionsId
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteCollectionsSectionsForSectionsId(sectionsid){
  return new Promise(async(resolve) => {
    let sql = "DELETE from collections_sections WHERE sectionsId = ? ";
    const rows = await query_collsect_delete_for_sectionsid(sql,sectionsid);
        const rcdata = await helper.emptyOrRows(rows);
        return resolve(rcdata);
  })
}

async function query_collsect_delete_for_sectionsid(sql,sectionsid){
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run(sectionsid);
    return resolve(result);
  })
}  
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Collcetion_sections zur Collid (für Lösch Vorgang)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllCollectionsSectionForCollId(collId){
  return new Promise(async (resolve) => {
    let sql = "SELECT * FROM collections_sections WHERE collectionsId = ? ";
    let rows = await query_collections_sections(sql,collId);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  });
}

async function query_collections_sections(sql,collId) {
  return new Promise((resolve) => {
    const result = dbcollections.prepare(sql).all(collId);
    return resolve(result);   
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// prüft weitere Verwendung sectionsId ausser gegebener collectionsId
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function checkMultiUseSection(values){
  return new Promise(async (resolve) => {
    let sql = "SELECT * FROM collections_sections WHERE collectionsId != :collectionsid and sectionsId = :sectionsid ";
    let rows = await query_check_use_collectionsection(sql,values);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  });
}

async function query_check_use_collectionsection(sql,values) {
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.all({ collectionsid: values.collectionsId,
                              sectionsid: values.sectionsId                            
                            });
    return resolve(result);   
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt zu einer Collection Id und Sprache alle Sectiontexte
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getCollectionSectionsTextsForIdSpras(collId,spras){
  return new Promise(async (resolve) => {
    let rows;
      let sql = "select s.gruppe, cs.sequence as cssequence, s.id as id, s.type as stype, s.style as sstyle, c.id as collectionid from collections as c " +
                "inner join collections_sections as cs on cs.collectionsId = c.id "+
                "inner join sections as s on cs.sectionsId = s.id "+
                "where c.id = :id "+
                "order by cs.sequence"
    let values = {id: collId,spras: spras};
    rows = await query_collections_sections_texts_collid_spras(sql,values); 
  
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
  
}

async function query_collections_sections_texts_collid_spras(sql,values) {
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.all({ id: values.id,
                              spras: values.spras
                            });
    return resolve(result);   
  })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt die Menüeinträge und Texte der Collection
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getMenuCollectionSection(id,spras,sections){
  return new Promise(async (resolve) => {
    let menuitems = [];
    for (const section of sections) {
      let groupitems = [];
      let gritems =await servSectionsTexts.getMultipleTextsForSectionSpras(section.id,spras);
      if (gritems.length > 0){      
          for (item of gritems){
            groupitems.push(item);
            // Menueinträge aufbauen
            if (item.menutext !== null) {
              menuitems.push(item);
            }      
          }
          // Gruppe in section einhängen
          if (groupitems.length > 0){
              section.groupitems = groupitems;
          }
        // }
      } 
      
    }; 
    return resolve(menuitems);
  })
  
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    updateCollectionsSections,
    getNewSequenceFromCollectionsSections,
    createNewCollectionsSections,
    getFormData,
    getFormDataCollectionSection,
    getDataOfCollectionsSectionsId,
    addCollectionsSectionsFromShoutLink,
    getCollectionSectionSequence,
    deleteCollectionsSectionsTotal,
    deleteCollectionsSections,
    deleteCollectionsSectionsForSectionsId,
    insertCollectionsSections,
    getAllCollectionsSectionForCollId,
    getCollectionSectionsTextsForIdSpras,
    getMenuCollectionSection,
    checkMultiUseSection
}
