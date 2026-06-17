let XMLHttpRequest = require("xmlhttprequest").XMLHttpRequest;
const servSprachen = require('../services/sprachen_services');
const apibible = {provider: 'API.Bible',key: 'ec37d0605dcd5f634b36eaacbfa769b4'};
////////////////////////////////////////////////////////////////////////////////////////////////////////
// prüft Eingangsfelder auf Vollständigkeit und Richtigkeit
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function checkFormData(formdata,apiprovider){
  return new Promise(async(resolve) => {
    let data = {};
    data.rc = 0;
    switch(apiprovider) {
      case 'API.Bible':
        // Prüfungen für collid
        if (formdata.collid){
          let datacollid = await checkCollId(formdata.collid);
          if (datacollid.rc === 8){
              data.rc = 0;
              data.messages = {collidmessages: datacollid.messages};
          }
        }
        // Prüfungen für bibles
        if (formdata.spras){
          let dataspras = await checkSpras(formdata.spras);
          if (dataspras.rc === 8){
              data.rc = 8;
              data.messages = {sprasmessages: dataspras.messages};
          }
        }
        // Prüfungen für bibles
        if (formdata.bibles){
        let databibles = await checkBibles(formdata.bibles);
          if (databibles.rc === 8){
              data.rc = 8;
              data.messages = {biblesmessages: databibles.messages};
          }
        }
        // Prüfungen für books
        if (formdata.books){
        let databooks = checkBooks(formdata.books);
          if (databooks.rc === 8){
              data.rc = 8;
              data.messages = {booksmessages: databooks.messages};
          }
        }
        // Prüfungen für chapters
        if (formdata.chapters){
        let datachapters = checkChapters(formdata.chapters);
          if (datachapters.rc === 8){
              data.rc = 8;
              data.messages = {chaptersmessages: datachapters.messages};
          }
        }
        // Prüfungen für versefr
        if (formdata.versefr){
        let dataversefr = checkVerseFr(formdata.versefr);
          if (dataversefr.rc === 8){
              data.rc = 8;
              data.messages = {versefrmessages: dataversefr.messages};
          }
        }
        // Prüfungen für verseto
        if (formdata.verseto){
        let dataverseto = checkVerseTo(formdata.verseto);
          if (dataverseto.rc === 8){
              data.rc = 0;
              data.messages = {versetomessages: dataverseto.messages};
          }
        }
        if (data.rc === 0){
            data.messages = 'Alle Felder sind richtig befüllt';
        }
        break;
    }
    return resolve(data);
  })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// prüft collid
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function checkCollId(collid){
  return new Promise((resolve) => {
    let data = {};
    data.rc = 0;
    // Prüfung: Feld belegt
    if (collid === '' || collid === null) {
      data.rc = 8;
      data.messages = {id: 1,message: 'Kein Wert für CollId gelesen'};
      return resolve(data);
    }
    // weitere Prüfungen
    return resolve(data);
  })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// prüft bibles
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function checkSpras(spras){
  return new Promise((resolve) => {
    let data = {};
    data.rc = 0;
    // Prüfung: Feld belegt
    if (spras === '' || spras === null ) {
      data.rc = 8;
      data.messages = {id: 1,message: 'Kein Wert für SPRAS gelesen'};
      return resolve(data);
    }
    // weitere Prüfungen
    return resolve(data);
    })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// prüft bibles
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function checkBibles(bibles){
  return new Promise((resolve) => {
    let data = {};
    data.rc = 0;
    // Prüfung: Feld belegt
    if (bibles === '' ) {
       data.rc = 8;
       data.messages = {id: 1,message: 'Kein Wert für Bibel gelesen'};
       return resolve(data);
    }
    // weitere Prüfungen
    return resolve(data);
  })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// prüft books
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function checkBooks(books){
  return new Promise((resolve) => {
    let data = {};
    data.rc = 0;
    // Prüfung: Feld belegt
    if (books === '' ) {
       data.rc = 8;
       data.messages = {id: 1,message: 'Kein Wert für Books gelesen'};
       return resolve(data);
    }
    // weitere Prüfungen
    return resolve(data);
  })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// prüft books
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function checkChapters(chapters){
  return new Promise((resolve) => {
    let data = {};
    data.rc = 0;
    // Prüfung: Feld belegt
    if (chapters === '' ) {
       data.rc = 8;
       data.messages = {id: 1,message: 'Kein Wert für Chapters gelesen'};
       return resolve(data);
    }
    // weitere Prüfungen
    return resolve(data);
  })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// prüft versefr
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function checkVerseFr(verses){
  return new Promise((resolve) => {
    let data = {};
    data.rc = 0;
    // Prüfung: Feld belegt
    if (verses === '' ) {
       data.rc = 8;
       data.messages = {id: 1,message: 'Kein Wert für Verses gelesen'};
       return resolve(data);
    }
    // weitere Prüfungen
    return resolve(data);
  })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// prüft verseto
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function checkVerseTo(verses){
  return new Promise((resolve) => {
    let data = {};
    data.rc = 0;
    // Prüfung: Feld belegt
    if (verses === '' ) {
      data.rc = 0;
      return resolve(data);
    }
    // weitere Prüfungen
    return resolve(data);
  })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// gibt APIBible zurück
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAPI(){
  return new Promise((resolve) => {
    return resolve(apibible);
  })
}

////////////////////////////////////////////////////////////////////////////////////////////////////////
// API Funtionen: Liste der Bibeln
// 200	Success
// 400	Invalid ID supplied
// 401	The API key provided is either missing, invalid, or unauthorized for API access.
// 403	Server understood the request, but provided API key is not authorized to retrieve this information.
// 404	Resource not found.
// books for a bible id: https://api.scripture.api.bible/v1/bibles/f492a38d0e52db0f-01/books"
// chapters for a book: https://api.scripture.api.bible/v1/bibles/f492a38d0e52db0f-01/books/GEN/chapters
// verse: https://api.scripture.api.bible/v1/bibles/f492a38d0e52db0f-01/verses/GEN.1.1?content-type=text&include-notes=false&include-titles=false&include-chapter-numbers=false&include-verse-numbers=false&include-verse-spans=false&use-org-id=false
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getBibleVersions(apikey) {
     return new Promise((resolve, reject) => {
      let versions = {};
      // filtert die King James und Elberfelder
      let url = 'https://api.scripture.api.bible/v1/bibles?ids=f492a38d0e52db0f-01%2Cde4e12af7f28f599-02&include-full-details=false';
      // holt alle verfügbaren Bibeln
      //let url = 'https://api.scripture.api.bible/v1/bibles?include-full-details=false';
      let request = new Request(url, {
        method: 'GET',
        headers: {"Content-Type": "application/x-www-form-urlencoded",
                  "Content-Type": "application/json",
                  "api-key": apikey,
                }
      });
      fetch(request)
        .then((resp) => resp.json())
        .then(function(data) {
          if (data.statusCode && data.statusCode !== 200){
             result = {rc:8,error: data.error,message: data.message,code: data.statusCode};
          } else {
           versions = data.data.map((item) => {
              return {
                name: item.name,
                id: item.id,
                abbreviation: item.abbreviation,
                description: item.description,
                language: item.language.id,
              };
            });
          result = {rc:0,versions: versions, message: null}; 
          }
          resolve(result);
        })
        .catch(function(error) {
          console.log(error);
          let message = 'Fehler in Bibel API';
          result = {rc:8,error: error, versions: null, message: message};
          resolve(result);
        });
      });
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt alle Bibeln zur Sprache
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getBibleVersionsForLanguage(apikey,sprache) {
     return new Promise((resolve, reject) => {
      let versions = {};
      // holt alle verfügbaren Bibeln zur Sprache
      let url = "https://api.scripture.api.bible/v1/bibles?language=" + sprache;
      let request = new Request(url, {
        method: 'GET',
        headers: {"Content-Type": "application/x-www-form-urlencoded",
                  "Content-Type": "application/json",
                  "api-key": apikey,
                }
      });
      fetch(request)
        .then((resp) => resp.json())
        .then(function(data) {
          if (data.statusCode && data.statusCode !== 200){
             result = {rc:8,error: data.error,message: data.message,code: data.statusCode};
          } else {
           versions = data.data.map((item) => {
              return {
                name: item.name,
                id: item.id,
                abbreviation: item.abbreviation,
                description: item.description,
                language: item.language.id,
              };
            });
          result = {rc:0,bibles: versions, message: null}; 
          }
          resolve(result);
        })
        .catch(function(error) {
          console.log(error);
          let message = 'Fehler in Bibel API';
          result = {rc:8,error: error, versions: null, message: message};
          resolve(result);
        });
      });
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Infos zu einer Bibelversion
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getBibleVersionInfo(apikey,version) {
     return new Promise((resolve, reject) => {
      // holt Infos zur Bibelversion Bsp URL: 'https://api.scripture.api.bible/v1/bibles/f492a38d0e52db0f-01'
      let url = 'https://api.scripture.api.bible/v1/bibles/' + version;
      let request = new Request(url, {
        method: 'GET',
        headers: {"Content-Type": "application/x-www-form-urlencoded",
                  "Content-Type": "application/json",
                  "api-key": apikey,
                }
      });
      fetch(request)
        .then((resp) => resp.json())
        .then(function(data) {
          if (data.statusCode && data.statusCode !== 200){
             result = {rc:8,error: data.error,message: data.message,code: data.statusCode};
          } else {
          result = {rc:0,versioninfo: data.data, message: null}; 
          }
          return resolve(result);
        })
        .catch(function(error) {
          console.log(error);
          let message = 'Fehler in Bibel API';
          result = {rc:8,error: error, versions: null, message: message};
          return resolve(result);
        });
      });
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// API Funtionen: Liste der Bücher für eine Bibel
// 200	Success
// 400	Invalid ID supplied
// 401	The API key provided is either missing, invalid, or unauthorized for API access.
// 403	Server understood the request, but provided API key is not authorized to retrieve this information.
// 404	Resource not found.
// books for a bible id: https://api.scripture.api.bible/v1/bibles/f492a38d0e52db0f-01/books"
// chapters for a book: https://api.scripture.api.bible/v1/bibles/f492a38d0e52db0f-01/books/GEN/chapters
// verse: https://api.scripture.api.bible/v1/bibles/f492a38d0e52db0f-01/verses/GEN.1.1?content-type=text&include-notes=false&include-titles=false&include-chapter-numbers=false&include-verse-numbers=false&include-verse-spans=false&use-org-id=false
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getBooksToBibleVersion(apikey,bibleid) {
    return new Promise((resolve, reject) => {
      let url = 'https://api.scripture.api.bible/v1/bibles/' + bibleid + '/books';
      let request = new Request(url, {
        method: 'GET',
        headers: {"Content-Type": "application/x-www-form-urlencoded",
                  "Content-Type": "application/json",
                  "api-key": apikey,
                }
      });
      fetch(request)
        .then((resp) => resp.json())
        .then(function(data) {
          if (data.statusCode && data.statusCode !== 200){
             result = {rc:8,error: data.error,message: data.message,code: data.statusCode};
          } else {
           books = data.data.map((item) => {
              return {
                name: item.name,
                id: item.id,
                chapters: item.chapters,
              };
            });
          result = {rc:0,books: books, message: null}; 
          }
          resolve(result);
        })
        .catch(function(error) {
          console.log(error);
          let message = 'Fehler in Bibel API';
          result = {rc:8,error: error, books: null, message: message};
          resolve(result);
        });
      });
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// API Funtionen: einen Bibelvers holen
// 200	Success
// 400	Invalid ID supplied
// 401	The API key provided is either missing, invalid, or unauthorized for API access.
// 403	Server understood the request, but provided API key is not authorized to retrieve this information.
// 404	Resource not found.
// books for a bible id: https://api.scripture.api.bible/v1/bibles/f492a38d0e52db0f-01/books"
// chapters for a book: https://api.scripture.api.bible/v1/bibles/f492a38d0e52db0f-01/books/GEN/chapters
// verse: https://api.scripture.api.bible/v1/bibles/f492a38d0e52db0f-01/verses/GEN.1.1?content-type=text&include-notes=false&include-titles=false&include-chapter-numbers=false&include-verse-numbers=false&include-verse-spans=false&use-org-id=false
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getBibleVerse(apikey,bibleid,bookid,chapter,versefr,verseto) {
  return new Promise(async (resolve, reject) => {
      let url = '';
      if (verseto === '' || verseto === null || verseto === undefined){
        url = 'https://api.scripture.api.bible/v1/bibles/' + bibleid + '/verses/'+bookid+'.'+chapter+'.'+versefr+'?content-type=text&include-notes=false&include-titles=false&include-chapter-numbers=false&include-verse-numbers=false&include-verse-spans=false&use-org-id=false';
      } else {
        let passage = bookid+'.'+chapter+'.'+versefr+'-'+bookid+'.'+chapter+'.'+verseto
        url = 'https://api.scripture.api.bible/v1/bibles/' + bibleid + '/passages/'+passage+'?content-type=html&include-notes=false&include-titles=false&include-chapter-numbers=false&include-verse-numbers=true&include-verse-spans=true&use-org-id=false';
      }
      let request = new Request(url, {
        method: 'GET',
        headers: {"Content-Type": "application/x-www-form-urlencoded",
                  "Content-Type": "application/json",
                  "api-key": apikey,
                }
      });
      await fetch(request)
        .then((resp) => resp.json())
        .then(function(data) {
          if (data.statusCode && data.statusCode !== 200){
             result = {rc:8,error: data.error,message: data.message,code: data.statusCode};
          } else {
          const verse = data.data.content;
          const reference = data.data.reference;
          result = {rc:0,reference: reference, verse: verse}; 
          }
          return resolve(result);
        })
        .catch(function(error) {
          console.log(error);
          result = {rc:8,error: error};
          return reject(result);
        });
      });

      
} 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// übersetzt eine Bibelstelle 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function translateBible(apikey,text,sprasto,sprasfr,bibleversion){
  return new Promise( async (resolve,reject) => {
    // Initialisierungen
    sprasto = sprasto * 1;
    sprasfr = sprasfr * 1;
    let translateresult = {};
    translateresult.rc = 8;
    translateresult.messages = [];
    let message = {};
    let rctransbible = {};
    // bookid, chapter, versefr, verseto aus text.biblecode extrahieren
    const biblecode = JSON.parse(text.biblecode);
    rctransbible = await getBibleVerse(apikey,bibleversion,biblecode.bookid,biblecode.chapter,biblecode.versefr,biblecode.verseto);
    // im Fehlerfall
    if (rctransbible.rc === 8){
      message.rc = 8;
      message.code = rctransbible.code;
      message.text = 'BibleAPI: ' + rctransbible.message;
      message.type = 'error';
      translateresult.messages.push(message);
      message = {};
      return resolve(translateresult);
    }
    // neuen Bibelvers aufbauen (biblecode, header, text, linktext = Bibelname, spras)
    let newtext = {};
    newtext = text;
    // Header ändern
    newtext.header = rctransbible.reference;
    // biblecode ändern
    biblecode.bibleid = bibleversion;
    newtext.biblecode = JSON.stringify(biblecode);
    // text ändern
    newtext.text = rctransbible.verse;
    // Linktext = Bibelname 
    let rcbibledata = await getBibleVersionInfo(apikey,bibleversion);
    if (rcbibledata.rc === 8){
      message.rc = 8;
      message.code = rcbibledata.code;
      message.text = 'BibleAPI: ' + rcbibledata.message;
      message.type = 'error';
      translateresult.messages.push(message);
      message = {};
      return resolve(translateresult);
    }
    newtext.linktext = rcbibledata.versioninfo.nameLocal;
    let sprasid = await servSprachen.getSprasFromSet(rcbibledata.versioninfo.language.id);
    newtext.spras = sprasid.id;
    // Return
    translateresult.data = newtext;
    translateresult.rc = 0;
    return resolve(translateresult);
    })
}
 
module.exports = {
    checkFormData,
    getBibleVersions,
    getBibleVersionsForLanguage,
    getBibleVersionInfo,
    getBooksToBibleVersion,
    getBibleVerse,
    translateBible,
    getAPI
}