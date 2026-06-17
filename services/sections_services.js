const path = require('path');
const helper = require('../helper');
const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
const customizing = require('./customizing_services');
const servCollectionsSections = require('../services/collections_sections_services');
const servSectionsTexts = require('../services/sections_texts_services');
const servTexts = require('../services/texts_services');
const servBibles = require('../services/bibles_services');
const servDeepl = require('../services/deepl_services');
const servQuotes = require('../services/quotes_services');
const apibible = {provider: 'API.Bible',key: 'ec37d0605dcd5f634b36eaacbfa769b4'};
const servMessages = require('../services/messages_services');
const servSermons = require('../services/sermons_services');

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// liest alle Sections
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSectionsAll(){
  return new Promise( async (resolve,reject) => {
    //Definitions
    let result = {};
    let message = {};
    result.rc = 8;
    result.messages = new Array();
    let sql = "SELECT s.*, t.type AS secttype FROM sections AS s inner join sections_types AS t on s.type = t.id ORDER BY s.id DESC";
    let rows = await query_sections_all(sql);
    const data = await helper.emptyOrRows(rows);
    if (data.length > 0){
      result.rc = 0;
      result.data = data;
    } else {
      result.rc = 4;
      message.rc = 4;
      message.type = 'info';
      message.text = 'Keine Datensätze in Tabelle sections vorhanden';
      result.messages.push(message);
      message = {};
    }
    return resolve(result);
  })
}
    
