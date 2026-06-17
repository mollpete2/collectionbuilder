///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt buttons aktiv/inaktiv
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setButtons(frame,buttonclass,action) {
    let rc = [];
    rc['rccode'] = 0;
    let seekframe = document.querySelector(frame);
    // data-db lesen, nur bei 1 darf copy aktiv werden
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
                button.classList.contains("deletebutton") || 
                button.classList.contains("copybutton") ||
                button.classList.contains("translatebutton") ||
                button.classList.contains("createtextbutton"))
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
                button.classList.contains("deletebutton") || 
                button.classList.contains("copybutton") ||
                button.classList.contains("translatebutton") ||
                button.classList.contains("createtextbutton"))
            {
                if (button.classList.contains("copybutton") && storetodb !== 1){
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
// switched Felder von editable auf readonly und umgekehrt
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function switchFields(mode,seekframe) {
    let frame = document.querySelector(seekframe);
    let itemstochange = frame.getElementsByClassName('editable');
    if (mode === 'enable') {
        for (let item of itemstochange) {
            // Unterscheidung nach select=disabled und input=readonly
            if (item.tagName === 'INPUT'){  
            item.removeAttribute("readonly");
            }
            if (item.tagName === 'SELECT') {
            item.removeAttribute("disabled");
            }
        }
    }
    if (mode === 'disable') {
        for (let item of itemstochange) {
            // Unterscheidung nach select=disabled und input=readonly
            if (item.tagName === 'INPUT'){  
            item.readOnly = true;
            }
            if (item.tagName === 'SELECT') {
            item.disabled = true;
            }
        }
    }  
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// switched KeyFelder von editable auf readonly und umgekehrt
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function switchKeyFields(mode,seekframe) {
    let frame = document.querySelector(seekframe);

    let itemstochange = frame.getElementsByClassName('keyfield');
    if (mode === 'enable') {
        for (let item of itemstochange) {
            // Unterscheidung nach select=disabled und input=readonly
            if (item.tagName === 'INPUT'){  
            item.removeAttribute("readonly");
            }
            if (item.tagName === 'SELECT') {
            item.removeAttribute("disabled");
            }
        }
    }
    if (mode === 'disable') {
        for (let item of itemstochange) {
            // Unterscheidung nach select=disabled und input=readonly
            if (item.tagName === 'INPUT'){  
            item.readOnly = true;
            }
            if (item.tagName === 'SELECT') {
            item.disabled = true;
            }
        }
    }  
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// resetet ein form
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function resetForm(formid) {
    let searchform = document.getElementById(formid);
    if (searchform){
        searchform.reset();
    }
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// mach Felder eingabebereit und setzt Buttons
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function makecollectionfieldseditable() {
    let frame = ".collection_frame";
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
    populateMessage(erg.rc,erg.error,erg.message);
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sendet fetch() Request 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function postCollectionsectionToDb(request) {
    const response = await fetch(request);
    const result = await response.json();
    return result;
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// mach Felder eingabebereit und setzt Buttons
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function maketextfieldseditable(textnr) {
    //mode update oder create ermitteln
    let mode = document.querySelector('#text_image_frame_'+ textnr).getAttribute("data-mode");
    // Editor auf editabele setzen
    // getting instance instead of new init
    let editor =  $('#secttext_'+textnr)[0]['data-froala.editor'];
    turnoneditor(editor); 
   // Felder mit class = editable readonly entfernen
   let frame = "#text_image_frame_"+textnr;
   switchFields('enable',frame);
   // Buttons disablen= updatebutton + deletebutton / enablen = savebutton + cancelbutton
   let rc = setButtons(frame,'textbutton','update');
   // bei mode create key Felder editable stellen
   if (mode === 'create') {
    switchKeyFields('enable',frame);
   }
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//macht Keyfields editable
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function makeTextKeyFieldsEditable(textnr) {
    // Felder mit class = keyfield readonly entfernen
    let frame = "#text_image_frame_"+textnr;
    switchKeyFields('enable',frame);
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt alten Inhalt wieder ein, entfernt Eingabebereitschaft, enabled und disabled buttons
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function restoretextfields(textnr) {
   if (confirm("Änderungen wirklich verwerfen?") === false) {
      return false;
   } 
   //TODO: mode update oder create ermitteln
   let mode = document.querySelector('#text_image_frame_'+ textnr).getAttribute("data-mode");
   // Form holen
   let searchstring = "textform_" + textnr;
   // Feldinhalte restoren
   resetForm(searchstring);
   // Editor auf readonly setzen
   // getting instance instead of new init
   let editor =  $('#secttext_'+textnr)[0]['data-froala.editor'];
   turnoffeditor(editor); 
   // Felder mit class = editable readonly setzen
   let frame = "#text_image_frame_"+textnr;
   switchFields('disable',frame);
   if (mode === 'create'){
    switchKeyFields('disable',frame);
   }
   // Buttons enablen= updatebutton + deletebutton / disablen = savebutton + cancelbutton
   let rc = setButtons(frame,'textbutton','restore');
   // ACC Header wiederherstellen
   setAccHeaderDesc( textnr );
   setAccHeaderTextSpras(document.getElementById("textspras_"+textnr), textnr );
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Daten aus Formular
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getTextFormData(txtnr){
    // Return Array aufsetzen
    let rc = [];
    rc['code'] = 8;
    // Form ermitteln
    let frame = "textform_" + txtnr;
    // form einlesen
    let searchform = document.getElementById(frame);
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
// sichert sectiontext auf DB per fetch()
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updatesectiontext(form,txtnr) {
    let url = '';
    let mode = document.querySelector('#text_image_frame_'+ txtnr).getAttribute("data-mode");
    switch (mode) {
        case 'create':
            url = '/createsectiontext';
            break;
        case 'update':
            url = '/updatesectiontext';
            break;
        default:
            return alert('Kein Mode beim Sichern Button ermittelbar');
    }
    // Form ermitteln
    let frame = "#textform_" + txtnr;
    let imageframe = "#text_image_frame_" + txtnr;
    // form einlesen
    let searchform = document.getElementById(form);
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

    let erg = await postSectionTextToDb(request);
    console.log(erg);// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
    switchFields('disable',frame);
    let editor =  $('#secttext_'+txtnr)[0]['data-froala.editor'];
    turnoffeditor(editor); 
    if (mode === 'create') {
        switchKeyFields('disable',frame);
    }    
    //mode auf update ändern, wenn erfolgreich verbucht
    if (erg.rc === 0) {
        let zielitem = document.querySelector('#text_image_frame_'+txtnr);
        zielitem.setAttribute("data-mode","update");
        zielitem.setAttribute("data-spras",data.get('textspras'));
        zielitem.setAttribute("data-counter",data.get('sectcounter'));
        zielitem.setAttribute("data-db",1);
        let rc = setButtons(imageframe,'textbutton','restore');
    } 
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sendet fetch() Request 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function postSectionTextToDb(request) {
    const response = await fetch(request);
    const result = await response.json();
    return result;
} 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht sectiontext auf DB per fetch()
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function deletesectiontext(id,txtnr) {
    if (confirm("Text wirklich von der Datenbank löschen?") === false) {
        return false;
    }
    const url = '/deletesectiontext';
    let frame = document.getElementById("textform_" + txtnr);
    let spras = document.querySelector("#text_image_frame_" + txtnr).getAttribute("data-spras");
    let counter = document.querySelector("#text_image_frame_" + txtnr).getAttribute("data-counter");
    let db = document.querySelector("#text_image_frame_" + txtnr).getAttribute("data-db");
    db = db * 1;
    if (db === 1){
        let data = {collsectionid: id,spras: spras,counter: counter};
        //delete(data) per fetchAPI;
        let request = new Request(url, {
            method: 'POST',
            headers: {"Content-Type": "application/x-www-form-urlencoded",
                    "Content-Type": "application/json"
                    },
            body: JSON.stringify(data)
        });

        let erg = postSectionTextToDb(request);
        console.log(erg);// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
        erg.then((value) => {
            if (value.rc === 0) { 
                //Text Form aus DOM entfernen 
                removeTextFromDom(frame);
            }
        }); 
    } else {
        //Text Form aus DOM entfernen 
        removeTextFromDom(frame);
    }   
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht Collections_Section mit allen Texten
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function deleteCollectionSection(id) {
    if (confirm("Collection Section wirklich mit allen Texten von der Datenbank löschen?") === false) {
        return false;
    }
    const url = '/deletecollsect/'+id;
    // Frame wegen späterem Entfernen aus Liste
    let frame = document.querySelector("#listitem_" + id);
    //delete(data) per fetchAPI;
    let request = new Request(url, {
        method: 'POST',
        headers: {"Content-Type": "application/x-www-form-urlencoded",
                  "Content-Type": "application/json"
                }
    });
    // request senden
    let erg = postSectionTextToDb(request);
    console.log(erg);// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
    erg.then((value) => {
        if (value.rc === 0) { 
            //Collection Section aus Liste entfernen 
            removeListItemFromDom(frame);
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
    // rc === 0, Einmischen der Bücher in Options
    populateSectIdF4('SelSection',result.data);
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
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sendet fetch() Request 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function sendRequestToServer(request) {
    const response = await fetch(request);
    const result = await response.json();
    return result;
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
// copy group item
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function copytext(textnr) {
    // Form lesen 
    let rc = getTextFormData(textnr);
    if (rc['code'] !== 0) {
        return alert(rc['message']);
    }
    let formdata = rc['data'];
    // bisherige Anzahl Texte leseen
    let newtxtcnt = newTextCounter();
    // Sprache wird nur für Quotes = immer englisch = 1 benötigt
    const url = '/seloptsecttext/1';
    let selopts = fetch(url)
        .then((resp) => resp.json())
        .then(function(data) {           
            // HTML holen und aufbereiten +  + class="group_frame"=Eltern HTML als Child 
            let templatetexthtml = getTemplateText(data);
            // Textzähler im Kopf data-cnttxt im group_frame updaten
            setDataCnttxt(newtxtcnt);
            // Formdaten einsetzen
            let copiedtexthtml = insertFormData(templatetexthtml,formdata,newtxtcnt);
            // HTML einfügen 
            let div = document.getElementById( 'groupframe' );
            div.insertAdjacentHTML( 'afterbegin', copiedtexthtml );
            // editor in section text aktivieren
            let editor = initializeFroalaEditor(newtxtcnt);
            // Accordion neu aufbauen und neues Element auffahren
            $( "#groupframe" ). accordion("refresh").accordion( "option", "active", 0 );
            // Änderungsevent an bestimmte Felder hängen
            addEvent(newtxtcnt);
        })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// insert Formdata in new Text
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function insertFormData(html,formdata,txtnr) {
    let fields = getFormDataToArray(formdata);
    const re = /__cnttxt__/gi;
    newstr = html.replace(re, txtnr);
    const re12 = /__collsectid__/gi;
    newstr = newstr.replace(re12,fields['sectid']);
    const re1 = /__counter__/gi;
    newstr = newstr.replace(re1, fields['sectcounter']);
    const re2 = /__header__/gi;
    newstr = newstr.replace(re2, fields['sectheader']);
    const re3 = /__linktext__/gi;
    newstr = newstr.replace(re3, fields['sectlinktext']);
    const re4 = /__link__/gi;
    newstr = newstr.replace(re4, fields['sectlink']);
    const re5 = /__menutext__/gi;
    newstr = newstr.replace(re5, fields['sectmenutext']);
    const re6 = /__image__/gi;
    newstr = newstr.replace(re6, fields['textimg']);
    const re7 = /__imagetext__/gi;
    newstr = newstr.replace(re7, fields['textimgtext']);
    const re8 = /__imagepositiontext__/gi;
    newstr = newstr.replace(re8, fields['imagepositiontext']);
    const re9 = /__width__/gi;
    newstr = newstr.replace(re9, fields['sectwidth']);
    const re10 = /__height__/gi;
    newstr = newstr.replace(re10, fields['sectheight']);
    const re11 = /__text__/gi;
    newstr = newstr.replace(re11, fields['secttext']);
    
    return newstr;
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
    fields['sectlinktext'] = formdata.get('sectlinktext');
    fields['sectlink'] = formdata.get('sectlink');
    fields['sectmenutext'] = formdata.get('sectmenutext');
    fields['textimg'] = formdata.get('textimg');
    fields['textimgtext'] = formdata.get('textimgtext');
    fields['imagepositiontext'] = formdata.get('imagepositiontext');
    fields['secttext'] = formdata.get('secttext');  
    fields['sectstyle'] = formdata.get('sectstyle');
    fields['sectwidth'] = formdata.get('sectwidth');
    fields['sectheight'] = formdata.get('sectheight');    
    return fields; 
}  
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// liest Formular Feldwerte ein und ermittelt Vorbelegungswerte
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getFieldValues(){
    let rcfields = {};
    let form = document.getElementById('form_collectionsection');
    let formdata = new FormData(form);
    // bei select Feldern hilft form nicht
    let selecttype = document.querySelector('#secttype');
    let type = selecttype.value;
    let selectstyle = document.querySelector('#sectclass');
    let style = selectstyle.value;
    let selgruppe = document.querySelector('#sectgruppe');
    let gruppe = selgruppe.value;
    rcfields.type = type;
    rcfields.style = style;
    rcfields.gruppe = gruppe;
    return rcfields;
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// fügt einen neuen Text hinzu
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function createNewGroupItem(collsectid) {
    // Felder für Vorbelegung lesen
    let defval = getFieldValues();
    // bisherige Anzahl Texte lesen
    defval.newtxtcnt = newTextCounter();
    defval.collsectid = collsectid;
    // Sprache wird nur für Quotes = immer englisch = 1 benötigt
    const url = '/seloptsecttext/1';
    let selopts = fetch(url)
        .then((resp) => resp.json())
        .then(function(data) {           
            // HTML holen und aufbereiten +  + class="group_frame"=Eltern HTML als Child 
            let templatetexthtml = getTemplateText(data);
            // Textzähler im Kopf data-cnttxt im group_frame updaten
            setDataCnttxt(defval.newtxtcnt);
            // HTML aufbereiten
            let newtexthtml = replacetemplatehtml(templatetexthtml,defval);
            // HTML einfügen 
            let div = document.getElementById( 'groupframe' );
            div.insertAdjacentHTML( 'afterbegin', newtexthtml );
            // editor in section text aktivieren
            let editor = initializeFroalaEditor(defval.newtxtcnt);
            // Vorbelegung für select Felder type und style
            selectElement('secttexttype_'+defval.newtxtcnt, defval.type);
            selectElement('sectstyle_'+defval.newtxtcnt, defval.style);
            // Accordion neu aufbauen und neues Element auffahren
            $( "#groupframe" ). accordion("refresh");
            var widget = $( ".selector" ).accordion( "widget" );
            $("#groupframe").accordion( "option", "active", 0 );
            // Änderungsevent an bestimmte Felder hängen
            addEvent(defval.newtxtcnt);
        })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Textzähler holen und um eins erhöhen
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function newTextCounter() {
    // bisherige Anzahl Texte leseen
    let txtcnt = document.querySelector(".group_frame").getAttribute("data-cnttxt");
    if (txtcnt) {
        // Umwandlung in Zahl
        txtcnt = txtcnt * 1;
    }
    // TextframeNr erhöhen
    let newtxtcnt = txtcnt + 1;
    return newtxtcnt;
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// entfernt gelöschten Text aus dem DOM
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function removeTextFromDom(text) {
    document.getElementById("groupframe").removeChild(text);
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// entfernt Listeneintrag
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function removeListItemFromDom(item){
    document.querySelector(".list_content").removeChild(item);
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt den richtigen Wert in <div class="group_frame" data-cnttxt="<%- cnttxt %>">
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setDataCnttxt(cnttxt) {
   let dataholder = document.querySelector(".group_frame");
   dataholder.setAttribute("data-cnttxt",cnttxt); 
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Editor initialisieren (z.B. bei hinzufügen eines Form)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function initializeFroalaEditor(txtcnt) {
    let a = "editor";
    let b = txtcnt;
    let editor = a+b;
    return editor = new FroalaEditor('#secttext_' + txtcnt, {
        enter: FroalaEditor.ENTER_BR,
        toolbarInline: false,
        // Add the custom buttons in the toolbarButtons list, after the separator.
        toolbarButtons: [['undo', 'redo' ,'italic' ,'bold', 'underline', 'html', 'superscript', 'subscript','fontAwesome', 'paragraphFormat', 'align', 'outdent', 'indent'],['insertHTML']], 
        events: {'initialized': function () { editor.edit.off();}}
    });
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
// gibt Template eines Text als html string zurück
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getTemplateText(data) {
   let sprachen = data.languages;
   let styles = data.css;
   let types = data.secttypes;
   let htmlform =   "<form id=\"textform___cnttxt__\" class=\"textform\" method=\"POST\" data-textcnt=\"__cnttxt__\"> " +
                        "<div class=\"accheader\">" +
                            "<span class=\"accheader_arrow\"></span>" +
                            "<div class=\"accheader_content\">" +
                                "<span class=\"accheader_gri_id\">__collsectid__</span>" +
                                "<span class=\"accheader_gri_counter\" id=\"accheadercounter___cnttxt__\">__counter__</span>" +
                                "<span class=\"accheader_gri_spras\" id=\"accheaderspras___cnttxt__\"></span>" +
                                "<span class=\"accheader_gri_desc\" id=\"accheaderdesc___cnttxt__\"></span>" +
                            "</div>" +
                        "</div>" +    
                        "<div class=\"text_image_frame\" id=\"text_image_frame___cnttxt__\" data-mode=\"create\" data-collsectionid=\"__collsectid__\" data-spras=\"__spras__\" data-counter=\"__counter__\" data-db=\"0\">" +
                            "<div class=\"gri_textbuttons textbuttonframe___cnttxt__\">" +
                                "<span>" +
                                    "<button type=\"button\" class=\"savebutton textbutton\" name=\"save_text___cnttxt__\" onclick=\"updatesectiontext('textform___cnttxt__','__cnttxt__')\" disabled>" +
                                        "<img  src=\"/assets/images/diskette_1.svg\" width=\"48px\" height=\"48px\">" +
                                    "</button>" +
                                "</span>" +
                                "<span>" +
                                    "<button type=\"button\" class=\"cancelbutton textbutton\" name=\"cancel_text___cnttxt__\" onclick=\"restoretextfields(__cnttxt__)\" disabled>" +
                                        "<img class=\"textbuttons\" name=\"cancel_text___cnttxt__\" src=\"/assets/images/cancel_button_1.svg\" width=\"48px\" height=\"48px\">" +
                                    "</button>" +
                                "</span>" + 
                                "<span>" +
                                    "<button type=\"button\" class=\"copybutton textbutton\" name=\"copy_text___cnttxt__\" onclick=\"copytext(__cnttxt__)\" disabled>" +
                                        "<img  src=\"/assets/images/copysheet1.svg\" width=\"48px\" height=\"48px\">" +
                                    "</button>" +
                                "</span>" + 
                                "<span>" +
                                    "<button type=\"button\" class=\"updatebutton textbutton\" name=\"update_text___cnttxt__\" onclick=\"maketextfieldseditable(__cnttxt__)\" >" +
                                        "<img src=\"/assets/images/bleistift_2.svg\" width=\"48px\" height=\"48px\">" +
                                    "</button>" +
                                "</span>" + 
                                "<span>" +
                                    "<button type=\"button\" class=\"deletebutton textbutton\" name=\"delete_text___cnttxt__\" onclick=\"deletesectiontext(__collsectid__,__cnttxt__)\">" +
                                        "<img class=\"textbuttons\" name=\"delete_text___cnttxt__\" src=\"/assets/images/muelleimer.svg\" width=\"48px\" height=\"48px\">" +
                                    "</button>" +
                                "</span>" + 
                            "</div>" +
                            "<div class=\"gri_sectid\">" +
                                "<label for=\"sectid\">Section Id: </label>" +
                                "<input name=\"sectid\" id=\"sectid___cnttxt__\" type=\"text\" value=\"__collsectid__\" class=\"keyfieldid\" readonly required>" +
                            "</div>" +
                            "<div class=\"gri_counter\">" +
                                "<label for=\"sectcounter\">Counter: </label>" +
                                "<input name=\"sectcounter\" id=\"sectcounter___cnttxt__\" class=\"keyfield\" type=\"text\" value=\"__counter__\" readonly required>" +
                            "</div>" +
                            "<div class=\"gri_sprasid\">" +
                                "<label for=\"textspras\">Language Id: </label>" +
                                "<select name=\"textspras\" id=\"textspras___cnttxt__\" class=\"keyfield\" value=\"\" disabled required>" +
                                    "<option value=\"0\">Sprache:</option>";
                                    sprachen.forEach(function(sellang) { 
                                        htmlform = htmlform + "<option value=\"" + sellang.id + "\">" + sellang.spras + "</option>";  
                                    });
        htmlform +=               "</select>" +
                            "</div>" +
                            "<div class=\"gri_secttexttype\">" +
                                "<label for=\"secttexttype\">Sec-Text-Type: </label>" +
                                "<select name=\"secttexttype\" id=\"secttexttype___cnttxt__\" class=\"editable\" disabled>" +
                                    "<option value=\"0\">Sec-Text-Type:</option>";
                                    types.forEach(function(selsecttexttype) { 
                                        htmlform = htmlform + "<option value=\"" + selsecttexttype.id + "\">" + selsecttexttype.type + "</option>";  
                                    });
        htmlform +=               "</select>" +
                            "</div>" +
                            "<div class=\"gri_textheader\">" +
                                "<label for=\"sectheader\">Section Header: </label>" +
                                "<input name=\"sectheader\" id=\"sectheader___cnttxt__\" class=\"editable\" type=\"text\" value=\"__header__\" readonly>" +
                            "</div>" +
                            "<div class=\"gri_textlinktext\">" +
                                "<label for=\"sectlinktext\">Section Linktext: </label>" +
                                "<input name=\"sectlinktext\" id=\"sectlinktext___cnttxt__\" class=\"editable\" type=\"text\" value=\"__linktext__\" readonly>" +
                            "</div>" +
                            "<div class=\"gri_textlink\">" +
                                "<label for=\"sectlink\">Section Link: </label>" +
                                "<input name=\"sectlink\" id=\"sectlink___cnttxt__\" class=\"editable\" type=\"text\" value=\"__link__\" readonly>" +
                            "</div>" +
                            "<div class=\"gri_menutext\">" +
                                "<label for=\"sectmenutext\">Section Menütext: </label>" +
                                "<input name=\"sectmenutext\" id=\"sectmenutext___cnttxt__\" class=\"editable\" type=\"text\" value=\"__menutext__\" readonly>" +
                            "</div>" +
                            "<div class=\"gri_textimg\">" +
                                "<label for=\"textimg\">Text Image: </label>" +
                                "<input name=\"textimg\" id=\"textimg___cnttxt__\" class=\"editable\" type=\"text\" value=\"__image__\" readonly>" +
                            "</div>" +
                            "<div class=\"gri_textimgtext\">" +
                                "<label for=\"textimgtext\">Text Image Text: </label>" +
                                "<input name=\"textimgtext\" id=\"textimgtext___cnttxt__\" class=\"editable\" type=\"text\" value=\"__imagetext__\" readonly>" +
                            "</div>" +
                            "<div class=\"gri_textimgtextcss\">" +
                                "<label for=\"textimgtextcss\">CSS Text Image Text: </label>" +
                                "<input name=\"textimgtextcss\" id=\"textimgtextcss___cnttxt__\" class=\"editable\" type=\"text\" value=\"__imagetextcss__\" readonly>" +
                            "</div>" +
                            "<div class=\"gri_textimgpos\">" +
                                "<label for=\"imagepositiontext\">Position Text Image: </label>" +
                                "<input name=\"imagepositiontext\" id=\"imagepositiontext___cnttxt__\" class=\"editable\" type=\"text\" value=\"__imagepositiontext__\" readonly>" +
                            "</div>" +
                            "<div class=\"gri_textstyle\">" +
                                "<label for=\"sectstyle\">Section CSS-Klasse: </label>" +
                                "<select name=\"sectstyle\" id=\"sectstyle___cnttxt__\" class=\"editable\" disabled>" +
                                    "<option value=\"\">CSS-Class:</option>";
                                    styles.forEach(function(selcss) {
                                        htmlform = htmlform + "<option value=\"" + selcss.id +"\" >" + selcss.class + "</option>";  
                                    }); 
    htmlform +=               "</select>" +
                            "</div>" +
                            "<div class=\"gri_textwidth\">" +
                                "<label for=\"sectwidth\">Breite: </label>" +
                                "<input name=\"sectwidth\" id=\"sectwidth___cnttxt__\" class=\"editable\" type=\"text\" value=\"__width__\" readonly>" +
                            "</div>" +
                            "<div class=\"gri_textheight\">" +
                                "<label for=\"sectheight\">Höhe: </label>" +
                                "<input name=\"sectheight\" id=\"sectheight___cnttxt__\" class=\"editable\" type=\"text\" value=\"__height__\" readonly>" +
                            "</div>" +
                            "<div class=\"gri_text\">" +
                                "<label for=\"secttext\">Section Text: </label>" +
                                "<textarea name=\"secttext\" id=\"secttext___cnttxt__\" class=\"editable editor\" readonly>__text__</textarea>" +
                            "</div>" +
                        "</div>" +
                    "</form>"
    return htmlform;
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// bearbeitet Template Text und ersetzt Variable etc.
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function replacetemplatehtml(template,values) {
    const re = /__cnttxt__/gi;
    newstr = template.replace(re, values.newtxtcnt);
    const re22 = /__collsectid__/gi;
    newstr = newstr.replace(re22,values.collsectid);
    const re1 = /__counter__/gi;
    newstr = newstr.replace(re1, values.gruppe);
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

    return newstr;
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt den Wert eines Select Feldes
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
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
    let forms = document.querySelectorAll(".textform");
    for ( let form of forms) {
        let cnttxt = form.getAttribute("data-textcnt");
        document.getElementById("sectcounter_"+cnttxt).addEventListener("change", function() {setAccHeaderDesc(cnttxt)});
        document.getElementById("textspras_"+cnttxt).addEventListener("change", function() {setAccHeaderTextSpras(this,cnttxt)});
        document.getElementById("sectmenutext_"+cnttxt).addEventListener("change", function() {setAccHeaderDesc(cnttxt)});
        document.getElementById("textimgtext_"+cnttxt).addEventListener("change", function() {setAccHeaderDesc(cnttxt)});
        document.getElementById("sectheader_"+cnttxt).addEventListener("change", function() {setAccHeaderDesc(cnttxt)});
        document.getElementById("secttext_"+cnttxt).addEventListener("change", function() {setAccHeaderDesc(cnttxt)});
        document.getElementById("searchbutton_"+cnttxt).addEventListener("change", function() {changeImage(this,cnttxt)});
    }
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Hängt an bestimmete Felder ein Änderungsevent bei einem Text
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function addEvent(cnttxt){ 
    document.getElementById("sectcounter_"+cnttxt).addEventListener("change", function() {setAccHeaderDesc(cnttxt)});
    document.getElementById("textspras_"+cnttxt).addEventListener("change", function() {setAccHeaderTextSpras(this,cnttxt)});
    document.getElementById("sectmenutext_"+cnttxt).addEventListener("change", function() {setAccHeaderDesc(cnttxt)});
    document.getElementById("textimgtext_"+cnttxt).addEventListener("change", function() {setAccHeaderDesc(cnttxt)});
    document.getElementById("sectheader_"+cnttxt).addEventListener("change", function() {setAccHeaderDesc(cnttxt)});
    document.getElementById("secttext_"+cnttxt).addEventListener("change", function() {setAccHeaderDesc(cnttxt)});
    document.getElementById("searchbutton_"+cnttxt).addEventListener("change", function() {changeImage(this,cnttxt)});
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// füllt die Felder im ACC-Header
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setAccHeaderDesc( cnttxt ) {
    let replacelement = document.getElementById("accheaderdesc_"+cnttxt);
    let replacecounter = document.getElementById("accheadercounter_"+cnttxt);
    let menutxt = document.getElementById("sectmenutext_"+cnttxt);
    let textimgtext = document.getElementById("textimgtext_"+cnttxt);
    let sectheader = document.getElementById("sectheader_"+cnttxt);
    let secttext = document.getElementById("secttext_"+cnttxt);
    let sectcounter = document.getElementById("sectcounter_"+cnttxt);
    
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
    if (sectcounter.value !== '') {
        replacecounter.innerHTML = sectcounter.value;
        return; 
    }
    // wenn nichts belegt ist, alles auf null
    if (secttext.value === '' && sectheader.value === '' && textimgtext.value === '' && menutxt.value === '') {
        replacelement.innerHTML = '';
    }
    if (sectcounter.value === '') {
        replacecounter.innerHTML = '';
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
        case (code === 4):
            anzeigenklasse = 'yellow';
            break;    
        case (code > 0):
            anzeigenklasse = 'red';
            break;
    }
    let messagestring = '<span class="'+anzeigenklasse+'">Code: '+code+'/Error: '+error+'/Message: '+message+'</span>';
    anzeigeelement.innerHTML = messagestring;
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