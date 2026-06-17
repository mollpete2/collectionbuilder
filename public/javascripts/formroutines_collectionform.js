////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// search Images from file manager
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function changeCSSFile(input) {
    let reader;
    let box = document.getElementById("filecss");
    let text = '';

    reader = new FileReader();
    reader.onload = function(e) {
        text = input.value;
        box.value = text.replace("C:\\fakepath\\","");
    }
    reader.readAsDataURL(input.files[0]);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// search Images from file manager
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function changeImageFile(input,cnt) {
    let reader;
    let box = document.getElementById("foliobackgroundimage_"+cnt);
    let text = '';

    reader = new FileReader();
    reader.onload = function(e) {
        text = input.value;
        box.value = text.replace("C:\\fakepath\\","");
    }
    reader.readAsDataURL(input.files[0]);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt buttons aktiv/inaktiv
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setButtonAddTitle() {
    let rc = [];
    rc['rccode'] = 0;
    let seekframe = document.querySelector('.collection_frame');
    // data-db lesen, nur bei 1 darf copy aktiv werden
    let mode = seekframe.getAttribute('data-mode');
    let buttons = seekframe.getElementsByClassName('createtextbutton');
    // Buttons disablen= updatebutton + deletebutton / enablen = savebutton + cancelbutton
    if (!buttons) {
        rc['rccode'] = 8;
        rc['message'] = 'Add Title Button nicht gefunden in collection_frame';
        return rc;
    }
    if (mode === 'create') {
        for (let button of buttons) {
            if ( button.classList.contains("createtextbutton"))
            {
                button.disabled = true;
            } 
        } 
    } else {
        for (let button of buttons) {
            // copy button false nur wenn storetodb = 1 ist
            if (button.classList.contains("createtextbutton"))
            {
                
                button.disabled = false;
            }
        } 
    }

    return rc;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt buttons aktiv/inaktiv
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function changeMode(mode) {
    let rc = [];
    rc['rccode'] = 0;
    let seekframe = document.querySelector('.collection_frame');
    // data-db lesen, nur bei 1 darf copy aktiv werden
    seekframe.setAttribute('data-mode',mode);

    return rc;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt buttons aktiv/inaktiv
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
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
                button.classList.contains("createtextbutton")                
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
                button.classList.contains("deletebutton") || 
                button.classList.contains("copybutton") ||
                button.classList.contains("createtextbutton"))
            {
                if (button.classList.contains("copybutton") && storetodb !== 1){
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
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// // switched Felder von editable auf readonly und umgekehrt
// ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// function switchFields(mode,seekframe) {
//     let frame = document.querySelector(seekframe);
//     let itemstochange = frame.getElementsByClassName('editable');
//     if (mode === 'enable') {
//         for (let item of itemstochange) {
//             // Unterscheidung nach select=disabled und input=readonly
//             if (item.tagName === 'INPUT'){  
//                 item.removeAttribute("readonly");
//             }
//             if (item.tagName === 'SELECT') {
//                 item.removeAttribute("disabled");
//             }
//             if (item.classList.contains("search-button")) {
//                 item.removeAttribute("disabled");  
//             }
//         }
//     }
//     if (mode === 'disable') {
//         for (let item of itemstochange) {
//             // Unterscheidung nach select=disabled und input=readonly
//             if (item.tagName === 'INPUT'){  
//             item.readOnly = true;
//             }
//             if (item.tagName === 'SELECT') {
//             item.disabled = true;
//             }
//             if (item.classList.contains("search-button")) {
//                 item.disabled = true;  
//             }
//         }
//     }  
// }
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// switched KeyFelder von editable auf readonly und umgekehrt
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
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
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// resetet ein form
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function resetForm(formid) {
    let searchform = document.getElementById(formid);
    if (searchform){
        searchform.reset();
    }
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// mach Felder eingabebereit und setzt Buttons
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function makecollectionfieldseditable() {
    let frame = ".collection_frame";
    // Felder enablen
    switchFields('enable',frame);
    let rc = setButtons(frame,'collectionbutton','update');
 }
 ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
 // setzt alten Inhalt wieder ein, entfernt Eingabebereitschaft, enabled und disabled buttons
 ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function restorecollectionfields() {
    if (confirm("Änderungen wirklich verwerfen?") === false) {
        return false;
    } 
    let frame = ".collection_frame";
    // Feldinhalte restoren
    resetForm("form_collection");
    // Felder mit class = editable readonly setzen
    switchFields('disable',frame);
    let rc = setButtons(frame,'collectionbutton','restore');
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sichert Collection section auf DB per fetch()
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updatecollection(id,mode) {

    let url = '/updatecollection/'+id+'/'+mode;
    let frame = ".collection_frame";
    // form einlesen
    let searchform = document.getElementById("form_collection");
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

    let erg = await postRequest(request);
    if (erg.rc === 0 && mode === 'create'){
        changeMode('update');
    }
    populateMultiMessages(erg.messages);
    console.log(erg);// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
    let rc = setButtons(frame,'collectionbutton','restore');
    switchFields('disable',frame);
    
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// mach Felder eingabebereit und setzt Buttons
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function maketitlefieldseditable(titlenr) {
    //mode update oder create ermitteln
    let mode = document.querySelector('#title_frame_'+ titlenr).getAttribute("data-mode");
   // Felder mit class = editable readonly entfernen
   let frame = "#title_frame_"+titlenr;
   switchFields('enable',frame);
   // Buttons disablen= updatebutton + deletebutton / enablen = savebutton + cancelbutton
   let rc = setButtons(frame,'titlebutton','update');
   // bei mode create key Felder editable stellen
   if (mode === 'create') {
    switchKeyFields('enable',frame);
   }
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//macht Keyfields editable
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function makeTitleKeyFieldsEditable(titlenr) {
    // Felder mit class = keyfield readonly entfernen
    let frame = "#title_frame_"+titlenr;
    switchKeyFields('enable',frame);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt alten Inhalt wieder ein, entfernt Eingabebereitschaft, enabled und disabled buttons
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function restoretitlefields(titlenr) {
   if (confirm("Änderungen wirklich verwerfen?") === false) {
      return false;
   } 
   //TODO: mode update oder create ermitteln
   let mode = document.querySelector('#title_frame_'+ titlenr).getAttribute("data-mode");
   // Form holen
   let searchstring = "titleform_" + titlenr;
   // Feldinhalte restoren
   resetForm(searchstring);
   // Felder mit class = editable readonly setzen
   let frame = "#title_frame_"+titlenr;
   switchFields('disable',frame);
   if (mode === 'create'){
    switchKeyFields('disable',frame);
   }
   // Buttons enablen= updatebutton + deletebutton / disablen = savebutton + cancelbutton
   let rc = setButtons(frame,'titlebutton','restore');
   // ACC Header wiederherstellen
   setAccHeaderDesc( titlenr );
   setAccHeaderSpras(document.getElementById("titlespras_"+titlenr), titlenr );
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt Daten aus Formular
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getTitleFormData(titlenr){
    // Return Array aufsetzen
    let rc = [];
    rc['code'] = 8;
    // Form ermitteln
    let frame = "titleform_" + titlenr;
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
async function updatetitle(form,titlenr,spras) {
    let url = '';
    let mode = document.querySelector('#title_frame_'+ titlenr).getAttribute("data-mode");
    switch (mode) {
        case 'create':
            url = '/createtitle';
            break;
        case 'update':
            url = '/updatetitle';
            break;
        default:
            return alert('Kein Mode beim Sichern Button ermittelbar');
    }
    // Form ermitteln
    let frame = "#titleform_" + titlenr;
    let titleframe = "#title_frame_" + titlenr;
    // form einlesen
    let searchform = document.getElementById(form);
    if (!searchform) {
        return alert('Form nicht gefunden');
    }
    let data = new FormData(searchform);
    data.append('spras',spras);
    //upload(data) per fetchAPI;
    let request = new Request(url, {
        method: 'POST',
        body: data,
        headers: {"Accept": "application/json"}
    });

    let erg = await postRequest(request);
    console.log(erg);// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
    switchFields('disable',frame);
    if (mode === 'create') {
        switchKeyFields('disable',frame);
    }    
    //mode auf update ändern, wenn erfolgreich verbucht
    if (erg.rc === 0) {
        let zielitem = document.querySelector('#title_frame_'+titlenr);
        zielitem.setAttribute("data-mode","update");
        zielitem.setAttribute("data-spras",data.get('titlespras'));
        zielitem.setAttribute("data-db",1);
        let rc = setButtons(titleframe,'titlebutton','restore');
    } 
    populateMultiMessages(erg.messages);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht title auf DB per fetch()
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deletetitle(cnttitle) {
    
    const url = '/deletetitle';
    let frame = document.getElementById("titleform_" + cnttitle);
    let spras = document.getElementById("title_frame_" + cnttitle).getAttribute("data-spras");
    let db = document.getElementById("title_frame_" + cnttitle).getAttribute("data-db");
    db = db * 1;
    if (db === 1){
        if (confirm("Titel wirklich von der Datenbank löschen?") === false) {
            return false;
        }
        let id = document.getElementById("collectionid_" + cnttitle).value;
        let spras = document.getElementById("titlespras_" + cnttitle).value;
        let data = {collectionid: id,spras: spras};
        //delete(data) per fetchAPI;
        let request = new Request(url, {
            method: 'POST',
            headers: {"Content-Type": "application/x-www-form-urlencoded",
                    "Content-Type": "application/json"
                    },
            body: JSON.stringify(data)
        });

        let erg = await postRequest(request);
        console.log(erg);// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
        if (erg.rc === 0) { 
            //Text Form aus DOM entfernen 
            removeTitleFromDom(frame);
        }; 
        populateMultiMessages(erg.messages);
    } else {
        if (confirm("Formular wirklich aus dem DOM entfernen?") === false) {
            return false;
        }
        //Text Form aus DOM entfernen 
        removeTitleFromDom(frame);
    }   
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht Collections mit allen Titeln
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteCollection(id) {
    if (confirm("Collection wirklich mit allen Titeln und Sections von der Datenbank löschen?") === false) {
        return false;
    }
    const url = '/deletecollection/'+id;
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
    let erg = await postRequest(request);
    console.log(erg);// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
    if (erg.rc === 0) { 
        //Collection Section aus Liste entfernen 
        removeListItemFromDom(frame);
    }
    if (erg.messages) {
        populateMultiMessages(erg.messages);
    }

}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sendet fetch() Request 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function postRequest(request) {
    const response = await fetch(request);
    const result = await response.json();
    return result;
} 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// entfernt Eintrag aus DOM
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function removeListItemFromDom(listitem){
    document.getElementById("list_content").removeChild(listitem);
};
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// copy group item
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function copytitle(titlenr) {
    // Form lesen 
    let rc = getTitleFormData(titlenr);
    if (rc['code'] !== 0) {
        return alert(rc['message']);
    }
    let formdata = rc['data'];
    // bisherige Anzahl Texte leseen
    let newtitlecnt = newTitleCounter();
    // Sprache wird derzeit für Titles benötigt
    const url = '/seloptscollections/2';
    let selopts = fetch(url)
        .then((resp) => resp.json())
        .then(function(data) {           
            // HTML holen und aufbereiten +  + class="group_frame"=Eltern HTML als Child 
            let templatetitlehtml = getTemplateTitle(data);
            // Textzähler im Kopf data-cnttxt im group_frame updaten
            setDataCnttitle(newtitlecnt);
            // Formdaten einsetzen
            let copiedtitlehtml = insertFormData(templatetitlehtml,formdata,newtitlecnt);
            // HTML einfügen 
            let div = document.getElementById( 'groupframe' );
            div.insertAdjacentHTML( 'afterbegin', copiedtitlehtml );
            // Accordion neu aufbauen und neues Element auffahren
            $( "#groupframe" ). accordion("refresh").accordion( "option", "active", 0 );
            // Änderungsevent an bestimmte Felder hängen
            addEvent(newtitlecnt);
        })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// insert Formdata von Kopie in new Text
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function insertFormData(html,formdata,titlenr) {
    let fields = getFormDataToArray(formdata);
    const re = /__cnttitle__/gi;
    newstr = html.replace(re, titlenr);
    const re1 = /__spras__/gi;
    newstr = newstr.replace(re1, fields['spras']);
    const re2 = /__title__/gi;
    newstr = newstr.replace(re2, fields['title']);
    const re3 = /__collid__/gi;
    newstr = newstr.replace(re3,fields['collectionid']);
    const re4 = /__foliobackgroundimage__/gi;
    newstr = newstr.replace(re4,fields['foliobackgroundimage']);
    const re5 = /__imgcss__/gi;
    newstr = newstr.replace(re5,fields['imgcss']);
    
    return newstr;
}  
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt die Felddaten des Form in ein Array
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getFormDataToArray(formdata) {
    let fields = [];
    fields['collectionid'] = formdata.get('collectionid');  
    fields['spras'] = formdata.get('titlespras');
    fields['title'] = formdata.get('title'); 
    fields['backgroundimage'] = formdata.get('backgroundimage'); 
    fields['imgcss'] = formdata.get('imgcss'); 
    return fields; 
}  
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// fügt einen neuen Title hinzu
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function createNewGroupItem(collid) {
    // bisherige Anzahl Texte leseen
    let newtitlecnt = newTitleCounter();
    // Sprache wird nur für Quotes = immer englisch = 1 benötigt
    const url = '/seloptscollections/1';
    let selopts = fetch(url)
        .then((resp) => resp.json())
        .then(function(data) {           
            // HTML holen und aufbereiten +  + class="group_frame"=Eltern HTML als Child 
            let templatetitlehtml = getTemplateTitle(data);
            // Textzähler im Kopf data-cnttxt im group_frame updaten
            setDataCnttitle(newtitlecnt);
            // HTML aufbereiten
            let newtitlehtml = replacetemplatehtml(templatetitlehtml,newtitlecnt,collid);
            // HTML einfügen 
            let div = document.getElementById( 'groupframe' );
            div.insertAdjacentHTML( 'afterbegin', newtitlehtml );
            // Accordion neu aufbauen und neues Element auffahren
            $( "#groupframe" ). accordion("refresh");
            var widget = $( ".selector" ).accordion( "widget" );
            $("#groupframe").accordion( "option", "active", 0 );
            // Änderungsevent an bestimmte Felder hängen
            addEvent(newtitlecnt);
        })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Textzähler holen und um eins erhöhen
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function newTitleCounter() {
    // bisherige Anzahl Texte leseen
    let titlecnt = document.querySelector(".group_frame").getAttribute("data-cnttitle");
    if (titlecnt) {
        // Umwandlung in Zahl
        titlecnt = titlecnt * 1;
    }
    // TextframeNr erhöhen
    let newtitlecnt = titlecnt + 1;
    return newtitlecnt;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// entfernt gelöschten Text aus dem DOM
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function removeTitleFromDom(title) {
    document.getElementById("groupframe").removeChild(title);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt den richtigen Wert in <div class="group_frame" data-cnttxt="<%- cnttxt %>">
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setDataCnttitle(cnttitle) {
   let cnt = cnttitle;
   if (cnt === NaN){
    cnt = 0;
   } 
   let dataholder = document.querySelector(".group_frame");
   dataholder.setAttribute("data-cnttitle",cnt); 
}

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// gibt Template eines Text als html string zurück
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getTemplateTitle(data) {
    let sprachen = data.languages;
    let htmlform =  "<form id=\"titleform___cnttitle__\" class=\"titleform\" method=\"POST\" data-titlecnt=\"__cnttitle__\">" +
                        "<div class=\"accheader\">" +
                            "<span class=\"accheader_arrow\"></span>" +
                            "<div class=\"accheader_content\">" +
                                "<span class=\"accheader_gri_id\">__collid__</span>" +
                                "<span class=\"accheader_gri_spras\" id=\"accheaderspras___cnttitle__\"></span>" +
                                "<span class=\"accheader_gri_title\" id=\"accheadertitle___cnttitle__\"></span>" +
                            "</div>" +
                        "</div>" +    
                        "<div class=\"title_frame\" id=\"title_frame___cnttitle__\" data-mode=\"create\" data-collectionid=\"__collid__\" data-spras=\"\" data-db=\"0\">" +    
                            "<div class=\"gri_titlebuttons titlebuttonframe___cnttitle__\">" +
                                "<span>" +
                                    "<button type=\"button\" class=\"savebutton titlebutton\" name=\"save_title___cnttitle__\" onclick=\"updatetitle('titleform___cnttitle__','__cnttitle__')\" disabled>" +
                                        "<img  class=\"titlebuttons\" src=\"/assets/images/diskette_1.svg\" width=\"48px\" height=\"48px\">" + 
                                    "</button>" +
                                "</span>" + 
                                "<span>" +
                                    "<button type=\"button\" class=\"cancelbutton titlebutton\" name=\"cancel_title___cnttitle__\" onclick=\"restoretitlefields(__cnttitle__)\" disabled>" +
                                        "<img class=\"titlebuttons\" name=\"cancel_title___cnttitle__\" src=\"/assets/images/cancel_button_1.svg\" width=\"48px\" height=\"48px\">" +
                                    "</button>" +
                                "</span>" + 
                                "<span>" +
                                    "<button type=\"button\" class=\"copybutton titlebutton\" name=\"copy_title___cnttitle__\" onclick=\"copytitle(__cnttitle__)\">" +
                                        "<img  src=\"/assets/images/copysheet1.svg\" width=\"48px\" height=\"48px\">" +
                                    "</button>" +
                                "</span>" + 
                                "<span>" +
                                    "<button type=\"button\" class=\"updatebutton titlebutton\" name=\"update_title___cnttitle__\" onclick=\"maketitlefieldseditable(__cnttitle__)\" >" +
                                        "<img src=\"/assets/images/bleistift_2.svg\" width=\"48px\" height=\"48px\">" +
                                    "</button>" +
                                "</span>" + 
                                "<span>" +
                                    "<button type=\"button\" class=\"deletebutton titlebutton\" name=\"delete_title___cnttitle__\" onclick=\"deletetitle(__cnttitle__)\">" +
                                        "<img class=\"titlebuttons\" name=\"delete_title___cnttitle__\" src=\"/assets/images/muelleimer.svg\" width=\"48px\" height=\"48px\">" +
                                    "</button>" +
                                "</span>" + 
                            "</div>" +
                            "<div class=\"gri_collectionid\">" +
                                "<label for=\"collectionid\">Collection Id: </label>" +
                                "<input name=\"collectionid\" id=\"collectionid___cnttitle__\" type=\"text\" value=\"__collid__\" class=\"keyfieldid\" readonly>" +
                            "</div>" +
                            "<div class=\"gri_sprasid\">" +
                                "<label for=\"titlespras\">Language Id: </label>" + 
                                "<select name=\"titlespras\" id=\"titlespras___cnttitle__\" class=\"keyfield\" value=\"\" disabled>" +
                                    "<option value=\"0\">Sprache:</option>";
                                        sprachen.forEach(function(sellang) { 
                                            htmlform = htmlform + "<option value=\"" + sellang.id + "\">" + sellang.spras + "</option>";  
                                        });
        htmlform +=             "</select>" +
                            "</div>" +
                            "<div class=\"gri_title\">" +
                                "<label for=\"title\">Titel: </label>" +
                                "<input name=\"title\" id=\"title___cnttitle__\" class=\"editable\" type=\"text\" value=\"\" readonly>" +
                            "</div>" +
                            "<div class=\"gri_foliobackgroundimage\">" +
                                "<label for=\"foliobackgroundimage\">Folio Background Image: </label>" +
                                "<div class=\"search-container\">" +
                                    "<input name=\"foliobackgroundimage\" id=\"foliobackgroundimage___cnttitle__\" class=\"editable search-box\" placeholder=\"Search For a Image..\" type=\"text\" value=\"\" readonly><span></span>" +
                                    "<input type=\"file\" class=\"search-button textbutton editable\" id=\"searchbutton___cnttitle__\" disabled>" +
                                "</div>" +
                            "</div>" +
                            "<div class=\"gri_imgcss\">" +
                                "<label for=\"imgcss\">Image CSS: </label>" +
                                "<input name=\"imgcss\" id=\"imgcss___cnttitle__\" class=\"editable\" type=\"text\" value=\"\" readonly>" +
                            "</div>" +
                        "</div>" + 
                    "</form>";
    return htmlform;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// bearbeitet Template Text und ersetzt Variable etc.
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function replacetemplatehtml(template,titlenr,collectionid) {
    const re = /__cnttitle__/gi;
    newstr = template.replace(re, titlenr);
    const re22 = /__collid__/gi;
    newstr = newstr.replace(re22,collectionid);
    // TODO: restlichen Platzhalter entfernen
    return newstr;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Hängt an bestimmete Felder ein Änderungsevent bei allen Titeln
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function addEventsAfterDocumentLoad() {
    document.getElementById("searchbuttoncssfile").addEventListener("change", function() {changeCSSFile(this)});
    let forms = document.querySelectorAll(".titleform");
    for ( let form of forms) {
        let cnttitle = form.getAttribute("data-titlecnt");
        document.getElementById("titlespras_"+cnttitle).addEventListener("change", function() {setAccHeaderSpras(this,cnttitle)});
        document.getElementById("title_"+cnttitle).addEventListener("change", function() {setAccHeaderDesc(cnttitle)});
        document.getElementById("searchbutton_"+cnttitle).addEventListener("change", function() {changeImageFile(this,cnttitle)});
        setAccHeaderDesc( cnttitle );
        resetForm("titleform_" + cnttitle);
    }
} 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Hängt an bestimmete Felder ein Änderungsevent bei einem Text
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function addEvent(cnttitle){ 
    document.getElementById("titlespras_"+cnttitle).addEventListener("change", function() {setAccHeaderSpras(this,cnttitle)});
    document.getElementById("title_"+cnttitle).addEventListener("change", function() {setAccHeaderDesc(cnttitle)});
    document.getElementById("searchbutton_"+cnttitle).addEventListener("change", function() {changeImageFile(this,cnttitle)});
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// füllt die Felder im ACC-Header
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setAccHeaderDesc( cnttitle ) {
    let replacetitle = document.getElementById("accheadertitle_"+cnttitle);
    let title = document.getElementById("title_"+cnttitle);
    if (title.value !== '') {
        replacetitle.innerHTML = title.value.replace(/(<([^>]+)>)/ig, '') + "...";
        return;
    }
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// füllt Sprachenfeld im ACC-Header
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setAccHeaderSpras(selObj, cnttitle ) {
  // gesetzten Wert ermitteln
  let idx = selObj.selectedIndex; 
  // get the value of the selected option 
  let which = selObj.options[idx].innerHTML; 
  // wo soll der Wert hingeschrieben werden
  let replacespras = document.getElementById("accheaderspras_"+cnttitle);
  // Wenn Wert nicht 0, dann schreiben
  if (idx !== 0) {
    replacespras.innerHTML = which;
    return;
  }
  if (idx === 0) {
    replacespras.innerHTML = '';
  }
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// insertet einen Eintrag in Collections_Sections
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function insertCollectionTitleonDB(datapopup) {
    let url = null;
    const formData = new FormData();
    datapopup.forEach(function(field){
        if (field.name === 'route'){
            url = '/'+field.wert;
        } else {
            formData.append(field.name,field.wert);
        }
    })
    
    // insert(data) per fetchAPI;
    let request = new Request(url, {
        method: 'POST',
        body: formData,
        headers: {"Accept": "application/json"}
    });
    // request senden
    let result = await sendRequestToServer(request);
    let rc = result.rc;
    let messages = result.messages;
    populateMultiMessages(messages);
    // evtl noch Zeitschleife vorher laufen 
    setTimeout(() => {
        location.reload(); 
    }, 2000);
}
