////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// zeigt mehrere Meldungen an
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function populateMultiMessages(messages){
    // Initialisierung
    //let messarray = [];    
    // wo anzeigen
    let anzeigeelement = document.getElementById("message");
    messages.forEach(function(message) {
        // let anzeigenklasse = '';
        // switch(true){
        //     case (message.rc === 0):
        //         anzeigenklasse = 'green';
        //         break;
        //     case (message.rc === 4):
        //         anzeigenklasse = 'yellow';
        //         break;    
        //     case (message.rc > 0):
        //         anzeigenklasse = 'red';
        //         break;
        // }
        // let messagestring = '<span class="'+anzeigenklasse+'">Code: '+message.rc+'/Type: '+message.type+'/Message: '+message.text+'</span>';
        // messarray.push(messagestring);
        populateMessage(message,anzeigeelement);
    });
    //anzeigeelement.innerHTML = messarray;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// zeigt Meldung an
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function populateMessage(nachricht,anzeigeelement){
    // wo anzeigen
    if (anzeigeelement === '' || typeof anzeigeelement === 'undefined'){
        anzeigeelement = document.getElementById("message");
    }
    let anzeigenklasse = '';
    switch(true){
        case (nachricht.rc === 0):
            anzeigenklasse = 'green';
        case (nachricht.rc === 4):
            anzeigenklasse = 'yellow';
            break;    
        case (nachricht.rc > 0):
            anzeigenklasse = 'red';
            break;
    }
    let messagestring = '<div class="'+ anzeigenklasse +'">Code: '+ nachricht.rc +' / Type: ' + nachricht.type + ' / Message: '+ nachricht.text +'</div>';
    anzeigeelement.innerHTML += messagestring;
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
            item.removeAttribute("inert");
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
            item.inert = true;
            }
            // auf Klasse editable prüfen und removen
            item.classList.remove("editable");
        }
    }  
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// switched Felder von editable auf readonly und umgekehrt
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function switchFields(mode,seekframe) {
    let frame = document.querySelector(seekframe);
    let itemstochange = frame.getElementsByClassName('editable');
    if (mode === 'enable') {
        for (let item of itemstochange) {
            // Unterscheidung nach select=disabled und input=readonly und checkbox=inert
            if (item.tagName === 'INPUT'){  
            item.removeAttribute("readonly");
            item.removeAttribute("disabled");
            }
            if (item.tagName === 'SELECT') {
            item.removeAttribute("disabled");
            item.removeAttribute("inert");
            }
            if (item.type === 'checkbox') {
            item.removeAttribute("inert");
            }
        }
    }
    if (mode === 'disable') {
        for (let item of itemstochange) {
            // Unterscheidung nach select=disabled und input=readonly
            if (item.tagName === 'INPUT'){  
                item.readOnly = true;
                item.disabled = true;
            }
            if (item.tagName === 'SELECT' ) {
                //item.disabled = true;
                item.inert = true;
            }
            if (item.type === 'checkbox') {
            item.inert = true;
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
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt den Wert eines Select Feldes
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function selectElement(id, valueToSelect) {    
    let element = document.getElementById(id);
    element.value = valueToSelect;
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
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// sendet fetch() Request 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function sendFetchRequest(request) {
    console.log('Funktion sendFetchRequest aufgerufen');
    const response = await fetch(request);
    const result = await response.json();
    return result;
} 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// liest Formular Feldwerte ein und ermittelt Vorbelegungswerte
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getFieldValues(formular){
    let rcfields = {};
    let formdata = new FormData(formular);
    //rcfields.gruppe = gruppe; wurde bislang zur Belegung des sectiontext.counter genommen = falsch! Counter muss berechnet werden
    return formdata;
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// erstellt Formular Feldwerte aus Object
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function objectToFormData(object){
    let rcfields = {};
    var formdata = new FormData();

    for ( var key in object ) {
        formdata.append(key, object[key]);
    }
    
    //rcfields.gruppe = gruppe; wurde bislang zur Belegung des sectiontext.counter genommen = falsch! Counter muss berechnet werden
    return formdata;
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
// sendet fetch() Request 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function sendRequestToServer(request) {
    return new Promise(async(resolve, reject) => {
        return resolve((await fetch(request)).json());
    })
} 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////7
// erstellt aus Array ein FormData Objekt
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function arrayToFormData(array) {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    array.forEach(function(field){
        formData.append(field.name,field.wert);
    })
    return resolve(formData);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// Holt per Fetch die Bibelversionen
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getBiblesForLanguage(input) {
    let message = {};
	let messages = [];
	// Cursor auf wait setzen
    setCursorWait();
	// Eintrag aus input-Feld holen
	let name = input.value;
	//wenn Feld leer nach Wechsel, Abbruch
	if (name === ''){
		return;
	} 
	let rc = getDataIdSetisoFromOption('SelSprachen',name);
	if (rc.code !== 0){
    //Fehlermeldung
	message.rc = 8;
	message.type = 'error';
	message.text = 'Fehler beim Lesen der ausgewählten Sprache';
    messages.push(message);
	message = {};
    populateMultiMessages(messages);
    // Cursor wieder auf default setzen
    setCursorDefault();
    return;
  }
  	// Routine im Server rufen, um Bücher zu lesen
    let url = '/getbiblesforlanguage/'+ rc.setiso;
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
  // rc === 0, Einmischen der Bibeln in Options
  populateBiblesInPopup(result.bibles);
  
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt aus Option die data-id
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function getDataIdSetisoFromOption(listId,optionId){
    let rc = [];
    rc['code'] = 8;
    let option = document.getElementById(listId).options.namedItem(optionId);
    if (option === null){
        return rc;
    }
    let id =  option.getAttribute("data-id");
    rc['id'] = id;
    rc['code'] = 0;
	let setiso =  option.getAttribute("data-setiso");
	rc['setiso'] = setiso;
    rc['code'] = 0;
    return rc;

}
///////////////////////////////////////////////////////////////////////////////////////////////////
// mischt die Bibel Bücher ins HTML ein
///////////////////////////////////////////////////////////////////////////////////////////////////
function populateBiblesInPopup(bibles){
	
    let datalist = document.getElementById('SelBibles');
	// erst Datalist Einträge löschen
	if (datalist !== null){
		while (datalist.firstChild) {
			datalist.removeChild(datalist.firstChild);
		}
		// neue Einträge setzen
		bibles.forEach(function (d) {
			let o = document.createElement("option");
			o.setAttribute("data-id",d.id);
			o.id = d.name;
			o.value = d.name;
			o.textContent = d.name;
			datalist.appendChild(o);
		});
	}
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// entfernt Listeneintrag
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function removeListItemFromDom(item){
    document.querySelector(".list_content").removeChild(item);
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// setzt Checkboxwert
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function handleClick(cb) {
    if (cb.checked === false){
        cb.checked = false;
        cb.value = "0";
    } else {
        cb.checked = true;
        cb.value = "1";
    }
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// Holt per Fetch die möglichen Zielsprachen
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getSprasForSectionText() {
    // Cursor auf wait setzen
    setCursorWait();
    // Routine im Server rufen, um Bücher zu lesen
    let url = '/getSprasForSectionText';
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
  if (result.rc !== 0 && result.rc !== '0'){
    return;
  }
  return result.sprachen;
}