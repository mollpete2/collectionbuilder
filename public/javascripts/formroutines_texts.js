
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Hängt an bestimmete Felder ein Änderungsevent bei allen Texten
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function addTextEventsAfterDocumentLoad() {
    dialog = document.querySelector("dialog");
    let forms = document.querySelectorAll(".textform");
    for ( let form of forms) {
        let cnttxt = form.getAttribute("data-textcnt");
        let cntsecttxt = form.getAttribute("data-secttextcnt");
        document.getElementById("spras_"+cntsecttxt+'_'+cnttxt).addEventListener("change", function() {setTextAccHeaderSpras(this,cnttxt)});
        document.getElementById("type_"+cntsecttxt+'_'+cnttxt).addEventListener("change", function() {setTextAccHeaderType(this,cnttxt)});
        document.getElementById("menutext_"+cntsecttxt+'_'+cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cntsecttxt,cnttxt)});
        document.getElementById("imagetext_"+cntsecttxt+'_'+cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cntsecttxt,cnttxt)});
        document.getElementById("header_"+cntsecttxt+'_'+cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cntsecttxt,cnttxt)});
        document.getElementById("text_"+cntsecttxt+'_'+cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cntsecttxt,cnttxt)});
        document.getElementById("searchbuttonimage_"+cntsecttxt+'_'+cnttxt).addEventListener("change", function() {changeTextImage(this,cntsecttxt,cnttxt)});
        document.getElementById("searchbuttonfoliobackgroundimage_"+cntsecttxt+'_'+cnttxt).addEventListener("change", function() {changeTextFolioBackgroundImage(this,cntsecttxt,cnttxt)});
        
        // addEventToNewTranslateButton(cnttxt);
    }
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Hängt an bestimmete Felder ein Änderungsevent bei einem Text nach Neuanlage Text
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function addTextEvent(cntsecttxt,cnttxt){
    document.getElementById("spras_"+cnttxt).addEventListener("change", function() {setTextAccHeaderSpras(this,cnttxt)});
    document.getElementById("type_"+cnttxt).addEventListener("change", function() {setTextAccHeaderType(this,cnttxt)});
    document.getElementById("menutext_"+cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cnttxt)});
    document.getElementById("imagetext_"+cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cnttxt)});
    document.getElementById("header_"+cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cnttxt)});
    document.getElementById("text_"+cnttxt).addEventListener("change", function() {setTextAccHeaderDesc(cnttxt)});
    document.getElementById("searchbutton_"+cntsecttxt+'_'+cnttxt).addEventListener("change", function() {changeTextImage(this,cntsecttxt,cnttxt)});
    addEventToNewTranslateButton(cnttxt);
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// füllt die Felder im ACC-Header
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setTextAccHeaderDesc(cntsecttxt,cnttxt) {
    let replacelement = document.getElementById("accheaderdesc_"+cntsecttxt+'_'+cnttxt);
    let menutext = document.getElementById("menutext_"+cntsecttxt+'_'+cnttxt);
    let imagetext = document.getElementById("imagetext_"+cntsecttxt+'_'+cnttxt);
    let header = document.getElementById("header_"+cntsecttxt+'_'+cnttxt);
    let text = document.getElementById("text_"+cntsecttxt+'_'+cnttxt);
    
    if (menutext.value !== '' && menutext.value !== null) {
        replacelement.innerHTML = menutext.value.replace(/(<([^>]+)>)/ig, '') + "...";
        return;
    }
    if (imagetext.value !== '' && imagetext.value !== null) {
        replacelement.innerHTML = imagetext.value.replace(/(<([^>]+)>)/ig, '') + "...";
        return; 
    }
    if (header.value !== '' && header.value !== null) {
        replacelement.innerHTML = header.value.replace(/(<([^>]+)>)/ig, '') + "...";
        return; 
    }
    if (text.value !== '' && text.value !== null) {
        replacelement.innerHTML = text.value.slice(0,150).replace(/(<([^>]+)>)/ig, '') + "...";
        return; 
    }
    // wenn nichts belegt ist, alles auf null
    if (text.value === '' && header.value === '' && imagetext.value === '' && menutext.value === '') {
        replacelement.innerHTML = '';
    }
    
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// füllt Sprachenfeld im ACC-Header
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setTextAccHeaderSpras(selObj, cntsecttxt, cnttxt ) {
    // gesetzten Wert ermitteln
    let idx = selObj.selectedIndex; 
    // get the value of the selected option 
    let which = selObj.options[idx].value; 
    // wo soll der Wert hingeschrieben werden
    let replacespras = document.getElementById("accheaderspras_"+cntsecttxt+'_'+cnttxt);
    // Wenn Wert nicht 0, dann schreiben
    if (idx !== 0) {
        replacespras.innerHTML = which;
        // data-spras in id=text_image_frame_cnttxt setzen
        let zielitem = document.querySelector('#text_image_frame_'+cntsecttxt+'_'+cnttxt);
        zielitem.setAttribute("data-spras",which);
      return;
    }
    if (idx === 0) {
      replacespras.innerHTML = '';
    }
  }
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// füllt Type feld im ACC-Header
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setTextAccHeaderType(selObj, cntsecttxt, cnttxt ) {
    // gesetzten Wert ermitteln
    let idx = selObj.selectedIndex; 
    // get the value of the selected option 
    let which = selObj.options[idx].value; 
    // wo soll der Wert hingeschrieben werden
    let replacetype = document.getElementById("accheadertype_"+cntsecttxt+'_'+cnttxt);
    // Wenn Wert nicht 0, dann schreiben
    if (idx !== 0) {
        replacetype.innerHTML = which;
        // data-spras in id=text_image_frame_cnttxt setzen
        let zielitem = document.querySelector('#text_image_frame_'+cntsecttxt+'_'+cnttxt);
        zielitem.setAttribute("data-type",which);
      return;
    }
    if (idx === 0) {
      replacetype.innerHTML = '';
    }
  }
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// search Images from file manager
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function changeTextImage(input,cntsecttxt,cnttxt) {
    let reader;
    let box = document.getElementById("image_"+cntsecttxt+'_'+cnttxt);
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
function changeTextFolioBackgroundImage(input,cntsecttxt,cnttxt) {
    let reader;
    let box = document.getElementById("foliobackgroundimage_"+cntsecttxt+'_'+cnttxt);
    let text = '';

    reader = new FileReader();
    reader.onload = function(e) {
        text = input.value;
        box.value = text.replace("C:\\fakepath\\","");
    }
    reader.readAsDataURL(input.files[0]);
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt alten Inhalt wieder ein, entfernt Eingabebereitschaft, enabled und disabled buttons
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function restoretextsfields(cntsecttxt,cnttxt) {
    if (confirm("Änderungen wirklich verwerfen?") === false) {
       return false;
    } 
    //TODO: mode update oder create ermitteln
    let mode = document.querySelector('#text_image_frame_'+cntsecttxt+'_'+cnttxt).getAttribute("data-mode");
    // Form holen
    let searchstring = "textform_"+cntsecttxt+'_'+cnttxt;
    // Feldinhalte restoren
    resetForm(searchstring);
    // Editor auf readonly setzen
    // getting instance instead of new init
    let editor =  $('#text_'+cntsecttxt+'_'+cnttxt)[0]['data-froala.editor'];
    let folionoteseditor =  $('#folionotes_'+cntsecttxt+'_'+cnttxt)[0]['data-froala.editor'];
    turnoffeditor(editor); 
    turnoffeditor(folionoteseditor); 
    // Felder mit class = editable readonly setzen
    let frame = "#text_image_frame_"+cntsecttxt+'_'+cnttxt;
    switchFields('disable',frame);
    if (mode === 'create'){
     switchKeyFields('disable',frame);
    }
    // Buttons enablen= updatebutton + deletebutton / disablen = savebutton + cancelbutton
    let rc = setTextButtons(frame,'textbutton','restore');
    // ACC Header wiederherstellen
    setTextAccHeaderDesc( cntsecttxt,cnttxt );
    setTextAccHeaderSpras(document.getElementById("spras_"+cntsecttxt+'_'+cnttxt), cntsecttxt,cnttxt);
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
function setTextButtons(frame,buttonclass,action) {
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
                button.classList.contains("translatebutton") )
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
                button.classList.contains("translatebutton")
                )
            {
                if (button.classList.contains("copybutton") && storetodb !== 1){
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
function maketextfieldseditable(ident,editors = 1) {
    let editor = {};
    let folionoteseditor = {};
    //mode update oder create ermitteln
    let mode = document.querySelector('#text_image_frame_'+ ident).getAttribute("data-mode");
    if (editors === 1){
        // Editor auf editabele setzen
        // getting instance instead of new init
        editor =  $('#text_'+ident)[0]['data-froala.editor'];
        folionoteseditor =  $('#folionotes_'+ident)[0]['data-froala.editor'];
        turnoneditor(editor); 
        turnoneditor(folionoteseditor); 
    }
    // Felder mit class = editable readonly entfernen
    let frame = "#text_image_frame_"+ident;
    switchFields('enable',frame);
    // Buttons disablen= updatebutton + deletebutton / enablen = savebutton + cancelbutton
    let rc = setTextButtons(frame,'textbutton','update');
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
// sichert text auf DB per fetch()
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updatetext(ident) {
    let url = '';
    let mode = document.querySelector('#text_image_frame_'+ ident).getAttribute("data-mode");
    switch (mode) {
        case 'update':
            url = '/updatetext';
            break;
        case 'create':
            url = '/createtext';
            break;
        default:
            return alert('Kein Mode beim Sichern Button ermittelbar');
    }
    // Form ermitteln
    let searchform = "textform_" + ident;
    let searchimageframe = '#text_image_frame_' + ident;
    let imageframe = document.querySelector(searchimageframe);
    // form einlesen
    let form = document.getElementById(searchform);
    if (!searchform) {
        return alert('Form nicht gefunden');
    }
    let data = new FormData(form);
    //upload(data) per fetchAPI;
    let request = new Request(url, {
        method: 'POST',
        body: data,
        headers: {"Accept": "application/json"}
    });

    let erg = await sendRequestToServer(request);
    console.log(erg);// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
    switchFields('disable','#'+searchform);
    let editor =  $('#text_'+ident)[0]['data-froala.editor'];
    let folionoteseditor =  $('#folionotes_'+ident)[0]['data-froala.editor'];
    turnoffeditor(editor); 
    turnoffeditor(folionoteseditor); 
    if (mode === 'create') {
        switchKeyFields('disable',frame);
    }    
    //mode auf update ändern, wenn erfolgreich verbucht
    let zielitem = document.querySelector('#text_image_frame_'+ident);
    if (erg.rc === 0) {
        zielitem.setAttribute("data-mode","update");
        zielitem.setAttribute("data-spras",data.get('spras'));
        zielitem.setAttribute("data-db",1);
    } 
    let rc = setTextButtons(searchimageframe,'textbutton','restore');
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
function copytext(textid,textnr) {
    // Form lesen 
    let rc = getTextFormData(textnr);
    if (rc['code'] !== 0) {
        return alert(rc['message']);
    }
    let formdata = rc['data'];
    // bisherige Anzahl Texte leseen
    let newtxtcnt = newTextCounter();
    // Sprache wird nur für Quotes = immer englisch = 1 benötigt
    const url = '/selopttext/1';
    let selopts = fetch(url)
        .then((resp) => resp.json())
        .then(function(data) {           
            // HTML holen und aufbereiten +  + class="group_frame"=Eltern HTML als Child 
            let templatetexthtml = getTemplateText(data,parseInt(formdata.get('spras')),parseInt(formdata.get('type')),parseInt(formdata.get('isvideo')),parseInt(formdata.get('isfoliobackground')));
            // Textzähler im Kopf data-cnttxt im group_frame updaten
            setDataCnttxt(newtxtcnt);
            // Formdaten einsetzen
            let copiedtexthtml = insertFormData(templatetexthtml,formdata,newtxtcnt);
            // HTML einfügen 
            let div = document.getElementById( 'groupframe' );
            div.insertAdjacentHTML( 'afterbegin', copiedtexthtml );
            // editor in text aktivieren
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
function translatetext(collsectid,textnr) {
    // Form lesen 
    let rc = getTextFormData(textnr);
    if (rc['code'] !== 0) {
        return alert(rc['message']);
    }
    let datatotranslate = rc['data'];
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
                let templatetexthtml = getTemplateText(data,erg.translatedtext.spras,erg.translatedtext.secttexttype);
                // Textzähler im Kopf data-cnttxt im group_frame updaten
                setDataCnttxt(newtxtcnt);
                // Formdaten einsetzen
                let copiedtexthtml = insertFormDataFromTranslation(templatetexthtml,erg.translatedtext,newtxtcnt);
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
            } else {
                populateMultiMessages(erg.messages);
            }
               
        })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt die Felddaten des Form in ein Array
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getTextFormDataToArray(formdata) {
    let fields = [];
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
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// insert Formdata in new Text
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function insertFormData(html,formdata,txtnr) {
    let fields = getTextFormDataToArray(formdata);
    const re = /__cnttxt__/gi;
    newstr = html.replace(re, txtnr);
    const re12 = /__id__/gi;
    newstr = newstr.replace(re12,fields['id']);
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
function insertFormDataFromTranslation(html,formdata,txtnr) {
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
function getTemplateText(data,spras,texttype,isvideo,isfoliobackground) {
    let sprachen = data.languages;
    let styles = data.css;
    let types = data.sectypes;
    let htmlform =   "<form id=\"textform___cnttxt__\" class=\"textform\" method=\"POST\" data-textcnt=\"__cnttxt__\" data-mode=\"create\"> " +
                         "<div class=\"accheader\">" +
                             "<span class=\"accheader_arrow\"></span>" +
                             "<div class=\"accheader_content\">" +
                                 "<span class=\"accheader_gri_id\">__id__</span>" +
                                 "<span class=\"accheader_gri_spras\" id=\"accheaderspras___cnttxt__\"></span>" +
                                 "<span class=\"accheader_gri_type\" id=\"accheadertype___cnttxt__\"></span>" +
                                 "<span class=\"accheader_gri_desc\" id=\"accheaderdesc___cnttxt__\"></span>" +
                             "</div>" +
                         "</div>" +    
                         "<div class=\"text_image_frame\" id=\"text_image_frame___cnttxt__\" data-mode=\"create\" data-textsid=\"__id__\" data-spras=\"__spras__\" data-type=\"__type__\" data-db=\"0\">" +
                             "<div class=\"gri_textbuttons textbuttonframe___cnttxt__\">" +
                                 "<span>" +
                                     "<button type=\"button\" class=\"savebutton textbutton\" name=\"save_text___cnttxt__\" onclick=\"updatetext('textform___cnttxt__','__cnttxt__')\" disabled>" +
                                         "<img  src=\"/assets/images/diskette_1.svg\" width=\"48px\" height=\"48px\">" +
                                     "</button>" +
                                 "</span>" +
                                 "<span>" +
                                     "<button type=\"button\" class=\"cancelbutton textbutton\" name=\"cancel_text___cnttxt__\" onclick=\"restoretextsfields(__cnttxt__)\" disabled>" +
                                         "<img class=\"textbuttons\" name=\"cancel_text___cnttxt__\" src=\"/assets/images/cancel_button_1.svg\" width=\"48px\" height=\"48px\">" +
                                     "</button>" +
                                 "</span>" + 
                                 "<span>" +
                                     "<button type=\"button\" class=\"copybutton textbutton\" name=\"copy_text___cnttxt__\" onclick=\"copytext(__cnttxt__)\" disabled>" +
                                         "<img  src=\"/assets/images/copysheet1.svg\" width=\"48px\" height=\"48px\">" +
                                     "</button>" +
                                 "</span>" + 
                                 "<span>" +
                             "</span>" + 
                             "<span>" +
                                 "<button type=\"button\" class=\"translatebutton textbutton\" name=\"translate_title___cnttxt__\" onclick=\"translatetext(__id__,__cnttxt__)\" disabled>" +
                                     "<img  src=\"/assets/images/translatebutton.svg\" width=\"48px\" height=\"48px\">" +
                                 "</button>" +
                             "</span>" + 
                                 "<span>" +
                                     "<button type=\"button\" class=\"updatebutton textbutton\" name=\"update_text___cnttxt__\" onclick=\"maketextfieldseditable(__cnttxt__)\" >" +
                                         "<img src=\"/assets/images/bleistift_2.svg\" width=\"48px\" height=\"48px\">" +
                                     "</button>" +
                                 "</span>" + 
                                 "<span>" +
                                     "<button type=\"button\" class=\"deletebutton textbutton\" name=\"delete_text___cnttxt__\" onclick=\"deletetext(__cnttxt__)\">" +
                                         "<img class=\"textbuttons\" name=\"delete_text___cnttxt__\" src=\"/assets/images/muelleimer.svg\" width=\"48px\" height=\"48px\">" +
                                     "</button>" +
                                 "</span>" + 
                             "</div>" +
                             "<div class=\"gri_id\">" +
                                 "<label for=\"id\">TextId: </label>" +
                                 "<input name=\"id\" id=\"id___cnttxt__\" type=\"text\" value=\"__id__\" class=\"keyfieldid\" inert required>" +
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
                                 "<input name=\"isvideo\" id=\"isvideo___cnttxt__\" class=\"editable checkbox\" type=\"checkbox\" onclick='handleClick(this);' value=\"__isvideo__\" inert ";
                                 if (isvideo === 1){htmlform += "checked > "} else {htmlform += "> "};   
            htmlform +=     "</div>" +
                            "<div class=\"gri_isfoliobackground\">" +
                                 "<label for=\"isfoliobackground\">FBgr: </label>" +
                                 "<input name=\"isfoliobackground\" id=\"isfoliobackground___cnttxt__\" class=\"editable checkbox\" type=\"checkbox\" onclick='handleClick(this);' value=\"__isfoliobackground__\" inert " ;
                                 if (isfoliobackground === 1){htmlform += "checked > "} else {htmlform += "> "};   
            htmlform +=     "</div>" +   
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
function replacetemplatetexthtml(template,values,data) {
    const re = /__cnttxt__/gi;
    newstr = template.replace(re, values.newtxtcnt);
    
    // TODO: restlichen Platzhalter entfernen
    const re2 = /__header__/gi;
    if (data !== null){
      newstr = newstr.replace(re2, data.header);
    } else {
      newstr = newstr.replace(re2, '');   
    }
    const re3 = /__linktext__/gi;
    if (data !== null){
      newstr = newstr.replace(re3, data.linktext);
    } else {
      newstr = newstr.replace(re3, '');  
    }
    const re4 = /__link__/gi;
    if (data !== null){
      newstr = newstr.replace(re4, data.link);
    } else {
      newstr = newstr.replace(re4, '');
    }
    const re5 = /__menutext__/gi;
    if (data !== null){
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
    if (data !== null){
      newstr = newstr.replace(re11, data.text);
    } else {
      newstr = newstr.replace(re11, '');
    }
    const re12 = /__imagetextcss__/gi;
    newstr = newstr.replace(re12, '');
    const re13 = /__type_style__/gi;
    if (data !== null){
      newstr = newstr.replace(re13, data.type_style);
    } else {
      newstr = newstr.replace(re13, '');
    }
    const re14 = /__menutext_style__/gi;
    if (data !== null){
        newstr = newstr.replace(re14, data.menutext_style);
    } else {
        newstr = newstr.replace(re14, '');  
    }
    const re15 = /__imagetext_style__/gi;
    newstr = newstr.replace(re15, '');
    const re16 = /__header_style__/gi;
    if (data !== null){
      newstr = newstr.replace(re16, data.header_style);
    } else {
      newstr = newstr.replace(re16, '');
    }
    const re17 = /__linktext_style__/gi;
    if (data !== null){
      newstr = newstr.replace(re17, data.linktext_style);
    } else {
      newstr = newstr.replace(re17, '');
    }
    const re18 = /__text_style__/gi;
    if (data !== null){
      newstr = newstr.replace(re18, data.text_style);
    } else {
      newstr = newstr.replace(re18, '');
    }
    const re19 = /__biblecode__/gi;
    if (data !== null){
      newstr = newstr.replace(re19, data.biblecode);
    } else {
      newstr = newstr.replace(re19, '');
    }
    const re20 = /__isvideo__/gi;
    newstr = newstr.replace(re20, '');
    const re21 = /__ismenu__/gi;
    if (data !== null){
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
// entfernt gelöschten Text aus dem DOM
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function removeTextFromDom(text,secttextnr) {
    document.getElementById("secttexts_"+secttextnr).removeChild(text);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// löscht sectiontext auf DB per fetch()
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function deletetext(txtnr,secttextnr) {
    const url = '/deletetext';
    let frame = document.getElementById("text_image_frame_" + txtnr);
    let spras = document.querySelector("#text_image_frame_" + txtnr).getAttribute("data-spras");
    let id = document.querySelector("#text_image_frame_" + txtnr).getAttribute("data-id");
    let db = document.querySelector("#text_image_frame_" + txtnr).getAttribute("data-db");
    db = db * 1;
    if (db === 1){
        if (confirm("Text wirklich von der Datenbank löschen?") === false) {
            return false;
        }
        let data = {id: id, spras: spras};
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
                removeTextFromDom(frame,secttextnr);
                populateMultiMessages(value.messages);
                // accheader aktualisieren
            }
        }); 
    } else {
        if (confirm("Text wirklich vom Bildschirm löschen?") === false) {
            return false;
        }
        //Text Form aus DOM entfernen 
        removeTextFromDom(frame);
    }   
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// fügt einen neuen Text hinzu
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createTextonDB(type,datapopup = []) {
    // Definitions
    let url = '';
    let textdata = null;
    let spras = 1;
    url = new URL(window.location.href);

    let reroute = url.pathname;
    let formdata = await arrayToFormData(datapopup);
    // einfügen reroute
    formdata.append('reroute',reroute);
    // url anhand von data-route am Button im Formular festlegen
    let route = formdata.get('route');
    // Type abfragen: Shoutlink 
    if (type === 11){    
        if (route){
            url = '/' + route;
        }
        // Aufbau Request
        let request = new Request(url, {
            method: 'POST',
            body: formdata,
            headers: {"Accept": "application/json"}
        });
        // Abschicken Request
        let result = await sendRequestToServer(request);
        if (result){
            populateMultiMessages(result.messages);
            // Weiterleitung wenn alles ok
            if (result.rc === 0){
                window.location = reroute;
            }
        }
    }
    // Type abfragen: Kommentar 
    if (type === 21){
        if (route){
            url = '/' + route;
        }
        // Aufbau Request
        let request = new Request(url, {
            method: 'POST',
            body: formdata,
            headers: {"Accept": "application/json"}
        });
        // Abschicken Request
        let result = await sendRequestToServer(request);
        if (result){
            populateMultiMessages(result.messages);
            // Weiterleitung wenn alles ok
            if (result.rc === 0){
                window.location = reroute;
            }
        }
    }
     // Type abfragen: Header 
    if (type === 341){
        if (route){
            url = '/' + route;
        }
        // Aufbau Request
        let request = new Request(url, {
            method: 'POST',
            body: formdata,
            headers: {"Accept": "application/json"}
        });
        // Abschicken Request
        let result = await sendRequestToServer(request);
        if (result){
            populateMultiMessages(result.messages);
            // Weiterleitung wenn alles ok
            if (result.rc === 0){
                window.location = reroute;
            }
        }
    }
    //Type abfragen: Bibelvers
    if (type === 71){
        // Routine um Bibelvers auf DB anzulegen mit Eintrag sections_texts
        if (route){
            url = '/' + route;
        }
        // Aufbau Request
        let request = new Request(url, {
            method: 'POST',
            body: formdata,
            headers: {"Accept": "application/json"}
        });
        let result = await sendRequestToServer(request);
        if (result){
            populateMultiMessages(result.messages);
            // Weiterleitung wenn alles ok
            if (result.rc === 0){
                window.location = reroute;
            }
        }
    }
    //Type abfragen: mixed
    if (type === 10){
        // Routine um Bibelvers auf DB anzulegen mit Eintrag sections_texts
        if (route){
            url = '/' + route;
        }
        // Aufbau Request
        let request = new Request(url, {
            method: 'POST',
            body: formdata,
            headers: {"Accept": "application/json"}
        });
        let result = await sendRequestToServer(request);
        if (result){
            populateMultiMessages(result.messages);
            // Weiterleitung wenn alles ok
            if (result.rc === 0){
                window.location = reroute;
            }
        }
    }
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// fügt einen neuen Text hinzu
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createNewTextonScreen(type,datapopup = []) {
    // Definitions
    let url = '';
    let textdata = null;
    let spras = 1;
    let result = {};
    
    // Type abfragen und ggf. Quote oder Bibelverse holen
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
            let templatetexthtml = getTemplateText(data,spras,type);
            // Textzähler im Kopf data-cnttxt im group_frame updaten
            setDataCnttxt(defval.newtxtcnt);
            // neue sequence in defval zuweisen (höchster bisheriger + 10)
            defval.sequence = data.hightextsequence + 10;
            defval.id = data.hightextid.id + 1;
            // HTML aufbereiten
            let newtexthtml = replacetemplatetexthtml(templatetexthtml,defval,textdata);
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
            maketextfieldseditable(defval.newtxtcnt,0);
        })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// fügt einen neuen Text aus Übersetzung hinzu
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createNewTextFromTranslationonScreen(datapopup = []) {
    
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// fügt einen neuen Text aus Übersetzung hinzu
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createNewTextFromTranslationonDB(datapopup = []) {
    // Definitions
    let url = '/translatetext';
    
    let formdata = await arrayToFormData(datapopup);

    let request = new Request(url, {
                method: 'POST',
                body: formdata,
                headers: {"Accept": "application/json"}
            });
    let result = await sendRequestToServer(request);
    if (result){
        populateMultiMessages(result.messages);
        // Weiterleitung
        if (result.rc === 0 && route === 'createcollectionsectionfromshoutlink'){
            window.location = '/displaysection/'+result.sectionid+'/'+result.collectionid+'/'+result.sequence;
        } else if (result.rc === 0 && route === 'createcsectionfromshoutlink') {
            window.location = '/displaysection/'+result.sectionid;
        }
    }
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


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// triggert sections accordion
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function handleAccordionSections(sectid) {
    const urlParams = new URLSearchParams(window.location.search);
    const textid = urlParams.get('txt'); 
    var number = false;
    if (textid !== null){
        const frame = document.querySelector(".section_frame");
        //const sectid = frame.getAttribute('data-id');
        const accheader = document.querySelector("#accordion_"+sectid+'_'+textid);
        if (accheader){
            number = accheader.getAttribute('data-accno'); 
            number = number * 1; 
            accheader.scrollIntoView();
        }
    }

    $( function() {
        $( "#groupframe" ).accordion({
            heightStyle: "content",
            header: ".accheader_1",
            animate: 500,
            active: number,
            collapsible: true,
        });
    } );

}

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// triggert sectionstexts accordion
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function handleAccordionSectionsTexts(cntsecttxt,sectionsid,textsid) {
    const urlParams = new URLSearchParams(window.location.search);
    const txtid = urlParams.get('txt'); 
    const sprasid = urlParams.get('spras'); 
    var number = false;
    
    if (sprasid !== null){
        if (textsid * 1 === txtid * 1){
           const frame = document.querySelector("#secttexts_"+cntsecttxt); 
           if (frame) {
                // Sprache sprasid suchen in class=text_image_frame
                const txtframes = frame.getElementsByClassName('text_image_frame');
                if (txtframes){
                    // loop
                    for (let i = 0; i < txtframes.length; i++) {
                        //console.log(txtframes[i].textContent); // Greift auf das i-te Element zu
                        var spracheelement = txtframes[i].getAttribute('data-spras');
                        if (spracheelement && spracheelement === sprasid){
                            number = i;
                            break;
                        }
                    }
                }
           }
        }
    }

    $( function() {
        $( "#secttexts_"+cntsecttxt ).accordion({
            heightStyle: "content",
            header: ".accheader_2",
            animate: 500,
            active: number,
            collapsible: true,
        });
    } );

}
