///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// mach Felder eingabebereit und setzt Buttons
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function makecollectionssectionsfieldseditable() {
    let frame = ".collectionsection_frame";
    // Felder enablen
    switchFields('enable',frame);
    let rc = setCollectionsSectionsButtons(frame,'collectionbutton','update');
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt buttons aktiv/inaktiv
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function setCollectionsSectionsButtons(frame,buttonclass,action) {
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
            if (button.classList.contains("updatebutton"))              
            {
                button.disabled = true;
            } else {
                button.removeAttribute("disabled");
            }
        } 
    } else {
        for (let button of buttons) {
            // copy button false nur wenn storetodb = 1 ist
            if (button.classList.contains("updatebutton") )
            {
                button.disabled = false;
            } else {
                button.disabled = true;
            }
        } 
    }

    return rc;
} 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sichert Collection section auf DB per fetch()
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updatecollectionssections(mode) {
    let url = '/updatecollsect/'+mode;
    let frame = ".collectionsection_frame";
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

    let erg = await postCollectionSectionToDb(request);
    // wenn rc = 0, data-mode auf 'update' setzen + +Button disabled negativ
    if (erg.rc === 0){
        frameelement.setAttribute("data-mode","update");
        frameelement.setAttribute("data-db","1");
    }
    console.log(erg);// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
    let rc = setCollectionsSectionsButtons(frame,'collectionbutton','restore');
    switchFields('disable',frame);
    populateMultiMessages(erg.messages);
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sendet fetch() Request 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function postCollectionSectionToDb(request) {
    const response = await fetch(request);
    const result = await response.json();
    return result;
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt alten Inhalt wieder ein, entfernt Eingabebereitschaft, enabled und disabled buttons
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function restorecollectionssectionsfields() {
    if (confirm("Änderungen wirklich verwerfen?") === false) {
        return false;
    } 
    let frame = ".collectionsection_frame";
    // Feldinhalte restoren
    resetForm("form_collectionsection");
    // Felder mit class = editable readonly setzen
    switchFields('disable',frame);
    let rc = setCollectionsSectionsButtons(frame,'collectionbutton','restore');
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
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// insertet einen Eintrag in Collections_Sections
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function insertCollectionSectiononDB(datapopup) {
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