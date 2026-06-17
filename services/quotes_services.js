const helper = require('../helper');
const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
const servMessages = require('../services/messages_services');
const servSermons = require('../services/sermons_services');
const servSprachen = require('../services/sprachen_services');
const servDeepl = require('../services/deepl_services');
///////////////////////////////////////////////////////////////////////////////////////////////////
// prüft, ob Kombination idext und sermon schon vorhanden ist
///////////////////////////////////////////////////////////////////////////////////////////////////
async function quoteExist(messagequote){
    return new Promise( async (resolve) => {
        let rc ;
        let question = true;
        let idext = 'W-' + messagequote.quotenr;
        let sermonid = messagequote.sermonid;
        let values = {idext: idext, sermon: sermonid};
        let sql = 'SELECT * FROM quotes WHERE idext = :idext AND sermon = :sermon';
        const rows = await query_QuoteByIdextSermon(sql,values);
        const data = await helper.emptyOrRows(rows);
        if (data === false){
            rc = {question: false};
        } else {
            rc = {question: true, id: data.id}
        }
        return resolve(rc);
    })
}

async function query_QuoteByIdextSermon(sql,values) {
  return new Promise(async (resolve) => {
    const result = await dbcollections.prepare(sql).get(values);
    return resolve(result);                        
  })            
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// legt ein neues Quote in dbcollection an
///////////////////////////////////////////////////////////////////////////////////////////////////
async function addQuote(sermon,messagequote) {
    return new Promise( async (resolve) => {
        // neue Nummer festlegen
        let newquoteid =  await getNewIdFromQuotes();
        // neuen Satz für Quote speichern (id,idext,sermon)
        let newquote = await createNewQuote(newquoteid,messagequote);
        return resolve(newquote); 
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt höchste iD Nummer in quotes addiert 1 und gibt neue Nummer zurück
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getNewIdFromQuotes() {   
    return new Promise(async(resolve) => {
        let maxid = await getMaxIdFromQuotes();
        let newid = maxid.Id + 1;
        resolve(newid);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt höchste Id in quotes
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getMaxIdFromQuotes() {
    return new Promise( async (resolve) => {
        let sql = "SELECT max(id) AS Id FROM quotes";
        const rows = await query_quotes_maxid(sql);
        const data = await helper.emptyOrRows(rows);
        return resolve(data);
    })
}

async function query_quotes_maxid(sql) {
  return new Promise(async (resolve) => {
    const result = await dbcollections.prepare(sql).get();
    return resolve(result);
  })
  
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// legt neuen Satz in Quote an
///////////////////////////////////////////////////////////////////////////////////////////////////
async function createNewQuote(newquoteid,messagequote) {
    return new Promise(async (resolve) => {
        let newquote;
        let id = newquoteid;
        let idext = 'W-' + messagequote.quotenr;
        let sermon = messagequote.sermonid;
        let values = {id: id,idext: idext, sermon: sermon};
        let sql = "INSERT INTO quotes VALUES (:id, :idext, :sermon)";
        const rows = await query_quotes_insert(sql,values);
        const data = await helper.emptyOrRows(rows);
        data.newquoteid = data.lastInsertRowId;
        return resolve(data);
    })
}

async function query_quotes_insert(sql,values) {
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ id: values.id,
                              idext: values.idext,
                              sermon: values.sermon
                            });
    return resolve(result);    
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// liest alle Quotes ein (für Auswahlfenster in Formular bei manueller Anlage)
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getAllQuotes(spras){
    return new Promise( async (resolve,reject) => {
        let sql = "SELECT quotes.id AS qid, quotes.idext AS qidext, quotes.sermon AS qsermonid, sermonstitle.title AS stitle " +
                  "FROM quotes LEFT JOIN sermonstitle ON sermonstitle.id = quotes.sermon " +
                  "WHERE sermonstitle.spras = ? " +
                  "ORDER by quotes.sermon, quotes.idext"
        const rows = await query_quotes_all_spras(sql,spras);
        const data = await helper.emptyOrRows(rows);
        return resolve(data);    
    })   
}

async function query_quotes_all_spras(sql,spras) {
    return new Promise((resolve,reject) => {
      const result = dbcollections.prepare(sql).all(spras);
      return resolve(result); 
    })
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt zu einem Quote und Translator die Übersetzung aus dem Weckruf
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function translateSingleQuote(text,spras,translator){
  return new Promise( async (resolve,reject) => {
    // Aufruf von messages.js function getMessageParagraphTranslator(sermonslug,paragraph,translatorid=42=PetMol)
    // sermonslug = messagestring.slice(0,sucheFZ);
    //  paragraph = messagestring.slice(sucheFZ + 13);
    // link = "https://www.the-shout.com/read/sermon-530507a?autoplay=o#p41"
    // linktext = 'W-41'
    // Initialisierungen
    let result = {};
    result.rc = 0;
    result.messages = [];
    let sermonslug = '';
    let paragraph = '';
    let newtext = JSON.parse(JSON.stringify(text));
    // sermonslug und paragraph
    let messagestring = text.link.slice(34);
    
    // wenn ? dann autoplay vorhanden, alles links davon ist sermon
    let sucheFZ = messagestring.indexOf('?');
    let posgatter = 0;
    if (sucheFZ > 0){
      // Fragezeichen vorhanden = autoplay vorhanden, String links davon extrahieren = sermon
      sermonslug = messagestring.slice(0,sucheFZ);
      paragraph = messagestring.slice(sucheFZ + 13);
    } else {
      // kein ? = kein 
      posgatter = messagestring.indexOf('#')
      sermonslug = messagestring.slice(0,posgatter);
      paragraph = messagestring.slice(posgatter + 2);
    }
    // Sermonslug könnte noch Übersetzer enthalten (z.B. /SteHar)
    let sucheSlash = sermonslug.indexOf('/');
    if (sucheSlash > 0){
      sermonslug = sermonslug.slice(0,sucheSlash);
    }
    // Daten aus DB Weckruf holen sermon-530507a 41
    let transresult = {};
    if (Number(spras) === 1){
      // wenn Zielsprache = 1 (englisch)
      transresult = await servMessages.getMessageParagraph(sermonslug,paragraph);
      // Header erstellen
      let messageid = await servMessages.getIdFromSlug(sermonslug);
      let sermon = await servSermons.getSermonData(messageid.id);
      let header = await getHeaderBySermon(sermon);
      newtext.header = header.header;
    } else {
      // alle anderen Zielsprachen
      transresult = await servMessages.getMessageParagraphTranslator(sermonslug,paragraph,translator);
      // Header erstellen
      let messageid = await servMessages.getIdFromSlug(sermonslug);
      let sermon = await servSermons.getSermonData(messageid.id,spras);
      let header = await getHeaderBySermon(sermon);
      newtext.header = header.header;
    }
    
    if (transresult === false){
      result.rc = 8;
      result.messages[0] = {code: 8, type: 'error', error: 'DB',message: 'Keine Daten auf Weckruf DB für: ' + sermonslug + '/' + paragraph + '/' + translator};
      return resolve(result);
    }
    // Aufbereitung übersetzter Sectiontext JSON.parse(JSON.stringify(a));
    newtext.spras = spras;
    newtext.text = transresult.quotetext;
    let newstring = '';
    if (Number(spras) === 1){
      newstring = 'https://www.the-shout.com/de/read/' + sermonslug + '?autoplay=0#p' + paragraph;
    } else {
      // Link generieren, wenn spras !== 1
      
      // Translator Kürzel über transresult.creator ermitteln
      let signum = await servMessages.getSignumTranslatorById(transresult.translation);
      // link ändern von "https://www.the-shout.com/de/read/sermon-530507a?autoplay=o#p41" in https://www.the-shout.com/de/read/sermon-530507a/de-PetMol?autoplay=o#p41
      let translatorstring = '/' + signum.creator + '?autoplay=o#p'
      let sucheFZinKpl = text.link.indexOf('?');
      if (sucheFZinKpl > 0){
        newstring = text.link.slice(0,sucheFZinKpl);
      } else {
        let kreuz = text.link.indexOf('#');
        newstring = text.link.slice(0,kreuz);
      }
      newstring = newstring + translatorstring + paragraph;
    }
    newtext.link = newstring;
    // Übergabe
    result.data = newtext;
    // Rückgabe
    return resolve(result);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// übersetzt ein Quote
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function translateQuote(text,sprasto,sprasfr){
  return new Promise( async (resolve,reject) => {
    // Initialisierungen
    sprasto = sprasto * 1;
    let translateresult = {};
    let translateresultshout = {};
    let translateresultDeepl = {};
    translateresult.rc = 8;
    translateresult.messages = [];
    // 1. Gibt es im Weckruf Übersetzung in der gewünschten Sprache (derzeit nur bei sprasto = 2/de)
    if (sprasto === 2){
      translateresultshout = await translateQuoteByShoutDB(text,sprasto);
      translateresult.rc = translateresultshout.rc;
      translateresult.data = translateresultshout.data;
      translateresultshout.messages.forEach((message) => translateresult.messages.push(message ));
      // Rückgabe und Ausstieg, wenn übersetzt
      if (translateresult.rc === 0){
        return resolve(translateresult);
      }
    }
    // 2. Wenn nicht oder Sprache ungleich 2 (deutsch) dann Übersetzungs API 
    if (translateresult.rc === 8 || sprasto !== 2){
      // probieren wirs mit der Deepl API
      // translateresultDeepl messages rc text messages
      translateresultDeepl = await translateQuoteByDeeplAPI(text,sprasfr,sprasto);
      translateresult.rc = translateresultDeepl.rc;
      translateresult.data = translateresultDeepl.data;
      translateresultDeepl.messages.forEach((message) => translateresult.messages.push(message ));
      
    }

    // 3. Wenn nicht, dann original Text mit Zielsprachkürzel zurückspielen

    
    
    
    
    return resolve(translateresult);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// übersetzt ein Quote mit der ShoutDB
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function translateQuoteByShoutDB(text,sprasto){
  return new Promise( async (resolve,reject) => {  
    // Initialisierungen
    let result = {};
    result.rc = 0;
    result.messages = [];
    result.newtext = {};
    let translator = 0; // kein Translator vorgegeben, 42 wäre PetMol
    
    // sermonslug und paragraph extrahieren
    let reslink = await extractShoutLink(text.link);
    
    // Daten aus DB Weckruf holen sermon-530507a 41
    let transresult = await servMessages.getMessageParagraphTranslator(reslink.data.sermonslug,reslink.data.paragraph,translator);
    if (transresult === false){
      result.rc = 8;
      result.messages[0] = {rc: 4, type: 'info', error: 'DB',text: 'Keine Daten für Übersetzung in Shout DB für: ' + reslink.data.sermonslug + '/' + reslink.data.paragraph + '/' + translator + '/ Sprache: ' + sprasto};
      return resolve(result);
    }
    // Aufbereitung übersetztes quote JSON.parse(JSON.stringify(a));
    result.newtext = await prepareTransQuote(text,sprasto,transresult,reslink.data.paragraph);
    
    // Rückgabe
    return resolve(result.newtext);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// übersetzt ein Quote mit der Deepl API
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function translateQuoteByDeeplAPI(text,sprasfr,sprasto){
  return new Promise( async (resolve,reject) => {  
    // Initialisierungen
    let result = {};
    result.rc = 8;
    result.messages = [];
    result.data = {};

    // sermonslug und paragraph extrahieren
    let reslink = await extractShoutLink(text.link);
    
    // Aufbereitung übersetztes quote JSON.parse(JSON.stringify(a));
    // resultdeepl.text + messages + rc
    let resultdeepl = await servDeepl.translateTextWithDeepl(text.text,sprasfr * 1,sprasto * 1);
    result.rc = resultdeepl.rc;
    result.messages = resultdeepl.messages;
    if (resultdeepl.rc === 0){
      text.text = resultdeepl.text;
      text.spras = sprasto;
      result.data = text;
    }
    // Rückgabe
    return resolve(result);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// prüft übergebenen Link und gibt sermon, paragraph, linkorig und linkautoplay zurück
// TODO: Link mit Übersetzer: z.Bsp. https://www.the-shout.com/read/sermon-570901v/de-MarR%C3%B6d#p24
///////////////////////////////////////////////////////////////////////////////////////////////////
// https://www.the-shout.com/de/read/sermon-640802v/JosBra#p3 = Übersetzung de oder 
// https://www.the-shout.com/de/read/sermon-640802v#p3 = Original en
async function checkShoutLink(linkorig){
  return new Promise( async (resolve,reject) => {
    //Definition
    let result = {};
    result.rc = 0; // gültiger Link
    result.messages = [];
    let message = {};
    // aus link sermon und paragraph extrahieren
    // zuerst die Shout Sprachinstanz ermitteln
    result.shoutsprasinstance = await getShoutSprasInstance(linkorig); 
    // zuerst den Anfang wegschneiden
    let messagestring = linkorig.slice(34);
    // wenn ? dann autoplay vorhanden, sonst nach # suchen, alles links davon ist sermon
    let sucheFZ = messagestring.indexOf('?');
    let sucheGZ = messagestring.indexOf('#');
    if (sucheFZ > 0){
      // Fragezeichen vorhanden = autoplay vorhanden, String links davon extrahieren = sermon
      result.sermonslug = messagestring.slice(0,sucheFZ);
      result.paragraph = messagestring.slice(sucheFZ + 13);
      result.linkautoplay = linkorig;
    } else {
      // kein Fragezeichen, also #
      if (sucheGZ > 0){
        result.sermonslug = messagestring.slice(0,sucheGZ);
        result.paragraph = messagestring.slice(sucheGZ +2);
        result.linkautoplay = await addAutoplayToLink(linkorig);
      } else {
        result.rc = 8;
        message.rc = 8;
        message.type = 'error';
        message.text = 'Shoutlink enthält werder ? noch #';
        result.messages.push(message);
        message = {};
        return resolve(result);  
      }
    }
    // wenn Sermonslug Übersetzer enthält, diesen extrahieren
    let sucheTR = result.sermonslug.indexOf('/');
    if ( sucheTR > 0) {
      let slugnew = result.sermonslug.slice(0,sucheTR);
      result.translatorslug = result.sermonslug.slice(sucheTR + 1);
      result.sermonslug = slugnew;
    }
    // Translator Id ermitteln (entfällt, das Suche über Tabelle translations in Zukunft erfolgt)
    // if (translatorslug !== false){
    //   let trans = await servMessages.getTranslatorIdFromSignum(translatorslug);
    //   result.translatorid = trans.id;
    // }

    // Return
    result.rc = 0;
    result.linkorig = linkorig;
    result.linktext = 'W-' + result.paragraph;
    return resolve(result);    
  })   
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// prüft übergebenen Link und gibt sermon, paragraph, linkorig und linkautoplay zurück
// 
///////////////////////////////////////////////////////////////////////////////////////////////////
async function extractShoutLink(link){
  return new Promise( async (resolve,reject) => {
    //Definition
    let result = {};
    result.rc = 0; // gültiger Link
    result.messages = [];
    result.data = {};
    let message = {};
    
    // Extraktionen
    let messagestring = link.slice(34);
    // wenn ? dann autoplay vorhanden, alles links davon ist sermon
    let sucheFZ = messagestring.indexOf('?');
    let posgatter = 0;
    if (sucheFZ > 0){
      // Fragezeichen vorhanden = autoplay vorhanden, String links davon extrahieren = sermon
      result.data.sermonslug = messagestring.slice(0,sucheFZ);
      result.data.paragraph = messagestring.slice(sucheFZ + 13);
    } else {
      // kein ? = kein 
      posgatter = messagestring.indexOf('#')
      result.data.sermonslug = messagestring.slice(0,posgatter);
      result.data.paragraph = messagestring.slice(posgatter + 2);
    }
    return resolve(result);    
  })   
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// baut text.header anhand der Sermon Daten auf
// Titel_Ort_Datum (BELIEVEST THOU THIS?_New York/New York/USA_1951-10-03B)
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getHeaderBySermon(sermon){
  return new Promise( async (resolve,reject) => {
    //Definition
    let result = {};
    result.rc = 0; // gültiger Link
    result.messages = [];
    let message = {};
    let header = '';
    // String zusammensetzen
    // sermontitle
    if (sermon.sermontitle !== '' && sermon.sermontitle !== null && sermon.sermontitle){
      header += sermon.sermontitle;
    }
    // sermonplace
    if (sermon.sermonplace !== '' && sermon.sermonplace !== null && sermon.sermonplace){
      header += '_'+sermon.sermonplace;
    }
    // sermoncountry
    if (sermon.sermoncountry !== '' && sermon.sermoncountry !== null && sermon.sermoncountry){
      header += '/'+sermon.sermoncountry;
    }
    // sermonnation
    if (sermon.sermonnation !== '' && sermon.sermonnation !== null && sermon.sermonnation){
      header += '/'+sermon.sermonnation;
    }
    // sermondate
    if (sermon.sermondate !== '' && sermon.sermondate !== null && sermon.sermondate){
      header += '_'+sermon.sermondate;
    }
    // sermondaytimeshort
    if (sermon.daytimeshort !== '' && sermon.daytimeshort !== null && sermon.daytimeshort){
      header += sermon.daytimeshort;
    }
    result.header = header;
    return resolve(result);    
  })   
}
//////////////////////////////////////////////////////////////////////////////////////////////////
// prüft übergebenen Link und gibt sermon, paragraph, linkorig und linkautoplay zurück
// 
///////////////////////////////////////////////////////////////////////////////////////////////////
async function prepareTransQuote(text,sprasto,transtext,paragraph){
  return new Promise( async (resolve,reject) => {
    //Definition
    let result = {};
    result.rc = 0; // gültiger Link
    result.messages = [];
    result.data = {};
    let message = {};
    //Aufbereitung neuer Text
    let newtext = JSON.parse(JSON.stringify(text));
    newtext.spras = sprasto;
    newtext.text = transtext.quotetext;
    // Translator Kürzel über transtext.creator ermitteln
    let signum = await servMessages.getSignumTranslatorById(transtext.creator);
    // link ändern von "https://www.the-shout.com/de/read/sermon-530507a?autoplay=o#p41" in https://www.the-shout.com/de/read/sermon-530507a/de-PetMol?autoplay=o#p41
    let translatorstring = '/' + signum.creator + '?autoplay=o#p'
    let sucheFZinKpl = text.link.indexOf('?');
    let newstring = '';
    if (sucheFZinKpl > 0){
      newstring = text.link.slice(0,sucheFZinKpl);
    } else {
      let kreuz = text.link.indexOf('#');
      newstring = text.link.slice(0,kreuz);
    }
    newstring = newstring + translatorstring + paragraph;
    newtext.link = newstring;
    // Übergabe
    result.data = newtext;
    
    return resolve(result);    
  })   
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// add autoplay=0 to link
// https://www.the-shout.com/de/read/sermon-530507a?autoplay=o#p41"
///////////////////////////////////////////////////////////////////////////////////////////////////
async function addAutoplayToLink(linkorig){
  return new Promise( async (resolve,reject) => {
    // erst string bei GZ trennen, beide Teile behalten und ?autoplay=o dazwischen einfügen
    let sucheGZ = linkorig.indexOf('#');
    let anfang = linkorig.slice(0,sucheGZ);
    let ende = linkorig.slice(sucheGZ);
    let insert = '?autoplay=0';
    let result = anfang + insert + ende;
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// ermittelt aus Link die Sprachinstanz von Shout.com z.B. de
// https://www.the-shout.com/de/read/sermon-640802v/JosBra#p3
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getShoutSprasInstance(linkorig){
  return new Promise( async (resolve,reject) => {
    let result = linkorig.slice(26,28);
    let spras = await servSprachen.getSprachenIdfromDescription(result);
    return resolve(spras.id);
  })
}

///////////////////////////////////////////////////////////////////////////////////////////////////
// Module Export
///////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    addQuote,
    quoteExist,
    getAllQuotes,
    translateSingleQuote,
    translateQuote,
    translateQuoteByShoutDB,
    translateQuoteByDeeplAPI,
    getHeaderBySermon,
    checkShoutLink,
    extractShoutLink,
    getShoutSprasInstance
}