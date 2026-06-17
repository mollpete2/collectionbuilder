let XMLHttpRequest = require("xmlhttprequest").XMLHttpRequest;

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
        let datacollid = await checkCollId(formdata.collid);
        if (datacollid.rc === 8){
            data.rc = 8;
            data.messages = {collidmessages: datacollid.messages};
        }
        // Prüfungen für bibles
        let dataspras = await checkSpras(formdata.spras);
        if (dataspras.rc === 8){
            data.rc = 8;
            data.messages = {sprasmessages: dataspras.messages};
        }
        // Prüfungen für bibles
        let databibles = await checkBibles(formdata.bibles);
        if (databibles.rc === 8){
            data.rc = 8;
            data.messages = {biblesmessages: databibles.messages};
        }
        // Prüfungen für books
        let databooks = checkBooks(formdata.books);
        if (databooks.rc === 8){
            data.rc = 8;
            data.messages = {booksmessages: databooks.messages};
        }
        // Prüfungen für chapters
        let datachapters = checkChapters(formdata.chapters);
        if (datachapters.rc === 8){
            data.rc = 8;
            data.messages = {chaptersmessages: datachapters.messages};
        }
        // Prüfungen für versefr
        let dataversefr = checkVerseFr(formdata.versefr);
        if (dataversefr.rc === 8){
            data.rc = 8;
            data.messages = {versefrmessages: dataversefr.messages};
        }
        // Prüfungen für versefr
        let dataverseto = checkVerseTo(formdata.verseto);
        if (dataverseto.rc === 8){
            data.rc = 8;
            data.messages = {versetomessages: dataverseto.messages};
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
      let url = 'https://api.scripture.api.bible/v1/bibles?ids=f492a38d0e52db0f-01%2Cde4e12af7f28f599-02&include-full-details=false';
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
  return new Promise((resolve, reject) => {
      let url = '';
      if (verseto === '' || verseto === null){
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
      fetch(request)
        .then((resp) => resp.json())
        .then(function(data) {
          if (data.statusCode && data.statusCode !== 200){
             result = {rc:8,error: data.error,message: data.message,code: data.statusCode};
          } else {
          const verse = data.data.content;
          const reference = data.data.reference;
          result = {rc:0,reference: reference, verse: verse}; 
          }
          resolve(result);
        })
        .catch(function(error) {
          console.log(error);
          result = {rc:8,error: error};
          reject(result);
        });
      });

      
} 
 
module.exports = {
    checkFormData,
    getBibleVersions,
    getBooksToBibleVersion,
    getBibleVerse
}