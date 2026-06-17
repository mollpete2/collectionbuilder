
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Hängt an bestimmete Felder ein Änderungsevent bei allen Texten
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function addTextEventsAfterDocumentLoad() {
    dialog = document.querySelector("dialog");
    let forms = document.querySelectorAll(".textform");
    for ( let form of forms) {
        let cntsecttxt = form.getAttribute("data-secttextcnt");
        let cnttxt = form.getAttribute("data-textcnt");
        document.getElementById("sequence_"+cntsecttxt + '_' +cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cntsecttxt,cnttxt)});
        document.getElementById("spras_"+cntsecttxt + '_' +cnttxt).addEventListener("change", function() {setTextAccHeaderSpras(this,cntsecttxt,cnttxt)});
        document.getElementById("type_"+cntsecttxt + '_' +cnttxt).addEventListener("change", function() {setTextAccHeaderType(this,cntsecttxt,cnttxt)});
        document.getElementById("menutext_"+cntsecttxt + '_' +cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cntsecttxt,cnttxt)});
        document.getElementById("imagetext_"+cntsecttxt + '_' +cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cntsecttxt,cnttxt)});
        document.getElementById("header_"+cntsecttxt + '_' +cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cntsecttxt,cnttxt)});
        document.getElementById("text_"+cntsecttxt + '_' +cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cntsecttxt,cnttxt)});
        document.getElementById("searchbutton_"+cntsecttxt + '_' +cnttxt).addEventListener("change", function() {changeTextImage(this,cntsecttxt,cnttxt)});
    }
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Hängt an bestimmete Felder ein Änderungsevent bei einem Text nach Neuanlage Text
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function addTextEvent(cnttxt){
    document.getElementById("sequence_"+cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cnttxt)});
    document.getElementById("spras_"+cnttxt).addEventListener("change", function() {setTextAccHeaderSpras(this,cnttxt)});
    document.getElementById("type_"+cnttxt).addEventListener("change", function() {setTextAccHeaderType(this,cnttxt)});
    document.getElementById("menutext_"+cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cnttxt)});
    document.getElementById("imagetext_"+cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cnttxt)});
    document.getElementById("header_"+cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cnttxt)});
    document.getElementById("text_"+cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cnttxt)});
    document.getElementById("searchbutton_"+cnttxt).addEventListener("change", function() {changeTextImage(this,cnttxt)});
    addEventToNewTranslateButton(cnttxt);
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// füllt die Felder im ACC-Header
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setSectionTextAccHeader( cnttxt ) {
    let replacesectionsid = document.getElementById("accheadersectionsid_"+cnttxt);
    let valsectionsid = document.getElementById("sectionsid_"+cnttxt);
    let replacetextsid = document.getElementById("accheadertextsid_"+cnttxt);
    let valtextsid = document.getElementById("textsid_"+cnttxt);
    let replacesequence = document.getElementById("accheadersequence_"+cnttxt);
    let valsequence = document.getElementById("sequence_"+cnttxt);
    let replaceslug = document.getElementById("accheaderslug_"+cnttxt);
    let valslug = document.getElementById("slug_"+cnttxt);
    
    if (valsectionsid.value !== '') {
        replacesectionsid.innerHTML = valsectionsid.value.replace(/(<([^>]+)>)/ig, '') ;
    }
    if (valtextsid.value !== '') {
        replacetextsid.innerHTML = valtextsid.value.replace(/(<([^>]+)>)/ig, '') ;
    }
    if (valsequence.value !== '') {
        replacesequence.innerHTML = valsequence.value.replace(/(<([^>]+)>)/ig, '') ;
    }
    if (valslug.value !== '') {
        replaceslug.innerHTML = valslug.value.replace(/(<([^>]+)>)/ig, '') ;
    }

}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// füllt Sprachenfeld im ACC-Header
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// function setTextAccHeaderSpras(selObj, cnttxt ) {
//     // gesetzten Wert ermitteln
//     let idx = selObj.selectedIndex; 
//     // get the value of the selected option 
//     let which = selObj.options[idx].value; 
//     // wo soll der Wert hingeschrieben werden
//     let replacespras = document.getElementById("accheaderspras_"+cnttxt);
//     // Wenn Wert nicht 0, dann schreiben
//     if (idx !== 0) {
//         replacespras.innerHTML = which;
//         // data-spras in id=text_image_frame_cnttxt setzen
//         let zielitem = document.querySelector('#text_image_frame_'+cnttxt);
//         zielitem.setAttribute("data-spras",which);
//       return;
//     }
//     if (idx === 0) {
//       replacespras.innerHTML = '';
//     }
//   }
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// füllt Type feld im ACC-Header
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// function setTextAccHeaderType(selObj, cnttxt ) {
//     // gesetzten Wert ermitteln
//     let idx = selObj.selectedIndex; 
//     // get the value of the selected option 
//     let which = selObj.options[idx].value; 
//     // wo soll der Wert hingeschrieben werden
//     let replacetype = document.getElementById("accheadertype_"+cnttxt);
//     // Wenn Wert nicht 0, dann schreiben
//     if (idx !== 0) {
//         replacetype.innerHTML = which;
//         // data-spras in id=text_image_frame_cnttxt setzen
//         let zielitem = document.querySelector('#text_image_frame_'+cnttxt);
//         zielitem.setAttribute("data-type",which);
//       return;
//     }
//     if (idx === 0) {
//       replacetype.innerHTML = '';
//     }
//   }
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// search Images from file manager
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// function changeTextImage(input,cnttxt) {
//     let reader;
//     let box = document.getElementById("image_"+cnttxt);
//     let text = '';

