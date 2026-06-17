let dialog = '';
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt buttons aktiv/inaktiv
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setSectionsButtons(frame,buttonclass,action) {
    let rc = [];
    rc['rccode'] = 0;
    let seekframe = document.querySelector(frame);
    // data-db lesen, nur bei 1 darf copy,assign,translate aktiv werden
    let storetodb = seekframe.getAttribute('data-db');
    storetodb = storetodb * 1; 
    let buttons = seekframe.getElementsByClassName(buttonclass);
    // Buttons disablen= updatebutton + deletebutton / enablen = savebutton + cancelbutton
    if (!buttons) {
        rc['rccode'] = 8;
        rc['message'] = 'Buttons nicht gefunden in '+buttonclass;
        return rc;
    }
    if (action === 'update') {
        for (let button of buttons) {
            if (button.classList.contains("updatebutton") || 
                button.classList.contains("translatebutton") ||
                button.classList.contains("assignbutton") 
               )
            {
                button.disabled = true;
            } else {
                button.removeAttribute("disabled");
            }
        } 
    } else {
        for (let button of buttons) {
            // copy button false nur wenn storetodb = 1 ist
            if (button.classList.contains("updatebutton") || 
                button.classList.contains("translatebutton") ||
                button.classList.contains("assignbutton") 
               )
            {
                if (button.classList.contains("assignbutton") && storetodb !== 1){
                    button.disabled = true;
                    continue; 
                  }
                if (button.classList.contains("translatebutton") && storetodb !== 1){
                    button.disabled = true;
                    continue; 
                  }
                if (button.classList.contains("createtextbutton") && storetodb !== 1){
                    button.disabled = true;
                    continue; 
                  }
                button.disabled = false;
            } else {
                button.disabled = true;
            }
        } 
    }

    return rc;
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// mach Felder eingabebereit und setzt Buttons
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function makesectionsfieldseditable() {
    let frame = ".section_frame";
    // Felder enablen
    switchFields('enable',frame);
    let rc = setSectionsButtons(frame,'sectionbutton','update');
 }
 ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
 // setzt alten Inhalt wieder ein, entfernt Eingabebereitschaft, enabled und disabled buttons
 ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function restoresectionsfields() {
    if (confirm("Änderungen wirklich verwerfen?") === false) {
        return false;
    } 
    let frame = ".section_frame";
    // Feldinhalte restoren
    resetForm("form_section");
    // Felder mit class = editable readonly setzen
    switchFields('disable',frame);
    let rc = setSectionsButtons(frame,'sectionbutton','restore');
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sichert Collection section auf DB per fetch()
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updatesection(mode) {
    let url = '/updatesection/'+mode;
    let frame = ".section_frame";
    let frameelement = document.querySelector(frame);
    // form einlesen
    let searchform = document.getElementById("form_section");
    if (!searchform) {
        return alert('Form nicht gefunden');
    }
    let data = new FormData(searchform);
    //upload(data) per fetchAPI;
    let request = new Request(url, {
        method: 'POST',
        body: data,
        headers: {"Accept": "application/json"}
    });

    let erg = await sendRequestToServer(request);
    // wenn rc = 0, data-mode auf 'update' setzen + +Button disabled negativ
    if (erg.rc === 0){
        frameelement.setAttribute("data-mode","update");
        frameelement.setAttribute("data-db","1");
    }
    console.log(erg);// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
    let rc = setSectionsButtons(frame,'sectionbutton','restore');
    switchFields('disable',frame);
    populateMultiMessages(erg.messages);
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht Section mit allen Texten
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function deleteSection(sectionid,cnt) {
    if (confirm("Section mit allen Zuordnungen und Texten wirklich von der Datenbank löschen?") === false) {
        return false;
    }
    const url = '/deletesection/'+ sectionid ;
    // Frame wegen späterem Entfernen aus Liste
    let frame = document.querySelector("#listitem_" + cnt);
    //delete(data) per fetchAPI;
    let request = new Request(url, {
        method: 'POST',
        headers: {"Content-Type": "application/x-www-form-urlencoded",
                  "Content-Type": "application/json"
                }
    });
    // request senden
    let erg = sendRequestToServer(request);
    erg.then((value) => {
        if (value.rc === 0) { 
            //Collection Section aus Liste entfernen 
            removeListItemFromDom(frame);
        }
        populateMultiMessages(value.messages);
    }); 
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Holt per Fetch die sections zur eingegebenen CollId
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSectionsF4(input) {
    // Cursor auf wait setzen
    setCursorWait();
    // Eintrag aus input-Feld holen
    let name = input.value;
    //wenn Feld leer nach Wechsel, Abbruch
    if (name === ''){
      return;
    } 
    let rc = getDataIdFromOption('SelCollections',name);
    if (rc.code !== 0){
      //Fehlermeldung
      rc.message = 'Fehler beim Lesen der ausgewählten Collection';
      populateMessage(rc.code,'Fehler bei Collectionauswahl',rc.message);
      // Cursor wieder auf default setzen
      setCursorDefault();
      return;
    }
  
    // Routine im Server rufen, um Bücher zu lesen
    let url = '/getsectionspercollid/'+ rc.id;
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
    // rc === 0, Einmischen der CollectionSections in Options
    populateSectIdF4('SelCollsections',result.data);
    // 
  }
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// veröffentlicht SectId _liste
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function populateSectIdF4(listid,sections) {
    let options = "";
    sections.forEach(section => {
        options +='<option value="' + section.id + '" data-id="'+ section.id +'" id="'+ section.id + '" >'+ section.id +' - Type: ' + section.type + '</option>';  
    });
    document.getElementById(listid).innerHTML = options; 
} 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Absprung zum Übersetzungsformular
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getCollectionSectionToTranslate(collid,sectid) {
    let targeturl = "/getcollectionsection/" + collid + '/' + sectid
    window.location.href = targeturl; 
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// schickt Formular an Server zur Anlage der Übersetzung
// bei Colsect wird anschliessend die angelegt Collection Section angezeigt, bei remain bleibt das Eingabebild
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function translateCollectionSection(followup) {
    // Cursor auf wait setzen
    setCursorWait();
    let error = null;
    let message = null;
    let searchform = document.getElementById("sectionform");
    let formdata = getFormData('sectionform');
    let data = changeFormData(formdata.data);
    data.append("action", followup);
    let url = '/createsectiontranslation';
    // übergibt Formulardaten per fetch() an Server
    let request = new Request(url, {
        method: 'POST',
        body: data,
        headers: {"Accept": "application/json"}
    });
    let result = await sendRequestToServer(request);
    let rc = result.rc;
    let messages = result.messages;
    searchform.reset();
    messages.forEach(function(mess) {
        populateMessage(mess.code,mess.error,mess.message);  
    });
    // Cursor auf default setzen
    setCursorDefault();
    // evtl. Weiterleitung
    if (followup === 'EDIT'){
        // evtl noch Zeitschleife vorher laufen 
        setTimeout(() => {
            let targeturl = "/editcollsect/" + result.collid + '/' + result.sectid;
            window.location.href = targeturl; 
        }, 2000);
    }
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
// verändert die Felddaten des Form
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function changeFormData(formdata) {
    let name = '';
    let id = '';
    // Collections: Tausch value=name in data-id = id
    name = formdata.get('collid'); 
    rc = getDataIdFromOption('SelCollections',name);
    formdata.set('collid',rc['id']);
    // Sprachen: Tausch value=name in data-id = id
    name = formdata.get('spras');
    rc = getDataIdFromOption('SelSprachen',name);
    formdata.set('spras',rc['id']);
    // return data
    return formdata; 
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
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// zeigt POPUP mit Eingabefeld Link
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getQuoteLinkviaPopup(dialog) {
    return new Promise(async (resolve) => {
        dialog.showModal();
        return resolve(link);
      })
    
}

async function getQuoteFromPopupFormDaten(){

}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// übersetzt alle Section Texte
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function translateSection(sectionsid) {
    return alert('wird noch implementiert');
    // // Felder für Vorbelegung lesen
    // let defval = getFieldValues();
    // // bisherige Anzahl Texte lesen
    // defval.newtxtcnt = newTextCounter();
    // defval.collsectid = sectionsid;
    // // Sprache wird nur für Quotes = immer englisch = 1 benötigt
    // const url = '/seloptsecttext/' + sectionsid + '/1';
    // let selopts = fetch(url)
    //     .then((resp) => resp.json())
    //     .then(function(data) {           
    //         // HTML holen und aufbereiten +  + class="group_frame"=Eltern HTML als Child 
    //         let templatetexthtml = getTemplateText(data);
    //         // Textzähler im Kopf data-cnttxt im group_frame updaten
    //         setDataCnttxt(defval.newtxtcnt);
    //         // neuen counter in defval zuweisen (höchster bisheriger + 10)
    //         defval.counter = data.hightextcounter.counter + 10;
    //         // HTML aufbereiten
    //         let newtexthtml = replacetemplatehtml(templatetexthtml,defval);
    //         // HTML einfügen 
    //         let div = document.getElementById( 'groupframe' );
    //         div.insertAdjacentHTML( 'afterbegin', newtexthtml );
    //         // editor in section text aktivieren
    //         let editor = initializeFroalaEditor(defval.newtxtcnt);
    //         // Vorbelegung für select Felder type und style
    //         selectElement('secttexttype_'+defval.newtxtcnt, defval.type);
    //         // Accordion neu aufbauen und neues Element auffahren
    //         $( "#groupframe" ). accordion("refresh");
    //         var widget = $( ".selector" ).accordion( "widget" );
    //         $("#groupframe").accordion( "option", "active", 0 );
    //         // Änderungsevent an bestimmte Felder hängen
    //         addEvent(defval.newtxtcnt);
    //     })
}


///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// entfernt Listeneintrag
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function removeListItemFromDom(item){
    document.querySelector(".list_content").removeChild(item);
}

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Hängt an bestimmete Felder ein Änderungsevent
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function addEventsAfterTranslationFormLoad() {
    let forms = document.querySelectorAll(".sectionformular");
    for ( let form of forms) {
        document.getElementById("collid").addEventListener("change", function() {getSectionsF4(this)});
    }
} 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Hängt an bestimmete Felder ein Änderungsevent bei allen Texten
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function addEventsAfterDocumentLoad() {
    dialog = document.querySelector("dialog");
    // Events for POPUP re-assign
    const closeButton = document.querySelector("dialog button[name='cancel']");
    closeButton.addEventListener("click", () => {
        dialog.close();
    });
    document.getElementById("sectionid").addEventListener("change", function() {getSectionsF4(this)});
    // document.getElementById("collsectionid").addEventListener("change", function() {addClassListtoId('fieldcounter','inputfield');});
}

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Holt per Fetch die Collection Sections zur eingegebenen Collection
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getSectionsF4(input) {
    // Cursor auf wait setzen
    setCursorWait();
    // Eintrag aus input-Feld holen
    let name = input.value;
    //wenn Feld leer nach Wechsel, Abbruch
    if (name === ''){
      return;
    } 
  
    // Routine im Server rufen, um CollectionSections zu lesen
    let url = '/getsectionstextspercollsectionid/'+ name;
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
    // rc === 0, Einmischen der Sections in Options
    populateSections('SelSectionsTexts',result);
    // Klasse inputfield zur Sichtbarwerdung zuordnen
   addClassListtoId('fieldcounter','inputfield');
  }
  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  // fügt der Id eine Klasse hinzu
  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  function addClassListtoId(id,klasse) {
    let item = document.getElementById(id);
    item.classList.add(klasse);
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
// veröffentlicht Collection Section Liste
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function populateSections(listid,sectionstexts) {
    let options = "";
    sectionstexts.forEach(text => {
        options +='<option value="' + text.collsectionid + '" data-id="'+ text.collsectionid +'" id="Section_'+ text.collsectionid + '" >'+ 
                    text.collsectionid + ' ' + ' Sprache: ' + text.spras + ' Counter: ' + text.counter + '</option>';  
    });
    document.getElementById(listid).innerHTML = options; 
}   



///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sendet fetch() Request 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function postBibleRequest(request) {
    const response = await fetch(request);
    const result = await response.json();
    return result;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt Checkboxwert
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function handleClick(cb) {
    if (cb.checked === true){
        cb.checked = true;
        cb.value = 1;
    } else {
        cb.checked = false;
    }
}
