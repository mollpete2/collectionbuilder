const path = require('path');
const helper = require('../helper');
const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
const customizing = require('./customizing_services');
const servSprachen = require('../services/sprachen_services');
const servSectionsTypes = require('../services/sections_types_services');
const servQuotes = require('../services/quotes_services');
const servAuthors = require('../services/authors_services');
const servStyles = require('../services/styles_services');
const servBibles = require('../services/bibles_services');
const servTexts = require('../services/texts_services');
const servTranslate = require('../services/translate_services');
const { get } = require('http');
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt select options für section text form
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSelOptionsSectionsTexts(sectionsId,spras) {
    return new Promise( async (resolve,reject) => {
      let result = {};
      result.hightextid = {};
      let textsequence = {};
      let languages = await servSprachen.getAllSprachen();
      let secttypes = await servSectionsTypes.getAllSectionsTypes();
      let selquotes = await servQuotes.getAllQuotes(spras);
      let selauthors = await servAuthors.getAllAuthors(); 
      let css = await servStyles.getAllStyles();
      // let highesttextsequence = await getMaxSequenceFromSectionsTexts(sectionsId);
      // if (highesttextsequence === null){
      //   textsequence.sequence = 0;
      // }
      result.hightextid.id = await servTexts.getMaxTextId();
      result.languages = languages;
      result.secttypes = secttypes;
      result.selquotes = selquotes;
      result.css = css;
      result.selauthors = selauthors;
      //result.hightextsequence = highesttextsequence;
      return resolve(result);
    })
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt die Zielsprachen eines Section Text, in die übersetzt werden kann
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSprasForSectionTextTranslation(textid) {
    return new Promise( async (resolve,reject) => {
      let result = {};
      result.sprachen = [];
      result.rc = 1;
      result.messages = [];
      // 1. Sprachen total einlesen (sprachentotal[Object: id,spras,...])
      let sprachentotal = await servSprachen.getAllSprachen();
      // 2. Sprachen des Text einlesen, die bislang vorhanden sind (sprachentext.data[object: spras])
      let sprachentext = await servTexts.getTextsSprasForId(textid);
      // 3. Differenz als Array zurückgeben
      result.sprachen = await servSprachen.buildDifferenceForTranslation(sprachentotal,sprachentext.data);
      //Rückgabe
      if (result.sprachen.length > 0){
        result.rc = 0;
      }
      return resolve(result);
    })
}

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt alle sections_texts zur gegeben sectionsid
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllForSectionsId(sectionsid){
  return new Promise(async(resolve,reject) => {
    let sql = "SELECT * FROM sections_texts WHERE sectionsid = ? ORDER BY sequence desc";    
    const rows = await query_all_secttext_for_id(sql,sectionsid);
    const result = await helper.emptyOrRows(rows);
    return resolve(result);  
  })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt alle Texte zur vorgegebenen sectionsId
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllTextsForId(sectionsId){
  return new Promise(async(resolve,reject) => {
    let sql = "SELECT t.* FROM sections_texts AS s INNER JOIN texts AS t ON s.textsid = t.id WHERE s.sectionsid = ?";    
    const rows = await query_all_secttext_for_id(sql,sectionsId);
    const result = await helper.emptyOrRows(rows);
    return resolve(result);  
  })
}

async function query_all_secttext_for_id(sql,sectionsId) {
  return new Promise((resolve) => {
    const rows = dbcollections.prepare(sql).all(sectionsId);
    return resolve(rows);     
  })           
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt alle Texte zur vorgegebenen sectionsId und Sprache
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllTextsForIdSpras(sectionsId,spras){
  return new Promise(async(resolve,reject) => {
    let sql = "SELECT t.* FROM sections_texts AS s INNER JOIN texts AS t ON s.textsid = t.id WHERE s.sectionsid = ? and t.spras = ?";    
    const rows = await query_all_secttext_for_idspras(sql,sectionsId,spras);
    const result = await helper.emptyOrRows(rows);
    return resolve(result);  
  })
}

async function query_all_secttext_for_idspras(sql,sectionsId,spras) {
  return new Promise((resolve) => {
    const rows = dbcollections.prepare(sql).all(sectionsId,spras);
    return resolve(rows);     
  })           
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt alle Text Ids zur vorgegebenen sectionsId
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getTextsIdsToDeleteForSectionId(sectionsId){
  return new Promise(async(resolve,reject) => {
      let sql = "SELECT t.id FROM sections_texts AS s INNER JOIN texts AS t ON s.textsid = t.id WHERE s.sectionsid = ?";    
      const rows = await query_all_secttext_for_id(sql,sectionsId);
      const result = await helper.emptyOrRows(rows);
      return resolve(result);  
  })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt alle Texte zur vorgegebenen sectionsId
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function checkSectionTextExist(data){
  return new Promise(async(resolve,reject) => {
    let sql = "SELECT * FROM sections_texts WHERE sectionsid = ? AND textsid = ? AND sequence = ? ";    
    const rows = await query_sectiontext(sql,data.sectionsid,data.id,data.sequence);
    const result = await helper.emptyOrRows(rows);
    return resolve(result);  
  })
}

async function query_sectiontext(sql,sectionsid,textsid,sequence) {
  return new Promise((resolve) => {
    const rows = dbcollections.prepare(sql).all(sectionsid,textsid,sequence);
    return resolve(rows);     
  })           
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt einen neuen Sectiontext an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createSectionText(values){
  return new Promise( async (resolve,reject) => {
    // let values = {collsectionid: i_collsectionid,spras: i_spras, header: i_header, text: i_text, menutext: i_menutext, image: i_image, imagetext: i_imagetext, imageposition: i_imageposition, linktext: i_linktext, link: i_link};
    let sql = "INSERT INTO sections_texts (sectionsid,textsid,sequence,slug) " +
    "VALUES ( :sectionsid, :textsid, :sequence, :slug)";
    const rows = await query_sectionstexts_insert(sql,values);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}

async function query_sectionstexts_insert(sql,values){
  return new Promise( async (resolve,reject) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ sectionsid: values.sectionsid,
                              textsid: values.textsid,
                              sequence: values.sequence,
                              slug: values.slug
                            });
    return resolve(result);  
  })              
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// macht update auf einen Sectiontext
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updateSectionText(values){
  return new Promise(async (resolve) => {
    let sql = "UPDATE sections_texts SET ";
        let zaehler = 0;
        for (const [key, value] of values.fields) {
          console.log(`${key} -> ${value}`);
          if (zaehler === values.fields.size - 1) {
            sql = sql + key + ' = :' + key;
          } else {
            sql = sql + key + ' = :' + key + ', ';
          }
          zaehler++;
        }
        sql = sql + ' WHERE ';
        zaehler = 0;
        for (const [key, value] of values.keyfields) {
          console.log(`${key} -> ${value}`);
          if (zaehler === values.keyfields.size - 1) {
            sql = sql + key + ' = :' + key;
          } else {
            sql = sql + key + ' = :' + key + ' AND ';
          }
          zaehler++;
        }
        const rows = await query_sectionstexts_update(sql,values);
        const data = await helper.emptyOrRows(rows);
        return resolve(data);
  })
}

async function query_sectionstexts_update(sql,values){
  return new Promise((resolve) => {
     const stmt = dbcollections.prepare(sql);
    // Aufbereitung Werte 
    let werte = {};
    for (const [key, value] of values.keyfields){
      werte[key] = value;
    }
    for (const [key, value] of values.fields){
       werte[key] = value;
    }
    const result = stmt.run(werte);
    return resolve(result);                   
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht einen Section Text über sectionsid und textsid
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteSectionText(values) {
  return new Promise( async (resolve,reject) => {
    let sql = "DELETE from sections_texts WHERE sectionsid = :sectionsid AND textsid = :textsid";
    const rows = await query_sectionstexts_delete(sql,values);
      const data = await helper.emptyOrRows(rows);
      return resolve(data);
  })
  
}

async function query_sectionstexts_delete(sql,values){
  return new Promise((resolve,reject) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ sectionsid: values.sectionsid,
                              textsid: values.textsid
                            });
    return resolve(result);               
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// übersetzt einen Text einer Collection Section
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function translateSectionText(formdata,translator){
  return new Promise( async (resolve,reject) => {
    // Initialsisierung
    let result = {};
    result.rc = 0;
    result.messages = [];
    let targetspras = 2;
    let cntmess = 0;
    let sprachkuerzel = '';
    let ergtext = null;
    let ergfolionotes = null;
    let ergheader = null;
    let ergdescription = null;
    let ergimagetext = '';
    let ergmenutext = null;
    let erglink = null;
    let newtext = {};
    let bibleid = '';
    // Unterscheidung der Collection Section Typen: 
    // Quote, also grouped with images and texts
    let resulttext = {};
    resulttext.messages = [];
    //TODO: POPUP mit Abfrage der Zielsprache
    if (parseInt(formdata.textspras) === 1) {
      targetspras = 2;
      sprachkuerzel = 'de';
    } else if (parseInt(formdata.textspras) === 2) {
      targetspras = 1;
      sprachkuerzel = 'en';
    } 
    //TODO: POPUP mit Abfrage der Wunschbibel    
    if (targetspras === 2){
      bibleid = 'f492a38d0e52db0f-01'; // Elberfelder
    } else if (targetspras === 1) {
      bibleid = 'de4e12af7f28f599-02'; // King James Version
    }
    ///////////////////////////////////////////////////////////////////////////////////////////////
    // Quote übersetzen
    ///////////////////////////////////////////////////////////////////////////////////////////////
    if (parseInt(formdata.secttexttype) === 1){
      // Quote aus Shoutdatenbank zum Übersetzer holen
      // TODO: Tabelle der gewünschten Übersetzer aufbauen
      if (formdata.secttext !== null) {
        let transquote = await servQuotes.translateSingleQuote(formdata,targetspras,translator);
        if (transquote.rc !== 0){
          result.rc = transquote.rc;
          result.messages.push(transquote.message); 
          return resolve(result);
        }
        ergtext = transquote.data.text;
        ergheader = transquote.data.sectheader;
        erglink = transquote.data.link
      }
      // wenn erfolgreich, auf DB speichern 
    } else if (parseInt(formdata.secttexttype) === 7) {
      ///////////////////////////////////////////////////////////////////////////////////////////////
      // Bible Verse übersetzen
      ///////////////////////////////////////////////////////////////////////////////////////////////
      if (formdata.secttext !== null) {
        // aus Feld link Daten zum Aufruf der Bibel API extrahieren
        //Elberfelder: {"bibleid": "f492a38d0e52db0f-01","bookid": "JOS", "chapter": "4", "versefr": "5", "verseto": "8"}
        // King James: {"bibleid": "de4e12af7f28f599-02","bookid": "JOS", "chapter": "4", "versefr": "5", "verseto": "8"}
        let apifields = await buildObjektfromLink(formdata.biblecode);
        if (apifields.rc === 0){
          // Aufruf Bibelstelle holen
          let rcverse = await servBibles.getBibleVerse(apibible.key,bibleid,apifields.data.bookid,apifields.data.chapter,apifields.data.versefr,apifields.data.verseto);
          if (rcverse.rc !== 0) {
            result.rc = rcverse.rc;
            result.messages.push(rcverse.message); 
            return resolve(result);
          }
          if (rcverse.rc === 0){
            let newlink = '{"bibleid": "'+ bibleid + '","bookid": "' + apifields.data.bookid + '","chapter": "' + apifields.data.chapter + '","versefr": "' + apifields.data.versefr + '","versto": "' + apifields.data.verseto + '"}';
            ergtext = rcverse.verse;
            ergheader = rcverse.reference;
            erglink = newlink;
            formdata.sectlinktext = 'Elberfelder Bibel';
            formdata.biblecode = newlink;
          }
        }
      }
    // } else if (parseInt(formdata.secttexttype) === 2) {
    //   // Comment
    //   if (formdata.secttext !== null) {
    //// geht nicht ohne API Schluessel
    //     let transcomment = await servTranslate.translateTextWithLibre(formdata.secttext,sprachkuerzel);
    //     result.rc = 8;
    //   }
    
    } else {
      ///////////////////////////////////////////////////////////////////////////////////////////////
      // alle ausser Quote und Bibel, derzeit keine Übersetzungs API verfügbar
      ///////////////////////////////////////////////////////////////////////////////////////////////
      result.rc = 8;
      let message = {};
      message.rc = 8;
      message.type = 'error';
      message.text = 'Keine Übersetzungs API für DEUTSCH <-> ENGLISCH für Type = ' + formdata.secttexttype + ' derzeit eingerichtet';
      result.messages.push(message);
      return resolve(result);

    }
    // neuen Text erstellen
    newtext.collsectionid = formdata.sectid;
    newtext.spras = targetspras;
    newtext.sectcounter = formdata.sectcounter;
    newtext.secttexttype = parseInt(formdata.secttexttype);
    newtext.type_style = formdata.type_style;
    newtext.sectheader = ergheader;
    newtext.header_style = formdata.header_style;
    newtext.secttext = ergtext;
    newtext.sectfolionotes = ergfolionotes;
    newtext.sectmenutext = formdata.sectmenutext;
    newtext.menutext_style = formdata.menutext_style;
    newtext.biblecode = formdata.biblecode;
    newtext.textimg = formdata.textimg;
    newtext.textimgtext = ergimagetext;
    newtext.imagetext_style = formdata.imagetext_style;
    newtext.imagepositiontext = formdata.imagepositiontext;
    newtext.sectlinktext = formdata.sectlinktext;
    newtext.sectlink = erglink;
    newtext.linktext_style = formdata.linktext_style;
    newtext.text_style = formdata.text_style;
    newtext.sectwidth = formdata.sectwidth;
    newtext.sectheight = formdata.sectheight;
    //result = addSectTextFromTranslation(translatedQuote.data);
    //resulttext = await addSectTextFromTranslation(collsect.collid,newtext);
    // Variable rücksetzen
    ergtext = null;
    ergheader = null;
    ergimagetext = null;
    ergmenutext = null;
    // Zähler
    result.newtext = newtext;
    //result.messages.push(resulttext.messages);


    return resolve(result);
  });  
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// zerlegt Link in Objekt
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function buildObjektfromLink(link) {
  return new Promise((resolve,reject) => {
    // Initialisierung
    let result = {};
    result.rc = 0;
    result.data = {};  
    
    // wenn Link leer ist, Fehler
      if (link === '' || link === null){
         result.rc = 8;
         result.message = 'Link hat kein Inhalt';
         return resolve(result);
      }
      // Link zerlegen
      let apifields = JSON.parse(link);
      if (typeof apifields === 'object'){
        result.rc = 0;
        result.data = apifields;
        return resolve(result);
      } else {
        result.rc = 8;
        result.message = 'kein Objekt aus Link transformierbar';
        return resolve(result);
      }
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// fügt Section Text aus Shout Link hinzu
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addSectionsTextsFromShoutLink(collsectionid,spras,text,linkdata,header,header_style,type_style) {
  return new Promise(async(resolve,reject) => {
    // Initialisierung
    let result = {};
    result.rc = 0;
    result.messages = [];  
    let message = {};
    let values = {};
    let counter = 0;
    // Verarbeitung
    values.collsectionid = collsectionid;
    values.spras = spras;
    values.counter = counter;
    values.type = 1;
    values.type_style = type_style;
    values.header = header;
    values.header_style = header_style;
    values.text = text.quotetext;
    values.folionotes = null;
    values.text_style = 'quotetext';
    values.menutext = null;
    values.menutext_style = null;
    values.ismenu = null;
    values.image = null;
    values.isvideo = null;
    values.isfoliobackground = null;
    values.imagetext = null;
    values.imagetext_style = null;
    values.imagepositiontext = null;
    values.linktext = linkdata.linktext;
    values.linktext_style = null;
    values.link = linkdata.linkautoplay;
    values.width = null;
    values.height = null;
    values.biblecode = null;
    // Anlage
    let rc = await createSectionText(values);
    if (rc.changes < 1){
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Anlage Datensatz auf sections_texts fehlgeschlagen (' + collsectionid + '/' + spras + '/' + counter + ')';
      result.messages.push(message);
      message = {};
      return resolve(result);
    }
    result.rc = 0;
    message.rc = 0;
    message.type = 'success';
    message.text = 'Anlage Datensatz auf sections_texts erfolgreich (' + collsectionid + '/' + spras + '/' + counter + ')';
    result.messages.push(message);
    message = {};
    return resolve(result)
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Anlage eines Section Textes durch Quote auf dem Screen (ohne DB Anlage): Form Felder Vorbereitung
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function setTextFromQuote(spras,messagequote, linkdata,header,header_style,type_style){
  return new Promise(async (resolve) => {
    let rcreturn = [];
    let rccreate = [];
    let data = {};
    // Schnittstelle: collsectionid,spras,header,text,menutext,image,imagetext,imageposition,linktext,link
    // Form aufbauen
    let formdata = {};
    //Formdata
    formdata.spras = spras;
    formdata.type = 1;
    formdata.counter = 0;
    formdata.header = header;
    formdata.header_style = header_style;;
    formdata.text = messagequote.quotetext;
    formdata.folionotes = null;
    formdata.text_style = 'quotetext';
    formdata.menutext = null;
    formdata.menutext_style = null;
    formdata.ismenu = null;
    formdata.imgage = null;
    formdata.isvideo = null;
    formdata.isfoliobackground = null;
    formdata.imagetext = null;
    formdata.imagetextcss = null,
    formdata.imagepositiontext = null;
    formdata.linktext = linkdata.linktext;
    formdata.link = linkdata.linkautoplay;
    formdata.linktext_style = '';
    formdata.type_style = type_style;
    formdata.width = null;
    formdata.height = null;
    formdata.biblecode = '';

    return resolve(formdata);
  })
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Anlage eines Section Textes durch Bibel API
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addSectionsTextsFromBible(collsection,spras,header,text,bibleobject,style){
  return new Promise(async (resolve) => {
    let rcreturn = [];
    let rccreate = [];
    let data = {};
    // Schnittstelle: collsectionid,spras,header,text,menutext,image,imagetext,imageposition,linktext,link
    // Form aufbauen
    let formdata = {};
    // Linktext (momentan entweder KJV oder Elberfelder)
    let linktext = '';
    if (bibleobject.bibleid === 'de4e12af7f28f599-02'){
      linktext = 'King James Version';
    };
    if (bibleobject.bibleid === 'f492a38d0e52db0f-01'){
      linktext = 'Elberfelder Bibel';
    };

    // Link https://www.bibleserver.com/ELB.MENG.SLT.KJV/JHN 2,3
    let verses = '';
    if (bibleobject.verseto !== '' && bibleobject.verseto !== null && bibleobject.verseto !== undefined){
      verses = bibleobject.versefr + '-' + bibleobject.verseto;
    } else {
      verses = bibleobject.versefr;
    }
    let link = 'https://www.bibleserver.com/ELB.MENG.SLT.KJV/' + bibleobject.bookid + bibleobject.chapter + ',' + verses;
    // linktext_style
    

    formdata.collsectionid = collsection.id;
    formdata.spras = spras;
    formdata.type = 7;
    formdata.counter = 0;
    formdata.header = header;
    formdata.header_style = 'bibleheader';
    formdata.text = text;
    formdata.folionotes = null;
    formdata.text_style = 'bibletext';
    formdata.menutext = null;
    formdata.ismenu = null;
    formdata.imgage = null;
    formdata.isvideo = null;
    formdata.isfoliobackground = null;
    formdata.imagetext = null;
    formdata.imagetextcss = null,
    formdata.imagepositiontext = null;
    formdata.linktext = linktext;
    formdata.link = link;
    formdata.linktext_style = 'biblelink text25';
    formdata.type_style = style;
    formdata.width = null;
    formdata.height = null;
    formdata.biblecode = JSON.stringify(bibleobject);
    
   
    let rcupdsecttext = await createSectText(formdata);
    if (rcupdsecttext.changes === 1){
      data.code = 0;
      data.error = null;
      data.message = collsection.slug + " in Tabelle sectiontexts gebucht."
    }
    return resolve(data);
    
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Anlage eines Section Textes Header auf dem Screen (ohne DB Anlage): Form Felder Vorbereitung
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function setTextFromHeader(spras,messagequote, linkdata,header,header_style,type_style){
  return new Promise(async (resolve) => {
    let rcreturn = [];
    let rccreate = [];
    let data = {};
    // Schnittstelle: collsectionid,spras,header,text,menutext,image,imagetext,imageposition,linktext,link
    // Form aufbauen
    let formdata = {};
    //Formdata
    formdata.spras = spras;
    formdata.type = 1;
    formdata.counter = 0;
    formdata.header = header;
    formdata.header_style = header_style;;
    formdata.text = messagequote.quotetext;
    formdata.folionotes = null;
    formdata.text_style = 'quotetext';
    formdata.menutext = '';
    formdata.ismenu = null;
    formdata.imgage = null;
    formdata.isvideo = null;
    formdata.isfoliobackground = null;
    formdata.imagetext = null;
    formdata.imagetextcss = null,
    formdata.imagepositiontext = null;
    formdata.linktext = linkdata.linktext;
    formdata.link = linkdata.linkautoplay;
    formdata.linktext_style = '';
    formdata.type_style = type_style;
    formdata.width = null;
    formdata.height = null;
    formdata.biblecode = '';

    return resolve(formdata);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Anlage eines Section Textes Comment auf dem Screen (ohne DB Anlage): Form Felder Vorbereitung
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function setTextFromComment(spras,messagequote, linkdata,header,header_style,type_style){
  return new Promise(async (resolve) => {
    let rcreturn = [];
    let rccreate = [];
    let data = {};
    // Schnittstelle: collsectionid,spras,header,text,menutext,image,imagetext,imageposition,linktext,link
    // Form aufbauen
    let formdata = {};
    //Formdata
    formdata.spras = spras;
    formdata.type = 1;
    formdata.counter = 0;
    formdata.header = header;
    formdata.header_style = header_style;;
    formdata.text = messagequote.quotetext;
    formdata.folionotes = null;
    formdata.text_style = 'quotetext';
    formdata.menutext = '';
    formdata.ismenu = null;
    formdata.imgage = null;
    formdata.isvideo = null;
    formdata.isfoliobackground = null;
    formdata.imagetext = null;
    formdata.imagetextcss = null,
    formdata.imagepositiontext = null;
    formdata.linktext = linkdata.linktext;
    formdata.link = linkdata.linkautoplay;
    formdata.linktext_style = '';
    formdata.type_style = type_style;
    formdata.width = null;
    formdata.height = null;
    formdata.biblecode = '';

    return resolve(formdata);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Anlage eines Section Textes durch Bibel API
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function setTextFromBible(header,text,bibleobject,style,spras){
  return new Promise(async (resolve) => {
    let rcreturn = [];
    let rccreate = [];
    let data = {};
    // Schnittstelle: collsectionid,spras,header,text,menutext,image,imagetext,imageposition,linktext,link
    // Form aufbauen
    let formdata = {};
    // Linktext (momentan entweder KJV oder Elberfelder)
    let linktext = '';
    if (bibleobject.bibleid === 'de4e12af7f28f599-02'){
      linktext = 'King James Version';
    };
    if (bibleobject.bibleid === 'f492a38d0e52db0f-01'){
      linktext = 'Elberfelder Bibel';
    };

    // Link https://www.bibleserver.com/ELB.MENG.SLT.KJV/JHN 2,3
    let verses = '';
    if (bibleobject.verseto !== '' && bibleobject.verseto !== null && bibleobject.verseto !== undefined){
      verses = bibleobject.versefr + '-' + bibleobject.verseto;
    } else {
      verses = bibleobject.versefr;
    }
    let link = 'https://www.bibleserver.com/ELB.MENG.SLT.KJV/' + bibleobject.bookid + bibleobject.chapter + ',' + verses;
    //Formdata
    formdata.type = 7;
    formdata.spras = spras;
    formdata.counter = 0;
    formdata.header = header;
    formdata.header_style = 'bibleheader';
    formdata.text = text;
    formdata.folionotes = null;
    formdata.text_style = 'bibletext';
    formdata.menutext = null;
    formdata.menutext_style = null;
    formdata.ismenu = null;
    formdata.imgage = null;
    formdata.isvideo = null;
    formdata.isfoliobackground = null;
    formdata.imagetext = null;
    formdata.imagetextcss = null,
    formdata.imagepositiontext = null;
    formdata.linktext = linktext;
    formdata.link = link;
    formdata.linktext_style = 'biblelink text25';
    formdata.type_style = style;
    formdata.width = null;
    formdata.height = null;
    formdata.biblecode = JSON.stringify(bibleobject);

    return resolve(formdata);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt nächste Sequenz für neue Sections Text
////////////////////////////////////////getNewSequenceFromCollectionsSection///////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getNewSequenceFromSectionsTexts(sectionsid){
  return new Promise(async (resolve) => {
    let newsequence;
    let iteration = 10; // TODO: aus config lesen
    let maxsequence = await getMaxSequenceFromSectionsTexts(sectionsid);
    newsequence = maxsequence + iteration;
    return resolve(newsequence);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt höchste Sequence Nummer aus Sections Texts für die Sections Id
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getMaxSequenceFromSectionsTexts(sectionsid){
  return new Promise(async (resolve) => {
    let maxid = 0;
    let sql = "SELECT max(sequence) AS maxseq FROM sections_texts WHERE sectionsid = " + sectionsid + "";
    const rows = await query_sectionstexts_maxsequence(sql);
    const data = await helper.emptyOrRows(rows);
    return resolve(data.maxseq);
  })
}

async function query_sectionstexts_maxsequence(sql) {
  return new Promise(async (resolve) => {
    const result = await dbcollections.prepare(sql).get();
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Formulardaten eines Sectiontext einlesen
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getFormData(data){
  return new Promise((resolve) => {
    // Returnwerte initialisieren  
    let formdata = [];
    let keyfields = new Map();
    let fields = new Map();
    // Formulardaten auslesen, sectionsid + textsid ist Pflicht (Schlüssel)
    for (const [key, value] of Object.entries(data)) {
      console.log(`Key: ${key}, Value: ${value}`);
      if (value === ''){
        fields.set(key,null);
      } else {
        // id="isPasted" entfernen (FROALA Bug bei Text der pasted wurde)
        let re = /id="isPasted"/g;
        var retstring = value.replace(re,'');
        if (key === 'sectionsid' || key === 'textsid'){
          keyfields.set(key,retstring);
        } else {
          fields.set(key,retstring)
        }
      }
    }
    formdata['keyfields'] = keyfields;
    formdata['fields'] = fields;

    return resolve(formdata);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht Section Texte zu einer Section Id
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteSectTextsForSectId(id) {
  return new Promise(async(resolve) => {
    let data = {};
    let sql = "DELETE from sections_texts WHERE sectionsid = :sectionsid";
    try {
      const rows = await query_secttexts_delete(sql,id);
      data = await helper.emptyOrRows(rows);
    } catch (error) {
      data.rc = 8;
      data.message = error.message;
      return resolve(data);
    }
    return resolve(data);
  })
}

async function query_secttexts_delete(sql,id){
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ sectionsid: id });
    return resolve(result);     
  })           
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Texte (Bilder) zur Sprache zu einer Collection Section
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getMultipleTextsForSectionSpras(id,spras){
  return new Promise(async (resolve) => {
    let sql = "select st.sectionsid as sid, st.sequence as stsequence, t.*  from sections_texts as st "+
              "inner join texts as t on st.textsid = t.id and t.spras = :spras "+
              "where st.sectionsid = :id "+
              "order by st.sequence"
    let values = {id: id, spras: spras };          
    const rows = await query_section_images_id_spras(sql,values);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  }) 
}
async function query_section_images_id_spras(sql,values) {
  return new Promise((resolve) => {
    const result = dbcollections.prepare(sql).all(values);
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// trägt erstellten Text in sections_texts ein (mit sequence und slug)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function m_createSectionsTexts(sectid,textdata) {
  return new Promise(async(resolve,reject) => {
    // Initialisierung
    let result = {};
    result.rc = 8;
    result.data = {};  
    let values = {};
    let messages = [];
    let message = {};
    // textsid
    values.textsid = textdata.id;
    values.sectionsid = sectid;
    // sequence ermitteln aus secttions_texts
    values.sequence = await getNewSequenceFromSectionsTexts(sectid);
    // slug aufbauen aus textdata
    values.slug = await buildSlugFromText(textdata);
    // Datensatz in DB speichern
    let data = await createSectionText(values);
    if (data.changes > 0){
      message.rc = 0;
      message.type = 'success';
      message.text = 'Section Text erfolgreich angelegt mit ' + sectid + '/' + values.textsid;
      messages.push(message);
      message = {};
      result.rc = 0;
    } else {
      message.rc = 8;
      message.type = 'error';
      message.text = 'Section Text nicht angelegt mit ' + sectid + '/' + values.textsid;
      messages.push(message);
      message = {};
      result.rc = 8;
    }
    result.messages = messages;
    result.values;
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// trägt erstellten Text in sections_texts ein (mit sequence und slug)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function buildSlugFromText(textdata) {
  return new Promise(async(resolve,reject) => {
    // Initialisierung
    let slug = '';
    // menutext - header - text
    if (textdata.menutext !== '' && textdata.menutext !== null){
      return resolve(textdata.menutext);
    }
    if (textdata.header !== '' && textdata.header !== null){
      return resolve(textdata.header);
    }
    if (textdata.text !== '' && textdata.text !== null){
      return resolve(textdata.text.slice(0,25)+'...');
    }

    return resolve(slug);
  })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt sections_texts und text aus Bibelvers an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function m_createSectionsTextsFromBibleverse(formdata){
  return new Promise(async(resolve,reject) => {
    // Definitions
    let data = {};
    data.messages = [];
    let message = {};
    let rcverse = {};
    let bibleobject = {};
    const apibible = await servBibles.getAPI();
    // Bibelvers von API holen (rcverse.rc und rcverse.reference and rcverse.verse und rcverse.spras)
    try {
      rcverse = await servBibles.getBibleVerse(apibible.key,formdata.bibles,formdata.books,formdata.chapters,formdata.versefr,formdata.verseto);
    } catch (error) {
      return reject(json(error));
    }
    if (rcverse.rc !== 0){
      data.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = rcverse.code + '/' + rcverse.message;
      data.messages.push(message);
      message = {};
      return resolve(data);
    }
    // linktext aus Bibelversion ermitteln
    let bibleversioninfo = await servBibles.getBibleVersionInfo(apibible.key,formdata.bibles);
    if (bibleversioninfo.rc === 0){
      rcverse.linktext = bibleversioninfo.versioninfo.nameLocal;  
    }   
    // Bibleverse Text auf DB anlegen
    bibleobject.bibleid = formdata.bibles;
    bibleobject.bookid = formdata.books;
    bibleobject.chapter = formdata.chapters;
    bibleobject.versefr = formdata.versefr;
    bibleobject.verseto = formdata.verseto;
    let biblecode = JSON.stringify(bibleobject);
    rcverse.biblecode = biblecode;
    rcverse.versefr = formdata.versefr;
    rcverse.verseto = formdata.verseto;
    rcverse.bibleid = formdata.bibles;
    rcverse.bookid = formdata.books;
    rcverse.chapter = formdata.chapters;
    rcverse.spras = formdata.spras;
    let rc_createbibleversetext = await servTexts.createTextBibleverse(rcverse);
    if (rc_createbibleversetext.rc !== 0){
      data.messages = data.messages.concat(rc_createbibleversetext.messages);
      data.rc = 8;
      return resolve(data);
    }
    // Anlage sections_texts
    let rc_sectionstexts = await m_createSectionsTexts(formdata.sectid,rc_createbibleversetext.data) 
    data.messages = data.messages.concat(rc_sectionstexts.messages);
    data.rc = rc_sectionstexts.rc;
  
    return resolve(data);
    })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt sections_texts und text aus Bibelvers an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function m_createSectionsTextsFromHeader(formdata){
  return new Promise(async(resolve,reject) => {
    // Definitions
    let data = {};
    data.messages = [];
    let message = {};
    
    
    // Header Text auf DB anlegen
    
    let rc_createheadertext = await servTexts.createTextHeader(formdata)
    if (rc_createheadertext.rc !== 0){
      data.messages = data.messages.concat(rc_createheadertext.messages);
      data.rc = 8;
      return resolve(data);
    }
    // Anlage sections_texts
    let rc_sectionstexts = await m_createSectionsTexts(formdata.sectid,rc_createheadertext.data) 
    data.messages = data.messages.concat(rc_sectionstexts.messages);
    data.rc = rc_sectionstexts.rc;
  
    return resolve(data);
    })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt sections_texts und text aus Comment an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function m_createSectionsTextsFromComment(formdata){
  return new Promise(async(resolve,reject) => {
    // Definitions
    let data = {};
    data.messages = [];
    let message = {};
    // Kommentar Text auf DB anlegen
    let rc_createcommenttext = await servTexts.createTextComment(formdata)
    if (rc_createcommenttext.rc !== 0){
      data.messages = data.messages.concat(rc_createcommenttext.messages);
      data.rc = 8;
      return resolve(data);
    }
    // Anlage sections_texts
    let rc_sectionstexts = await m_createSectionsTexts(formdata.sectid,rc_createcommenttext.data) 
    data.messages = data.messages.concat(rc_sectionstexts.messages);
    data.rc = rc_sectionstexts.rc;
  
    return resolve(data);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
  buildSlugFromText,
  m_createSectionsTextsFromBibleverse,
  m_createSectionsTextsFromHeader,
  m_createSectionsTextsFromComment,
  m_createSectionsTexts,
  getSelOptionsSectionsTexts,
  getTextsIdsToDeleteForSectionId,
  getAllTextsForId,
  getAllTextsForIdSpras,
  createSectionText,
  updateSectionText,
  deleteSectionText,
  translateSectionText,
  addSectionsTextsFromShoutLink,
  addSectionsTextsFromBible,
  setTextFromBible,
  setTextFromQuote,
  setTextFromComment,
  setTextFromHeader,
  getNewSequenceFromSectionsTexts,
  getFormData,
  deleteSectTextsForSectId,
  getSprasForSectionTextTranslation,
  checkSectionTextExist,
  getMultipleTextsForSectionSpras,
  getAllForSectionsId
}