//     reader = new FileReader();
//     reader.onload = function(e) {
//         text = input.value;
//         box.value = text.replace("C:\\fakepath\\","");
//     }
//     reader.readAsDataURL(input.files[0]);
// }
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt alten Inhalt wieder ein, entfernt Eingabebereitschaft, enabled und disabled buttons
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function restoresectiontextfields(textnr) {
    if (confirm("Änderungen wirklich verwerfen?") === false) {
       return false;
    } 
    //TODO: mode update oder create ermitteln
    let mode = document.querySelector('#secttextform_'+ textnr).getAttribute("data-mode");
    // Form holen
    let searchstring = "secttextform_" + textnr;
    // Feldinhalte restoren
    resetForm(searchstring); //sucht nach id mit searchstring
    // Felder mit class = editable readonly setzen
    let frame = "#secttextform_"+textnr;
    switchFields('disable',frame);
    if (mode === 'create'){
     switchKeyFields('disable',frame);
    }
    // Buttons enablen= updatebutton + deletebutton / disablen = savebutton + cancelbutton
    let rc = setSectionTextButtons(frame,'textbutton','restore');
    // ACC Header wiederherstellen
    setSectionTextAccHeader( textnr );
 }
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt alten Inhalt wieder ein, entfernt Eingabebereitschaft, enabled und disabled buttons
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function restoretextsfields(textnr) {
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
    let editor =  $('#text_'+textnr)[0]['data-froala.editor'];
    let folionoteseditor =  $('#folionotes_'+textnr)[0]['data-froala.editor'];
    turnoffeditor(editor); 
    turnoffeditor(folionoteseditor); 
    // Felder mit class = editable readonly setzen
    let frame = "#text_image_frame_"+textnr;
    switchFields('disable',frame);
    if (mode === 'create'){
     switchKeyFields('disable',frame);
    }
    // Buttons enablen= updatebutton + deletebutton / disablen = savebutton + cancelbutton
    let rc = setSectionTextButtons(frame,'textbutton','restore');
    // ACC Header wiederherstellen
    setTextAccHeaderDesc( textnr );
    setTextAccHeaderSpras(document.getElementById("spras_"+textnr), textnr );
 }
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// füllt Sprachenparameter in Assignbutton
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setTextSprasToDataAttribute(selObj, cnttxt ) {
    // gesetzten Wert ermitteln
    let idx = selObj.selectedIndex; 
    // get the value of the selected option 
    let which = selObj.options[idx].value; 
    // wo soll der Wert hingeschrieben werden
    let frame = document.querySelector("#text_image_frame_" + cnttxt);
    frame.setAttribute("data-spras",which);  
  }
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt buttons aktiv/inaktiv
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setSectionTextButtons(frame,buttonclass,action) {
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
                button.classList.contains("deletebutton") || 
                button.classList.contains("copybutton") ||
                button.classList.contains("translatebutton") ||
                button.classList.contains("assignbutton"))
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
                button.classList.contains("assignbutton"))
            {
                if (button.classList.contains("copybutton") && storetodb !== 1){
                  button.disabled = true;
                  continue; 
                }
                if (button.classList.contains("assignbutton") && storetodb !== 1){
                    button.disabled = true;
                    continue; 
                  }
                if (button.classList.contains("translatebutton") && storetodb !== 1){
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
function makesectiontextfieldseditable(textnr) {
    //mode update oder create ermitteln
    let mode = document.querySelector('#secttextform_'+ textnr).getAttribute("data-mode");
    // Felder mit class = editable readonly entfernen
    let frame = "#secttextform_"+ textnr;
    switchFields('enable',frame);
    // Buttons disablen= updatebutton + deletebutton / enablen = savebutton + cancelbutton
    let rc = setSectionTextButtons(frame,'textbutton','update');
    // bei mode create key Felder editable stellen
    if (mode === 'create') {
        switchKeyFields('enable',frame);
    }
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// mach Felder eingabebereit und setzt Buttons
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function makesectiontextfieldseditable(textnr,editors = 1) {
    let editor = {};
    let folionoteseditor = {};
    //mode update oder create ermitteln
    let mode = document.querySelector('#secttextform_'+ textnr).getAttribute("data-mode");
    
   // Felder mit class = editable readonly entfernen
   let frame = "#secttextform_"+textnr;
   switchFields('enable',frame);
   // Buttons disablen= updatebutton + deletebutton / enablen = savebutton + cancelbutton
   let rc = setSectionTextButtons(frame,'textbutton','update');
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
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sichert sectiontext auf DB per fetch()
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updatesectiontext(number) {
    let url = '';
    let form = document.getElementById('secttextform_'+number);
    let mode = form.getAttribute("data-mode");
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
    // let frame = "#textform_" + txtnr;
    // let imageframe = '#text_image_frame_' + txtnr;
    // let imgrahmen = document.querySelector(imageframe);
    // Form einlesen
    
    if (!form) {
        return alert('Form nicht gefunden');
    }
    let data = new FormData(form);
    // sectionsid hinzufügen
    // let sectionsid = imgrahmen.getAttribute("data-sectionsid");
    // data.append("sectionsid", sectionsid);
    //upload(data) per fetchAPI;
    let request = new Request(url, {
        method: 'POST',
        body: data,
        headers: {"Accept": "application/json"}
    });

    let erg = await sendRequestToServer(request);
    console.log(erg);// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
    switchFields('disable','#secttextform_'+number); // Aufruf muss 
    // let editor =  $('#text_'+txtnr)[0]['data-froala.editor'];
    // let folionoteseditor =  $('#folionotes_'+txtnr)[0]['data-froala.editor'];
    // turnoffeditor(editor); 
    // turnoffeditor(folionoteseditor); 
    if (mode === 'create') {
        switchKeyFields('disable',form);
    }    
    //mode auf update ändern, wenn erfolgreich verbucht
    if (erg.rc === 0) {
        let zielitem = document.getElementById('secttextform_'+number);
        zielitem.setAttribute("data-mode","update");
        // zielitem.setAttribute("data-spras",data.get('spras'));
        // zielitem.setAttribute("data-sequence",data.get('sequence'));
        zielitem.setAttribute("data-db",1);
        let rc = setSectionTextButtons('#secttextform_'+number,'textbutton','restore');
        setSectionTextAccHeader(number)
    } 
    populateMultiMessages(erg.messages);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sichert text auf DB per fetch()
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updatetext(form,txtnr) {
    let url = '';
    let mode = document.querySelector('#text_image_frame_'+ txtnr).getAttribute("data-mode");
    switch (mode) {
        case 'update':
            url = '/updatetext';
            break;
        default:
            return alert('Kein Mode beim Sichern Button ermittelbar');
    }
    // Form ermitteln
    let frame = "#textform_" + txtnr;
    let imageframe = '#text_image_frame_' + txtnr;
    let imgrahmen = document.querySelector(imageframe);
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

    let erg = await sendRequestToServer(request);
    console.log(erg);// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
    switchFields('disable',frame);
    let editor =  $('#text_'+txtnr)[0]['data-froala.editor'];
    let folionoteseditor =  $('#folionotes_'+txtnr)[0]['data-froala.editor'];
    turnoffeditor(editor); 
    turnoffeditor(folionoteseditor); 
    if (mode === 'create') {
        switchKeyFields('disable',frame);
    }    
    //mode auf update ändern, wenn erfolgreich verbucht
    if (erg.rc === 0) {
        let zielitem = document.querySelector('#text_image_frame_'+txtnr);
        zielitem.setAttribute("data-mode","update");
        zielitem.setAttribute("data-spras",data.get('spras'));
        zielitem.setAttribute("data-db",1);
        let rc = setSectionTextButtons(imageframe,'textbutton','restore');
    } 
    populateMultiMessages(erg.messages);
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
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// copy text
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function copysectiontext(sectionid,textid,spras,textnr) {
    // Form lesen 
    let rc = getTextFormData(textnr);
    if (rc['code'] !== 0) {
        return alert(rc['message']);
    }
    let formdata = rc['data'];
    // bisherige Anzahl Texte leseen
    let newtxtcnt = newTextCounter();
    // Sprache wird nur für Quotes = immer englisch = 1 benötigt
    const url = '/seloptsecttext/'+sectionid+'/1';
    let selopts = fetch(url)
        .then((resp) => resp.json())
        .then(function(data) {           
            // HTML holen und aufbereiten +  + class="group_frame"=Eltern HTML als Child 
            let templatetexthtml = getTemplateSectionText(data,parseInt(formdata.get('spras')),parseInt(formdata.get('type')));
            // Textzähler im Kopf data-cnttxt im group_frame updaten
            setDataCnttxt(newtxtcnt);
            // Formdaten einsetzen
            let copiedtexthtml = insertSectionTextFormData(templatetexthtml,formdata,newtxtcnt,data);
            // HTML einfügen 
            let div = document.getElementById( 'groupframe' );
            div.insertAdjacentHTML( 'afterbegin', copiedtexthtml );
            // editor in section text aktivieren
            let editor = initializeFroalaEditor(newtxtcnt);
            // Accordion neu aufbauen und neues Element auffahren
            $( "#groupframe" ). accordion("refresh").accordion( "option", "active", 0 );
            // Änderungsevent an bestimmte Felder hängen
            addTextEvent(newtxtcnt);
        })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// translate text
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function translatesectiontext(textid,spras,textnr) {
    // Form lesen 
    let rc = getTextFormData(textnr);
    if (rc['code'] !== 0) {
        return alert(rc['message']);
    }
    let datatotranslate = rc['data'];
    // POPUP Abfrage Zielsprache (Angebot muss ermittelt werden aus Gesamtsprachen - angelegte Sprachen)
    
    // bisherige Anzahl Texte lesen
    let newtxtcnt = newTextCounter();
    // Sprache wird nur für Quotes = immer englisch = 1 benötigt
    const url = '/seloptsecttext/'+collsectid+'/1';
    let selopts = fetch(url)
        .then((resp) => resp.json())
        .then(async function(data) { 
            // Formular übersetzen   
            const urltrans = '/translatesectiontext'   
            //upload(data) per fetchAPI;
            let request = new Request(urltrans, {
                method: 'POST',
                body: datatotranslate,
                headers: {"Accept": "application/json"}
            });
            // Request ausführen
            let erg = await sendRequestToServer(request);  
            
            if (erg.rc !== 8) {
                // HTML holen und aufbereiten +  + class="group_frame"=Eltern HTML als Child 
                let templatetexthtml = getTemplateSectionText(data,erg.translatedtext.spras,erg.translatedtext.secttexttype);
                // Textzähler im Kopf data-cnttxt im group_frame updaten
                setDataCnttxt(newtxtcnt);
                // Formdaten einsetzen
                let copiedtexthtml = insertSectionTextFormDataFromTranslation(templatetexthtml,erg.translatedtext,newtxtcnt);
                // spras und secttexttype Werte aus formdata einfügen

                // HTML einfügen 
                let div = document.getElementById( 'groupframe' );
                div.insertAdjacentHTML( 'afterbegin', copiedtexthtml );
                // editor in section text aktivieren
                let editor = initializeFroalaEditor(newtxtcnt);
                // Accordion neu aufbauen und neues Element auffahren
                $( "#groupframe" ). accordion("refresh").accordion( "option", "active", 0 );
                // Änderungsevent an bestimmte Felder hängen
                addEvent(newtxtcnt);
                // Event an TranslateButton hängen
                addEventToNewTranslateButton(newtxtcnt);
            } else {
                populateMultiMessages(erg.messages);
            }
               
        })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// insert Formdata in new Text
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function insertSectionTextFormData(html,formdata,txtnr,data) {
    let fields = getSectionTextFormDataToArray(formdata);
    const re = /__cnttxt__/gi;
    newstr = html.replace(re, txtnr);
    const re12 = /__id__/gi;
    newstr = newstr.replace(re12,data.hightextid.id + 1);
    const re24 = /__sequence__/gi;
    newstr = newstr.replace(re24,data.sequence);
    const re2 = /__header__/gi;
    newstr = newstr.replace(re2, fields['header']);
    const re3 = /__linktext__/gi;
    newstr = newstr.replace(re3, fields['linktext']);
    const re4 = /__link__/gi;
    newstr = newstr.replace(re4, fields['link']);
    const re5 = /__menutext__/gi;
    newstr = newstr.replace(re5, fields['menutext']);
    const re6 = /__image__/gi;
    newstr = newstr.replace(re6, fields['image']);
    const re7 = /__imagetext__/gi;
    newstr = newstr.replace(re7, fields['imagetext']);
    const re8 = /__imagepositiontext__/gi;
    newstr = newstr.replace(re8, fields['imagepositiontext']);
    const re9 = /__width__/gi;
    newstr = newstr.replace(re9, fields['width']);
    const re10 = /__height__/gi;
    newstr = newstr.replace(re10, fields['height']);
    const re11 = /__text__/gi;
    newstr = newstr.replace(re11, fields['text']);
    const re13 = /__type_style__/gi;
    newstr = newstr.replace(re13, fields['type_style']);
    const re14 = /__menutext_style__/gi;
    newstr = newstr.replace(re14, fields['menutext_style']);
    const re15 = /__header_style__/gi;
    newstr = newstr.replace(re15, fields['header_style']);
    const re16 = /__linktext_style__/gi;
    newstr = newstr.replace(re16, fields['linktext_style']);
    const re17 = /__imagetext_style__/gi;
    newstr = newstr.replace(re17, fields['imagetext_style']);
    const re18 = /__text_style__/gi;
    newstr = newstr.replace(re18, fields['text_style']);
    const re19 = /__biblecode__/gi;
    newstr = newstr.replace(re19, fields['biblecode']);
    const re20 = /__isvideo__/gi;
    newstr = newstr.replace(re20, fields['isvideo']);
    const re21 = /__ismenu__/gi;
    newstr = newstr.replace(re21, fields['ismenu']);
    const re22 = /__isfoliobackground__/gi;
    newstr = newstr.replace(re22, fields['isfoliobackground']);
    const re23 = /__folionotes__/gi;
    newstr = newstr.replace(re23, fields['folionotes']);

    return newstr;
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// insert Formdata in new Text
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function insertSectionTextFormDataFromTranslation(html,formdata,txtnr) {
    const re = /__cnttxt__/gi;
    newstr = html.replace(re, txtnr);
    const re12 = /__sectionsid__/gi;
    newstr = newstr.replace(re12,formdata.sectionsid);
    const re1 = /__sequence__/gi;
    newstr = newstr.replace(re1, formdata.sequence);
    const re2 = /__header__/gi;
    newstr = newstr.replace(re2, formdata.sectheader);
    const re3 = /__linktext__/gi;
    newstr = newstr.replace(re3, formdata.sectlinktext);
    const re4 = /__link__/gi;
    newstr = newstr.replace(re4, formdata.sectlink);
    const re5 = /__menutext__/gi;
    newstr = newstr.replace(re5, formdata.sectmenutext);
    const re6 = /__image__/gi;
    newstr = newstr.replace(re6, formdata.textimg);
    const re7 = /__imagetext__/gi;
    newstr = newstr.replace(re7, formdata.textimgtext);
    const re8 = /__imagepositiontext__/gi;
    newstr = newstr.replace(re8, formdata.imagepositiontext);
    const re9 = /__width__/gi;
    newstr = newstr.replace(re9, formdata.sectwidth);
    const re10 = /__height__/gi;
    newstr = newstr.replace(re10, formdata.sectheight);
    const re11 = /__text__/gi;
    newstr = newstr.replace(re11, formdata.secttext);
    const re13 = /__type_style__/gi;
    newstr = newstr.replace(re13, formdata.type_style);
    const re14 = /__menutext_style__/gi;
    newstr = newstr.replace(re14, formdata.menutext_style);
    const re15 = /__header_style__/gi;
    newstr = newstr.replace(re15, formdata.header_style);
    const re16 = /__linktext_style__/gi;
    newstr = newstr.replace(re16, formdata.linktext_style);
    const re17 = /__imagetext_style__/gi;
    newstr = newstr.replace(re17, formdata.imagetext_style);
    const re18 = /__text_style__/gi;
    newstr = newstr.replace(re18, formdata.text_style);
    const re19 = /__biblecode__/gi;
    newstr = newstr.replace(re19, formdata.biblecode);
    const re20 = /__isvideo__/gi;
    newstr = newstr.replace(re20, formdata.isvideo);
    const re21 = /__ismenu__/gi;
    newstr = newstr.replace(re21, formdata.ismenu);
    const re22 = /__isfoliobackground__/gi;
    newstr = newstr.replace(re22, formdata.isfoliobackground);
    const re23 = /__folionotes__/gi;
    newstr = newstr.replace(re23, formdata.sectfolionotes);

    return newstr;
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
// gibt Template eines Text als html string zurück
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getTemplateSectionText(data,spras,texttype) {
    let sprachen = data.languages;
    let styles = data.css;
    let types = data.secttypes;
    let htmlform =   "<form id=\"textform___cnttxt__\" class=\"textform\" method=\"POST\" data-textcnt=\"__cnttxt__\"> " +
                         "<div class=\"accheader\">" +
                             "<span class=\"accheader_arrow\"></span>" +
                             "<div class=\"accheader_content\">" +
                                 "<span class=\"accheader_gri_id\">__id__</span>" +
                                 "<span class=\"accheader_gri_sequence\" id=\"accheadersequence___cnttxt__\">__sequence__</span>" +
                                 "<span class=\"accheader_gri_spras\" id=\"accheaderspras___cnttxt__\"></span>" +
                                 "<span class=\"accheader_gri_type\" id=\"accheadertype___cnttxt__\"></span>" +
                                 "<span class=\"accheader_gri_desc\" id=\"accheaderdesc___cnttxt__\"></span>" +
                             "</div>" +
                         "</div>" +    
                         "<div class=\"text_image_frame\" id=\"text_image_frame___cnttxt__\" data-mode=\"create\" data-sectionsid=\"__sectionsid__\" data-textsid=\"__id__\" data-spras=\"__spras__\" data-type=\"__type__\" data-sequence=\"__sequence__\" data-db=\"0\">" +
                             "<div class=\"gri_textbuttons textbuttonframe___cnttxt__\">" +
                                 "<span>" +
                                     "<button type=\"button\" class=\"savebutton textbutton\" name=\"save_text___cnttxt__\" onclick=\"updatesectiontext('textform___cnttxt__','__cnttxt__')\" disabled>" +
                                         "<img  src=\"/assets/images/diskette_1.svg\" width=\"48px\" height=\"48px\">" +
                                     "</button>" +
                                 "</span>" +
                                 "<span>" +
                                     "<button type=\"button\" class=\"cancelbutton textbutton\" name=\"cancel_text___cnttxt__\" onclick=\"restoretextsfields(__cnttxt__)\" disabled>" +
                                         "<img class=\"textbuttons\" name=\"cancel_text___cnttxt__\" src=\"/assets/images/cancel_button_1.svg\" width=\"48px\" height=\"48px\">" +
                                     "</button>" +
                                 "</span>" + 
                                 "<span>" +
                                     "<button type=\"button\" class=\"copybutton textbutton\" name=\"copy_text___cnttxt__\" onclick=\"copytext(__id__,__cnttxt__)\" disabled>" +
                                         "<img  src=\"/assets/images/copysheet1.svg\" width=\"48px\" height=\"48px\">" +
                                     "</button>" +
                                 "</span>" + 
                                 "<span>" +
                                 "<button type=\"button\" class=\"assignbutton textbutton\" name=\"assign_text___cnttxt__\" onclick=\"assigntext(__cnttxt__)\" disabled>" +
                                     "<img  src=\"/assets/images/reassign.svg\" width=\"48px\" height=\"48px\">" +
                                 "</button>" +
                             "</span>" + 
                             "<span>" +
                                 "<button type=\"button\" class=\"translatebutton textbutton\" id=\"translate_title___cnttxt__\" data-textid=\"__id__\" data-textspras=\"__spras__\" data-sequence=\"__sequence__\" data-sectionsid=\"__sectionsid__\" data-type=\"__type__\" disabled>" +
                                     "<img  src=\"/assets/images/translatebutton.svg\" width=\"48px\" height=\"48px\">" +
                                 "</button>" +
                             "</span>" + 
                                 "<span>" +
                                     "<button type=\"button\" class=\"updatebutton textbutton\" name=\"update_text___cnttxt__\" onclick=\"maketextfieldseditable(__cnttxt__)\" >" +
                                         "<img src=\"/assets/images/bleistift_2.svg\" width=\"48px\" height=\"48px\">" +
                                     "</button>" +
                                 "</span>" + 
                                 "<span>" +
                                     "<button type=\"button\" class=\"deletebutton textbutton\" name=\"delete_text___cnttxt__\" onclick=\"deletesectiontext(__cnttxt__)\">" +
                                         "<img class=\"textbuttons\" name=\"delete_text___cnttxt__\" src=\"/assets/images/muelleimer.svg\" width=\"48px\" height=\"48px\">" +
                                     "</button>" +
                                 "</span>" + 
                             "</div>" +
                             "<div class=\"gri_id\">" +
                                 "<label for=\"id\">TextId: </label>" +
                                 "<input name=\"id\" id=\"id___cnttxt__\" type=\"text\" value=\"__id__\" class=\"keyfieldid\" readonly required>" +
                             "</div>" +
                             "<div class=\"gri_sequence\">" +
                                 "<label for=\"sequence\">Sequence: </label>" +
                                 "<input name=\"sequence\" id=\"sequence___cnttxt__\" class=\"keyfield\" type=\"text\" value=\"__sequence__\" readonly required>" +
                             "</div>" +
                             "<div class=\"gri_spras\">" +
                                 "<label for=\"spras\">LangId: </label>" +
                                 "<select name=\"spras\" id=\"spras___cnttxt__\" class=\"keyfield editable\" value=\"\" inert required>" +
                                     "<option value=\"0\">Sprache:</option>";
                                     sprachen.forEach(function(sellang) { 
                                         if (sellang.id === spras){
                                             htmlform = htmlform + "<option value=\"" + sellang.id + "\" selected=\"\">" + sellang.spras + "</option>";  
                                         } else {
                                             htmlform = htmlform + "<option value=\"" + sellang.id + "\">" + sellang.spras + "</option>";  
                                         }
                                     });
         htmlform +=             "</select>" +
                             "</div>" +
                             "<div class=\"gri_type\">" +
                                 "<label for=\"type\">Text-Type: </label>" +
                                 "<select name=\"type\" id=\"type___cnttxt__\" class=\"editable\" value=\"\" inert required>" +
                                     "<option value=\"0\">Text-Type:</option>";
                                     types.forEach(function(seltexttype) { 
                                         if (seltexttype.id == texttype){
                                             htmlform = htmlform + "<option value=\"" + seltexttype.id + "\" selected=\"\">" + seltexttype.type + "</option>";  
                                         } else {
                                             htmlform = htmlform + "<option value=\"" + seltexttype.id + "\">" + seltexttype.type + "</option>";   
                                         }
                                     });
         htmlform +=             "</select>" +          
                             "</div>" +
                             "<div class=\"gri_type_style\">" +
                                 "<label for=\"type_style\">CSS-Klasse: </label>" +
                                 "<input name=\"type_style\" id=\"type_style___cnttxt__\" class=\"editable\" type=\"text\" value=\"__type_style__\" readonly>" +
                             "</div>" +
                             "<div class=\"gri_header\">" +
                                 "<label for=\"header\">Header: </label>" +
                                 "<input name=\"header\" id=\"header___cnttxt__\" class=\"editable\" type=\"text\" value=\"__header__\" readonly>" +
                             "</div>" +
                             "<div class=\"gri_header_style\">" +
                                 "<label for=\"header_style\">Headertext CSS: </label>" +
                                 "<input name=\"header_style\" id=\"header_style___cnttxt__\" class=\"editable\" type=\"text\" value=\"__header_style__\" readonly>" +
                             "</div>" +
                             "<div class=\"gri_linktext\">" +
                                 "<label for=\"linktext\">Linktext: </label>" +
                                 "<input name=\"linktext\" id=\"linktext___cnttxt__\" class=\"editable\" type=\"text\" value=\"__linktext__\" readonly>" +
                             "</div>" +
                             "<div class=\"gri_linktext_style\">" +
                                 "<label for=\"linktext_style\">Linktext CSS: </label>" +
                                 "<input name=\"linktext_style\" id=\"linktext_style___cnttxt__\" class=\"editable\" type=\"text\" value=\"__linktext_style__\" readonly>" +
                             "</div>" +
                             "<div class=\"gri_link\">" +
                                 "<label for=\"link\">Link: </label>" +
                                 "<input name=\"link\" id=\"link___cnttxt__\" class=\"editable\" type=\"text\" value=\"__link__\" readonly>" +
                             "</div>" +
                             "<div class=\"gri_menutext\">" +
                                 "<label for=\"menutext\">Menütext: </label>" +
                                 "<input name=\"menutext\" id=\"menutext___cnttxt__\" class=\"editable\" type=\"text\" value=\"__menutext__\" readonly>" +
                             "</div>" +
                             "<div class=\"gri_menutext_style\">" +
                                 "<label for=\"menutext_style\">Menutext CSS: </label>" +
                                 "<input name=\"menutext_style\" id=\"menutext_style___cnttxt__\" class=\"editable\" type=\"text\" value=\"__menutext_style__\" readonly>" +
                             "</div>" +
                             "<div class=\"gri_ismenu\">" +
                                 "<label for=\"ismenu\">Menu: </label>" +
                                 "<input name=\"ismenu\" id=\"ismenu___cnttxt__\" class=\"editable\" type=\"number\" maxlength=\"1\" value=\"__ismenu__\" readonly>" +
                             "</div>" +
                             "<div class=\"gri_biblecode\">" +
                                 "<label for=\"biblecode\">Bible Code: </label>" +
                                 "<input name=\"biblecode\" id=\"biblecode___cnttxt__\" class=\"editable\" type=\"text\" value='__biblecode__' readonly>" +
                             "</div>" +
                             "<div class=\"gri_image\">" +
                                 "<label for=\"image\">Image: </label>" +
                                 "<div class=\"search-container\">" +
                                     "<input name=\"image\" id=\"image___cnttxt__\" class=\"editable search-box\" placeholder=\"Search For a Image..\" type=\"text\" value=\"__image__\" readonly>" +
                                     "<input type=\"file\" class=\"search-button textbutton editable\" id=\"searchbutton___cnttxt__\" disabled>" +
                                 "</div>" +
                             "</div>" +
                             "<div class=\"gri_isvideo\">" +
                                 "<label for=\"isvideo\">Video: </label>" +
                                 "<input name=\"isvideo\" id=\"isvideo___cnttxt__\" class=\"editable checkbox\" type=\"checkbox\" onclick='handleClick(this);' value=\"__isvideo__\" disabled>" +
                             "</div>" +
                             "<div class=\"gri_isfoliobackground\">" +
                                 "<label for=\"isfoliobackground\">FBgr: </label>" +
                                 "<input name=\"isfoliobackground\" id=\"isfoliobackground___cnttxt__\" class=\"editable checkbox\" type=\"checkbox\" onclick='handleClick(this);' value=\"__isfoliobackground__\" readonly>" +
                             "</div>" +
                             "<div class=\"gri_imagetext\">" +
                                 "<label for=\"imagetext\">Image Text: </label>" +
                                 "<input name=\"imagetext\" id=\"imagetext___cnttxt__\" class=\"editable\" type=\"text\" value=\"__imagetext__\" readonly>" +
                             "</div>" +
                             "<div class=\"gri_imagetext_style\">" +
                                 "<label for=\"imagetext_style\">Imagetext CSS: </label>" +
                                 "<input name=\"imagetext_style\" id=\"imagetext_style___cnttxt__\" class=\"editable\" type=\"text\" value=\"__imagetext_style__\" readonly>" +
                             "</div>" +
                             "<div class=\"gri_imagepositiontext\">" +
                                 "<label for=\"imagepositiontext\">Position Text Image: </label>" +
                                 "<input name=\"imagepositiontext\" id=\"imagepositiontext___cnttxt__\" class=\"editable\" type=\"text\" value=\'__imagepositiontext__\' readonly>" +
                             "</div>" +
                             "<div class=\"gri_width\">" +
                                 "<label for=\"width\">Breite: </label>" +
                                 "<input name=\"width\" id=\"width___cnttxt__\" class=\"editable\" type=\"text\" value=\"__width__\" readonly>" +
                             "</div>" +
                             "<div class=\"gri_height\">" +
                                 "<label for=\"height\">Höhe: </label>" +
                                 "<input name=\"height\" id=\"height___cnttxt__\" class=\"editable\" type=\"text\" value=\"__height__\" readonly>" +
                             "</div>" +
                             "<div class=\"gri_text\">" +
                                 "<label for=\"text\">Text: </label>" +
                                 "<textarea name=\"text\" id=\"text___cnttxt__\" class=\"editable editor\" readonly>__text__</textarea>" +
                             "</div>" +
                             "<div class=\"gri_folionotes\">" +
                                 "<label for=\"folionotes\">Folio Notes: </label>" +
                                 "<textarea name=\"folionotes\" id=\"folionotes___cnttxt__\" class=\"editable editor\" readonly>__folionotes__</textarea>" +
                             "</div>" +
                             "<div class=\"gri_text_style\">" +
                                 "<label for=\"text_style\">CSS-Klasse: </label>" +
                                 "<input name=\"text_style\" id=\"text_style___cnttxt__\" class=\"editable\" type=\"text\" value=\"__text_style__\" readonly>" +
                             "</div>" +
                         "</div>" +
                     "</form>"
     return htmlform;
 }
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// bearbeitet Template Text und ersetzt Variable etc.
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function replacetemplatehtml(template,values,data) {
    const re = /__cnttxt__/gi;
    newstr = template.replace(re, values.newtxtcnt);
    const re22 = /__sectionsid__/gi;
    newstr = newstr.replace(re22,values.get('sectid'));
    const re1 = /__sequence__/gi;
    newstr = newstr.replace(re1, values.sequence);
    const re23 = /__spras__/gi;
    newstr = newstr.replace(re23,values.spras);
    const re26 = /__type__/gi;
    newstr = newstr.replace(re26,data.type);
    // TODO: restlichen Platzhalter entfernen
    const re2 = /__header__/gi;
    if (data.header !== null && data.header !== undefined){
      newstr = newstr.replace(re2, data.header);
    } else {
      newstr = newstr.replace(re2, '');   
    }
    const re3 = /__linktext__/gi;
    if (data.linktext !== null){
      newstr = newstr.replace(re3, data.linktext);
    } else {
      newstr = newstr.replace(re3, '');  
    }
    const re4 = /__link__/gi;
    if (data.link !== null){
      newstr = newstr.replace(re4, data.link);
    } else {
      newstr = newstr.replace(re4, '');
    }
    const re5 = /__menutext__/gi;
    if (data.menutext !== null){
        newstr = newstr.replace(re5, data.menutext);
    } else {
        newstr = newstr.replace(re5, ''); 
    }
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
    if (data.text !== null){
      newstr = newstr.replace(re11, data.text);
    } else {
      newstr = newstr.replace(re11, '');
    }
    const re12 = /__imagetextcss__/gi;
    newstr = newstr.replace(re12, '');
    const re13 = /__type_style__/gi;
    if (data.type_style !== null){
      newstr = newstr.replace(re13, data.type_style);
    } else {
      newstr = newstr.replace(re13, '');
    }
    const re14 = /__menutext_style__/gi;
    if (data.menutext_style !== null){
        newstr = newstr.replace(re14, data.menutext_style);
    } else {
        newstr = newstr.replace(re14, '');  
    }
    const re15 = /__imagetext_style__/gi;
    newstr = newstr.replace(re15, '');
    const re16 = /__header_style__/gi;
    if (data.header_style !== null){
      newstr = newstr.replace(re16, data.header_style);
    } else {
      newstr = newstr.replace(re16, '');
    }
    const re17 = /__linktext_style__/gi;
    if (data.linktext_style !== null){
      newstr = newstr.replace(re17, data.linktext_style);
    } else {
      newstr = newstr.replace(re17, '');
    }
    const re18 = /__text_style__/gi;
    if (data.text_style !== null){
      newstr = newstr.replace(re18, data.text_style);
    } else {
      newstr = newstr.replace(re18, '');
    }
    const re19 = /__biblecode__/gi;
    if (data.biblecode !== null){
      newstr = newstr.replace(re19, data.biblecode);
    } else {
      newstr = newstr.replace(re19, '');
    }
    const re20 = /__isvideo__/gi;
    newstr = newstr.replace(re20, '');
    const re21 = /__ismenu__/gi;
    if (data.ismenu !== null){
        newstr = newstr.replace(re21, data.ismenu);
    } else {
        newstr = newstr.replace(re21, '');
    }
    const re24 = /__folionotes__/gi;
    newstr = newstr.replace(re24, '');
    const re25 = /__id__/gi;
    newstr = newstr.replace(re25,values.id);

    return newstr;
} 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt den richtigen Wert in <div class="group_frame" data-cnttxt="<%- cnttxt %>">
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setDataCnttxt(cnttxt) {
    let dataholder = document.querySelector(".group_frame");
    dataholder.setAttribute("data-cnttxt",cnttxt); 
 }
 ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// entfernt gelöschten Text aus dem DOM
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function removeSectionTextFromDom(text) {
    document.getElementById("groupframe").removeChild(text);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht sectiontext auf DB per fetch()
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function deletesectiontext(sectionsid,textsid,framenr) {
    const url = '/deletesectiontext';
    let frame = document.getElementById("sectionstexts_" + framenr);
    // let spras = document.querySelector("#text_image_frame_" + txtnr).getAttribute("data-spras");
    // let sequence = document.querySelector("#text_image_frame_" + txtnr).getAttribute("data-sequence");
    // let sectionsid = document.querySelector("#text_image_frame_" + txtnr).getAttribute("data-sectionsid");
    // let textsid = document.querySelector("#text_image_frame_" + txtnr).getAttribute("data-textsid");
    // let db = document.querySelector("#text_image_frame_" + txtnr).getAttribute("data-db");
    // db = db * 1;
    // if (db === 1){
        if (confirm("Section Text Eintrag mit allen Texten wirklich von der Datenbank löschen?") === false) {
            return false;
        }
        let data = {sectionsid: sectionsid,textsid: textsid};
        //delete(data) per fetchAPI;
        let request = new Request(url, {
            method: 'POST',
            headers: {"Content-Type": "application/x-www-form-urlencoded",
                    "Content-Type": "application/json"
                    },
            body: JSON.stringify(data)
        });

        let erg = sendRequestToServer(request);
        erg.then((value) => {
            if (value.rc === 0) { 
                //Text Form aus DOM entfernen 
                removeSectionTextFromDom(frame);
                populateMultiMessages(value.messages)
            }
        }); 
    // } else {
    //     if (confirm("Text wirklich vom Bildschirm löschen?") === false) {
    //         return false;
    //     }
    //     //Text Form aus DOM entfernen 
    //     removeTextFromDom(frame);
    // }   
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// re-assign sectiontext auf DB zu neuer sectid
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function assigntext(cnttxt) {
    // Ermitteln von collsectid/counter/spras über #text_image_frame_cnttxt
    let frame = document.querySelector("#text_image_frame_" + cnttxt);
    let collsectid = frame.getAttribute("data-collsectionid") * 1;
    let spras = frame.getAttribute("data-spras") * 1;
    let counter = frame.getAttribute("data-counter") * 1;
    // collsectid in oldcollsectionid und txtnr in oldcounter einsetzen
    let fieldoldcollsectionid = dialog.querySelector('#oldcollsectionid');
    fieldoldcollsectionid.setAttribute('value',collsectid);
    let fieldoldcounter = dialog.querySelector('#oldcounter');
    fieldoldcounter.setAttribute('value',counter);
    let oldspras = dialog.querySelector('#spras');
    oldspras.setAttribute('value',spras);
    //Anzeige POPUP
    dialog.showModal();

}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Verbuchung der POPUP Formdaten
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function verbuchenTextAssignPopupFormDaten() {
    console.log('Funktion Verbuchen Formdaten aufgerufen');
    dialog.close();
    const form = document.querySelector('#assignvaluessequence');
    // Eine Instanz des FormDate-Objekts anlegen
	const data = new FormData (form);
    console.log(data);
    // Request aufbauen
    const url = '/assignsectiontext';
    let request = new Request(url, {
        method: 'POST',
        headers: {"Content-Type": "application/x-www-form-urlencoded",
                "Content-Type": "application/json"
                },
        body: data,
        headers: {"Accept": "application/json"}
    });

    let erg = await postSectionTextToDb(request);
    console.log(JSON.stringify(erg.messages));// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
    populateMultiMessages(erg.messages);    
    if (erg.rc === 0) { 
        if (erg.jumpto){
            window.location = erg.jumpto;
        }
    }
}
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt das Zitat aus dem im POPUP eingetragenen shoutlink
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getQuoteFromPopupFormDaten() {
    console.log('Funktion getQuoteFromPopupFormDaten aufgerufen');
    dialog.close();
    const form = document.querySelector('#assignvaluesshoutlink');
    // Eine Instanz des FormDate-Objekts anlegen
	const data = new FormData (form);
    console.log(data);
    // Request aufbauen
    const url = '/getshoutlink';
    let request = new Request(url, {
        method: 'POST',
        headers: {"Content-Type": "application/x-www-form-urlencoded",
                "Content-Type": "application/json"
                },
        body: data,
        headers: {"Accept": "application/json"}
    });

    let erg = await sendFetchRequest(request);
    console.log(JSON.stringify(erg.messages));// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
    populateMultiMessages(erg.messages);    
    if (erg.rc === 0) { 
        if (erg.jumpto){
            window.location = erg.jumpto;
        }
    }
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// fügt einen neuen Text hinzu
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createNewSectionTextonDB(type,datapopup = []) {
    // Definitions
    let url = '';
    let textdata = null;
    let spras = 1;
    
    // Type abfragen: Shoutlink 
    if (type === 11){
        let formdata = await arrayToFormData(datapopup);
        // url anhand von data-route am Button im Formular festlegen
        let route = formdata.get('route');
        if (route){
            url = '/' + route;
        }
        // prüfen, ob collid vorhanden sonst url ändern auf createsectiontextfromshoutlink
        // if (formdata.get('collectionid')){
        //     url = '/createcollectionsectionfromshoutlink';
        // } else {
        //     url = '/createsectionfromshoutlink';
        // }
        
        let request = new Request(url, {
            method: 'POST',
            body: formdata,
            headers: {"Accept": "application/json"}
        });
        let result = await sendRequestToServer(request);
        if (result){
            populateMultiMessages(result.messages);
            if (result.rc === 0 && route === 'createcollectionsectionfromshoutlink'){
                window.location = '/displaysection/'+result.sectionid+'/'+result.collectionid+'/'+result.sequence;
            } else if (result.rc === 0 && route === 'createcsectionfromshoutlink') {
                window.location = '/displaysection/'+result.sectionid;
            }
        }
    }
    // Type abfragen: Kommentar 
    if (type === 21){
        let formdata = await arrayToFormData(datapopup);
        // prüfen, ob collid vorhanden sonst url ändern auf createsectionfromcomment
        if (formdata.get('collectionid')){
            url = '/createcollectionsectionfromcomment';
        } else {
            url = '/createsectionfromcomment';
        }
        
        let request = new Request(url, {
            method: 'POST',
            body: formdata,
            headers: {"Accept": "application/json"}
        });
        let result = await sendRequestToServer(request);
        if (result){
            populateMultiMessages(result.messages);
            if (result.rc === 0 && formdata.get('collectionid')){
                window.location = '/displaysection/'+result.sectionid+'/'+result.collectionid+'/'+result.sequence;
            } else if (result.rc === 0 && !(formdata.get('collectionid'))) {
                window.location = '/displaysection/'+result.sectionid;
            }
        }
    }
     // Type abfragen: Header 
    if (type === 341){
        let formdata = await arrayToFormData(datapopup);
        // prüfen, ob collid vorhanden sonst url ändern auf createsectiontextfrombibleverse
        if (formdata.get('collectionid')){
            url = '/createcollectionsectionfromheader';
        } else {
            url = '/createsectionfromheader';
        }
        
        let request = new Request(url, {
            method: 'POST',
            body: formdata,
            headers: {"Accept": "application/json"}
        });
        let result = await sendRequestToServer(request);
        if (result){
            populateMultiMessages(result.messages);
            if (result.rc === 0 && formdata.get('collectionid')){
                window.location = '/displaysection/'+result.sectionid+'/'+result.collectionid+'/'+result.sequence;
            } else if (result.rc === 0 && !(formdata.get('collectionid'))) {
                window.location = '/displaysection/'+result.sectionid;
            }
        }
    }
    //Type abfragen: Bibelvers
    if (type === 71){
        // Routine um Bibelvers zu holen und Felder für Bibelvers vorzubelegen
        let formdata = await arrayToFormData(datapopup);
        // prüfen, ob collid vorhanden sonst url ändern auf createsectiontextfrombibleverse
        if (formdata.get('collectionid')){
            url = '/createcollectionsectionfrombibleverse';
        } else {
            url = '/createsectionfrombibleverse';        
        }
        let request = new Request(url, {
            method: 'POST',
            body: formdata,
            headers: {"Accept": "application/json"}
        });
        let result =  await sendRequestToServer(request);
        if (result){
            populateMultiMessages(result.messages);
            if (result.rc === 0 && formdata.get('collectionid')){
                window.location = '/displaysection/'+result.sectionid+'/'+result.collectionid+'/'+result.sequence;
            } else if (result.rc === 0 && !(formdata.get('collectionid'))) {
                window.location = '/displaysection/'+result.sectionid;
            }
        }
    }
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// fügt einen neuen Text hinzu
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createNewSectionTextonScreen(type,datapopup = []) {
    // Definitions
    let url = '';
    let textdata = null;
    let spras = 1;
    let result = {};
    
    // Type abfragen und ggf. Quote oder Bibelverse holen
    // neutraler Text
    if (type === 16){
        // Routine um Id zu holen und evtl. Felder vorzubelegen
        url = '/getemptytextforsection';
        let formdata = await arrayToFormData(datapopup);
        // Section Id aus Formular lesen
        let sectionid = document.getElementById('sectionsId').value;
        formdata.append('sectionsid',sectionid);
        // übergibt Formulardaten per fetch() an Server
        let request = new Request(url, {
            method: 'POST',
            body: formdata,
            headers: {"Accept": "application/json"}
        });
        result = await sendRequestToServer(request);
        if (result){
            console.log(result);
            textdata = result;
        }
    }
    if (type === 1){
        // Routine um Zitat einzulesen und Felder für Zitat vorzubelegen
        url = '/getshoutlinkforsection';
        let formdata = await arrayToFormData(datapopup);
        // übergibt Formulardaten per fetch() an Server
        let request = new Request(url, {
            method: 'POST',
            body: formdata,
            headers: {"Accept": "application/json"}
        });
        result = await sendRequestToServer(request);
        if (result){
            console.log(result);
            textdata = result;
        }
    }
    if (type === 7){
        // Routine um Bibelvers zu holen und Felder für Bibelvers vorzubelegen
        url = '/getbibleverseforsection';
        let formdata = await arrayToFormData(datapopup);
        // übergibt Formulardaten per fetch() an Server
        let request = new Request(url, {
            method: 'POST',
            body: formdata,
            headers: {"Accept": "application/json"}
        });
        result = await sendRequestToServer(request);
        if (result){
            console.log(result);
            textdata = result;
            if (textdata.biblecode.includes('f492a38d0e52db0f-01')){
                spras = 2;
            } 
        }
    }
    if (type === 2){
        // Routine um Kommentar zu holen und Felder für Kommentar vorzubelegen
        url = '/getcommentforsection';
        let formdata = await arrayToFormData(datapopup);
        // übergibt Formulardaten per fetch() an Server
        let request = new Request(url, {
            method: 'POST',
            body: formdata,
            headers: {"Accept": "application/json"}
        });
        result = await sendRequestToServer(request);
        if (result){
            console.log(result);
            textdata = result;
        }
    }
    if (type === 34){
        // Routine um Überschriften zu holen und Felder für Überschrift vorzubelegen
        url = '/getheaderforsection';
        let formdata = await arrayToFormData(datapopup);
        // type setzen aufgrund von übergebenen Daten
        type = 3;
        // type_style aufbereiten
        if (formdata.get('subheader') === 'true'){
            type = 4;
        }
        // übergibt Formulardaten per fetch() an Server
        let request = new Request(url, {
            method: 'POST',
            body: formdata,
            headers: {"Accept": "application/json"}
        });
        result = await sendRequestToServer(request);
        if (result){
            console.log(result);
            textdata = result;
        }
    }
    if (result.rc !== 0 && type !== 0){
        populateMultiMessages(result.messages);
        return;
    }
    // type auf type der section definieren
    if (textdata.type !== type){
        type = textdata.type;
    }
    // Felder für Vorbelegung lesen / form_section ist das Formular-Object
    let defval = getFieldValues(form_section);
    console.log(defval.get('sectid'));
    // bisherige Anzahl Texte lesen
    defval.newtxtcnt = newTextCounter();
    
    // Sprache wird nur für Quotes = immer englisch = 1 benötigt
    url = '/seloptsecttext/' + defval.get('sectid') + '/1';
    let selopts = fetch(url)
        .then((resp) => resp.json())
        .then(function(data) {      
            // HTML holen und aufbereiten +  + class="group_frame"=Eltern HTML als Child 
            let templatetexthtml = getTemplateSectionText(data,textdata.spras * 1,type);
            // Textzähler im Kopf data-cnttxt im group_frame updaten
            setDataCnttxt(defval.newtxtcnt);
            // neue sequence in defval zuweisen (höchster bisheriger + 10)
            defval.sequence = data.sequence;
            defval.id = data.hightextid.id + 1;
            defval.spras = textdata.spras;
            // HTML aufbereiten
            let newtexthtml = replacetemplatehtml(templatetexthtml,defval,textdata);
            // HTML einfügen 
            let div = document.getElementById( 'groupframe' );
            div.insertAdjacentHTML( 'afterbegin', newtexthtml );
            // editor in section text aktivieren
            let editor = initializeFroalaEditor(defval.newtxtcnt,2);
            // Vorbelegung für select Felder type und style
            selectElement('type_'+defval.newtxtcnt, type);
            // Accordion neu aufbauen und neues Element auffahren
            $( "#groupframe" ). accordion("refresh");
            var widget = $( ".selector" ).accordion( "widget" );
            $("#groupframe").accordion( "option", "active", 0 );
            // Änderungsevent an bestimmte Felder hängen
            addTextEvent(defval.newtxtcnt);
            addEventToNewTranslateButton(defval.newtxtcnt);
            // auffrischen des ACCHeader
            setTextAccHeaderDesc(defval.newtxtcnt);
            let selObj = document.getElementById("spras_"+defval.newtxtcnt)
            setTextAccHeaderSpras(selObj, defval.newtxtcnt );
            selObj = document.getElementById("type_"+defval.newtxtcnt)
            setTextAccHeaderType(selObj, defval.newtxtcnt );
            // auf editieren schalten
            makesectiontextfieldseditable(defval.newtxtcnt,0);
        })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// fügt einen neuen Text aus Übersetzung hinzu
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createNewSectionTextFromTranslationonScreen(datapopup = [],seq,sectid) {
    // Definitions
    let url = '';
    let textdata = null;
    let spras = datapopup.spras;
    let type = datapopup.type;
    let sequence = seq;
    let sectionsid = sectid;
    let result = {};
    
    // Felder für Vorbelegung lesen / form_section ist das Formular-Object
    let defval = objectToFormData(datapopup);
    textdata = datapopup;
    // bisherige Anzahl Texte lesen
    defval.newtxtcnt = newTextCounter();
    defval.append('sectid',sectionsid);
    
    // Sprache wird nur für Quotes = immer englisch = 1 benötigt
    url = '/seloptsecttext/' + sectionsid + '/1';
    let selopts = fetch(url)
        .then((resp) => resp.json())
        .then(function(data) {      
            // HTML holen und aufbereiten +  + class="group_frame"=Eltern HTML als Child 
            let templatetexthtml = getTemplateSectionText(data,spras,type);
            // Textzähler im Kopf data-cnttxt im group_frame updaten
            setDataCnttxt(defval.newtxtcnt);
            // Sequence und Id bleiben gleich
            defval.sequence = sequence;
            defval.id = datapopup.id;
            // HTML aufbereiten
            let newtexthtml = replacetemplatehtml(templatetexthtml,defval,textdata);
            // HTML einfügen 
            let div = document.getElementById( 'groupframe' );
            div.insertAdjacentHTML( 'afterbegin', newtexthtml );
            // editor in section text aktivieren
            let editor = initializeFroalaEditor(defval.newtxtcnt,2);
            // Vorbelegung für select Felder type und style
            selectElement('type_'+defval.newtxtcnt, type);
            // Accordion neu aufbauen und neues Element auffahren
            $( "#groupframe" ). accordion("refresh");
            var widget = $( ".selector" ).accordion( "widget" );
            $("#groupframe").accordion( "option", "active", 0 );
            // Änderungsevent an bestimmte Felder hängen
            addTextEvent(defval.newtxtcnt);
            // auffrischen des ACCHeader
            setTextAccHeaderDesc(defval.newtxtcnt);
            let selObj = document.getElementById("spras_"+defval.newtxtcnt)
            setTextAccHeaderSpras(selObj, defval.newtxtcnt );
            selObj = document.getElementById("type_"+defval.newtxtcnt)
            setTextAccHeaderType(selObj, defval.newtxtcnt );
            // auf editieren schalten
            makesectiontextfieldseditable(defval.newtxtcnt,0);
        })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Editor initialisieren (z.B. bei hinzufügen eines Form)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function initializeFroalaEditor(txtcnt,mode = 3) {
    let result = {};
    let editor = "editor"+txtcnt;
    let folionoteseditor = "folionoteseditor"+txtcnt;
    if (mode === 3){
        editor = new FroalaEditor('#text_' + txtcnt, {
            enter: FroalaEditor.ENTER_BR,
            toolbarInline: false,
            // Add the custom buttons in the toolbarButtons list, after the separator.
            toolbarButtons: [['undo', 'redo' ,'italic' ,'bold', 'underline', 'html', 'superscript', 'subscript','fontAwesome', 'paragraphFormat', 'align', 'outdent', 'indent'],['insertHTML']], 
            events: {'initialized': function () { editor.edit.off();}}
        });
        folionoteseditor = new FroalaEditor('#folionotes_' + txtcnt, {
            enter: FroalaEditor.ENTER_BR,
            toolbarInline: false,
            // Add the custom buttons in the toolbarButtons list, after the separator.
            toolbarButtons: [['undo', 'redo' ,'italic' ,'bold', 'underline', 'html', 'superscript', 'subscript','fontAwesome', 'paragraphFormat', 'align', 'outdent', 'indent'],['insertHTML']], 
            events: {'initialized': function () { editor.edit.off();}}
        });
    }
    if (mode === 2){
        editor = new FroalaEditor('#text_' + txtcnt, {
            enter: FroalaEditor.ENTER_BR,
            toolbarInline: false,
            // Add the custom buttons in the toolbarButtons list, after the separator.
            toolbarButtons: [['undo', 'redo' ,'italic' ,'bold', 'underline', 'html', 'superscript', 'subscript','fontAwesome', 'paragraphFormat', 'align', 'outdent', 'indent'],['insertHTML']], 
            events: {'initialized': function () { editor.edit.on();}}
        });
        folionoteseditor = new FroalaEditor('#folionotes_' + txtcnt, {
            enter: FroalaEditor.ENTER_BR,
            toolbarInline: false,
            // Add the custom buttons in the toolbarButtons list, after the separator.
            toolbarButtons: [['undo', 'redo' ,'italic' ,'bold', 'underline', 'html', 'superscript', 'subscript','fontAwesome', 'paragraphFormat', 'align', 'outdent', 'indent'],['insertHTML']], 
            events: {'initialized': function () { editor.edit.on();}}
        });
    }
    return result = {editor: editor, folionoteseditor: folionoteseditor};

}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt die Felddaten des Form in ein Array
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getSectionTextFormDataToArray(formdata) {
     let fields = [];
    fields['sequence'] = formdata.get('sequence');  
    fields['id'] = formdata.get('id');  
    fields['spras'] = formdata.get('spras');
    fields['type'] = formdata.get('type');
    fields['type_style'] = formdata.get('type_style');
    fields['header'] = formdata.get('header');
    fields['header_style'] = formdata.get('header_style');
    fields['text'] = formdata.get('text');  
    fields['text_style'] = formdata.get('text_style');
    fields['menutext'] = formdata.get('menutext');
    fields['menutext_style'] = formdata.get('menutext_style');
    fields['ismenu'] = formdata.get('ismenu');
    fields['image'] = formdata.get('image');
    fields['isvideo'] = formdata.get('isvideo');
    fields['isfoliobackground'] = formdata.get('isfoliobackground');
    fields['imagetext'] = formdata.get('imagetext');
    fields['imagetext_style'] = formdata.get('imagetext_style');
    fields['imagepositiontext'] = formdata.get('imagepositiontext');
    fields['linktext'] = formdata.get('linktext');
    fields['linktext_style'] = formdata.get('linktext_style');
    fields['link'] = formdata.get('link');
    fields['width'] = formdata.get('width');
    fields['height'] = formdata.get('height');  
    fields['biblecode'] = formdata.get('biblecode');
    fields['folionotes'] = formdata.get('folionotes');
    return fields; 
}  
/////////////////////////////////////////////////////////////////////////////////////
// erzeugt Event am neuen Translate Button
/////////////////////////////////////////////////////////////////////////////////////
function addEventToNewTranslateButton(textnr){
	let translateButtonNew = document.getElementById("translate_text_"+textnr);
	translateButtonNew.addEventListener("click", async function () {
		let textid = this.getAttribute('data-textid');
		let textspras = this.getAttribute('data-textspras');
		let sequence = this.getAttribute('data-sequence');
		let sectionsid = this.getAttribute('data-sectionsid');
		myTransDialog(
			// data
			{
				instructions: {
					text: "Wählen Sie die Zielsprache für TextId " + textid,
					type: "info"
				},
				title: {
					text: "Zielsprachen Selektion",
					type: "title"
				},
				sprachen: {
					"default": "select a language ...",
					options: await getSprasForSectionTextTranslation(textid,textspras),
					list: 'SelSprachen',
					text: "Sprache",
					type: "datalist",
				}
			},
			// OK
			function (data) {
				let result = [];
				let field = {};
				let rc = [];
				// von allen input elementen die data-id bzw. den value ermitteln
				// Sprache aus data-id
				let spras = document.getElementById("sprachen").value;
				rc = getDataIdFromOption('SelSprachen',spras);
				if (rc.code === 0) {
					field.name = 'sectionsid';
					field.wert = sectionsid;
					result.push(field);
					field = {};
					field.name = 'sequence';
					field.wert = sequence;
					result.push(field);
					field = {};
					field.name = 'sprasfr';
					field.wert = textspras;
					result.push(field);
					field = {};
					field.name = 'sprasto';
					field.wert = rc.id;
					result.push(field);
					field = {};
					field.name = 'textid';
					field.wert = textid;
					result.push(field);
					field = {};
				} 
				field = {};
				// Aufruf Text Übersetzung
				createNewSectionTextFromTranslation(result);
			},
			// cancel
			function () {
				// var output = document.querySelector("main pre");
				// if (output) {
				// 	output.textContent = "(kein Ergebnis)";
				// }
			}
		)
	});	
}