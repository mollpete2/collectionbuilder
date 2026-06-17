const path = require('path');
const helper = require('../helper');
const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
const customizing = require('./customizing_services');
const servSprachen = require('./sprachen_services');
const servSectionsTypes = require('./sections_types_services');
const servQuotes = require('./quotes_services');
const servAuthors = require('./authors_services');
const servStyles = require('./styles_services');
const servBibles = require('./bibles_services');
const servSectionsTexts = require('../services/sections_texts_services');
const servTranslate = require('./translate_services');
const servDeepl = require('./deepl_services');
const apibible = {provider: 'API.Bible',key: 'ec37d0605dcd5f634b36eaacbfa769b4'};
const servMessages = require('../services/messages_services');
const servSermons = require('../services/sermons_services');


///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt einen neuen Text an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createText(values){
  return new Promise( async (resolve,reject) => {
    let sql = "INSERT INTO texts (id,spras,type,type_style,header,header_style,text,folionotes,text_style,menutext,menutext_style,ismenu,image,isvideo,imagetext,imagetext_style,imagepositiontext,linktext,linktext_style,link,width,height,biblecode,folioisvideo,foliobackgroundimage,foliobackgroundimagecss) " +
    "VALUES ( :id, :spras, :type, :type_style, :header, :header_style,:text, :folionotes, :text_style,:menutext, :menutext_style, :ismenu, :image, :isvideo, :imagetext, :imagetext_style, :imagepositiontext, :linktext, :linktext_style, :link, :width, :height, :biblecode, :folioisvideo, :foliobackgroundimage, :foliobackgroundimagecss)";
    const rows = await query_texts_insert(sql,values);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}

async function query_texts_insert(sql,values){
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ id: values.id,
                              spras: values.spras,
                              type: values.type,
                              type_style: values.type_style,
                              header: values.header,
                              header_style: values.header_style,
                              text: values.text,
                              folionotes: values.folionotes,
                              text_style: values.text_style,
                              menutext: values.menutext,
                              menutext_style: values.menutext_style,
                              ismenu: values.ismenu,
                              image: values.image,
                              isvideo: values.isvideo,
                              imagetext: values.imagetext,
                              imagetext_style: values.imagetext_style,
                              imagepositiontext: values.imagepositiontext,
                              linktext: values.linktext,
                              linktext_style: values.linktext_style,
                              link: values.link,
                              width: values.width,
                              height: values.height,
                              biblecode: values.biblecode,
                              folioisvideo: values.folioisvideo,
                              foliobackgroundimage: values.foliobackgroundimage,
                              foliobackgroundimagecss: values.foliobackgroundimagecss
                            });
    return resolve(result);  
  })              
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// macht update auf einen Text
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updateText(values){
  return new Promise(async (resolve) => {
    let sql = "UPDATE texts SET ";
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
    //header = :header, header_style = :header_style , text = :text, folionotes = :folionotes, text_style = :text_style , menutext = :menutext, menutext_style = :menutext_style ,  ismenu = :ismenu, image = :image, isvideo = :isvideo, imagetext = :imagetext, imagetext_style = :imagetext_style, type = :type, " + 
    //"imagepositiontext = :imagepositiontext, linktext = :linktext, linktext_style = :linktext_style , link = :link , type_style = :type_style, width = :width, height = :height, biblecode = :biblecode WHERE id = :id AND spras = :spras";
    const rows = await query_texts_update(sql,values);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
  
}

async function query_texts_update(sql,values){
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    let message = {};
    // Aufbereitung Werte 
    let werte = {};
    for (const [key, value] of values.keyfields){
      werte[key] = value;
    }
    for (const [key, value] of values.fields){
       werte[key] = value;
    }
    const result = stmt.run(werte);
    if (result.changes > 0){
      result.rc = 0;
      message.rc = 0;
      message.type = 'success';
      message.text = 'Datensatz in Tabelle texts geändert: ' + werte.id + '/' +werte.spras ;
      result.message = message;
    } else {
      result.rc = 4;
      message.rc = 4;
      message.type = 'info';
      message.text = 'Datensatz in Tabelle texts nicht geändert: ' + werte.id + '/' +werte.spras ;
      result.message = message;
    }
    return resolve(result);                
  })
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// übersetzt einen Text einer Collection Section
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function translateText(formdata,reqdata,translator = null){
  return new Promise( async (resolve,reject) => {
    // Initialsisierung
    let result = {};
    result.rc = 0;
    result.messages = [];
    let newtext = {};
    let message = {};
    let resulttext = {};
    resulttext.messages = [];
    // einlesen des Originaltext
    let origintext = await getTextsForIdSpras(reqdata.id,reqdata.spras);
    // Ergebnisvorbelegung
    let erglink = '';
    let ergtext = '';
    let ergfolionotes = '';
    let ergheader = '';
    let ergimagetext = '';
    let ergmenutext = '';
    let ergbiblecode = origintext.data.biblecode;
    let erglinktext = origintext.data.linktext;
    // wenn rc !== 0 return mit Meldung
    if (origintext.rc !== 0){
          result.rc = origintext.rc;
          result.messages.push(origintext.message); 
          return resolve(result);
    }
    ///////////////////////////////////////////////////////////////////////////////////////////////
    // Quote übersetzen
    ///////////////////////////////////////////////////////////////////////////////////////////////
    if (parseInt(origintext.data.type) === 1){
      // Quote aus Shoutdatenbank zum Übersetzer holen
      // TODO: Tabelle der gewünschten Übersetzer aufbauen
      if (origintext.data.text !== null) {
        let transquote = await servQuotes.translateSingleQuote(origintext.data,reqdata.sprasto,translator);
        if (transquote.rc !== 0){
          result.rc = transquote.rc;
          result.messages.push(transquote.message); 
          return resolve(result);
        }
        ergtext = transquote.data.text;
        ergheader = transquote.data.header;
        erglink = transquote.data.link
      }
      // folionotes
      if (origintext.data.folionotes !== '' && origintext.data.folionotes !== null){
        let transcommentfolionotes = await servDeepl.translateTextWithDeepl(origintext.data.folionotes,origintext.data.spras,reqdata.sprasto);
        result.rc = transcommentfolionotes.rc;
        if (result.rc === 0){
          ergfolionotes = transcommentfolionotes.text;
        } else {
          ergfolionotes = origintext.data.folionotes;
        };
      } else {
        ergfolionotes = origintext.data.folionotes;
      }
      // imagetext
      if (origintext.data.imagetext !== '' && origintext.data.imagetext !== null){
        let transcommentimagetext = await servDeepl.translateTextWithDeepl(origintext.data.imagetext,origintext.data.spras,reqdata.sprasto);
        result.rc = transcommentimagetext.rc;
        if (result.rc === 0){
          ergimagetext = transcommentimagetext.text;
        } else {
          ergimagetext = origintext.data.imagetext;
        };
      } else {
        ergimagetext = origintext.data.imagetext;
      }
      // menütext
      if (origintext.data.menutext !== '' && origintext.data.menutext !== null){
        let transcommentmenutext = await servDeepl.translateTextWithDeepl(origintext.data.menutext,origintext.data.spras,reqdata.sprasto);
        result.rc = transcommentmenutext.rc;
        if (result.rc === 0){
          ergmenutext = transcommentmenutext.text;
        } else {
          ergmenutext = origintext.data.menutext;
        };
      } else {
        ergmenutext = origintext.data.menutext;
      }
      // wenn erfolgreich, auf DB speichern 
    } else if (parseInt(origintext.data.type) === 7){
      ///////////////////////////////////////////////////////////////////////////////////////////////
      // Bible Verse übersetzen
      ///////////////////////////////////////////////////////////////////////////////////////////////
      if (origintext.data.text !== null) {
        // aus Feld link Daten zum Aufruf der Bibel API extrahieren
        //Elberfelder: {"bibleid": "f492a38d0e52db0f-01","bookid": "JOS", "chapter": "4", "versefr": "5", "verseto": "8"}
        // King James: {"bibleid": "de4e12af7f28f599-02","bookid": "JOS", "chapter": "4", "versefr": "5", "verseto": "8"}
        let apifields = await buildObjektfromLink(origintext.data.biblecode);
        if (apifields.rc === 0){
          // Aufruf Bibelstelle holen
          let rcverse = await servBibles.getBibleVerse(apibible.key,reqdata.bibleversion,apifields.data.bookid,apifields.data.chapter,apifields.data.versefr,apifields.data.verseto);
          if (rcverse.rc !== 0) {
            result.rc = rcverse.rc;
            result.messages.push(rcverse.message); 
            return resolve(result);
          }
          if (rcverse.rc === 0){
            let newbiblecode = '{"bibleid": "'+ reqdata.bibleversion + '","bookid": "' + apifields.data.bookid + '","chapter": "' + apifields.data.chapter + '","versefr": "' + apifields.data.versefr + '","versto": "' + apifields.data.verseto + '"}';
            ergtext = rcverse.verse;
            ergheader = rcverse.reference;
            erglink = origintext.data.link;
            erglinktext = reqdata.biblename;
            // biblecode neu
            // apifields.bibleversion = reqdata.bibleversion;
            // ergbiblecode = JSON.stringify(apifields);
            ergbiblecode = newbiblecode;
          }
          if (origintext.data.folionotes !== '' && origintext.data.folionotes !== null){
            let transcommentfolionotes = await servDeepl.translateTextWithDeepl(origintext.data.folionotes,origintext.data.spras,reqdata.sprasto);
            result.rc = transcommentfolionotes.rc;
            if (result.rc === 0){
              ergfolionotes = transcommentfolionotes.text;
            } else {
              ergfolionotes = origintext.data.folionotes;
            };
          } else {
            ergfolionotes = origintext.data.folionotes;
          }
          // imagetext
          if (origintext.data.imagetext !== '' && origintext.data.imagetext !== null){
            let transcommentimagetext = await servDeepl.translateTextWithDeepl(origintext.data.imagetext,origintext.data.spras,reqdata.sprasto);
            result.rc = transcommentimagetext.rc;
            if (result.rc === 0){
              ergimagetext = transcommentimagetext.text;
            } else {
              ergimagetext = origintext.data.imagetext;
            };
          } else {
            ergimagetext = origintext.data.imagetext;
          }
          // menütext
          if (origintext.data.menutext !== '' && origintext.data.menutext !== null){
            let transcommentmenutext = await servDeepl.translateTextWithDeepl(origintext.data.menutext,origintext.data.spras,reqdata.sprasto);
            result.rc = transcommentmenutext.rc;
            if (result.rc === 0){
              ergmenutext = transcommentmenutext.text;
            } else {
              ergmenutext = origintext.data.menutext;
            };
          } else {
            ergmenutext = origintext.data.menutext;
          }
        }
      }
    } else if (parseInt(origintext.data.type) === 2 || parseInt(origintext.data.type) === 3 || parseInt(origintext.data.type) === 4 || parseInt(origintext.data.type) === 5 || parseInt(origintext.data.type) === 6) {
      // Comment / Header / SubHeader
      
        // geht nicht ohne API Schluessel
        // header
        if (origintext.data.header !== '' && origintext.data.header !== null){
          let transcommentheader = await servDeepl.translateTextWithDeepl(origintext.data.header,origintext.data.spras,reqdata.sprasto);
          result.rc = transcommentheader.rc;
          if (result.rc === 0){
            ergheader = transcommentheader.text;
          } else {
            ergheader = origintext.data.header;
          };
        } else {
          ergheader = origintext.data.header;
        }
        // text
        if (origintext.data.text !== '' && origintext.data.text !== null){
          let transcommenttext = await servDeepl.translateTextWithDeepl(origintext.data.text,origintext.data.spras,reqdata.sprasto);
          result.rc = transcommenttext.rc;
          if (result.rc === 0){
            ergtext = transcommenttext.text;
          } else {
            ergtext = origintext.data.text;
          };
        } else {
          ergtext = origintext.data.text;
        }
        // folionotes
        if (origintext.data.folionotes !== '' && origintext.data.folionotes !== null){
          let transcommentfolionotes = await servDeepl.translateTextWithDeepl(origintext.data.folionotes,origintext.data.spras,reqdata.sprasto);
          result.rc = transcommentfolionotes.rc;
          if (result.rc === 0){
            ergfolionotes = transcommentfolionotes.text;
          } else {
            ergfolionotes = origintext.data.folionotes;
          };
        } else {
          ergfolionotes = origintext.data.folionotes;
        }
        // imagetext
        if (origintext.data.imagetext !== '' && origintext.data.imagetext !== null){
          let transcommentimagetext = await servDeepl.translateTextWithDeepl(origintext.data.imagetext,origintext.data.spras,reqdata.sprasto);
          result.rc = transcommentimagetext.rc;
          if (result.rc === 0){
            ergimagetext = transcommentimagetext.text;
          } else {
            ergimagetext = origintext.data.imagetext;
          };
        } else {
          ergimagetext = origintext.data.imagetext;
        }
        // menütext
        if (origintext.data.menutext !== '' && origintext.data.menutext !== null){
          let transcommentmenutext = await servDeepl.translateTextWithDeepl(origintext.data.menutext,origintext.data.spras,reqdata.sprasto);
          result.rc = transcommentmenutext.rc;
          if (result.rc === 0){
            ergmenutext = transcommentmenutext.text;
          } else {
            ergmenutext = origintext.data.menutext;
          };
        } else {
          ergmenutext = origintext.data.menutext;
        }

        // link
        erglink = origintext.data.link;
      
    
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
    newtext.id = reqdata.id;
    newtext.spras = reqdata.sprasto;
    newtext.type = parseInt(origintext.data.type);
    newtext.type_style = origintext.data.type_style;
    newtext.header = ergheader;
    newtext.header_style = origintext.data.header_style;
    newtext.text = ergtext;
    newtext.folionotes = ergfolionotes;
    newtext.menutext = ergmenutext;
    newtext.menutext_style = origintext.data.menutext_style;
    newtext.biblecode = ergbiblecode;
    newtext.image = origintext.data.image;
    newtext.imagetext = ergimagetext;
    newtext.imagetext_style = origintext.data.imagetext_style;
    newtext.imagepositiontext = origintext.data.imagepositiontext;
    newtext.linktext = erglinktext;
    newtext.link = erglink;
    newtext.linktext_style = origintext.data.linktext_style;
    newtext.text_style = origintext.data.text_style;
    newtext.width = origintext.data.width;
    newtext.height = origintext.data.height;
    newtext.isvideo = origintext.data.isvideo;
    newtext.ismenu = origintext.data.ismenu;
    newtext.folioisvideo = origintext.data.folioisvideo;
    newtext.foliobackgroundimage = origintext.data.foliobackgroundimage;
    newtext.foliobackgroundimagecss = origintext.data.foliobackgroundimagecss;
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
    result.rc = 0;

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
///////////////////////////////////////////////////////////////////////////////////////////////////
// gibt neue Text Id
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getNewTextId(){
  return new Promise(async(resolve,reject) => {
    let maxId = await getMaxTextId();
    return resolve(maxId + 1);  
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt neue Text Id
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getMaxTextId(){
  return new Promise(async(resolve,reject) => {
    let sql = "SELECT max(id) AS id FROM texts";    
    const rows = await query_text_maxid(sql);
    const data = await helper.emptyOrRows(rows);
    return resolve(data.id);  
  })
}

async function query_text_maxid(sql) {
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.get();
    return resolve(result);     
  })           
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt Text mit Quote auf DB an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function m_createTextFromShoutlink(linkdata) {
  return new Promise(async(resolve,reject) => {
      // Definitions
      let data = {};
      data.messages = [];
      let message = {};
      let messagequote = false;
      // Text = Quote lesen (Link wurde schon vorher geprüft)
      while (messagequote === false){
        // 1. wenn Zielsprache = en = 1, dann original Quote anlegen
        if (linkdata.zielspras * 1 === 1){
          messagequote = await servMessages.getMessageParagraph(linkdata.sermonslug,linkdata.paragraph);
          if (messagequote === false){ 
                data.rc = 8;
                message.rc = 8;
                message.type = 'error';
                message.text = "Kein Zitat in Datenbank gefunden für Suchkriterien: Sermonslug: "+ linkdata.sermonslug + " und Paragraph: " + linkdata.paragraph;
                data.messages.push(message); 
                message = {};
          } else {
            // Zitat gefunden, also Ausstieg aus while
            break;
          }
        }
        // wenn Sprache der Shout Instanz Sprache = Zielsprache (z.B. de + de), dann mit TranslatorSlug nach Übersetzungen suchen
        if (linkdata.shoutsprasinstance * 1  === linkdata.zielspras * 1){
          if (linkdata.translatorslug){
            messagequote = await servMessages.getMessageParagraphTranslator(linkdata.sermonslug,linkdata.paragraph,linkdata.translatorslug);
          } else {
            messagequote = await servMessages.getMessageParagraphTranslator(linkdata.sermonslug,linkdata.paragraph);
          }
          if (messagequote === false){ 
                data.rc = 8;
                message.rc = 8;
                message.type = 'error';
                if (linkdata.translatorslug){
                  message.text = "Kein Zitat in Datenbank gefunden für Suchkriterien: Sermonslug: "+ linkdata.sermonslug + " und Paragraph: " + linkdata.paragraph + " und Translatorslug: " + linkdata.translatorslug;
                } else {
                  message.text = "Kein Zitat in Datenbank gefunden für Suchkriterien: Sermonslug: "+ linkdata.sermonslug + " und Paragraph: " + linkdata.paragraph ;             
                }
                data.messages.push(message); 
                message = {};
               
          } else {
            break;
          }
        }
        // wenn kein Ergebnis, Übersetzung des Originals mit deepl
        if (messagequote === false){
          // erstmal Original holen
          messagequote = await servMessages.getMessageParagraph(linkdata.sermonslug,linkdata.paragraph);
          // jetzt mit deepl übersetzen in Zielsprache
          let deepltext = await servDeepl.translateTextWithDeepl(messagequote.quotetext,1,linkdata.zielspras * 1)
          if (deepltext.rc !== 0){
            data.rc = 8;
            if (deepltext.messages.length > 0){
              deepltext.messages.forEach((message) => {
                data.messages.push(message);
              })
            }
            message = {};
            messagequote.quotetext = 'Keine Übersetzung mit DeepL, bitte Originaltext manuell übersetzen! ' + messagequote.quotetext;
            break;
          }
          messagequote.quotetext = deepltext.text;
        }
        break;
      }
      // Sermon aus dbcollection einlesen
      let sermon = await servSermons.getSermonData( messagequote.sermonid,linkdata.zielspras * 1);
      if (sermon === false){
        // Zielsprache nicht vorhanden, dann Original = englisch = 1
        sermon = await servSermons.getSermonData( messagequote.sermonid,1);
      }
      // messagequote.header muss erstellt werden
      let rc_header = await servQuotes.getHeaderBySermon(sermon);
      messagequote.header = rc_header.header;
      // bei Übersetzungen (also spras !== 1) creator in link aufnehmen
      let newlink = await addTranslatorToLinkautoplay(messagequote,linkdata);
      // Quote Text auf DB anlegen
      data.createquotetext = await createTextQuote(messagequote,linkdata);
      data.messages = data.messages.concat(data.createquotetext.messages);
      let pslug = null;
      if (messagequote.header && linkdata.paragraph){
        data.pslug = '§' + linkdata.paragraph + '-' + messagequote.header;
      }

      return resolve(data);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt Text mit Bibelvers auf DB an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function m_createTextFromBibleverse(formdata) {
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
    let rc_createbibleversetext = await createTextBibleverse(rcverse);
    if (rc_createbibleversetext.rc !== 0){
      data.messages = data.messages.concat(rc_createbibleversetext.messages);
      data.rc = 8;
      return resolve(data);
    }
    data.rc = 0;
    data.messages = data.messages.concat(rc_createbibleversetext.messages);
    data.data = rc_createbibleversetext.data;
    return resolve(data);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt Text mit Header auf DB an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function m_createTextFromHeader(formdata) {
  return new Promise(async(resolve,reject) => {
    // Definitions
    let data = {};
    data.messages = [];
    let message = {};
    // Header Text auf DB anlegen
    
    let rc_createheadertext = await createTextHeader(formdata)
    if (rc_createheadertext.rc !== 0){
      data.messages = data.messages.concat(rc_createheadertext.messages);
      data.rc = 8;
      return resolve(data);
    }
    data.rc = 0;
    data.messages = data.messages.concat(rc_createheadertext.messages);
    data.data = rc_createheadertext.data;
    return resolve(data);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt Text mit Kommentar auf DB an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function m_createTextFromComment(formdata) {
  return new Promise(async(resolve,reject) => {
    // Definitions
    let data = {};
    data.messages = [];
    let message = {};
    // Header Text auf DB anlegen
    
    let rc_createcommenttext = await createTextComment(formdata)
    if (rc_createcommenttext.rc !== 0){
      data.messages = data.messages.concat(rc_createcommenttext.messages);
      data.rc = 8;
      return resolve(data);
    }
    data.rc = 0;
    data.messages = data.messages.concat(rc_createcommenttext.messages);
    data.data = rc_createcommenttext.data;
    return resolve(data);
  })
} 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt Text mit Quote auf DB an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createTextQuote(messagequote,linkdata) {
  return new Promise(async(resolve,reject) => {
    // Initialisierung
    let result = {};
    result.rc = 0;
    result.data = {}; 
    result.messages = [];
    let message = {};
    // neue Text id holen
    let newtextid = await getNewTextId();
    // Daten bereitstellen
    let values = await prepareFormDataFromQuote(newtextid,messagequote,linkdata);
    result.data = values;
    // Text auf DB anlegen
    let rc_createQuoteText = await createText(values);
    if (rc_createQuoteText.changes < 1){
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Anlage Datensatz Quote auf texts fehlgeschlagen';
      result.messages.push(message);
      return resolve(result);
    }
    result.rc = 0;
    message.rc = 0;
    message.type = 'info';
    message.text = 'Anlage Datensatz Quote auf texts erfogreich (Id: ' + values.id + ')';
    result.messages.push(message);
    return resolve(result);
   
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt Text mit Comment auf DB an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createTextComment(formdata) {
  return new Promise(async(resolve,reject) => {
    // Initialisierung
    let result = {};
    result.rc = 0;
    result.data = {}; 
    result.messages = [];
    let message = {};
    // neue Text id holen
    let newtextid = await getNewTextId();
    // Daten bereitstellen
    let values = await prepareFormDataFromComment(newtextid,formdata);
    result.data = values;
    // Text auf DB anlegen
    let rc_createCommentText = await createText(values);
    if (rc_createCommentText.changes < 1){
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Anlage Datensatz Kommentar auf texts fehlgeschlagen';
      result.messages.push(message);
      return resolve(result);
    }
    result.rc = 0;
    message.rc = 0;
    message.type = 'info';
    message.text = 'Anlage Datensatz Kommentar auf texts erfogreich (Id: ' + values.id + ')';
    result.messages.push(message);
    return resolve(result);
   
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt Text mit Header auf DB an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createTextHeader(formdata) {
  return new Promise(async(resolve,reject) => {
    // Initialisierung
    let result = {};
    result.rc = 0;
    result.data = {}; 
    result.messages = [];
    let message = {};
    // neue Text id holen
    let newtextid = await getNewTextId();
    // Daten bereitstellen
    let values = await prepareFormDataFromHeader(newtextid,formdata);
    result.data = values;
    // Text auf DB anlegen
    let rc_createHeaderText = await createText(values);
    if (rc_createHeaderText.changes < 1){
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Anlage Datensatz Überschrift auf texts fehlgeschlagen';
      result.messages.push(message);
      return resolve(result);
    }
    result.rc = 0;
    message.rc = 0;
    message.type = 'info';
    message.text = 'Anlage Datensatz Überschrift auf texts erfogreich (Id: ' + values.id + ')';
    result.messages.push(message);
    return resolve(result);
   
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// bereitet Wert aus Quote zur Textanlage vor
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function prepareFormDataFromQuote(newid,messagequote,linkdata) {
  return new Promise(async(resolve,reject) => {
    // Initialisierung
    let result = {};
    // Felder der Tabelle texts
    result.id = newid;
    result.spras = linkdata.zielspras * 1;
    result.type = 1;
    result.type_style = 'quote grid_area_quote r-fit-text';
    result.header = messagequote.header;
    result.header_style = 'quoteheader text50 opa7';
    result.text = messagequote.quotetext;
    result.text_style = 'quotetext';
    result.menutext = null;
    result.menutext_style = null;
    result.ismenu = null;
    result.image = null;
    result.isvideo = null;
    result.imagetext = null;
    result.imagetext_style = null;
    result.imagepositiontext = null;
    result.linktext = linkdata.linktext;
    result.linktext_style = null;
    result.link = linkdata.linkautoplay;
    result.width = null;
    result.height = null;
    result.biblecode = null;
    result.folionotes = null;
    result.folioisvideo = null;
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// bereitet Werte für neutrale Textanlage vor
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function prepareFormDataNeutralText(newid,formdata,spras=1) {
  return new Promise(async(resolve,reject) => {
    // Initialisierung
    let result = {};
    // Felder der Tabelle texts
    result.id = newid;
    result.spras = spras;
    // type 16 = initial
    result.type = formdata.type;
    result.type_style = null;
    result.header = null;
    result.header_style = null;
    result.text = null;
    result.text_style = null;
    result.menutext = null;
    result.menutext_style = null;
    result.ismenu = null;
    result.image = null;
    result.isvideo = null;
    result.imagetext = null;
    result.imagetext_style = null;
    result.imagepositiontext = null;
    result.linktext = null;
    result.linktext_style = null;
    result.link = null;
    result.width = null;
    result.height = null;
    result.biblecode = null;
    result.folionotes = null;
    result.folioisvideo = null;
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// bereitet Wert aus Comment zur Textanlage vor
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function prepareFormDataFromComment(newid,formdata) {
  return new Promise(async(resolve,reject) => {
    // Initialisierung
    let result = {};
    // Felder der Tabelle texts
    result.id = newid;
    result.spras = formdata.spras;
    result.type = 2;
    // type_style aufbereiten
    let p_typestyle = 'comment';
    if (formdata.frame === 'true'){
      p_typestyle = p_typestyle + ' '+'comment_framed';
    }
    if (formdata.bgcol === 'true'){
      p_typestyle = p_typestyle + ' '+'comment_backgroundcolor';
    }
    p_typestyle = p_typestyle + ' '+'r-fit-text';
    result.type_style = p_typestyle;
    result.header = formdata.header;
    result.header_style = 'header';
    result.text = formdata.comment;
    result.text_style = null;
    result.menutext = null;
    result.menutext_style = null;
    result.ismenu = null;
    result.image = null;
    result.isvideo = null;
    result.imagetext = null;
    result.imagetext_style = null;
    result.imagepositiontext = null;
    result.linktext = null;
    result.linktext_style = null;
    result.link = null;
    result.width = null;
    result.height = null;
    result.biblecode = null;
    result.folionotes = null;
    result.folioisvideo = null;
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// bereitet Wert aus Header zur Textanlage vor
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function prepareFormDataFromHeader(newid,formdata) {
  return new Promise(async(resolve,reject) => {
    // Initialisierung
    let result = {};
    // Felder der Tabelle texts
    result.id = newid;
    result.spras = formdata.spras;
    result.type = 3;
    // type_style aufbereiten
    let p_typestyle = 'head1';
    if (formdata.subheader === 'true'){
      p_typestyle = 'head2';
      result.type = 4;
    }
    //p_typestyle = p_typestyle + ' '+'r-fit-text';
    result.type_style = p_typestyle;
    result.header = null;
    result.header_style = 'header';
    result.text = formdata.header;
    result.text_style = null;
    result.menutext = formdata.header;
    result.menutext_style = 'italicbold';
    result.ismenu = 1;
    result.image = null;
    result.isvideo = null;
    result.imagetext = null;
    result.imagetext_style = null;
    result.imagepositiontext = null;
    result.linktext = null;
    result.linktext_style = null;
    result.link = null;
    result.width = null;
    result.height = null;
    result.biblecode = null;
    result.folionotes = null;
    result.folioisvideo = null;
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// legt Text mit Bibelvers auf DB an
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createTextBibleverse(bibleverse) {
  return new Promise(async(resolve,reject) => {
    // Initialisierung
    let result = {};
    result.rc = 0;
    result.data = {}; 
    result.messages = [];
    let message = {};
    // neue Text id holen
    let newtextid = await getNewTextId();
    // Daten bereitstellen
    let values = await prepareFormDataFromBibleverse(newtextid,bibleverse);
    result.data = values;
    // Text auf DB anlegen
    let rc_createQuoteText = await createText(values);
    if (rc_createQuoteText.changes < 1){
      result.rc = 8;
      message.rc = 8;
      message.type = 'error';
      message.text = 'Anlage Datensatz Bibelvers auf texts fehlgeschlagen';
      result.messages.push(message);
      return resolve(result);
    }
    result.rc = 0;
    message.rc = 0;
    message.type = 'info';
    message.text = 'Anlage Datensatz Bibelvers auf texts erfogreich (Id: ' + values.id + ')';
    result.messages.push(message);
    return resolve(result);
   
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// bereitet Werte aus Biblevers zur Textanlage vor
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function prepareFormDataFromBibleverse(newid,versedata) {
  return new Promise(async(resolve,reject) => {
    // Initialisierung
    let result = {};
    // Linktext (momentan entweder KJV oder Elberfelder)
    //let plinktext = '';
    
    // Link https://www.bibleserver.com/ELB.MENG.SLT.KJV/JHN 2,3
    let verses = '';
    if (versedata.verseto !== '' && versedata.verseto !== null && versedata.verseto !== undefined){
      verses = versedata.versefr + '-' + versedata.verseto;
    } else {
      verses = versedata.versefr;
    }
    let plink = 'https://www.bibleserver.com/ELB.MENG.SLT.KJV/' + versedata.bookid + versedata.chapter + ',' + verses;
    

    // Felder der Tabelle texts
    result.id = newid;
    result.spras = versedata.spras;
    result.type = 7;
    result.type_style = 'bibleverse bibleframe r-fit-text';
    result.header = versedata.reference;
    result.header_style = 'bibleheader';
    result.text = versedata.verse;
    result.text_style = 'bibletext';
    result.menutext = null;
    result.menutext_style = null;
    result.ismenu = null;
    result.image = null;
    result.isvideo = null;
    result.imagetext = null;
    result.imagetext_style = null;
    result.imagepositiontext = null;
    result.linktext = versedata.linktext;
    result.linktext_style = 'biblelink text50';
    result.link = plink;
    result.width = null;
    result.height = null;
    result.biblecode = versedata.biblecode;
    result.folionotes = null;
    result.folioisvideo = null;
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// liest alle Texts
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getTextsAll(){
  return new Promise( async (resolve,reject) => {
    //Definitions
    let result = {};
    let message = {};
    result.rc = 8;
    result.messages = new Array();
    let sql = "SELECT DISTINCT x.id, x.type, x.header, x.text, t.type AS texttype FROM texts AS x inner join sections_types AS t on x.type = t.id order by x.id ";
    let rows = await query_texts_all(sql);
    const data = await helper.emptyOrRows(rows);
    if (data.length > 0){
      result.rc = 0;
      result.data = data;    } else {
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
async function query_texts_all(sql) {
  return new Promise((resolve,reject) => {
    const result = dbcollections.prepare(sql).all();
    return resolve(result);  
  })
   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// liest Texte zur Id
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getTextsForId(id){
  return new Promise( async (resolve,reject) => {
    //Definitions
    let result = {};
    let message = {};
    result.rc = 8;
    result.messages = new Array();
    let sql = "SELECT x.*, t.type AS texttype FROM texts AS x inner join sections_types AS t on x.type = t.id WHERE x.id = ? order by x.id ";
    let rows = await query_texts_for_id(sql,id);
    const data = await helper.emptyOrRows(rows);
    if (data.length > 0){
      result.rc = 0;
      result.data = data;     
    } else {
      result.rc = 4;
      message.rc = 4;
      message.type = 'info';
      message.text = 'Keine Datensätze in Tabelle texts vorhanden';
      result.messages.push(message);
      message = {};
    }
    return resolve(result);
  })
}
async function query_texts_for_id(sql,id) {
  return new Promise((resolve,reject) => {
    const result = dbcollections.prepare(sql).all(id);
    return resolve(result);  
  })
   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// liest Texte zur Id
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getTextsForId2(id){
  return new Promise( async (resolve,reject) => {
    //Definitions
    let result = {};
    let message = {};
    result.rc = 8;
    result.messages = new Array();
    let sql = "SELECT * FROM texts WHERE id = ? ";
    let rows = await query_texts_for_id2(sql,id);
    const data = await helper.emptyOrRows(rows);
    if (data.length > 0){
      result.rc = 0;
      result.data = data;     
    } else {
      result.rc = 4;
      message.rc = 4;
      message.type = 'info';
      message.text = 'Keine Datensätze in Tabelle texts vorhanden';
      result.messages.push(message);
      message = {};
    }
    return resolve(result);
  })
}
async function query_texts_for_id2(sql,id) {
  return new Promise((resolve,reject) => {
    const result = dbcollections.prepare(sql).all(id);
    return resolve(result);  
  })
   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// liest Texte zur Id und gibt deren Sprachen zurück
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getTextsSprasForId(id){
  return new Promise( async (resolve,reject) => {
    //Definitions
    let result = {};
    let message = {};
    result.rc = 8;
    result.messages = new Array();
    let sql = "SELECT spras FROM texts WHERE id = ? ";
    let rows = await query_textsspras_for_id(sql,id);
    const data = await helper.emptyOrRows(rows);
    if (data.length > 0){
      result.rc = 0;
      result.data = data;     
    } else {
      result.rc = 4;
      message.rc = 4;
      message.type = 'info';
      message.text = 'Keine Datensätze in Tabelle texts vorhanden';
      result.messages.push(message);
      message = {};
    }
    return resolve(result);
  })
}
async function query_textsspras_for_id(sql,id) {
  return new Promise((resolve,reject) => {
    const result = dbcollections.prepare(sql).all(id);
    return resolve(result);  
  })
   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// liest Text zur Id und Spras
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getTextsForIdSpras(id,spras){
  return new Promise( async (resolve,reject) => {
    //Definitions
    let result = {};
    let message = {};
    result.rc = 8;
    result.messages = new Array();
    let values = {id: id,spras: spras};
    let sql = "SELECT x.*, t.type AS texttype FROM texts AS x inner join sections_types AS t on x.type = t.id WHERE x.id = :id AND x.spras = :spras order by x.id ";
    let rows = await query_texts_for_id_spras(sql,values);
    const data = await helper.emptyOrRows(rows);
    if (data !== false){
      result.rc = 0;
      result.data = data;     
    } else {
      result.rc = 4;
      message.rc = 4;
      message.type = 'info';
      message.text = 'Kein Datensatz in Tabelle texts gefunden';
      result.messages.push(message);
      message = {};
    }
    return resolve(result);
  })
}
async function query_texts_for_id_spras(sql,values) {
  return new Promise((resolve,reject) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.get({ id: values.id,
                              spras: values.spras
                            });
   
    return resolve(result);  
  })
   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt select options für text form
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSelOptionsTexts(spras) {
    return new Promise( async (resolve,reject) => {
      let result = {};
      result.hightextid = {};
      let languages = await servSprachen.getAllSprachen();
      let css = await servStyles.getAllStyles();
      let secttypes = await servSectionsTypes.getAllSectionsTypes();
      result.hightextid.id = await getMaxTextId();
      result.languages = languages;
      result.sectypes = secttypes;
      result.css = css;
      
      return resolve(result);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Formulardaten eines text einlesen
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getFormData(data){
  return new Promise((resolve) => {
    // Returnwerte initialisieren  
    let formdata = [];
    let keyfields = new Map();
    let fields = new Map();
    let folioisvideo = false;
    let isvideo = false;
    
    // Formulardaten auslesen, id + spras ist Pflicht (Schlüssel)
    for (const [key, value] of Object.entries(data)) {
      console.log(`Key: ${key}, Value: ${value}`);
      if (key === 'folioisvideo'){
        folioisvideo = true;
      }
      if (key === 'isvideo'){
        isvideo = true;
      }
      if (value === ''){
        fields.set(key,null);
      } else {
        // id="isPasted" entfernen (FROALA Bug bei Text der pasted wurde)
        let re = /id="isPasted"/g;
        var retstring = value.replace(re,'');
        if (key === 'id' || key === 'spras'){
          keyfields.set(key,retstring);
        } else if (key === 'routetocall') {
          formdata['routetocall'] = value;
        } else {
          fields.set(key,retstring)
        }
      }
    }
    if (folioisvideo === false){
      fields.set('folioisvideo',0)
    }
    if (isvideo === false){
      fields.set('isvideo',0)
    }
    formdata['keyfields'] = keyfields;
    formdata['fields'] = fields;

    return resolve(formdata);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht einen Text zu einer TextId + Spras
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteTextForIdSpras(values){
  return new Promise(async (resolve) => {
    let sql = "DELETE from texts WHERE id = :id and spras = :spras";
    const rows = await query_text_delete(sql,values);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}

async function query_text_delete(sql,values) {
  return new Promise((resolve,reject) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run(values);
   
    return resolve(result);  
  })
   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt Sätze die zu löschen wären
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getObjectsForDeleteSectionId(sectionsid){
  return new Promise(async (resolve) => {
    // Initialization
    let result = {};
    result.objects = {};
    let message = {};
    result.rc = 8;
    result.messages = new Array();
    // Program Flow
    // get sectionstexts
    let rc_sectionstexts = await getAllSectionsTextsForSectionsId(sectionsid);
    result.objects.sectionstexts = rc_sectionstexts.length;
    // get texts
    let rc_texts = await getAllTextsForSectionsId(sectionsid);
    result.objects.texts = rc_texts.length;
    // get collections_sections
    let rc_collsect = await getAllCollectionsSectionsForSectionsId(sectionsid);
    result.objects.collectionssections = rc_collsect.length;
    result.rc = 0;
    return resolve(result);
  })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt alle Collections Sections zur vorgegebenen sectionsId
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllCollectionsSectionsForSectionsId(sectionsId) {
  return new Promise(async(resolve,reject) => {
    let sql = "SELECT * FROM collections_sections WHERE sectionsId = ? ORDER BY sequence DESC";    
    const rows = await query_all_collsect_for_sectionsid(sql,sectionsId);
    const result = await helper.emptyOrRows(rows);
    return resolve(result);  
  })
}

async function query_all_collsect_for_sectionsid(sql,sectionsId) {
  return new Promise((resolve) => {
    const rows = dbcollections.prepare(sql).all(sectionsId);
    return resolve(rows);     
  })           
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt alle Section_Texts zur vorgegebenen sectionsId
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllSectionsTextsForSectionsId(sectionsId) {
  return new Promise(async(resolve,reject) => {
    let sql = "SELECT * FROM sections_texts WHERE sectionsid = ? ORDER BY sequence DESC";    
    const rows = await query_all_secttext_for_sectionsid(sql,sectionsId);
    const result = await helper.emptyOrRows(rows);
    return resolve(result);  
  })
}

async function query_all_secttext_for_sectionsid(sql,sectionsId) {
  return new Promise((resolve) => {
    const rows = dbcollections.prepare(sql).all(sectionsId);
    return resolve(rows);     
  })           
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht alle Texte zu einer sectionsId
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllTextsForSectionsId(sectionsid){
  return new Promise(async (resolve) => {
    let sql = "SELECT * FROM texts WHERE id IN (SELECT textsid FROM sections_texts s INNER JOIN texts t ON (t.id = s.textsid) WHERE s.sectionsid = ?)";
    const rows = await query_texts_for_id(sql,sectionsid);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht alle Texte zu einer sectionsId mit array texts-id
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteTextsForIdArray(idsToDelete){
  return new Promise(async (resolve) => {
    // Dynamische Platzhalter für die IN-Klausel erstellen
    let data= {};
    const placeholders = idsToDelete.map(() => '?').join(', '); // Ergibt: ?, ?, ?,......
    let sql = `DELETE FROM texts WHERE id IN (${placeholders})`;
    try {
      const rows = await query_texts_delete_with_idarray(sql,idsToDelete);
      data = await helper.emptyOrRows(rows);
    } catch (error) {
      data.rc = 8;
      data.message = error.message;
      return resolve(data);
    }
    
    return resolve(data);
  })
}

async function query_texts_delete_with_idarray(sql,idsToDelete) {
  return new Promise((resolve,reject) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run(idsToDelete);
   
    return resolve(result);  
  })
   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht alle Texte zu einer TextId
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteTextsForId(id){
  return new Promise(async (resolve) => {
    let sql = "DELETE from texts WHERE id = ?";
    const rows = await query_texts_delete(sql,id);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })
}

async function query_texts_delete(sql,id) {
  return new Promise((resolve,reject) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run(id);
   
    return resolve(result);  
  })
   
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// wenn creator in messagequote vorhanden, diesen in linkdata.linkautoplay einfügen
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addTranslatorToLinkautoplay(messagequote,linkdata){
  return new Promise(async (resolve) => {
    // Definitions
    let newlink = null;
    // Logik
    if (messagequote.creator && messagequote.creator !== null && messagequote.creator !== ''){
      // Ausgang: https://www.the-shout.com/de/read/sermon-550621a?autoplay=o#p24
      // Ziel: https://www.the-shout.com/de/read/sermon-640719v/SteHar?autoplay=o#p24
      // Fragezeichen in linkautoplay suchen
      let sucheFZ = linkdata.linkautoplay.indexOf('?');
      // erst string bei FZ trennen, beide Teile behalten und /creator dazwischen einfügen
      let anfang = linkdata.linkautoplay.slice(0,sucheFZ);
      let ende = linkdata.linkautoplay.slice(sucheFZ);
      let insert = '/'+messagequote.creator;
      linkdata.linkautoplay = anfang + insert + ende;
      newlink = anfang + insert + ende;
    }
    return resolve(newlink);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
  addTranslatorToLinkautoplay,
  prepareFormDataNeutralText,
  prepareFormDataFromQuote,
  prepareFormDataFromComment,
  prepareFormDataFromHeader,
  createText,
  updateText,
  getObjectsForDeleteSectionId,
  deleteTextsForIdArray,
  deleteTextsForId,
  deleteTextForIdSpras,
  translateText,
  getNewTextId,
  getMaxTextId,
  m_createTextFromShoutlink,
  m_createTextFromBibleverse,
  m_createTextFromHeader,
  m_createTextFromComment,
  createTextQuote,
  createTextBibleverse,
  createTextComment,
  createTextHeader,
  getTextsAll,
  getTextsForId,
  getTextsForId2,
  getTextsForIdSpras,
  getSelOptionsTexts,
  getFormData,
  getTextsSprasForId,
  getAllSectionsTextsForSectionsId,
  getAllCollectionsSectionsForSectionsId
}