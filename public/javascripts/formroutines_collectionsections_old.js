let dialog = '';
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt buttons aktiv/inaktiv
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setButtons(frame,buttonclass,action) {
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
function makecollectionssectionsfieldseditable() {
    let frame = ".collectionsection_frame";
    // Felder enablen
    switchFields('enable',frame);
    let rc = setButtons(frame,'collectionbutton','update');
 }
 ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
 // setzt alten Inhalt wieder ein, entfernt Eingabebereitschaft, enabled und disabled buttons
 ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function restorecollectionfields() {
    if (confirm("Änderungen wirklich verwerfen?") === false) {
        return false;
    } 
    let frame = ".collection_frame";
    // Feldinhalte restoren
    resetForm("form_collectionsection");
    // Felder mit class = editable readonly setzen
    switchFields('disable',frame);
    let rc = setButtons(frame,'collectionbutton','restore');
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sichert Collection section auf DB per fetch()
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updatecollectionsection(mode) {
    let url = '/updatecollsect/'+mode;
    let frame = ".collection_frame";
    let frameelement = document.querySelector(frame);
    // form einlesen
    let searchform = document.getElementById("form_collectionsection");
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

    let erg = await postCollectionsectionToDb(request);
    // wenn rc = 0, data-mode auf 'update' setzen + +Button disabled negativ
    if (erg.rc === 0){
        frameelement.setAttribute("data-mode","update");
        frameelement.setAttribute("data-db","1");
    }
    console.log(erg);// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
    let rc = setButtons(frame,'collectionbutton','restore');
    switchFields('disable',frame);
    populateMultiMessages(erg.messages);
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sendet fetch() Request 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function postCollectionsectionToDb(request) {
    const response = await fetch(request);
    const result = await response.json();
    return result;
}



////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sendet fetch() Request 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function postSectionTextToDb(request) {
    const response = await fetch(request);
    const result = await response.json();
    return result;
} 
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht Collections_Section mit allen Texten
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function deleteCollectionSection(collectionid,sectionid,sequence,cnt) {
    if (confirm("Zuordnung zu Collection wirklich von der Datenbank löschen?") === false) {
        return false;
    }
    const url = '/deletecollsect/'+ collectionid +'/' + sectionid + '/' + sequence;
    // Frame wegen späterem Entfernen aus Liste
    let frame = document.querySelector("#listitem_" + sectionid);
    //delete(data) per fetchAPI;
    let request = new Request(url, {
        method: 'POST',
        headers: {"Content-Type": "application/x-www-form-urlencoded",
                  "Content-Type": "application/json"
                }
    });
    // request senden
    let erg = postSectionTextToDb(request);
    erg.then((value) => {
        if (value.rc === 0) { 
            //Collection Section aus Liste entfernen 
            removeListItemFromDom(frame);
            populateMultiMessages(value.messages);
        }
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

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sendet fetch() Request 
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function postSectionTextToDb(request) {
    const response = await fetch(request);
    const result = await response.json();
    return result;
} 

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt die Felddaten des Form in ein Array
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getFormDataToArray(formdata) {
    let fields = [];
    fields['sectid'] = formdata.get('sectid');  
    fields['textspras'] = formdata.get('textspras');
    fields['sectcounter'] = formdata.get('sectcounter');
    fields['sectheader'] = formdata.get('sectheader');
    fields['header_style'] = formdata.get('header_style');
    fields['sectlinktext'] = formdata.get('sectlinktext');
    fields['linktext_style'] = formdata.get('linktext_style');
    fields['sectlink'] = formdata.get('sectlink');
    fields['sectmenutext'] = formdata.get('sectmenutext');
    fields['menutext_style'] = formdata.get('menutext_style');
    fields['textimg'] = formdata.get('textimg');
    fields['textimgtext'] = formdata.get('textimgtext');
    fields['imagepositiontext'] = formdata.get('imagepositiontext');
    fields['imagetext_style'] = formdata.get('imagetext_style');
    fields['isvideo'] = formdata.get('isvideo');
    fields['isfoliobackground'] = formdata.get('isfoliobackground');
    fields['secttext'] = formdata.get('secttext');  
    fields['sectfolionotes'] = formdata.get('sectfolionotes');  
    fields['type_style'] = formdata.get('type_style');
    fields['text_style'] = formdata.get('text_style');
    fields['sectwidth'] = formdata.get('sectwidth');
    fields['sectheight'] = formdata.get('sectheight');  
    fields['biblecode'] = formdata.get('biblecode');  
    return fields; 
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
// Editor initialisieren (z.B. bei hinzufügen eines Form)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function initializeFroalaEditor(txtcnt) {
    let result = {};
    let editor = "editor"+txtcnt;
    let folionoteseditor = "folionoteseditor"+txtcnt;
    editor = new FroalaEditor('#secttext_' + txtcnt, {
        enter: FroalaEditor.ENTER_BR,
        toolbarInline: false,
        // Add the custom buttons in the toolbarButtons list, after the separator.
        toolbarButtons: [['undo', 'redo' ,'italic' ,'bold', 'underline', 'html', 'superscript', 'subscript','fontAwesome', 'paragraphFormat', 'align', 'outdent', 'indent'],['insertHTML']], 
        events: {'initialized': function () { editor.edit.off();}}
    });
    folionoteseditor = new FroalaEditor('#sectfolionotes_' + txtcnt, {
        enter: FroalaEditor.ENTER_BR,
        toolbarInline: false,
        // Add the custom buttons in the toolbarButtons list, after the separator.
        toolbarButtons: [['undo', 'redo' ,'italic' ,'bold', 'underline', 'html', 'superscript', 'subscript','fontAwesome', 'paragraphFormat', 'align', 'outdent', 'indent'],['insertHTML']], 
        events: {'initialized': function () { editor.edit.off();}}
    });
    return result = {editor: editor, folionoteseditor: folionoteseditor};

}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Editor auf readonly
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function turnoffeditor(item) {
    item.edit.off();
};
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Editor auf editable
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function turnoneditor(item) {
    item.edit.on();
};
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// bearbeitet Template Text und ersetzt Variable etc.
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function replacetemplatehtml(template,values) {
    const re = /__cnttxt__/gi;
    newstr = template.replace(re, values.newtxtcnt);
    const re25 = /__sectionsid__/gi;
    newstr = newstr.replace(re25,values.sectionsid);
    const re22 = /__textsid__/gi;
    newstr = newstr.replace(re22,values.textsid);
    const re1 = /__sequence__/gi;
    newstr = newstr.replace(re1, values.sequence);
    // TODO: restlichen Platzhalter entfernen
    const re2 = /__header__/gi;
    newstr = newstr.replace(re2, '');
    const re3 = /__linktext__/gi;
    newstr = newstr.replace(re3, '');
    const re4 = /__link__/gi;
    newstr = newstr.replace(re4, '');
    const re5 = /__menutext__/gi;
    newstr = newstr.replace(re5, '');
    const re6 = /__image__/gi;
    newstr = newstr.replace(re6, '');
    const re7 = /__imagetext__/gi;
    newstr = newstr.replace(re7, '');
    const re8 = /__imagepositiontext__/gi;
    newstr = newstr.replace(re8, '');
    const re9 = /__width__/gi;
    newstr = newstr.replace(re9, '');
    const re10 = /__height__/gi;
    newstr = newstr.replace(re10, '');
    const re11 = /__text__/gi;
    newstr = newstr.replace(re11, '');
    const re12 = /__imagetextcss__/gi;
    newstr = newstr.replace(re12, '');
    const re13 = /__type_style__/gi;
    newstr = newstr.replace(re13, values.style);
    const re14 = /__menutext_style__/gi;
    newstr = newstr.replace(re14, '');
    const re15 = /__imagetext_style__/gi;
    newstr = newstr.replace(re15, '');
    const re16 = /__header_style__/gi;
    newstr = newstr.replace(re16, '');
    const re17 = /__linktext_style__/gi;
    newstr = newstr.replace(re17, '');
    const re18 = /__text_style__/gi;
    newstr = newstr.replace(re18, '');
    const re19 = /__biblecode__/gi;
    newstr = newstr.replace(re19, '');
    const re20 = /__isvideo__/gi;
    newstr = newstr.replace(re20, '');
    const re21 = /__ismenu__/gi;
    newstr = newstr.replace(re21, '');
    const re23 = /__text__/gi;
    newstr = newstr.replace(re23, '');
    const re24 = /__folionotes__/gi;
    newstr = newstr.replace(re24, '');

    return newstr;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt den Wert eines Select Feldes
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function selectElement(id, valueToSelect) {    
    let element = document.getElementById(id);
    element.value = valueToSelect;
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
    //document.getElementById("collsectionid").addEventListener("change", function() {addClassListtoId('fieldcounter','inputfield');});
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
    // let rc = getDataIdFromOption('SelCollections',name);
    // if (rc.code !== 0){
    //   //Fehlermeldung
    //   rc.message = 'Fehler beim Lesen der gewählten Collection';
    //   populateMessage(rc.code,'Fehler bei Collectionauswahl',rc.message);
    //   // Cursor wieder auf default setzen
    //   setCursorDefault();
    //   return;
    // }
  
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
    // rc === 0, Einmischen der Bücher in Options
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
// füllt die Felder im ACC-Header
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setAccHeaderDesc( cnttxt ) {
    let replacelement = document.getElementById("accheaderdesc_"+cnttxt);
    let replacesequence = document.getElementById("accheadersequence_"+cnttxt);
    let menutxt = document.getElementById("sectmenutext_"+cnttxt);
    let textimgtext = document.getElementById("textimgtext_"+cnttxt);
    let sectheader = document.getElementById("sectheader_"+cnttxt);
    let secttext = document.getElementById("secttext_"+cnttxt);
    let secttextsequence = document.getElementById("secttextsequence_"+cnttxt);
    
    if (menutxt.value !== '') {
        replacelement.innerHTML = menutxt.value.replace(/(<([^>]+)>)/ig, '') + "...";
        return;
    }
    if (textimgtext.value !== '') {
        replacelement.innerHTML = textimgtext.value.replace(/(<([^>]+)>)/ig, '') + "...";
        return; 
    }
    if (sectheader.value !== '') {
        replacelement.innerHTML = sectheader.value.replace(/(<([^>]+)>)/ig, '') + "...";
        return; 
    }
    if (secttext.value !== '') {
        replacelement.innerHTML = secttext.value.slice(0,150).replace(/(<([^>]+)>)/ig, '') + "...";
        return; 
    }
    if (secttextsequence.value !== '') {
        replacesequence.innerHTML = secttextsequence.value;
        return; 
    }
    // wenn nichts belegt ist, alles auf null
    if (secttext.value === '' && sectheader.value === '' && textimgtext.value === '' && menutxt.value === '') {
        replacelement.innerHTML = '';
    }
    if (sectcounter.value === '') {
        replacesequence.innerHTML = '';
    }
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// füllt Sprachenfeld im ACC-Header
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setAccHeaderTextSpras(selObj, cnttxt ) {
  // gesetzten Wert ermitteln
  let idx = selObj.selectedIndex; 
  // get the value of the selected option 
  let which = selObj.options[idx].value; 
  // wo soll der Wert hingeschrieben werden
  let replacespras = document.getElementById("accheaderspras_"+cnttxt);
  // Wenn Wert nicht 0, dann schreiben
  if (idx !== 0) {
    replacespras.innerHTML = which;
    return;
  }
  if (idx === 0) {
    replacespras.innerHTML = '';
  }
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
// search Images from file manager
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function changeImage(input,cnttxt) {
    let reader;
    let box = document.getElementById("textimg_"+cnttxt);
    let text = '';

    reader = new FileReader();
    reader.onload = function(e) {
        text = input.value;
        box.value = text.replace("C:\\fakepath\\","");
    }
    reader.readAsDataURL(input.files[0]);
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
