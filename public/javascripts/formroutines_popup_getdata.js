'use strict';
document.addEventListener("DOMContentLoaded", function () {
	var quotebutton = document.querySelector("#createQuote");
	var quoteOnDBbutton = document.querySelector("#createQuoteonDB");
    var biblebutton = document.querySelector("#createBibleVerse");
	var bibleOnDBbutton = document.querySelector("#createBibleVerseonDB");
	var commentbutton = document.querySelector("#createComment");
	var commentOnDBbutton = document.querySelector("#createCommentonDB");
	var headerbutton = document.querySelector("#createHeader");
	var headerOnDBbutton = document.querySelector("#createHeaderonDB");
	var collectionsectionOnDBbutton = document.querySelector("#createCollectionSectiononDB");
	// Polyfill für Browser, die das dialog-Element nicht komplett unterstützen
	(function () {
		var backdrop;
		Array.prototype.slice.call(document.querySelectorAll("#my-dialog0"))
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
				if (close && !close.dataset.dialogBound) {
					close.dataset.dialogBound = 'true';
					close.addEventListener("click", function () {
						dialog.close();
						dialog.triggerCallback("cancel");
					});
				}
				// handle buttons for user input
			["cancel", "ok"].forEach(function (n) {
					var button = dialog.querySelector('[name="' + n + '"]');
					if (button && !button.dataset.dialogBound) {
						button.dataset.dialogBound = 'true';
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
			Array.prototype.slice.call(document.querySelectorAll("#my-dialog0"))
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
	window.myDialog0 = function (data, OK, cancel) {
			var dialog = document.querySelector("#my-dialog0"),
				buttonRow = document.querySelector("#my-dialog0 .button-row"),
				heading = document.querySelector("#my-dialog0-heading"),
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
							if (prop === 'sprachen'){
								o.setAttribute("data-id",d.id);
								o.setAttribute("data-setiso",d.iso3);
								o.setAttribute("name",d.spras);
								o.id = d.id;
								o.value = d.spras;
								o.textContent = d.spras + ' / ' + d.iso3 + ' / ' + d.description;
							}
							if (prop === 'secttype'){
								o.setAttribute("data-id",d.id);
								o.setAttribute("name",d.id);
								o.id = d.id;
								o.value = d.id;
								o.textContent = d.id + ' / ' + d.type;
							}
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
				$('#my-dialog0').draggable({
					handle: ".my-dialog0"
				});
				dialog.showModal();
			}
		}
	    // anzeigen-Button aktivieren
        if (quotebutton) {
            quotebutton.addEventListener("click", async function () {
                myDialog0(
                    // data
                    {
                        instructions: {
                            text: "Geben Sie den kopierten Link von einem Zitat aus www.the-shout.com in das Feld per copy und paste ein",
                            type: "info"
                        },
                        title: {
                            text: "Zitat Link",
                            type: "title"
                        },
						sprachen: {
								"default": "select a language ...",
								options: await getSprasForSectionText(),
								list: 'SelSprachen',
								text: "Sprache",
								type: "datalist",
							},
                        link: {
                            text: "Link",
                            type: "text"
                        }
                    },
                    // OK
                    function (data) {
                        let result = [];
						let field = {};
						let rc = [];
						let rcspras = [];
						let spras = document.getElementById("sprachen").value;
						rcspras = getDataIdFromOption('SelSprachen',spras);
						if (rcspras.code === 0) {
							field.name = 'spras';
							field.wert = rcspras.id;
							result.push(field);
						} 
						rc = [];
						field = {};
						// von allen input elementen die data-id bzw. den value ermitteln
						// Link
						let name = document.getElementById("link").value;
						if (name && name !== '') {
							field.name = 'link';
							field.wert = name;
							result.push(field);
						} 
						name = '';
						field = {};
						//Aufruf Text Generierung
						createNewSectionTextonScreen(1,result);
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
		if (quoteOnDBbutton) {
            quoteOnDBbutton.addEventListener("click", async function () {
                myDialog0(
                    // data
                    {
                        instructions: {
                            text: "Geben Sie den kopierten Link von einem Zitat aus www.the-shout.com in das Feld per copy und paste ein",
                            type: "info"
                        },
                        title: {
                            text: "Zitat Link",
                            type: "title"
                        },
                        sprachen: {
								"default": "select a language ...",
								options: await getSprasForSectionText(),
								list: 'SelSprachen',
								text: "Sprache",
								type: "datalist",
							},
						link: {
                            text: "Link",
                            type: "text"
                        }
                    },
                    // OK
                    function (data) {
                        let result = [];
						let field = {};
						let rc = [];
						let rcspras = [];
						// data-sectid
						let sectid = quoteOnDBbutton.getAttribute('data-sectid');
						if (sectid && sectid !== '') {
							field.name = 'sectid';
							field.wert = sectid;
							result.push(field);
						} 
						field = {};
						// von allen input elementen die data-id bzw. den value ermitteln
						let spras = document.getElementById("sprachen").value;
						rcspras = getDataIdFromOption('SelSprachen',spras);
						if (rcspras.code === 0) {
							field.name = 'spras';
							field.wert = rcspras.id;
							result.push(field);
						} 
						rc = [];
						field = {};
						// Link
						let link = document.getElementById("link").value;
						if (link && link !== '') {
							field.name = 'link';
							field.wert = link;
							result.push(field);
						} 
						field = {};
						// collid
						let collid = document.getElementById("collectionid");
						if (collid && collid !== '') {
							field.name = 'collectionid';
							field.wert = collid.textContent * 1;
							result.push(field);
						}
						field = {};
						// data-route
						let route = quoteOnDBbutton.getAttribute('data-route');
						if (route && route !== '') {
							field.name = 'route';
							field.wert = route;
							result.push(field);
						} 
						field = {};
						//Aufruf Text Generierung
						createTextonDB(11,result);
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
    	if (biblebutton) {
            //var biblesarray = getBibles();
            biblebutton.addEventListener("click", async function () {
                myDialog0(
                    // data
                    {
                        instructions: {
                            text: "Geben Sie die Bibeldaten ein",
                            type: "info"
                        },
                        title: {
                            text: "Bibeldaten",
                            type: "title"
                        },
                        sprachen: {
								"default": "select a language ...",
								options: await getSprasForSectionText(),
								list: 'SelSprachen',
								text: "Sprache",
								type: "datalist",
							},
                        bibles: {
                            "default": "select a bible ...",
                            options: await getBibles(),
							list: 'SelBibles',
                            text: "Bibel",
                            type: "datalist"
                        },
						books: {
							"default": "select a book ...",
							options: [],
							list: 'SelBooks',
							text: "Bücher",
                            type: "datalist"
						},
						chapters: {
							text: 'Kapitel',
							type: 'number'
						},
						versefr: {
							text: 'Vers',
							type: 'number'
						},
						verseto: {
							text: 'bis Vers',
							type: 'number'
						}
                        
						
						
						
						// age: {
                        // 	"default": 18,
                        // 	"max": 150,
                        // 	"min": 0,
                        // 	step: 1,
                        // 	text: "Alter",
                        // 	type: "number"
                        // },
                        // preferences: {
                        // 	"default": "Pop",
                        // 	options: ["Jazz", "Swing", "Latin", "Klassik", "Hiphop", "Pop"],
                        // 	text: "Diese Musik mag ich gerne",
                        // 	type: "multiple"
                        // },
                    },
                    // OK
                    function (data) {
                        let result = [];
						let field = {};
						let rc = [];
						let rcspras = [];
						let spras = document.getElementById("sprachen").value;
						rcspras = getDataIdFromOption('SelSprachen',spras);
						if (rcspras.code === 0) {
							field.name = 'spras';
							field.wert = rcspras.id;
							result.push(field);
						} 
						rc = [];
						field = {};
						// von allen input elementen die data-id bzw. den value ermitteln
						// Bibel aus data-id
						let name = document.getElementById("bibles").value;
						rc = getDataIdFromOption('SelBibles',name);
						if (rc.code === 0) {
							field.name = 'bibles';
							field.wert = rc.id;
							result.push(field);
						} 
                        rc = [];
						name = '';
						field = {};
						// Books aus data-id
						name = document.getElementById("books").value;
						rc = getDataIdFromOption('SelBooks',name);
						if (rc.code === 0) {
							field.name = 'books';
							field.wert = rc.id;
							result.push(field);
						} 
						rc = [];
						name = '';
						field = {};
						// chapter
						name = document.getElementById("chapters").value;
						if (name !== '') {
							field.name = 'chapters';
							field.wert = name;
							result.push(field);
						} 
						name = '';
						field = {};
						// versefr
						name = document.getElementById("versefr").value;
						if (name !== '') {
							field.name = 'versefr';
							field.wert = name;
							result.push(field);
						} 
						name = '';
						field = {};
						// verseto
						name = document.getElementById("verseto").value;
						field.name = 'verseto';
						field.wert = name;
						result.push(field);
						name = '';
						field = {};
						
						// Aufruf Text Generierung
						createNewSectionTextonScreen(7,result);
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
		if (bibleOnDBbutton) {
            //var biblesarray = getBibles();
            bibleOnDBbutton.addEventListener("click", async function () {
                myDialog0(
                    // data
                    {
                        instructions: {
                            text: "Geben Sie die Bibeldaten ein",
                            type: "info"
                        },
                        title: {
                            text: "Bibeldaten",
                            type: "title"
                        },
                        // bible: {
                        // 	text: "Bibel",
                        // 	type: "text"
                        // }
                        sprachen: {
								"default": "select a language ...",
								options: await getSprasForSectionText(),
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
						books: {
							"default": "select a book ...",
							options: [],
							list: 'SelBooks',
							text: "Bücher",
                            type: "datalist"
						},
						chapters: {
							text: 'Kapitel',
							type: 'number'
						},
						versefr: {
							text: 'Vers',
							type: 'number'
						},
						verseto: {
							text: 'bis Vers',
							type: 'number'
						}
                    },
                    // OK
                    async function (data) {
                        let result = [];
						let field = {};
						let rc = [];
						let rcspras = [];
						// data-sectid
						let sectid = quoteOnDBbutton.getAttribute('data-sectid');
						if (sectid && sectid !== '') {
							field.name = 'sectid';
							field.wert = sectid;
							result.push(field);
						} 
						field = {};
						// spras
						let spras = document.getElementById("sprachen").value;
						rcspras = getDataIdFromOption('SelSprachen',spras);
						if (rcspras.code === 0) {
							field.name = 'spras';
							field.wert = rcspras.id;
							result.push(field);
						} 
						rc = [];
						field = {};

						// von allen input elementen die data-id bzw. den value ermitteln
						// Bibel aus data-id
						let name = document.getElementById("bibles").value;
						rc = getDataIdFromOption('SelBibles',name);
						if (rc.code === 0) {
							field.name = 'bibles';
							field.wert = rc.id;
							result.push(field);
						} 
                        rc = [];
						name = '';
						field = {};
						// Books aus data-id
						name = document.getElementById("books").value;
						rc = getDataIdFromOption('SelBooks',name);
						if (rc.code === 0) {
							field.name = 'books';
							field.wert = rc.id;
							result.push(field);
						} 
						rc = [];
						name = '';
						field = {};
						// chapter
						name = document.getElementById("chapters").value;
						if (name !== '') {
							field.name = 'chapters';
							field.wert = name;
							result.push(field);
						} 
						name = '';
						field = {};
						// versefr
						name = document.getElementById("versefr").value;
						if (name !== '') {
							field.name = 'versefr';
							field.wert = name;
							result.push(field);
						} 
						name = '';
						field = {};
						// verseto
						name = document.getElementById("verseto").value;
						field.name = 'verseto';
						field.wert = name;
						result.push(field);
						name = '';
						field = {};
						// collid
						let collid = document.getElementById("collectionid");
						if (collid && collid !== '') {
							field.name = 'collectionid';
							field.wert = collid.textContent * 1;
							result.push(field);
						} 
						field = {};
						// data-route
						let route = bibleOnDBbutton.getAttribute('data-route');
						if (route && route !== '') {
							field.name = 'route';
							field.wert = route;
							result.push(field);
						} 
						field = {};
						// Aufruf Text Generierung
						let test = await createTextonDB(71,result);
						console.log(test);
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
		if (commentbutton) {
            commentbutton.addEventListener("click", async function () {
                myDialog0(
                    // data
                    {
                        instructions: {
                            text: "Geben Sie einen Kommentar ein und wählen ggf. Hintergrund und Rahmen aus",
                            type: "info"
                        },
                        title: {
                            text: "Kommentar",
                            type: "title"
                        },
						sprachen: {
								"default": "select a language ...",
								options: await getSprasForSectionText(),
								list: 'SelSprachen',
								text: "Sprache",
								type: "datalist",
							},
						header: {
							text: "Header",
							type: "input"
						},
                        comment: {
                            text: "Kommentar",
                            type: "text"
                        },
						style: {
                        	//options: ["mit Rahmen", "mit Hintergrundfarbe"],
							options: [{name: "frame",value: "mit Rahmen"},{name: "bgcol",value: "mit Hintergrundfarbe"}],
                        	text: "Style",
                        	type: "multiple",
							id: "stylecomment"
                        }
                    },
                    // OK
                    function (data) {
                        let result = [];
						let field = {};
						let rc = [];
						let rcspras = [];
						let spras = document.getElementById("sprachen").value;
						rcspras = getDataIdFromOption('SelSprachen',spras);
						if (rcspras.code === 0) {
							field.name = 'spras';
							field.wert = rcspras.id;
							result.push(field);
						} 
						rc = [];
						field = {};
						// von allen input elementen die data-id bzw. den value ermitteln
						// header
						let header = document.getElementById("header").value;
						if (header && header !== '') {
							field.name = 'header';
							field.wert = header;
							result.push(field);
						} 
						field = {};
						// comment
						let comment = document.getElementById("comment").value;
						if (comment && comment !== '') {
							field.name = 'comment';
							field.wert = comment;
							result.push(field);
						} 
						field = {};
						// style
						let style = document.getElementById("stylecomment");
						if (style){
							let inputs = style.querySelectorAll('input[type="checkbox"]');
							inputs.forEach((item) => {
								field.name = item.name;
								if (item.checked){
									field.wert = true;
								} else {
									field.wert = false;
								}
								result.push(field);
								field = {};
							})							
						}
						// collid
						let collid = document.getElementById("collectionid");
						if (collid && collid !== '') {
							field.name = 'collectionid';
							field.wert = collid.textContent * 1;
							result.push(field);
						} 
						field = {};
						//Aufruf Text Generierung
						createNewSectionTextonScreen(2,result);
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
		if (commentOnDBbutton) {
            commentOnDBbutton.addEventListener("click", async function () {
                myDialog0(
                    // data
                    {
                        instructions: {
                            text: "Geben Sie einen Kommentar ein und wählen ggf. Hintergrund und Rahmen aus",
                            type: "info"
                        },
                        title: {
                            text: "Kommentar",
                            type: "title"
                        },
						sprachen: {
								"default": "select a language ...",
								options: await getSprasForSectionText(),
								list: 'SelSprachen',
								text: "Sprache",
								type: "datalist",
							},
						header: {
							text: "Header",
							type: "input"
						},
                        comment: {
                            text: "Kommentar",
                            type: "text"
                        },
						style: {
                        	//options: ["mit Rahmen", "mit Hintergrundfarbe"],
							options: [{name: "frame",value: "mit Rahmen"},{name: "bgcol",value: "mit Hintergrundfarbe"}],
                        	text: "Style",
                        	type: "multiple",
							id: "stylecomment"
                        }
                    },
                    // OK
                    function (data) {
                        let result = [];
						let field = {};
						let rc = [];
						let rcspras = [];
						// data-sectid
						let sectid = quoteOnDBbutton.getAttribute('data-sectid');
						if (sectid && sectid !== '') {
							field.name = 'sectid';
							field.wert = sectid;
							result.push(field);
						} 
						field = {};
						// spras
						let spras = document.getElementById("sprachen").value;
						rcspras = getDataIdFromOption('SelSprachen',spras);
						if (rcspras.code === 0) {
							field.name = 'spras';
							field.wert = rcspras.id;
							result.push(field);
						} 
						rc = [];
						field = {};

						// von allen input elementen die data-id bzw. den value ermitteln
						// header
						let header = document.getElementById("header").value;
						if (header && header !== '') {
							field.name = 'header';
							field.wert = header;
							result.push(field);
						} 
						field = {};
						// comment
						let comment = document.getElementById("comment").value;
						if (comment && comment !== '') {
							field.name = 'comment';
							field.wert = comment;
							result.push(field);
						} 
						field = {};
						// style
						let style = document.getElementById("stylecomment");
						if (style){
							let inputs = style.querySelectorAll('input[type="checkbox"]');
							inputs.forEach((item) => {
								field.name = item.name;
								if (item.checked){
									field.wert = true;
								} else {
									field.wert = false;
								}
								result.push(field);
								field = {};
							})							
						}
						// collid
						let collid = document.getElementById("collectionid");
						if (collid && collid !== '') {
							field.name = 'collectionid';
							field.wert = collid.textContent * 1;
							result.push(field);
						} 
						field = {};
						// data-route
						let route = commentOnDBbutton.getAttribute('data-route');
						if (route && route !== '') {
							field.name = 'route';
							field.wert = route;
							result.push(field);
						} 
						field = {};
						//Aufruf Text Generierung
						createTextonDB(21,result);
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
		if (headerbutton) {
            headerbutton.addEventListener("click", async function () {
                myDialog0(
                    // data
                    {
                        instructions: {
                            text: "Geben Sie eine Überschrift ein und wählen ggf. den Style aus",
                            type: "info"
                        },
                        title: {
                            text: "Überschrift",
                            type: "title"
                        },
						sprachen: {
								"default": "select a language ...",
								options: await getSprasForSectionText(),
								list: 'SelSprachen',
								text: "Sprache",
								type: "datalist",
							},
						header: {
							text: "Header",
							type: "input"
						},
						style: {
                        	//options: ["mit Rahmen", "mit Hintergrundfarbe"],
							options: [{name: "subheader",value: "subheader"}],
                        	text: "Style",
                        	type: "multiple",
							id: "styleheader"
                        }
                    },
                    // OK
                    function (data) {
                        let result = [];
						let field = {};
						let rc = [];
						let rcspras = [];
						let spras = document.getElementById("sprachen").value;
						rcspras = getDataIdFromOption('SelSprachen',spras);
						if (rcspras.code === 0) {
							field.name = 'spras';
							field.wert = rcspras.id;
							result.push(field);
						} 
						rc = [];
						field = {};
						// von allen input elementen die data-id bzw. den value ermitteln
						// header
						let header = document.getElementById("header").value;
						if (header && header !== '') {
							field.name = 'header';
							field.wert = header;
							result.push(field);
						} 
						field = {};
						// style
						let style = document.getElementById("styleheader");
						if (style){
							let inputs = style.querySelectorAll('input[type="checkbox"]');
							inputs.forEach((item) => {
								field.name = item.name;
								if (item.checked){
									field.wert = true;
								} else {
									field.wert = false;
								}
								result.push(field);
								field = {};
							})							
						}
						// collid
						let collid = document.getElementById("collectionid");
						if (collid && collid !== '') {
							field.name = 'collectionid';
							field.wert = collid.textContent * 1;
							result.push(field);
						} 
						field = {};
						//Aufruf Text Generierung
						createNewSectionTextonScreen(34,result);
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
		if (headerOnDBbutton) {
            headerOnDBbutton.addEventListener("click", async function () {
                myDialog0(
                    // data
                    {
                        instructions: {
                            text: "Geben Sie eine Überschrift ein und wählen ggf. den Style aus",
                            type: "info"
                        },
                        title: {
                            text: "Überschrift",
                            type: "title"
                        },
						sprachen: {
								"default": "select a language ...",
								options: await getSprasForSectionText(),
								list: 'SelSprachen',
								text: "Sprache",
								type: "datalist",
							},
						header: {
							text: "Header",
							type: "input"
						},
						style: {
                        	//options: ["mit Rahmen", "mit Hintergrundfarbe"],
							options: [{name: "subheader",value: "subheader"}],
                        	text: "Style",
                        	type: "multiple",
							id: "styleheader"
                        }
                    },
                    // OK
                    function (data) {
                        let result = [];
						let field = {};
						let rc = [];
						let rcspras = [];
						// data-sectid
						let sectid = headerOnDBbutton.getAttribute('data-sectid');
						if (sectid && sectid !== '') {
							field.name = 'sectid';
							field.wert = sectid;
							result.push(field);
						} 
						field = {};
						// spras
						let spras = document.getElementById("sprachen").value;
						rcspras = getDataIdFromOption('SelSprachen',spras);
						if (rcspras.code === 0) {
							field.name = 'spras';
							field.wert = rcspras.id;
							result.push(field);
						} 
						rc = [];
						field = {};
						// von allen input elementen die data-id bzw. den value ermitteln
						// header
						let header = document.getElementById("header").value;
						if (header && header !== '') {
							field.name = 'header';
							field.wert = header;
							result.push(field);
						} 
						field = {};
						// style
						let style = document.getElementById("styleheader");
						if (style){
							let inputs = style.querySelectorAll('input[type="checkbox"]');
							inputs.forEach((item) => {
								field.name = item.name;
								if (item.checked){
									field.wert = true;
								} else {
									field.wert = false;
								}
								result.push(field);
								field = {};
							})							
						}
						// collid
						let collid = headerOnDBbutton.getAttribute('data-collectionid');
						if (collid && collid !== '') {
							field.name = 'collectionid';
							field.wert = collid;
							result.push(field);
						} 
						field = {};
						// data-route
						let route = headerOnDBbutton.getAttribute('data-route');
						if (route && route !== '') {
							field.name = 'route';
							field.wert = route;
							result.push(field);
						} 
						field = {};
						//Aufruf Text Generierung
						createTextonDB(341,result);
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
		if (collectionsectionOnDBbutton) {
            collectionsectionOnDBbutton.addEventListener("click", async function () {
                myDialog0(
                    // data
                    {
                        instructions: {
                            text: "Collection Section mit neuer Section ohne Text wird angelegt",
                            type: "info"
                        },
                        title: {
                            text: "Anlage Collection Section",
                            type: "title"
                        },
						secttype: {
							help: "select a section type ...",
							options: await getSectionsTypes(),
							list: 'SelSectTypes',
							text: "Section Typ",
							type: "datalist",
						},
						slug: {
							help: "inkey a slug ...",
							text: "Section Slug",
							type: "input",
						}
                    },
                    // OK
                    function (data) {
                        let result = [];
						let field = {};
						let rc = [];
						let rcspras = [];
						// type
						let secttype = document.getElementById("secttype").value;
						field.name = 'type';
						field.wert = secttype;
						result.push(field);
						rc = [];
						field = {};
						//slug
						let slug = document.getElementById("slug").value;
						field.name = 'slug';
						field.wert = slug;
						result.push(field);
						rc = [];
						field = {};
						// collid
						let collid = document.getElementById("collectionid");
						if (collid && collid !== '') {
							field.name = 'collectionid';
							field.wert = collid.textContent * 1;
							result.push(field);
						}
						field = {};
						// data-route
						let route = collectionsectionOnDBbutton.getAttribute('data-route');
						if (route && route !== '') {
							field.name = 'route';
							field.wert = route;
							result.push(field);
						} 
						field = {};
						//Aufruf Text Generierung
						createTextonDB(secttype*1,result);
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
});
///////////////////////////////////////////////////////////////////////////////////////////////////
// Holt per Fetch die Bibelversionen
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getBibles() {
    // Cursor auf wait setzen
    setCursorWait();
    // Routine im Server rufen, um Bücher zu lesen
    let url = '/getbibles';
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
  return result.versions;
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// Holt per Fetch die Section Typen
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getSectionsTypes() {
    // Cursor auf wait setzen
    setCursorWait();
    // Routine im Server rufen, um Bücher zu lesen
    let url = '/getAllSectionsTypes';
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
  return result.data;
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// Holt per Fetch die Bücher zur eingegebenen Bibel
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getBooks(input) {
  let messages = [];
  let message = {};
  // Cursor auf wait setzen
  setCursorWait();
  // Eintrag aus input-Feld holen
  let name = input.value;
  //wenn Feld leer nach Wechsel, Abbruch
  if (name === ''){
    return;
  } 
  let rc = getDataIdFromOption('SelBibles',name);
  if (rc.code !== 0){
    //Fehlermeldung
	message.rc = 8;
	message.type = 'error';
	message.text = 'Fehler beim Lesen der ausgewählten Bibel';
    messages.push(message);
	message = {};
    populateMultiMessages(messages);
    // Cursor wieder auf default setzen
    setCursorDefault();
    return;
  }

  // Routine im Server rufen, um Bücher zu lesen
  let url = '/getbiblebooks/'+ rc.id;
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
  populateBooksInPopup(result.books);
}

///////////////////////////////////////////////////////////////////////////////////////////////////
// mischt die Bibel Bücher ins HTML ein
///////////////////////////////////////////////////////////////////////////////////////////////////
function populateBooksInPopup(books){
	// let buttonRow = document.querySelector("#my-dialog .button-row");
	// // alles bekommt ein <p> drumherum
	// let p = document.createElement("p");
	// buttonRow.parentNode.insertBefore(p, buttonRow);
	// let element = p.appendChild(document.createElement("label"));
	// element.setAttribute("for","books");
	// p.lastChild.appendChild(document.createTextNode('Bücher'));
	// element = p.appendChild(document.createElement("input"));
	// element.name = 'books';
	// element.id = 'books';
	// element.type = 'search';
	// element.setAttribute("list","SelBooks");
	// element = p.lastChild.appendChild(document.createElement("datalist"));
	// element.id = 'SelBooks';
	
    let datalist = document.getElementById('SelBooks');
	// erst Datalist Einträge löschen
	while (datalist.firstChild) {
		datalist.removeChild(datalist.firstChild);
	}
	// neue Einträge setzen
	books.forEach(function (d) {
		let o = document.createElement("option");
		o.setAttribute("data-id",d.id);
		o.id = d.name;
		o.value = d.name;
		o.textContent = d.name;
		datalist.appendChild(o);
	});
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
