'use strict';

const dbsqlite = require('./dbsqlite');
const helper = require('../helper');
const sermons = require('./sermons_services');
const sprachen = require('../services/sprachen');
const sectiontypes = require('./sections_types_services');
const collsect = require('../services/collection_sections');
const quotes = require('./quotes_services');
const styles = require('./styles_services');
const authors = require('../services/authors');
const messagesroutines = require('./messages_services');
const transservices = require('./translate_services');
const bibleservices = require('./bibles_services');
const apibible = {provider: 'API.Bible',key: 'ec37d0605dcd5f634b36eaacbfa769b4'};

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Texte (Bilder) zur Sprache zu einer Collection Section
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getMultipleTextsForSectionSpras(id,spras){
  return new Promise(async (resolve) => {
    let sql = "SELECT t.* FROM sectiontexts t " +
    "WHERE t.collsectionid = :id AND t.spras = :spras ORDER BY t.counter"
    let values = {id: id, spras: spras };          
    const rows = await dbsqlite.query_section_images_id_spras(sql,values);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  }) 
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt zu einer Collection Section alle Texte (Bilder)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSectTextsAll(collSectId){
  return new Promise( async (resolve) => {
    let sql = "SELECT * FROM sections_texts t  " +
    "WHERE t.collsectionid = :id ORDER BY t.counter"
    let values = {id: collSectId };  
    const rows = await dbsqlite.query_sectiontexts_collsectid(sql,values);   
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })      
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt zu einer Collection Section und counter alle Texte 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSectTextsForCollSectidCounter(collSectId,counter){
  return new Promise( async (resolve) => {
    let sql = "SELECT * FROM sectiontexts t  " +
    "WHERE t.collsectionid = :id and t.counter = :counter ORDER BY t.spras"
    let values = {id: collSectId, counter: counter };  
    const rows = await dbsqlite.query_sectiontexts_collsectid_counter(sql,values);   
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })      
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt zu einem Text die gewünschte Sprachversion
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSectTextForSpras(collsectionid,counter,spras){
  return new Promise( async (resolve) => {
    let sql = "SELECT * FROM sectiontexts t  " +
    "WHERE t.collsectionid = :id AND t.counter = :counter AND t.spras = :spras ORDER BY t.counter";
    const values = {id: collsectionid,counter: counter,spras: spras };  
    const rows = await dbsqlite.query_sectiontexts_collsectid(sql,values);   
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt zu einem Text die gewünschte Sprachversion
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSectTextsForCollectionIdAndSpras(collid,spras){
  return new Promise( async (resolve) => {
    let sql = "SELECT * FROM sectiontexts t  " +
              "LEFT JOIN collections_section s ON s.id = t.collsectionid " +
              "LEFT join collections c ON c.id = s.collection " +
              "WHERE c.id = :collid AND t.spras = :spras ORDER BY s.sequence ";
    const values = {collid: collid,spras: spras };  
    const rows = await dbsqlite.query_sectiontexts_collsectid(sql,values);   
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt einen Text gemäss Typ und Sprache
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSectTextForType(type,spras){
  return new Promise( async (resolve) => {
    let sql = "SELECT * FROM sectiontexts t  " +
    "WHERE t.spras = :spras AND t.type = :type";
    const values = {type: type,spras: spras };  
    const rows = await dbsqlite.query_sectiontexts_type_spras(sql,values);   
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Texte zur Collid,Typ 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSectTextForCollidType(collid,type){
  return new Promise( async (resolve) => {
    let sql = "SELECT t.* FROM collections_section c join sectiontexts t on t.collsectionid = c.id " +
    "WHERE c.collection = :collection AND t.type = :type";
    const values = {collection: collid,type: type };  
    const rows = await dbsqlite.query_sectiontexts_type_spras(sql,values);   
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  })   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt zu einem Quote und Translator die Übersetzung aus dem Weckruf
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function translateQuote(text,spras,translator){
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
    // Daten aus DB Weckruf holen sermon-530507a 41
    let transresult = await messagesroutines.getMessageParagraphTranslator(sermonslug,paragraph,translator);
    if (transresult === false){
      result.rc = 8;
      result.messages[0] = {code: 8, type: 'error', error: 'DB',message: 'Keine Daten auf Weckruf DB für: ' + sermonslug + '/' + paragraph + '/' + translator};
      return resolve(result);
    }
    // Aufbereitung übersetzter Sectiontext JSON.parse(JSON.stringify(a));
    let newtext = JSON.parse(JSON.stringify(text));
    newtext.spras = spras;
    newtext.text = transresult.quotetext;
    // Translator Kürzel über transresult.creator ermitteln
    let signum = await messagesroutines.getSignumTranslatorById(transresult.creator);
    // link ändern von "https://www.the-shout.com/read/sermon-530507a?autoplay=o#p41" in https://www.the-shout.com/read/sermon-530507a/de-PetMol?autoplay=o#p41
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
    // type_style übernehmen
    newtext.type_style = text.type_style;
    // header_style übernehmen
    newtext.header_style = text.header_style;
    // Übergabe
    result.data = newtext;
    // Rückgabe
    return resolve(result);
    })
}


///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Umhängen eines Sectiontext an eine andere CollsectionId
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function assignSectText(formdata){
  return new Promise(async (resolve) => {
    let result = {};
    result.rc = 8;
    result.messages = [];
    //1.step: validate transmitted formdata (exist from and to collsectid, exist text) // formdata.collsectionid, formdata.counter, formdata.spras, formdata.target
    let fromtexts = await getSectTextsForCollSectidCounter(formdata.oldcollsectionid,formdata.oldcounter);
    if (fromtexts.length === 0){
      let message = {};
      message.rc = 8;
      message.type = 'error';
      message.text = 'Keine Texte gefunden für '+formdata.oldcollsectionid + '/' + formdata.oldcounter;
      result.messages.push(message);
      result.rc = 8;
      return resolve(result);
    }
    let targetCollsection = await getCollectionsSectionForId(formdata.collsectionid);
    if (targetCollsection.length === 0){
      let message = {};
      message.rc = 8;
      message.type = 'error';
      message.text = 'Keine CollectionSection gefunden für '+formdata.collsectionid;
      result.messages.push(message);
      result.rc = 8;
      return resolve(result);
    }
    //2.step: re-assign all allocated texts
    //TODO: wenn counter undefined oder 0, dann neuen ermitteln, sonst counter benutzen
    let counter = await gethighesttextcounter(formdata.target);
    let newcounter = counter.counter + 10;
    if (formdata.counter !== 0 && formdata.counter !== '' && formdata.counter !== 'undefined'){
      newcounter = formdata.counter;
    }
    for (const text of fromtexts) {
      let rcreassigntext = await reassignsecttext(text,formdata.collsectionid,newcounter);
        for (const message of rcreassigntext.messages){
        result.messages.push(message);
      }
      result.rc = rcreassigntext.rc;
      result.changes = result.changes + rcreassigntext.changes;
    }
    //3.step: check if old collsectionid is to be deleted, cause no more texts left
    let numbertextsoldcollsectid = await getNumberTextsForSectId(formdata.oldcollsectionid);
    if (numbertextsoldcollsectid.anzahl < 1){
      // delete old collection-section, no texts available
      let deloldcollsect = await deleteCollectionSection(formdata.oldcollsectionid);
      if (deloldcollsect.changes > 0){
        result.changes = result.changes + deloldcollsect.changes;
        let message = {};
        message.rc = 0;
        message.type = 'success';
        message.text = 'Collection Section von DB gelöscht: '+ formdata.oldcollsectionid;
        result.messages.push(message);
      }
    }
    // Absprung zur Ziel Collection Section
    if (result.rc === 0){ 
      result.jumpto = '/editcollsect/'+formdata.collection+'/'+formdata.collsectionid;
    }

    return resolve(result);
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
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Collcetion_sections zur CollSectionid 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function reassignsecttext(text,target,counter){
  return new Promise(async (resolve) => {
    let updresult = {};
    updresult.rc = 8;
    updresult.messages = [];
    let sql = "UPDATE sectiontexts set collsectionid = :target, spras = :spras, counter = :counter where collsectionid = "+text.collsectionid+" and spras = :spras and counter = "+text.counter+"";
    let values = {};
    values.target = target;
    values.spras = text.spras;
    values.counter = counter;
    const rows = await dbsqlite.query_secttext_reassign_update(sql,values);
    const data = await helper.emptyOrRows(rows);
    if (data.changes > 0){
      let message = {};
      message.rc = 0;
      message.type = 'success';
      message.text = 'Sectiontext '+text.collsectionid+'/'+text.spras+'/'+text.counter+' re-assign auf '+target+'/'+text.spras+'/'+counter;
      updresult.rc = 0;
      updresult.changes = data.changes;
      updresult.messages.push(message);
    }
    return resolve(updresult);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Collcetion_sections zur CollSectionid 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getCollectionsSectionForId(collsectionid){
  return new Promise(async (resolve) => {
    let sql = "SELECT * FROM collections_section WHERE id = ?";
    let rows = await dbsqlite.query_collections_sections_list(sql,collsectionid);
    const data = await helper.emptyOrRows(rows);
    return resolve(data);
  });
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Anlage eines Section Textes durch Shout Link
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addSectTextFromShoutLink(collsectionid,spras,messagequote,linkorig,header,header_style,type_style){
  return new Promise(async (resolve) => {
    let rcreturn = [];
    let rccreate = [];
    let data = {};
    // Schnittstelle: collsectionid,spras,header,text,menutext,image,imagetext,imageposition,linktext,link
    // Form aufbauen
    let formdata = {};
    formdata.collsectionid = collsectionid;
    formdata.spras = spras;
    formdata.counter = 0;
    formdata.type = 1;
    formdata.type_style = type_style;
    formdata.header = header;
    formdata.header_style = header_style;
    formdata.text = messagequote.quotetext;
    formdata.folionotes = null;
    formdata.menutext = null;
    formdata.ismenu = null;
    formdata.imgage = null;
    formdata.isvideo = null;
    formdata.isfoliobackground = null;
    formdata.imagetext = null;
    formdata.imagetextcss = null,
    formdata.imagepositiontext = null;
    formdata.linktext = 'W-' + messagequote.quotenr;
    formdata.link = linkorig;
    formdata.width = null;
    formdata.height = null;
    formdata.biblecode = null;
    
    let rcupdsecttext = await createSectText(formdata);
    if (rcupdsecttext.changes === 1){
      data.rc = 0;
      data.message = "Änderungen in Tabelle sectiontexts gebucht."
    }
  
    return resolve(data);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Anlage eines Section Textes durch Übersetzung
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addSectTextFromTranslation(collid,text){
  return new Promise( async (resolve,reject) => {
    let rccreatesecttext = {};
    let result = {};
    result.rc = 8;
    result.messages = [];
    // Schnittstelle: collsectionid,spras,header,text,menutext,image,imagetext,imageposition,linktext,link
    // Form aufbauen
    let formdata = {};
    formdata.collsectionid = text.collsectionid;
    formdata.spras = text.spras;
    formdata.counter = text.counter;
    formdata.type = text.type;
    formdata.type_style = text.type_style;
    formdata.header = text.header;
    formdata.header_style = text.header_style;
    formdata.text = text.text;
    formdata.folionotes = text.folionotes;
    formdata.menutext = text.menutext;
    formdata.ismenu = text.ismenu;
    formdata.image = text.image;
    formdata.isvideo = text.isvideo;
    formdata.isfoliobackground = text.isfoliobackground;
    formdata.imagetext = text.imagetext;
    formdata.imagetextcss = text.imagetextcss,
    formdata.imagepositiontext = text.imagepositiontext;
    formdata.linktext = text.linktext;
    formdata.link = text.link;
    formdata.style = text.style;
    formdata.width = text.width;
    formdata.height = text.height;
    formdata.biblecode = text.biblecode;
    
    rccreatesecttext = await createSectText(formdata);
    if (rccreatesecttext.changes === 1){
      result.rc = 0;
      result.messages[0] = {code: 0, type: 'success', error: '',message: 'Section Text anglegt: ' + collid + '/' + text.collsectionid + '/' + text.spras + '/' + text.counter};
      result.collid = collid;
      result.sectid = text.collsectionid;
      result.spras = text.spras;
      result.counter = text.counter;
      result.changes = rccreatesecttext.changes;
    };
    return resolve(result);
  })
}



///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// gibt die Anzahl der Texte zu einer Section zurück
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getNumberTextsForSectId(id){
  return new Promise(async(resolve) => {
    let sql = "SELECT COUNT(*) AS anzahl FROM sectiontexts WHERE collsectionid = :collsectionid";
    const rows = await dbsqlite.query_secttext_count(sql,id);
    return resolve(rows);
  })
}


///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// übersetzt einen oder mehrere Texte einer Collection Section
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function translateTextsFromCollSect(collsect,spras,translator){
  return new Promise( async (resolve,reject) => {
    // Initialsisierung
    let result = {};
    result.rc = 0;
    result.messages = [];
    result.changes = 0;
    let cntmess = 0;
    let sprachkuerzel = '';
    let ergtext = null;
    let ergfolionotes = null;
    let ergheader = null;
    let ergtypestyle = null;
    let ergheaderstyle = null;
    let ergdescription = null;
    let ergimagetext = null;
    let ergmenutext = null;
    let erglink = null;
    let newtext = {};
    let bibleid = '';
    // Unterscheidung der Collection Section Typen: 
    // Quote, also grouped with images and texts
    let texts = await getSectTextsAll(collsect.sectid);
    for (const text of texts) {
      let resulttext = {};
      resulttext.messages = [];
      // Prüfung: Zielsprache vorhanden, dann nicht übersetzen, sondern Meldung
      let checktext = await getSectTextForSpras(text.collsectionid,text.counter,spras);
      if (checktext.length > 0 && text.spras !== spras){
        resulttext.rc = 4;
        resulttext.messages[cntmess] = {code: 4, type: 'info', error: 'DB',message: 'Sprache bereits gepflegt: ' + text.collsectionid + '/' + text.spras + '/' + text.counter + '/' + text.type };
        ++cntmess;
        result.messages.push(resulttext.messages);
      } else {
        if (text.spras !== spras){
          if (spras === 2){
            sprachkuerzel = 'de';
            bibleid = 'f492a38d0e52db0f-01'; // Elberfelder
          }
          // Übersetzung, text.type prüfen, kann 1=Quote, 8=images oder 9=texts sein
          if (text.type === 1){
            // Quote aus Shoutdatenbank zum Übersetzer holen
            // TODO: Tabelle der gewünschten Übersetzer aufbauen
            if (text.text !== null) {
              let transquote = await translateQuote(text,spras,translator);
              if (transquote.rc !== 0){
                result.rc = transquote.rc;
                result.messages.push(transquote.message); 
                return resolve(result);
              }
              ergtext = transquote.data.text;
              ergheader = transquote.data.header;
              erglink = transquote.data.link;
              ergtypestyle = transquote.data.type_style;
              ergheaderstyle = transquote.data.header_style;
              if (text.imagetext !== null) {
                ergimagetext = await transservices.translateTextWithGoogle(text.imagetext,sprachkuerzel);
              }
              if (text.menutext !== null) {
                ergmenutext = await transservices.translateTextWithGoogle(text.menutext,sprachkuerzel);
              }
            }
            // wenn erfolgreich, auf DB speichern 
          } else if (text.type === 7) {
            // Bible Verse
            if (text.biblecode !== null) {
              // aus Feld biblecode Daten zum Aufruf der Bibel API extrahieren
              //Elberfelder: {"bibleid": "f492a38d0e52db0f-01","bookid": "JOS", "chapter": "4", "versefr": "5", "verseto": "8"}
              // King James: {"bibleid": "de4e12af7f28f599-02","bookid": "JOS", "chapter": "4", "versefr": "5", "verseto": "8"}
              let apifields = await buildObjektfromLink(text.biblecode);
              if (apifields.rc === 0){
                // Aufruf Bibelstelle holen
                let rcverse = await bibleservices.getBibleVerse(apibible.key,bibleid,apifields.data.bookid,apifields.data.chapter,apifields.data.versefr,apifields.data.verseto);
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
                  ergtypestyle = text.type_style;
                  ergheaderstyle = text.header_style;
                  if (text.imagetext !== null) {
                    ergimagetext = await transservices.translateTextWithGoogle(text.imagetext,sprachkuerzel);
                  }
                  if (text.menutext !== null) {
                    ergmenutext = await transservices.translateTextWithGoogle(text.menutext,sprachkuerzel);
                  }
                }
              }
            }
          } else {
            if (text.text !== null) {
              ergtext = await transservices.translateTextWithGoogle(text.text,sprachkuerzel);
            }
            if (text.header !== null) {
              ergheader = await transservices.translateTextWithGoogle(text.header,sprachkuerzel);
            }
            if (text.imagetext !== null) {
              ergimagetext = await transservices.translateTextWithGoogle(text.imagetext,sprachkuerzel);
            }
            if (text.menutext !== null) {
              ergmenutext = await transservices.translateTextWithGoogle(text.menutext,sprachkuerzel);
            }
            if (text.link !== null) {
              erglink = text.link;
            }
            if (text.type_style !== null) {
              ergtypestyle = text.type_style;
            }
            if (text.header_style !== null) {
              ergheaderstyle = text.header_style;
            }

          }
          // neuen Text erstellen
          newtext.collsectionid = text.collsectionid;
          newtext.spras = spras;
          newtext.counter = text.counter;
          newtext.type = text.type;
          newtext.type_style = ergtypestyle;
          newtext.header = ergheader;
          newtext.header_style = ergheaderstyle;
          newtext.text = ergtext;
          newtext.folionotes = ergfolionotes;
          newtext.menutext = ergmenutext;
          newtext.image = text.image;
          newtext.imagetext = ergimagetext;
          newtext.imagetextcss = text.imagetextcss;
          newtext.imagepositiontext = text.imagepositiontext;
          newtext.linktext = text.linktext;
          newtext.link = erglink;
          newtext.style = text.style;
          newtext.width = text.width;
          newtext.height = text.heigth;
          //result = addSectTextFromTranslation(translatedQuote.data);
          resulttext = await addSectTextFromTranslation(collsect.collid,newtext);
          // Variable rücksetzen
          ergtext = null;
          ergheader = null;
          ergimagetext = null;
          ergmenutext = null;
          ergtypestyle = null;
          ergheaderstyle = null;
          // Zähler
          result.changes = result.changes + resulttext.changes;
          result.messages.push(resulttext.messages);
        }
      }
    };
    return resolve(result);
  });  
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// fügt den Link der benutzten Bibel zum sectiontext
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addBibleLinkToSection(collsect){
  return new Promise( async (resolve,reject) => {
    // Initialsisierung
    let result = {};
    result.rc = 0;
    result.messages = [];
    result.changes = 0;
    let cntmess = 0;
    let erglinktext = null;
    let erglink = null;
    let newtext = {};
    let resulttext = {};
    const erf = "https://www.bibleserver.com/ELB.MENG.SLT.KJV/";

    // Unterscheidung der Collection Section Typen: 
    // Quote, also grouped with images and texts
    let texts = await getSectTextsAll(collsect.sectid);
    for (const text of texts) {
      if (text.link === null && text.biblecode !== null){
        resulttext.messages = [];
        // aus Bibelcode erglinktext und erglink ermitteln {"bibleid": "de4e12af7f28f599-02","bookid": "MAL","chapter": "4","versefr": "1","verseto": "","API-Provider": "API.Bible"}
        
        result = await updateSectionTextWithBibleLink(text);
      
      }
      // Variable rücksetzen
      
      // Zähler
      //result.changes = result.changes + resulttext.changes;
      //result.messages.push(resulttext.messages);
    }
    return resolve(result);
  });  
}


//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// updatet Sectiontext // aus Bibelcode erglinktext und erglink ermitteln {"bibleid": "de4e12af7f28f599-02","bookid": "MAL","chapter": "4","versefr": "1","verseto": "","API-Provider": "API.Bible"}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updateSectionTextWithBibleLink(textold,dataObject) {
  return new Promise(async(resolve,reject) => {
    // 
    let result = {};
    if (textold.biblecode !== '' && textold.biblecode != null && textold.link === null) {
      
      try {
        let dataObj = JSON.parse(textold.biblecode);
        if (dataObj) {
          let updtext = {};
          // Zuordnung
          updtext.collsectionid = textold.collsectionid;
          updtext.spras = textold.spras;
          updtext.counter = textold.counter;
          updtext.type = textold.type;
          updtext.type_style = textold.type_style;
          updtext.header = textold.header;
          updtext.header_style = textold.header_style;
          updtext.text = textold.text;
          updtext.folionotes = textold.folionotes;
          updtext.text_style = textold.text_style;
          updtext.menutext = textold.menutext;
          updtext.menutext_style = textold.menutext_style;
          updtext.ismenu = textold.ismenu;
          updtext.image = textold.image;
          updtext.isvideo = textold.isvideo;
          updtext.isfoliobackground = textold.isfoliobackground;
          updtext.imagetext = textold.imagetext;
          updtext.imagetext_style = textold.imagetext_style;
          updtext.imagepositiontext = textold.imagepositiontext;
          // in Linktext kommt die Bibel
          if (dataObj.bibleid === 'de4e12af7f28f599-02') {
            updtext.linktext = 'King James Version';
          } else if (dataObj.bibleid === 'f492a38d0e52db0f-01') {
            updtext.linktext = 'Elberfelder Bibel';
          }
          updtext.linktext_style = 'grid_area_link text25';
          // Link
          updtext.link = 'https://www.bibleserver.com/ELB.MENG.SLT.KJV/' + dataObj.bookid + ' ' + dataObj.chapter + ',' + dataObj.versefr;
          if (dataObj.verseto !== '' && dataObj.verseto != null) {
            updtext.link = updtext.link + '-' + dataObj.verseto;
          } 
          updtext.width = textold.width;
          updtext.height = textold.height;
          updtext.biblecode = textold.biblecode;
          // Update auf Datenbank
          result = await updateSectText(updtext);
        }
      } catch (error) {
        console.error(error);
      }
    }
    return resolve(result);
  })
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// export
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
  getNumberTextsForSectId,
  deleteSectTextsForSectId,
  getSectTextsAll,
  getMultipleTextsForSectionSpras,
  addSectTextFromShoutLink,
  addSectTextFromBible,
  addSectTextFromTranslation,
  translateTextsFromCollSect,
  getSectTextForSpras,
  translateQuote,
  getSectTextForType,
  getSectTextsForCollectionIdAndSpras,
  addBibleLinkToSection,
  updateSectionTextWithBibleLink,
  getSectTextForCollidType,
  assignSectText,
  getSectTextsForCollSectidCounter,
  getCollectionsSectionForId,
  reassignsecttext
}