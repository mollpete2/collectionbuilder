'use strict';
document.addEventListener("DOMContentLoaded", function () {
	var translateButton = document.getElementsByClassName("translatebutton textbutton");
	// Polyfill für Browser, die das dialog-Element nicht komplett unterstützen
	(function () {
		var backdrop;
		Array.prototype.slice.call(document.querySelectorAll("#my-transdialog"))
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
			Array.prototype.slice.call(document.querySelectorAll("#my-transdialog"))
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
	window.myTransDialog = function (data, OK, cancel) {
			var dialog = document.querySelector("#my-transdialog"),
				buttonRow = document.querySelector("#my-transdialog .button-row"),
				heading = document.querySelector("#my-transdialog-heading"),
				element, p, prop;
			if (dialog && buttonRow) {
				// Standard-Titel
				if (heading) {
					heading.textContent = "Eingabe";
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
						p.textContent = data[prop].text;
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
                            o.id = d.id;
							o.value = d.id;
                            o.textContent = d.spras + ' / ' + d.set + ' / ' + d.description;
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
				$('#my-transdialog').draggable({
					handle: ".my-transdialog"
				});
				dialog.showModal();
			}
		}
	// anzeigen-Button aktivieren
	if (translateButton) {
		var textid = 0;
		var textspras = 0;
		var sequence = 0;
		var sectionsid = 0;
		var texttype = 0;
		for(var i = 0; i < translateButton.length; i++) {
			translateButton[i].addEventListener("click", async function () {
				textid = this.getAttribute('data-textid');
				textspras = this.getAttribute('data-textspras');
				texttype = this.getAttribute('data-type');
				if (texttype * 1 === 7){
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
							},
							bibles: {
								"default": "select a bible ...",
								options: [],
								list: 'SelBibles',
								text: "Bibel",
								type: "datalist"
							},
						},
						// OK
						function (data) {
							let result = [];
							let field = {};
							let rcspras = [];
							let rcbible = [];
							// von allen input elementen die data-id bzw. den value ermitteln
							// Sprache aus data-id
							let spras = document.getElementById("sprachen").value;
							let bible = document.getElementById("bibles").value;
							rcspras = getDataIdFromOption('SelSprachen',spras);
							rcbible = getDataIdFromOption('SelBibles',bible);
							
							if (rcspras.code === 0) {
								field.name = 'spras';
								field.wert = textspras;
								result.push(field);
								field = {};
								field.name = 'sprasto';
								field.wert = rcspras.id;
								result.push(field);
								field = {};
								field.name = 'id';
								field.wert = textid;
								result.push(field);
								field = {};
								field.name = 'bibleversion';
								field.wert = rcbible.id;
								result.push(field);
								field = {};
								field.name = 'biblename';
								field.wert = bible;
								result.push(field);
								field = {};
								field.name = 'type';
								field.wert = texttype;
								result.push(field);
								field = {};
							} 
							field = {};
							// Aufruf Text Übersetzung
							createNewTextFromTranslation(result);
						},
						// cancel
						function () {
							// var output = document.querySelector("main pre");
							// if (output) {
							// 	output.textContent = "(kein Ergebnis)";
							// }
						}
					)
				} else {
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
						},
					},
					// OK
					function (data) {
						let result = [];
						let field = {};
						let rcspras = [];
						// von allen input elementen die data-id bzw. den value ermitteln
						// Sprache aus data-id
						let spras = document.getElementById("sprachen").value;
						rcspras = getDataIdFromOption('SelSprachen',spras);
						if (rcspras.code === 0) {
							field = {};
							field.name = 'spras';
							field.wert = textspras;
							result.push(field);
							field = {};
							field.name = 'sprasto';
							field.wert = rcspras.id;
							result.push(field);
							field = {};
							field.name = 'id';
							field.wert = textid;
							result.push(field);
							field = {};
							field.name = 'type';
							field.wert = texttype;
							result.push(field);
							field = {};
						} 
						field = {};
						// Aufruf Text Übersetzung
						createNewTextFromTranslation(result);
					},
					// cancel
					function () {
						// var output = document.querySelector("main pre");
						// if (output) {
						// 	output.textContent = "(kein Ergebnis)";
						// }
					}
				)
				}
			});	
		}
	}
});
///////////////////////////////////////////////////////////////////////////////////////////////////
// Holt per Fetch die möglichen Zielsprachen
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getSprasForSectionTextTranslation(textid,spras) {
    // Cursor auf wait setzen
    setCursorWait();
    // Routine im Server rufen, um Bücher zu lesen
    let url = '/getSprasForSectionTextTranslation/'+textid+'/'+spras;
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
  return result.sprachen;
}


///////////////////////////////////////////////////////////////////////////////////////////////////
// mischt die Bibel Bücher ins HTML ein
///////////////////////////////////////////////////////////////////////////////////////////////////
function populateSprasInPopup(languages){
    let datalist = document.getElementById('SelTranslateSpras');
	// erst Datalist Einträge löschen
	while (datalist.firstChild) {
		datalist.removeChild(datalist.firstChild);
	}
	// neue Einträge setzen
	languages.sprachen.forEach(function (d) {
		let o = document.createElement("option");
		o.setAttribute("data-id",d.id);
		o.id = d.id;
		o.value = d.spras;
		o.textContent = d.description;
		datalist.appendChild(o);
	});
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// fügt einen neuen Text aus einer Übersetzung hinzu
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createNewTextFromTranslation(datapopup = []) {
    // Definitions
    let url = '/createTextFromTranslation';
    let reroute = window.location.pathname;
    
    
	let formdata = await arrayToFormData(datapopup);
	// formdata.append('routetocall',window.location.href);
	
	let request = new Request(url, {
		method: 'POST',
		body: formdata,
		headers: {"Accept": "application/json"}
	});
	let result = await sendRequestToServer(request);
	if (result){
		populateMultiMessages(result.messages);
		if (result.rc === 0){
			reroute = reroute + '?txt='+result.texttoopen + '&spras=' + result.sprastoopen
			window.location = reroute;	
		}
		
	}
}
