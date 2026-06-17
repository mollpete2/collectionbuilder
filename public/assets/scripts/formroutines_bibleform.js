////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Hängt an bestimmete Felder ein Änderungsevent bei einem Text
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function addEventsAfterDocumentLoad() {
    let forms = document.querySelectorAll(".bibelformular");
    for ( let form of forms) {
        document.getElementById("bibles").addEventListener("change", function() {getBooks(this)});
    }
} 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Holt per Fetch die Bücher zur eingegebenen Bibel
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getBooks(input) {
  // Cursor auf wait setzen
  setCursorWait();
  // Eintrag aus input-Feld holen
  let name = input.value;
  //wenn Feld leer nach Wechsel, Abbruch
  if (name === ''){
    return;
  } 
  let rc = getDataIdFromOption('SelBibles',name);
  if (rc.code !== 0){
    //Fehlermeldung
    rc.message = 'Fehler beim Lesen der ausgewählten Bibel';
    populateMessage(rc.code,'Fehler bei Bibelauswahl',rc.message);
    // Cursor wieder auf default setzen
    setCursorDefault();
    return;
  }

  // Routine im Server rufen, um Bücher zu lesen
  let url = '/getbiblebooks/'+ rc.id;
  let request = new Request(url, {
    method: 'GET',
    headers: {"Content-Type": "application/x-www-form-urlencoded",
              "Content-Type": "application/json"
            }
  });
  let result = await sendRequestToServer(request);
  // Cursor wieder auf default setzen
  setCursorDefault();
  // wenn rc != 0, Abbruch
  if (!result.rc === 0){
    return;
  }
  // rc === 0, Einmischen der Bücher in Options
  populateBooks('SelBooks',result.books);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sendet fetch() Request 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function sendRequestToServer(request) {
    const response = await fetch(request);
    const result = await response.json();
    return result;
} 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// veröffentlicht Books _liste
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function populateBooks(listid,books) {
    let options = "";
    books.forEach(book => {
        options +='<option value="' + book.name + '" data-id="'+ book.id +'" id="'+ book.name + '" >';  
    });
    document.getElementById(listid).innerHTML = options; 
} 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// schickt Formular an Server zur Anlage des Bibel Verses in der Collection_Section und sectiontext DB
// bei Colsect wird anschliessend die angelegt Collection Section angezeigt, bei remain bleibt das Eingabebild
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createBibleVerseInDB(followup) {
    // Cursor auf wait setzen
    setCursorWait();
    let error = null;
    let message = null;
    let searchform = document.getElementById("bibleform");
    let formdata = getFormData('bibleform');
    let data = changeFormData(formdata.data);
    data.append("action", followup);
    let url = '/createbibleverse';
    // übergibt Formulardaten per fetch() an Server
    let request = new Request(url, {
        method: 'POST',
        body: data,
        headers: {"Accept": "application/json"}
    });
    let result = await sendRequestToServer(request);
    let rc = result.rc;
    let code = result.code;
    if (result.error !== null && result.error !== undefined){
        error = result.error;
    } else {
        error = null;
    }
    if (result.message !== null && result.message !== undefined){
        message = result.message;
    } else {
        message = null;
    }
    if (rc !== 0){
        searchform.reset();
        populateMessage(rc,error,message);  
    }
    let collection = result.collection;
    let newcollsectid = result.newcollsectid;
    if (followup === 'EDIT'){
        //Weiterleitung nach "/editcollsect/" + newcollsect.collection + '/' + newcollsect.id 
        let targeturl = "/editcollsect/" + collection + '/' + newcollsectid
        window.location.href = targeturl; 
    } else {
        // Formular initialisieren und Message anzeigen
        searchform.reset();
        populateMessage(rc,error,message);
    }
    // Cursor auf wait setzen
    setCursorDefault();
} 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt die Felddaten des Form in ein Array
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getFormDataToArray(formdata) {
    let fields = [];
    let name = '';
    let id = '';
    // Bibles: Tausch value=name in data-id = id
    name = formdata.get('bibles'); 
    id = getDataIdFromOption('SelBibles',name);
    fields['bibles'] = id;  
    // Books: Tausch value=name in data-id = id
    name = formdata.get('books');
    id = getDataIdFromOption('SelBooks',name);
    fields['books'] = id;
    fields['chapters'] = formdata.get('chapters');
    fields['versefr'] = formdata.get('versefr');
    fields['verseto'] = formdata.get('verseto');
    return fields; 
}  
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// verändert die Felddaten des Form
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function changeFormData(formdata) {
    let name = '';
    let id = '';
    // Bibles: Tausch value=name in data-id = id
    name = formdata.get('bibles'); 
    rc = getDataIdFromOption('SelBibles',name);
    formdata.set('bibles',rc['id']);
    // Books: Tausch value=name in data-id = id
    name = formdata.get('books');
    rc = getDataIdFromOption('SelBooks',name);
    formdata.set('books',rc['id']);
    return formdata; 
}  

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Daten aus Formular
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getFormData(formid){
    // Return Array aufsetzen
    let rc = [];
    rc['code'] = 8;
    // form einlesen
    let searchform = document.getElementById(formid);
    if (!searchform) {
        rc['message'] = 'Form nicht gefunden';
        return rc;
    }
    let data = new FormData(searchform);
    rc['code'] = 0;
    rc['data'] = data;
    return rc;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt aus Option die data-id
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getDataIdFromOption(listId,optionId){
    let rc = [];
    rc['code'] = 8;
    let option = document.getElementById(listId).options.namedItem(optionId);
    if (option === null){
        return rc;
    }
    let id =  option.getAttribute("data-id");
    rc['id'] = id;
    rc['code'] = 0;
    return rc;

}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// zeigt Meldung an
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function populateMessage(code,error,message){
    // wo anzeigen
    let anzeigeelement = document.getElementById("message");
    let anzeigenklasse = '';
    switch(true){
        case (code === 0):
            anzeigenklasse = 'green';
            break;
        case (code > 0):
            anzeigenklasse = 'red';
            break;
    }
    let messagestring = '<span class="'+anzeigenklasse+'">Code: '+code+'/Error: '+error+'/Message: '+message+'</span>';
    anzeigeelement.innerHTML = messagestring;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt Cursor auf progress im body
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setCursorWait() {
    var element = document.body;
    element.classList.remove("cursordefault");
    element.classList.add("cursorwait");
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt Cursor auf default im body
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setCursorDefault() {
    var element = document.body;
    element.classList.remove("cursorwait");
    element.classList.add("cursordefault");
}