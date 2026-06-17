'use strict';
document.addEventListener("DOMContentLoaded", function () {
	var popupsecurebutton = document.querySelectorAll(".popupsecure");
	// Polyfill für Browser, die das dialog-Element nicht komplett unterstützen
	(function () {
		var backdrop;
		Array.prototype.slice.call(document.querySelectorAll("#my-securedialog"))
			.forEach(function (dialog) {
				var callBacks = {
						cancel: function () {},
						ok: function () {}
					},
					close = dialog.querySelector(".close");
				if (!dialog.close) {
					dialog.close = function () {
						if (dialog.hasAttribute("open")) {
							dialog.removeAttribute("open");
						}
						if (backdrop && backdrop.parentNode) {
							backdrop.parentNode.removeChild(backdrop);
						}
					}
				}
				if (!dialog.show) {
					dialog.show = function () {
						var closeButton = dialog.querySelector(".close");
						dialog.setAttribute("open", "open");
						// after displaying the dialog, focus the closeButton inside it
						if (closeButton) {
							closeButton.focus();
						}
						if (!backdrop) {
							backdrop = document.createElement("div");
							backdrop.id = "backdrop";
						}
						document.body.appendChild(backdrop);
					}
				}
				dialog.setCallback = function (key, f) {
					callBacks[key] = f;
				};
				dialog.triggerCallback = function (key) {
					if (typeof callBacks[key] == "function") {
						callBacks[key]();
					}
				};
				if (close) {
					close.addEventListener("click", function () {
						dialog.close();
						dialog.triggerCallback("cancel");
					});
				}
				// handle buttons for user input
				["cancel", "ok"].forEach(function (n) {
					var button = dialog.querySelector('[name="' + n + '"]');
					if (button) {
						button.addEventListener("click", function () {
							dialog.close();
							dialog.triggerCallback(n);
						});
					}
				});
			});
		// ESC and ENTER closes open dialog and triggers corresponding callback
		document.addEventListener("keydown", function (event) {
			var currentElement = event.target || event.soureElement,
				prevent = (currentElement.tagName && currentElement.tagName.match(
					/^button|input|select|textarea$/i));
			Array.prototype.slice.call(document.querySelectorAll("#my-securedialog"))
				.forEach(function (dialog) {
					if (dialog.hasAttribute("open")) {
						// ENTER
						if (event.keyCode == 13 && !prevent) {
							dialog.close();
							setTimeout(function () {
								dialog.triggerCallback("ok");
							}, 50);
						}
						// ESC
						if (event.keyCode == 27) {
							dialog.close();
							setTimeout(function () {
								dialog.triggerCallback("cancel");
							}, 50);
						}
					}
				});
		}, true);
	}());
	// komplexere Dialog-Box anzeigen
	window.mySecureDialog = function (data, OK, cancel) {
			var dialog = document.querySelector("#my-securedialog"),
				buttonRow = document.querySelector("#my-securedialog .button-row"),
				heading = document.querySelector("#my-securedialog-heading"),
				element, p, prop;
			if (dialog && buttonRow) {
				// Standard-Titel
				if (heading) {
					heading.textContent = "Auswahl CSS Eigenschaften";
				}
				// jedes <ul> und <p> entfernen, außer <p class="button-row">
				Array.prototype.slice.call(dialog.querySelectorAll(
						"ul, p:not(.button-row)"))
					.forEach(function (p) {
						p.parentNode.removeChild(p);
					});
				// Elemente erstellen und gegebenenfalls mit Inhalten befüllen
				for (prop in data) {
					// alles bekommt ein <p> drumherum
					p = document.createElement("p");
					buttonRow.parentNode.insertBefore(p, buttonRow);
					// simple Textausgabe
					if (data[prop].type && data[prop].type == "info") {
						//p.textContent = data[prop].text;
						p.innerHTML = data[prop].text;
					}
					// anderer Titel
					if (data[prop].type && data[prop].type == "title" && heading) {
						heading.textContent = data[prop].text;
						// neues <p> wird hierfür nicht benötigt
						p.parentNode.removeChild(p);
					}
					// numerischer Wert
					if (data[prop].type && data[prop].type == "number") {
						// <label> als Kindelement für Beschriftung
						p.appendChild(document.createElement("label"));
						p.lastChild.appendChild(document.createTextNode(data[prop].text + " "));
						// <input type="number">
						element = p.appendChild(document.createElement("input"));
						if (data[prop].hasOwnProperty("max")) {
							element.max = data[prop]["max"];
						}
						if (data[prop].hasOwnProperty("min")) {
							element.min = data[prop]["min"];
						}
						if (data[prop].hasOwnProperty("step")) {
							element.step = data[prop]["step"];
						}
						element.name = prop;
						element.id = prop;
						element.type = "number";
						element.value = element.min = data[prop]["min"];
						if (data[prop].default) {
							element.value = data[prop].default;
						}
					}
					// Einfache Checkbox
					if (data[prop].type && data[prop].type == "secure") {
						// <label> als Kindelement für Beschriftung
						p.appendChild(document.createElement("label"));
						p.lastChild.appendChild(document.createTextNode(data[prop].text + " "));
						// <input type="checkbox">
						element = p.appendChild(document.createElement("input"));
						element.name = prop;
						element.id = prop;
						element.type = "checkbox";
					}
					// Mehrfachauswahl
					if (data[prop].type && data[prop].type == "multiple") {
						p.textContent = data[prop].text;
						// alle Optionen wandern in ein <ul>
						element = document.createElement("ul");
						element.id = data[prop].id;
						buttonRow.parentNode.insertBefore(element, buttonRow);
						data[prop].options.forEach(function (d, index) {
							var input = document.createElement("input"),
								label = document.createElement("label"),
								li = document.createElement("li");
							// <li> in <ul> einhängen
							element.appendChild(li);
							//input.id = prop + "-" + index;
							input.id = d.name;
							input.name = d.name;
							input.type = "checkbox";
							input.value = d.name;
							li.appendChild(input);
							label.htmlFor = d.name;
							label.textContent = " " + d.value;
							li.appendChild(label);
							if (data[prop].default && data[prop].default == d.value) {
								input.setAttribute("checked", "checked");
							}
						});
					}
					// Einfachauswahl mit select
					if (data[prop].type && data[prop].type == "select") {
						// <label> als Kindelement für Beschriftung
						p.appendChild(document.createElement("label"));
						p.lastChild.appendChild(document.createTextNode(data[prop].text + " "));
						// alle Optionen wandern in ein <ul>
						element = p.appendChild(document.createElement("select"));
						element.name = prop;
                        element.id = prop;
						data[prop].options.forEach(function (d) {
							var o = document.createElement("option");
							o.textContent = d;
							o.value = d;
							element.appendChild(o);
							if (data[prop].default && data[prop].default == d) {
								o.setAttribute("selected", "selected");
							}
						});
                        element.addEventListener("change", function() {getBooks(this)});
					}
                    // Einfachauswahl mit Data List
                    if (data[prop].type && data[prop].type == "datalist") {
						// <label> als Kindelement für Beschriftung
						element = p.appendChild(document.createElement("label"));
						element.setAttribute("for",prop);
						p.lastChild.appendChild(document.createTextNode(data[prop].text + " "));
						// alle Optionen wandern in ein <ul>
						element = p.appendChild(document.createElement("input"));
						element.name = prop;
                        element.id = prop;
                        element.type = 'search';
                        element.setAttribute("list",data[prop].list);
						if (prop === 'bibles'){
                        	element.addEventListener("change", function() {getBooks(this)});
						}
						if (prop === 'sprachen'){
                        	element.addEventListener("change", function() {getBiblesForLanguage(this)});
						}
                        element = p.lastChild.appendChild(document.createElement("datalist"));
                        element.id = data[prop].list;
                        //<option data-id="<%- selvers.id %>" id="<%- selvers.name %>" value="<%- selvers.name %>"><%- selvers.name  %></option> 
						data[prop].options.forEach(function (d) {
							var o = document.createElement("option");
							o.setAttribute("data-id",d.id);
							o.setAttribute("data-setiso",d.iso3);
							o.setAttribute("name",d.spras);
                            o.id = d.id;
							o.value = d.spras;
                            o.textContent = d.spras + ' / ' + d.iso3 + ' / ' + d.description;
							element.appendChild(o);
							if (data[prop].default && data[prop].default == d) {
								o.setAttribute("selected", "selected");
							}
						});
                        
					}
					// Texteingabe mit Input
					if (data[prop].type && data[prop].type == "input") {
						// <label> als Kindelement für Beschriftung
						p.appendChild(document.createElement("label"));
						p.lastChild.appendChild(document.createTextNode(data[prop].text));
						element = p.appendChild(document.createElement("input"));
						element.name = prop;
						element.id = prop;
						if (data[prop].default) {
							element.textContent = data[prop].default;
						}
					}
					// Texteingabe mit Textarea
					if (data[prop].type && data[prop].type == "text") {
						// <label> als Kindelement für Beschriftung
						p.appendChild(document.createElement("label"));
						p.lastChild.appendChild(document.createTextNode(data[prop].text));
						element = p.appendChild(document.createElement("textarea"));
						element.name = prop;
						element.id = prop;
						if (data[prop].default) {
							element.textContent = data[prop].default;
						}
					}
				}
				dialog.setCallback("cancel", cancel);
				dialog.setCallback("ok", function () {
					var result = {},
						elements;
					// Ergebnisse ermitteln
					for (prop in data) {
						elements = Array.prototype.slice.call(dialog.querySelectorAll(
							'[name^="' + prop + '"]'));
						if (data[prop].type && data[prop].type == "multiple") {
							result[prop] = [];
							elements.forEach(function (element) {
								if (element.checked) {
									result[prop].push(element.value);
								}
							});
						} else {
							if (data[prop].type != "title" && data[prop].type != "info") {
								result[prop] = null;
								if (elements[0]) {
									result[prop] = elements[0].value;
								}
							}
						}
					}
					// Ergebnisse an die Callback-Funktion zurück geben
					OK(result);
				});
				$('#my-securedialog').draggable({
					handle: ".mySecureDialog"
				});
				dialog.showModal();
			}
	}
	// anzeigen-Button aktivieren
    if (popupsecurebutton) {
			popupsecurebutton.forEach(async (item) => {
				let mainobjecttodelete = item.getAttribute('data-mainobject');
				let subobjecttodelete = item.getAttribute('data-subobject');
				let objectid = item.getAttribute('data-listitem');
				if (mainobjecttodelete === 'section'){
					item.addEventListener("click", async function () {
						let rcsubobj = await getObjectsToDelete(objectid,mainobjecttodelete);
						mySecureDialog(
							// data
							{
								title: {
									text: "Löschen " + mainobjecttodelete,
									type: "title"
								},
								instructions: {
									text: rcsubobj.text,
									type: "info"
								},
								rcsubobj
							},
							// OK
							async function (data) {
								console.log('Funktion gestartet')
								let result = [];
								let field = {};
								let rc = [];
								let rcsecure = [];
								let sections = document.getElementById("secure");
								
								
								// Url
								let route = item.getAttribute('data-route');
								let listitem = item.getAttribute('data-listitem');
								let frame = document.querySelector("#listitem_" + listitem );

								if (route && route !== '') {
									field.name = 'route';
									field.wert = route ;
									result.push(field);
								} 
								field = {};
								// Anzahl Unterobjekte übergeben
								for (const [key, value] of Object.entries(rcsubobj.objects)) {
									field.name = key;
									field.wert = value ;
									result.push(field);
									field = {};
								}
								//Aufruf route
								let erg = await callroutesection(result);
								if (erg.rc === 0) { 
									//Section aus Liste entfernen 
									removeListItemFromDom(frame);
									populateMultiMessages(erg.messages);
								}
								console.log('Funktion beendet')
							},
							// cancel
							function () {
								// var output = document.querySelector("main pre");
								// if (output) {
								// 	output.textContent = "(kein Ergebnis)";
								// }
							}
						);
					});
				} else {
					item.addEventListener("click", function () {
						if (mainobjecttodelete === 'collections_sections'){
							mySecureDialog(
							// data
							{
								title: {
									text: "Löschen " + mainobjecttodelete,
									type: "title"
								},
							},
							// OK
							async function (data) {
								console.log('Funktion gestartet')
								let result = [];
								let field = {};
								let rc = [];
								let rcsecure = [];
								let sections = document.getElementById("secure");

								// Url
								let route = item.getAttribute('data-route');
								let listitem = item.getAttribute('data-listitem');
								let frame = document.querySelector("#listitem_" + listitem );

								if (route && route !== '') {
									field.name = 'route';
									field.wert = route ;
									result.push(field);
								} 
								field = {};
								//Aufruf route
								let erg = await callroute(result,subobjecttodelete);
								if (erg.rc === 0) { 
									//Collection Section aus Liste entfernen 
									removeListItemFromDom(frame);
									populateMultiMessages(erg.messages);
								}
								console.log('Funktion beendet')
							},				
							// cancel
							function () {
								// var output = document.querySelector("main pre");
								// if (output) {
								// 	output.textContent = "(kein Ergebnis)";
								// }
							}
							);
						} else {	
						
						mySecureDialog(
							// data
							{
								title: {
									text: "Löschen " + mainobjecttodelete,
									type: "title"
								},
								secure: {
										text: subobjecttodelete + " von Datenbank löschen?",
										type: "secure",
									}
							},
							// OK
							async function (data) {
								console.log('Funktion gestartet')
								let result = [];
								let field = {};
								let rc = [];
								let rcsecure = [];
								let sections = document.getElementById("secure");
								
								if (sections !== null){
									field.name = 'del' + subobjecttodelete;
									field.wert = sections.checked;
									result.push(field);
									rc = [];
									field = {};
								}

								// Url
								let route = item.getAttribute('data-route');
								let listitem = item.getAttribute('data-listitem');
								let frame = document.querySelector("#listitem_" + listitem );

								if (route && route !== '') {
									field.name = 'route';
									field.wert = route ;
									result.push(field);
								} 
								field = {};
								//Aufruf route
								let erg = await callroute(result,subobjecttodelete);
								if (erg.rc === 0) { 
									//Collection Section aus Liste entfernen 
									removeListItemFromDom(frame);
									populateMultiMessages(erg.messages);
								}
								console.log('Funktion beendet')
							},
							// cancel
							function () {
								// var output = document.querySelector("main pre");
								// if (output) {
								// 	output.textContent = "(kein Ergebnis)";
								// }
							}
							);
						}
					});
				}


			});
    }
});
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ruft die Route auf
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function callroute(fields,subobjecttodelete){ 
	let route = '';
	let delobject = '';
	let delvalue = false;
	let data = new FormData();
	fields.forEach((item) => {
		if (item.name === 'del' + subobjecttodelete){
		 	data.append(item.name,item.wert) 
		}
		if (item.name === 'route'){
			route = item.wert;
		}
	})

	let request = new Request(route, {
        method: 'POST',
        body: data,
        headers: {"Accept": "application/json"}
    });

    let result = await sendRequestToServer(request);
	return result;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// ruft die Route für section auf
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function callroutesection(fields){ 
	let route = '';
	let delobject = '';
	let delvalue = false;
	let data = new FormData();
	fields.forEach((item) => {	
		if (item.name === 'route'){
			route = item.wert;
		} else {
			data.append(item.name,item.wert) 
		}
	})


	let request = new Request(route, {
        method: 'POST',
        body: data,
        headers: {"Accept": "application/json"}
    });

    let result = await sendRequestToServer(request);
	return result;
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
///////////////////////////////////////////////////////////////////////////////////////////////////
// Holt per Fetch die möglichen zu löschenden Unterobjekte
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getObjectsToDelete(objectid,mainobjecttodelete){
	// Initialization
	let url = null;
	let text = ``;
	let data = {};
	// Cursor auf wait setzen
    setCursorWait();
	if (mainobjecttodelete === 'section') {
		// Routine im Server rufen, um Löschobjekte zu ermitteln
    	url = '/deletesectionsafty/'+objectid;
	}
    
    let request = new Request(url, {
    method: 'POST',
    headers: {"Content-Type": "application/x-www-form-urlencoded",
              "Content-Type": "application/json"
             }
  	});
	let result = await sendRequestToServer(request);
	// Cursor wieder auf default setzen
	setCursorDefault();
	// wenn rc != 0, Abbruch
	if (!result.rc === 0){
		return text;
	}
	// Textaufbereitung
	text = "Folgende Objekte werden gelöscht: <br>" ;
	for (const [key, value] of Object.entries(result.objects)) {
		text = text + key + ': ' + value + "<br>";
	}
    data.text = text;
	data.objects = result.objects;
  	return data;
}