async function query_sections_all(sql) {
  return new Promise((resolve,reject) => {
    const result = dbcollections.prepare(sql).all();
    return resolve(result);  
  })
   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// liest alle Sections
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSectionsAllForDataList(){
  return new Promise( async (resolve,reject) => {
    //Definitions
    let result = {};
    let message = {};
    result.rc = 8;
    result.messages = new Array();
    let sql = "SELECT s.*, t.type AS secttype, a.slug AS author " +
              "FROM sections AS s inner join sections_types AS t on s.type = t.id " +
              "inner join authors AS a on s.authorid = a.id " +
              "ORDER BY s.id DESC";
    let rows = await query_sections_all_datalist(sql);
    const data = await helper.emptyOrRows(rows);
    if (data.length > 0){
      result.rc = 0;
      result.data = data;
    } else {
      result.rc = 4;
      message.rc = 4;
      message.type = 'info';
      message.text = 'Keine Datensätze in Tabelle sections vorhanden';
      result.messages.push(message);
      message = {};
    }
    return resolve(result);
  })
}
    
async function query_sections_all_datalist(sql) {
  return new Promise((resolve,reject) => {
    const result = dbcollections.prepare(sql).all();
    return resolve(result);  
  })
   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt nur Daten zur collections_section (für Liste)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getCollectionSectionsToBuildList(collId){
  return new Promise( async (resolve,reject) => {
    //Definitions
    let result = {};
    let message = {};
    result.rc = 8;
    result.messages = new Array();
    let sql = "SELECT v.collectionsId AS collid, v.sectionsId AS sectid, v.sequence AS sectsequence, " +
              "s.copiedquote AS sectquote, s.slug AS sectslug, t.type AS secttype " +
              "FROM collections_sections AS v inner join sections AS s ON v.sectionsId = s.id " +
              "inner join sections_types AS t on s.type = t.id " +
              "WHERE v.collectionsId = ? " +
              "ORDER BY v.sequence desc";
    
    let rows = await query_collections_sections_list(sql,collId);
    const data = await helper.emptyOrRows(rows);
    if (data.length < 1){
          result.rc = 4;
          message.rc = 4;
          message.type = 'info';
          message.text = 'Keine Daten gefunden für Collection ' + collId;
          result.messages.push(message);
          result.data = [];
          return resolve(result);
    }
    result.data = data;
    result.rc = 0;
    const successmessage = await customizing.getFieldValue('successmessage','sections_services');
    if (successmessage * 1 === 1){
        message.rc = 0;
        message.type = 'success';
        message.text = '' + data.length + ' Saetze aus DB sections gelesen';
        result.messages.push(message);
    } 
    return resolve(result);
  })
}

async function query_collections_sections_list(sql,collid) {
  return new Promise((resolve,reject) => {
    const result = dbcollections.prepare(sql).all(collid);
    return resolve(result);  
  })
   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt neue Id für Collection Sections fest
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getNewIdFromSections(){
  return new Promise(async (resolve) => {
    let maxid = await getMaxIdFromSections();
    return resolve(maxid + 1);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt höchste Id in Collection_Sections
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getMaxIdFromSections() {
  return new Promise(async (resolve) => {
    let sql = "SELECT max(id) AS Id FROM sections";
    const rows = await query_sections_maxid(sql);
    const data = await helper.emptyOrRows(rows);
    return resolve(data.Id);
  })
}

async function query_sections_maxid(sql) {
  return new Promise(async (resolve) => {
    const result = await dbcollections.prepare(sql).get();
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// inserted eine neue Section
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function insertSection(formdata) {
  return new Promise(async (resolve) => {
    let id = formdata.id;
    let i_type = formdata.type;
    let copiedquote = formdata.copiedquote;
    let i_style = formdata.style;
    let i_authorid = formdata.authorid;
    let i_gruppe = formdata.gruppe;
    let i_slug = formdata.slug;
    
    let valuessections = {id: id, type: i_type, copiedquote: copiedquote, style: i_style, authorid: i_authorid, gruppe: i_gruppe, slug: i_slug};
    let sql = "INSERT INTO sections VALUES (:id, :type, :copiedquote, :style, :authorid, :gruppe, :slug )";
    const rows = await query_sections_insert(sql,valuessections);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}

async function query_sections_insert(sql,values) {
  return new Promise(async (resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ id: values.id,
                              type: values.type,
                              copiedquote: values.copiedquote,
                              style: values.style,
                              authorid: values.authorid,
                              gruppe: values.gruppe,
                              slug: values.slug                         
                            });
    return resolve(result);                        
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// updated eine neue Section
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updateSection(formdata) {
  return new Promise(async (resolve) => {
    let id = formdata.id;
    let i_type = formdata.type;
    let copiedquote = formdata.copiedquote;
    let i_style = formdata.style;
    let i_authorid = formdata.authorid;
    let i_gruppe = formdata.gruppe;
    let i_slug = formdata.slug;
    
    let valuessections = {id: id, type: i_type, copiedquote: copiedquote, style: i_style, authorid: i_authorid, gruppe: i_gruppe, slug: i_slug};
    let sql = "UPDATE sections SET type = :type, copiedquote = :copiedquote, style = :style, authorid = :authorid, gruppe = :gruppe, slug = :slug " +
              "WHERE id = :id";
    const rows = await query_sections_update(sql,valuessections);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}

async function query_sections_update(sql,values) {
  return new Promise(async (resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ id: values.id,
                              type: values.type,
                              copiedquote: values.copiedquote,
                              style: values.style,
                              authorid: values.authorid,
                              gruppe: values.gruppe,
                              slug: values.slug                         
                            });
    return resolve(result);                        
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt die Sections zur gegebenen Id
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSectionsForId(sectionsId) {
  return new Promise(async (resolve) => {
    //Definitions
    
    // Daten lesen
    let sql = "SELECT * FROM sections WHERE id = ?";
    const rows = await query_sections_for_id(sql,sectionsId);
    const result = await helper.emptyOrRows(rows);
    return resolve(result);
  })
}

async function query_sections_for_id(sql,sectionsId) {
  return new Promise(async (resolve) => {
    const result = dbcollections.prepare(sql).all(sectionsId);
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt die Section mit Texten zur gegebenen Id
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSectionsWithTextsForId(sectionsId) {
  return new Promise(async (resolve) => {
    //Definitions
    let result = {};
    result.messages = [];
    let message = {};
    // Daten lesen sections
    let sections = await getSectionsForId(sectionsId);
    if (sections.length < 1){
      message.rc = 4;
      message.type = 'info';
      message.text = 'Kein Satz in DB sections gefunden für Id: ' + sectionsId;
      result.messages.push(message);
      message = {};
      result.rc = 4;
      return resolve(result);
    }
    result.sections = sections[0];
    // Daten lesen sections
    let sections_texts = await servSectionsTexts.getAllTextsForId(sectionsId);
    if (sections_texts.length < 1){
      message.rc = 4;
      message.type = 'info';
      message.text = 'Kein Satz in DB sections_texts gefunden für Id: ' + sectionsId;
      result.messages.push(message);
      message = {};
      result.rc = 0;
      return resolve(result);
    }
    result.sectionstexts = sections_texts;
    result.rc = 0;
    // Rückgabe
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt die Section mit Texten zur gegebenen Id und Sprache
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSectionsWithTextsForIdSpras(sectionsId,spras) {
  return new Promise(async (resolve) => {
    //Definitions
    let result = {};
    result.messages = [];
    let message = {};
    // Daten lesen sections
    let sections = await getSectionsForId(sectionsId);
    if (sections.length < 1){
      message.rc = 4;
      message.type = 'info';
      message.text = 'Kein Satz in DB sections gefunden für Id: ' + sectionsId;
      result.messages.push(message);
      message = {};
      result.rc = 4;
      return resolve(result);
    }
    result.sections = sections[0];
    // Daten lesen sections
    let sections_texts = await servSectionsTexts.getAllTextsForIdSpras(sectionsId,spras);
    if (sections_texts.length < 1){
      message.rc = 4;
      message.type = 'info';
      message.text = 'Kein Satz in DB sections_texts gefunden für Id: ' + sectionsId + '/ Spras: ' + spras;
      result.messages.push(message);
      message = {};
      result.rc = 0;
      return resolve(result);
    }
    result.sectionstexts = sections_texts;
    result.rc = 0;
    // Rückgabe
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt eine neue Section auf der DB an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createSection(p_sectiontype,p_slug = null){
  return new Promise(async (resolve,reject) => {
    // Definitions
    let result = {};
    result.messages = [];
    let message = {};
    // Verarbeitung //////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // 1. neue Nummer für sections-id ermitteln
    let newsectionid = await getNewIdFromSections();
    // Formulardaten vorbereiten
    let formdata = await createFormData(p_sectiontype,newsectionid,p_slug);
    // Anlage auf der Datenbank
    rc = await insertSection(formdata);
    if (rc.changes < 1){
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Fehler Datensatzanlage auf DB sections: Id ' + newsectionid + '/ Type ' + p_sectiontype;
      result.messages.push(message);
      message = {};
      return resolve(result);
    }

    result.newrecord = formdata; 
    result.id = newsectionid;         
    result.rc = 0;
    message.rc = 0;
    message.type = 'info';
    message.text = 'Datensatz auf DB sections angelegt: Id ' + newsectionid;
    result.messages.push(message);
    message = {};

    return resolve(result);

  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt eine neue Section aus Shout Link an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addSectionFromShoutLink(collectionid,newquote,type,type_style,authorid,slug = null){
  return new Promise(async (resolve,reject) => {
    // Definitions
    let result = {};
    result.messages = [];
    let message = {};
    // Verarbeitung
    // neue Nummer für sections-id ermitteln
    let newsectid = await getNewIdFromSections();
    let formdata = {};
    formdata.id = newsectid;
    formdata.type = type;
    formdata.copiedquote = newquote;
    formdata.style = type_style;
    formdata.authorid = authorid;
    formdata.gruppe = 0;
    formdata.slug = slug;
  
    rc = await insertSection(formdata);
    if (rc.changes < 1){
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Fehler Datensatzanlage auf DB sections: Id ' + newsectid + '/ Type ' + type;
      result.messages.push(message);
      message = {};
      return resolve(result);
    }
    result.newrecord = {id: newsectid, collection: collectionid, type: type, copiedquote: newquote, style: type_style, authorid: authorid,slug: slug }          
    result.rc = 0;
    message.rc = 0;
    message.type = 'info';
    message.text = 'Datensatz auf DB sections angelegt: Id ' + newsectid;
    return resolve(result);
  })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Formulardaten einlesen
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getFormData(data){
  return new Promise((resolve) => {
        // Returnwerte initialisieren  
    let formdata = [];
    // Formulardaten auslesen
    formdata['id'] = data.sectid;
    formdata['type'] = data.secttype;
    formdata['gruppe'] = data.sectgruppe;
    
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
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt Formdaten gemäss übergebenem section Typ an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createFormData(p_sectiontyp,p_id,p_slug=null,p_copiedquote=null,p_style=null,p_authorid=null,p_gruppe=0){
  return new Promise((resolve) => {
        // Returnwerte initialisieren  
    let formdata = [];
    // Formulardaten nach Typ vergeben
    formdata['id'] = p_id;
    formdata['type'] = p_sectiontyp;
    // section_type 10 = mixed
    if (p_sectiontyp === 10){
      formdata['copiedquote'] = null;
      formdata['style'] = p_style;
      formdata['authorid'] = 8;
      formdata['gruppe'] = 1;
      formdata['slug'] = p_slug;
    }
    // section_type 16 = initial
    if (p_sectiontyp === 16){
      formdata['copiedquote'] = null;
      formdata['style'] = p_style;
      formdata['authorid'] = p_authorid;
      formdata['gruppe'] = p_gruppe;
      formdata['slug'] = p_slug;
    }
    // section_type 1 = quote
    if (p_sectiontyp === 1){
      formdata['copiedquote'] = p_copiedquote;
      formdata['style'] = 'quote';
      formdata['authorid'] = 1;
      formdata['gruppe'] = p_gruppe;
      formdata['slug'] = p_slug;
    }
    // section_type 2 = comment
    if (p_sectiontyp === 2){
      formdata['copiedquote'] = null;
      formdata['style'] = 'comment';
      formdata['authorid'] = 8;
      formdata['gruppe'] = p_gruppe;
      formdata['slug'] = p_slug;
    }
    // section_type 3 = header
    if (p_sectiontyp === 3){
      formdata['copiedquote'] = null;
      formdata['style'] = 'header';
      formdata['authorid'] = 8;
      formdata['gruppe'] = p_gruppe;
      formdata['slug'] = p_slug;
    }
    // section_type 4 = subheader
    if (p_sectiontyp === 4){
      formdata['copiedquote'] = null;
      formdata['style'] = 'subheader';
      formdata['authorid'] = 8;
      formdata['gruppe'] = p_gruppe;
      formdata['slug'] = p_slug;
    }
    // section_type 5 = title
    if (p_sectiontyp === 5){
      formdata['copiedquote'] = null;
      formdata['style'] = 'title_main';
      formdata['authorid'] = 8;
      formdata['gruppe'] = p_gruppe;
      formdata['slug'] = p_slug;
    }
    // section_type 6 = subtitle
    if (p_sectiontyp === 6){
      formdata['copiedquote'] = null;
      formdata['style'] = 'title_sub';
      formdata['authorid'] = 8;
      formdata['gruppe'] = p_gruppe;
      formdata['slug'] = p_slug;
    }
    // section_type 7 = biblevers
    if (p_sectiontyp === 7){
      formdata['copiedquote'] = null;
      formdata['style'] = 'bibleverse bibleframe';
      formdata['authorid'] = p_authorid;
      formdata['gruppe'] = p_gruppe;
      formdata['slug'] = p_slug;
    }
  
    return resolve(formdata);
    })
    
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt section und text aus Bibelvers an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function m_createSectionFromBibleverse(formdata){
  return new Promise(async(resolve) => {
    // Definitions
    let data = {};
    data.messages = [];
    let message = {};
    let rcverse = {};
    let bibleobject = {};
    // Text aus Bibelvers anlegen
    let rc_createbibleversetext = await servTexts.m_createTextFromBibleverse(formdata);
    
    // Anlage section
    let pslug = null;
    if (rc_createbibleversetext.data.header){
      pslug = rc_createbibleversetext.data.header;
    }
    let rc_createsection = await createSection(7,pslug);
    data.messages = data.messages.concat(rc_createsection.messages);
    if (rc_createsection.rc !== 0){
      message.rc = 8;
      message.type = 'error';
      message.text = 'Konnte keine Section für Bibelvers anlegen';
      data.messages.push(message);
      return res.json(data);
    }
    let newsectionid = rc_createsection.id;
     
    // Verknüpfung Text mit Section anlegen
    let sectionTextValues = {};
    sectionTextValues.textsid = rc_createbibleversetext.data.id;
    sectionTextValues.sectionsid = newsectionid;
    sectionTextValues.sequence = await servSectionsTexts.getNewSequenceFromSectionsTexts(newsectionid);
    sectionTextValues.slug = pslug;
    let rc_createSectionText = await servSectionsTexts.createSectionText(sectionTextValues);
    if (rc_createSectionText.changes < 1){
      data.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = "Anlage Datensatz in sections_texts fehlgeschlagen: sectionsid = "+ newsectionid + " / textsid = " + rc_createbibleversetext + " sequence = " + sectionTextValues.sequence;
      data.messages.push(message); 
      message = {};
      return res.json(data);
    }
    data.rc = 0;
    message.rc = 0;
    message.type = 'info';
    message.text = "Anlage Datensatz in sections_texts erfolgreich: sectionsid = "+ newsectionid + " / textsid = " + rc_createbibleversetext + " sequence = " + sectionTextValues.sequence;
    data.messages.push(message); 
    data.sectionid = newsectionid;
    message = {};
  
    return resolve(data);
    })
}

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt section und text aus Shoutlink an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function m_createSectionFromShoutlink(linkdata){
  return new Promise(async(resolve) => {
    // Definitions
    let data = {};
    data.messages = [];
    let message = {};
    let messagequote = false;
    // // Text = Quote lesen (Link wurde schon oben geprüft)
    // while (messagequote === false){
    //   // 1. wenn Zielsprache = en = 1, dann original Quote anlegen
    //   if (linkdata.zielspras * 1 === 1){
    //     messagequote = await servMessages.getMessageParagraph(linkdata.sermonslug,linkdata.paragraph);
    //     if (messagequote === false){ 
    //           data.rc = 8;
    //           message.rc = 8;
    //           message.type = 'error';
    //           message.text = "Kein Zitat in Datenbank gefunden für Suchkriterien: Sermonslug: "+ linkdata.sermonslug + " und Paragraph: " + linkdata.paragraph;
    //           data.messages.push(message); 
    //           message = {};
    //     } else {
    //       // Zitat gefunden, also Ausstieg aus while
    //       break;
    //     }
    //   }
    //   // wenn Sprache der Shout Instanz Sprache = Zielsprache (z.B. de + de), dann mit TranslatorSlug nach Übersetzungen suchen
    //   if (linkdata.shoutsprasinstance * 1  === linkdata.zielspras * 1){
    //     if (linkdata.translatorslug){
    //       messagequote = await servMessages.getMessageParagraphTranslator(linkdata.sermonslug,linkdata.paragraph,linkdata.translatorslug);
    //     } else {
    //       messagequote = await servMessages.getMessageParagraphTranslator(linkdata.sermonslug,linkdata.paragraph);
    //     }
    //     if (messagequote === false){ 
    //           data.rc = 8;
    //           message.rc = 8;
    //           message.type = 'error';
    //           if (linkdata.translatorslug){
    //             message.text = "Kein Zitat in Datenbank gefunden für Suchkriterien: Sermonslug: "+ linkdata.sermonslug + " und Paragraph: " + linkdata.paragraph + " und Translatorslug: " + linkdata.translatorslug;
    //           } else {
    //             message.text = "Kein Zitat in Datenbank gefunden für Suchkriterien: Sermonslug: "+ linkdata.sermonslug + " und Paragraph: " + linkdata.paragraph ;             
    //           }
    //           data.messages.push(message); 
    //           message = {};
             
    //     } else {
    //       break;
    //     }
    //   }
    //   // wenn kein Ergebnis, Übersetzung des Originals mit deepl
    //   if (messagequote === false){
    //     // erstmal Original holen
    //     messagequote = await servMessages.getMessageParagraph(linkdata.sermonslug,linkdata.paragraph);
    //     // jetzt mit deepl übersetzen in Zielsprache
    //     let deepltext = await servDeepl.translateTextWithDeepl(messagequote.quotetext,1,linkdata.zielspras * 1)
    //     if (deepltext.rc !== 0){
    //       data.rc = 8;
    //       if (deepltext.messages.length > 0){
    //         deepltext.messages.forEach((message) => {
    //           data.messages.push(message);
    //         })
    //       }
    //       message = {};
    //       messagequote.quotetext = 'Keine Übersetzung mit DeepL, bitte Originaltext manuell übersetzen! ' + messagequote.quotetext;
    //       break;
    //     }
    //     messagequote.quotetext = deepltext.text;
    //   }
    //   break;
    // }
    // // Sermon aus dbcollection einlesen
    // let sermon = await servSermons.getSermonData( messagequote.sermonid,linkdata.zielspras * 1);
    // if (sermon === false){
    //   // Zielsprache nicht vorhanden, dann Original = englisch = 1
    //   sermon = await servSermons.getSermonData( messagequote.sermonid,1);
    // }
    // // messagequote.header muss erstellt werden
    // let rc_header = await servQuotes.getHeaderBySermon(sermon);
    // messagequote.header = rc_header.header;
    // // Quote Text auf DB anlegen
    // let rc_createquotetext = await servTexts.createTextQuote(messagequote,linkdata);
    // data.messages = data.messages.concat(rc_createquotetext.messages);
    // let pslug = null;
    // if (messagequote.header && linkdata.paragraph){
    //   pslug = '§' + linkdata.paragraph + '-' + messagequote.header;
    // }
    
    rc_createtext = await servTexts.m_createTextFromShoutlink(linkdata);
    if (rc_createtext.createquotetext.rc !== 0){
      message.rc = 8;
      message.type = 'error';
      message.text = 'Konnte keinen Text für Quote anlegen';
      data.messages.push(message);
      data.rc = 8;
      return resolve(data);
    }
    
    // create new section
    let rc_createsection = await createSection(1,rc_createtext.pslug);
    data.messages = data.messages.concat(rc_createsection.messages);
    if (rc_createsection.rc !== 0){
      message.rc = 8;
      message.type = 'error';
      message.text = 'Konnte keine Section für Quote anlegen';
      data.messages.push(message);
      return resolve(data);
    }
    let newsectionid = rc_createsection.id;
    // Verknüpfung Text mit Section anlegen
    let sectionTextValues = {};
    sectionTextValues.textsid = rc_createtext.createquotetext.data.id;
    sectionTextValues.sectionsid = newsectionid;
    sectionTextValues.sequence = await servSectionsTexts.getNewSequenceFromSectionsTexts(newsectionid);
    sectionTextValues.slug = rc_createtext.pslug;
    let rc_createSectionText = await servSectionsTexts.createSectionText(sectionTextValues);
    if (rc_createSectionText.changes < 1){
      data.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = "Anlage Datensatz in sections_texts fehlgeschlagen: sectionsid = "+ newsectionid + " / textsid = " + rc_createtext.createquotetext.data.id + " sequence = " + sectionTextValues.sequence;
      data.messages.push(message); 
      message = {};
      return resolve(data);
    }
    data.rc = 0;
    message.rc = 0;
    message.type = 'info';
    message.text = "Anlage Datensatz in sections_texts erfolgreich: sectionsid = "+ newsectionid + " / textsid = " + rc_createtext.createquotetext.data.id + " sequence = " + sectionTextValues.sequence;
    data.messages.push(message); 
    data.sectionid = newsectionid;
    message = {};
    return resolve(data);
    })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt section und text aus Comment an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function m_createSectionFromComment(formdata){
  return new Promise(async(resolve) => {
    // Definitions
    let data = {};
    data.messages = [];
    let message = {};
  
    // Comment Text auf DB anlegen
    let rc_createcommenttext = await servTexts.createTextComment(formdata);
    data.messages = data.messages.concat(rc_createcommenttext.messages);
    let pslug = null;
    if (formdata.header && formdata.header !== '' && formdata.header !== null){
      pslug = formdata.header;
    }
    // create new section
    let rc_createsection = await createSection(2,pslug);
    data.messages = data.messages.concat(rc_createsection.messages);
    if (rc_createsection.rc !== 0){
      message.rc = 8;
      message.type = 'error';
      message.text = 'Konnte keine Section für Kommentar anlegen';
      data.messages.push(message);
      return res.json(data);
    }
    let newsectionid = rc_createsection.id;
    // Verknüpfung Text mit Section anlegen
    let sectionTextValues = {};
    sectionTextValues.textsid = rc_createcommenttext.data.id;
    sectionTextValues.sectionsid = newsectionid;
    sectionTextValues.sequence = await servSectionsTexts.getNewSequenceFromSectionsTexts(newsectionid);
    sectionTextValues.slug = pslug;
    let rc_createSectionText = await servSectionsTexts.createSectionText(sectionTextValues);
    if (rc_createSectionText.changes < 1){
      data.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = "Anlage Datensatz in sections_texts fehlgeschlagen: sectionsid = "+ newsectionid + " / textsid = " + rc_createcommenttext.data.id + " sequence = " + sectionTextValues.sequence;
      data.messages.push(message); 
      message = {};
      return res.json(data);
    }
    data.rc = 0;
    message.rc = 0;
    message.type = 'info';
    message.text = "Anlage Datensatz in sections_texts erfolgreich: sectionsid = "+ newsectionid + " / textsid = " + rc_createcommenttext.data.id + " sequence = " + sectionTextValues.sequence;
    data.messages.push(message); 
    data.sectionid = newsectionid;
    message = {};
    return resolve(data);
    })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt section und text aus Header an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function m_createSectionFromHeader(formdata){
  return new Promise(async(resolve) => {
    // Definitions
    let data = {};
    data.messages = [];
    let message = {};
  
    // Header Text auf DB anlegen
    let rc_createheadertext = await servTexts.createTextHeader(formdata);
    data.messages = data.messages.concat(rc_createheadertext.messages);
    let pslug = null;
    if (formdata.header && formdata.header !== '' && formdata.header !== null){
      pslug = formdata.header;
    }
    // create new section
    let p_sectiontype = 3;
    if (formdata.subheader === 'true'){
      p_sectiontype = 4;
    }
    let rc_createsection = await createSection(p_sectiontype,pslug);
    data.messages = data.messages.concat(rc_createsection.messages);
    if (rc_createsection.rc !== 0){
      message.rc = 8;
      message.type = 'error';
      message.text = 'Konnte keine Section für Kommentar anlegen';
      data.messages.push(message);
      return res.json(data);
    }
    let newsectionid = rc_createsection.id;
    // Verknüpfung Text mit Section anlegen
    let sectionTextValues = {};
    sectionTextValues.textsid = rc_createheadertext.data.id;
    sectionTextValues.sectionsid = newsectionid;
    sectionTextValues.sequence = await servSectionsTexts.getNewSequenceFromSectionsTexts(newsectionid);
    sectionTextValues.slug = pslug;
    let rc_createSectionText = await servSectionsTexts.createSectionText(sectionTextValues);
    if (rc_createSectionText.changes < 1){
      data.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = "Anlage Datensatz in sections_texts fehlgeschlagen: sectionsid = "+ newsectionid + " / textsid = " + rc_createheadertext.data.id + " sequence = " + sectionTextValues.sequence;
      data.messages.push(message); 
      message = {};
      return res.json(data);
    }
    data.rc = 0;
    message.rc = 0;
    message.type = 'info';
    message.text = "Anlage Datensatz in sections_texts erfolgreich: sectionsid = "+ newsectionid + " / textsid = " + rc_createheadertext.data.id + " sequence = " + sectionTextValues.sequence;
    data.messages.push(message); 
    data.sectionid = newsectionid;
    message = {};
    return resolve(data);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht eine Section zur Id
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteSectionForId(id) {
  return new Promise( async (resolve,reject) => {
    let data = {};
    let sqldelsection = "DELETE from sections WHERE id = ?";
    try {
      const rows = await query_delete_section_for_id(sqldelsection,id);
      data = await helper.emptyOrRows(rows);
    } catch (error) {
      data.rc = 8;
      data.message = error.message;
      return resolve(data);
    }
    return resolve(data);
  })
}

async function query_delete_section_for_id(sql,id){
  return new Promise((resolve,reject) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run(id);
    return resolve(result);               
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht eine Section mit Texten und Eintrag in sections_texts
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteSectionTotal(id) {
  return new Promise( async (resolve,reject) => {
    // Init
    let data = {};
    data.rc = 8;
    let counter = {};
    counter.cntdelsecttexts = 0;
    counter.cntdeltexts = 0;
    counter.cntdelsection = 0;
    // Texte löschen
    let rcsecttexts = await servSectionsTexts.getAllForSectionsId(id);
    // sections_texts löschen
    if (rcsecttexts.length > 0){
      for (const secttext of rcsecttexts){
        // Eintrag in sections_texts löschen
        let rcdelsecttext = await servSectionsTexts.deleteSectionText(secttext);
        if (rcdelsecttext.changes > 0){
          counter.cntdelsecttexts = counter.cntdelsecttexts + rcdelsecttext.changes;
          // texte (de,en,..) löschen
          let rcdeltexts = await servTexts.deleteTextsForId(secttext.textsid);
          counter.cntdeltexts = counter.cntdeltexts + rcdeltexts.changes;
        }
      }
    }
    // section löschen
    let rcdelsection = await deleteSectionForId(id);
    counter.cntdelsection = counter.cntdelsection + rcdelsection.changes;
    // Rückgabe Meldungen
    if (counter.cntdelsecttexts > 0 || counter.cntdeltexts > 0 || counter.cntdelsection > 0){
      data.rc = 0;
    }
    data.counter = counter;
    return resolve(data);
  })
  
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt Sätze die zu löschen wären
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteObjectsForSectionId(sectionsid,subobjects = null){
  return new Promise(async (resolve) => {
    // Initialization
    let result = {};
    result.objects = {};
    let message = {};
    result.rc = 8;
    result.messages = new Array();
    let textsIdsToDelete = new Array();
    let adaptedTextIds = new Array();
    let uniqueTextIds = new Array();
    // Program Flow
    // get text ids to delete
    if (subobjects.texts > 0){
      textsIdsToDelete = await servSectionsTexts.getTextsIdsToDeleteForSectionId(sectionsid);
    }
    if (textsIdsToDelete.length > 0){
      textsIdsToDelete.forEach(item => {
        Object.entries(item).forEach(([key, value]) => {
          adaptedTextIds.push(value);
        });  
      });
    }
    // adaptedTextIds verdichten
    uniqueTextIds = [...new Set(adaptedTextIds)];
    // delete sections_texts
    if (subobjects.sectionstexts > 0){
      let rc_sectionstexts = await servSectionsTexts.deleteSectTextsForSectId(sectionsid);
      result.objects.sectionstexts = rc_sectionstexts.changes;
    }
    // delete texts
    if (subobjects.texts > 0){
      let rc_texts = await servTexts.deleteTextsForIdArray(uniqueTextIds);
      result.objects.texts = rc_texts.changes;
    }
    // delete collections_sections
    if (subobjects.collectionssections > 0){
      let rc_collsect = await deleteCollectionsSectionsForSectionsId(sectionsid);
      result.objects.collsects = rc_collsect.changes;
    }
    // delete sections
    let rc_sections = await deleteSectionForId(sectionsid);
    result.objects.sections = rc_sections.changes;
    result.rc = 0;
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
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    deleteObjectsForSectionId,
    getCollectionSectionsToBuildList,
    getSectionsAll,
    getSectionsAllForDataList,
    getNewIdFromSections,
    insertSection,
    updateSection,
    getSectionsForId,
    getSectionsWithTextsForId,
    getSectionsWithTextsForIdSpras,
    addSectionFromShoutLink,
    getFormData,
    createSection,
    createFormData,
    m_createSectionFromBibleverse,
    m_createSectionFromShoutlink,
    m_createSectionFromComment,
    m_createSectionFromHeader,
    deleteSectionTotal,
    deleteSectionForId,
    deleteCollectionsSectionsForSectionsId
}
