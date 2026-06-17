'use strict';
document.addEventListener("DOMContentLoaded", function () {
	var titlebutton = document.querySelector("#createcolltitlebutton");
	var copybuttons = document.querySelectorAll('.copybutton');
	const collid = document.getElementById("collid");
	// Polyfill für Browser, die das dialog-Element nicht komplett unterstützen
	(function () {
		var backdrop;
		Array.prototype.slice.call(document.querySelectorAll("#my-colltitledialog"))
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
			Array.prototype.slice.call(document.querySelectorAll("#my-colltitledialog"))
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
	window.myCollTitleDialog = function (data, OK, cancel) {
			var dialog = document.querySelector("#my-colltitledialog"),
				buttonRow = document.querySelector("#my-colltitledialog .button-row"),
				heading = document.querySelector("#my-colltitledialog-heading"),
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
						
                        element = p.lastChild.appendChild(document.createElement("datalist"));
                        element.id = data[prop].list;
                        //<option data-id="<%- selvers.id %>" id="<%- selvers.name %>" value="<%- selvers.name %>"><%- selvers.name  %></option> 
						if ( prop === "sprachen" ){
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
				$('#my-colltitledialog').draggable({
					handle: ".my-colltitledialog"
				});
				dialog.showModal();
			}
		}
	    // anzeigen-Button aktivieren
        if (titlebutton) {
            titlebutton.addEventListener("click", async function () {
                myCollTitleDialog(
                    // data
                    {
                        instructions: {
                            text: "Sprache und Titel eingeben",
                            type: "info"
                        },
                        title: {
                            text: "Anlage neuer Titel",
                            type: "title"
                        },
						titel: {
							text: "Titel",
                            type: "input"
						},
						sprachen: {
								"default": "select a language ...",
								options: await getSprasForCollectionTitle(collid.value),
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
						let rcspras = [];
						// sprachen
						let spras = document.getElementById("sprachen").value;
						rcspras = getDataIdFromOption('SelSprachen',spras);
						if (rcspras.code === 0) {
							field.name = 'spras';
							field.wert = rcspras.id;
							result.push(field);
						} 
						rc = [];
						field = {};
						// titel
						let titel = document.getElementById("titel").value;
						if (titel && titel !== '') {
							field.name = 'title';
							field.wert = titel;
							result.push(field);
						} 
						field = {};
						// collid
						let collid = document.getElementById("collid");
						if (collid && collid !== '') {
							field.name = 'collectionid';
							field.wert = collid.value * 1;
							result.push(field);
						} 
						field = {};
						// route
						field.name = 'route';
						field.wert = 'createtitle';
						result.push(field);
						field = {};
						//Aufruf TitelGenerierung
						insertCollectionTitleonDB(result);
                    },
                    // cancel
                    function () {
                        // var output = document.querySelector("main pre");
                        // if (output) {
                        // 	output.textContent = "(kein Ergebnis)";
                        // }
                    });
            });
        }
		// anzeigen-Button aktivieren
        if (copybuttons) {
			copybuttons.forEach((button) => {
				button.addEventListener("click", async function () {
					myCollTitleDialog(
						// data
						{
							instructions: {
								text: "Sprache für Kopie eingeben",
								type: "info"
							},
							title: {
								text: "Kopie Titel",
								type: "title"
							},
							sprachen: {
									"default": "select a language ...",
									options: await getSprasForCollectionTitle(collid.value),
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
							let rcspras = [];
							let count = button.getAttribute('data-count');
							let title = document.getElementById('title_'+count).value;
							let foliobackgroundimage = document.getElementById('foliobackgroundimage_'+count).value;
							let imgcss = document.getElementById('imgcss_'+count).value;
							// sprachen
							let spras = document.getElementById("sprachen").value;
							rcspras = getDataIdFromOption('SelSprachen',spras);
							if (rcspras.code === 0) {
								field.name = 'spras';
								field.wert = rcspras.id;
								result.push(field);
							} 
							rc = [];
							field = {};
							// collid
							let collid = document.getElementById("collid");
							if (collid && collid !== '') {
								field.name = 'collectionid';
								field.wert = collid.value * 1;
								result.push(field);
							} 
							field = {};
							// route
							field.name = 'route';
							field.wert = 'createtitle';
							result.push(field);
							field = {};
							// title
							field.name = 'title';
							field.wert = title;
							result.push(field);
							field = {};
							// foliobackgroundimage
							field.name = 'foliobackgroundimage';
							field.wert = foliobackgroundimage;
							result.push(field);
							field = {};
							// imgcss
							field.name = 'imgcss';
							field.wert = imgcss;
							result.push(field);
							field = {};

							//Aufruf TitelGenerierung
							insertCollectionTitleonDB(result);
						},
						// cancel
						function () {
							// var output = document.querySelector("main pre");
							// if (output) {
							// 	output.textContent = "(kein Ergebnis)";
							// }
						});
				});
			});
        }
});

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
// Holt per Fetch die möglichen Zielsprachen
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getSprasForCollectionTitle(collid) {
    // Cursor auf wait setzen
    setCursorWait();
    // Routine im Server rufen, um Bücher zu lesen
    let url = '/getSprasForCollectionTitle/'+collid;
    let request = new Request(url, {
    method: 'POST',
    headers: {"Accept": "application/json"}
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