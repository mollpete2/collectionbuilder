'use strict';
document.addEventListener("DOMContentLoaded", () => {
  const cssbuttons = document.querySelectorAll(".getcssbutton");
  // Polyfill für Browser, die das dialog-Element nicht komplett unterstützen
	(function () {
		var backdrop;
		Array.prototype.slice.call(document.querySelectorAll("#css-dialog"))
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
			Array.prototype.slice.call(document.querySelectorAll("#css-dialog"))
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
  window.cssDialog = function (data, OK, cancel) {
			var dialog = document.querySelector("#css-dialog"),
				buttonRow = document.querySelector("#css-dialog .button-row"),
				heading = document.querySelector("#css-dialog-heading"),
				colorchange = false,
				element, element2, p, prop;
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
					// alles bekommt ein <div> drumherum
					p = document.createElement("p");
					if (data[prop].type && data[prop].type == "gradient") {
						p.classList.add('fieldboxgrad');
					} else {
						p.classList.add('fieldbox');
					}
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
					// Mehrfachauswahl Gradient
					if (data[prop].type && data[prop].type == "gradient") {
						element = p.appendChild(document.createElement("div"));
						element.classList.add('gri_gradheader');
						element.textContent = data[prop].text;
						
						data.gradient.options.forEach(function (d, index) {
							// jedes label + input in ein div
							element = p.appendChild(document.createElement("div"));
							element.classList.add('gri_'+d.label);
							// <label> als Kindelement für Beschriftung
							element2 = element.appendChild(document.createElement("label"));
							element2.classList.add('gri_gradlabel');
							element2.setAttribute("for",d.label);
							element.lastChild.appendChild(document.createTextNode(d.label + " "));
							// alle Optionen wandern in ein <ul>
							element2 = element.appendChild(document.createElement("input"));
							element2.classList.add('gri_gradinput');
							element2.name = d.name;
							element2.id = d.id;
							element2.type = d.type;
							if (element2.type === 'search'){
								if (d.default){
									element2.value = d.default;
								}
								element2.setAttribute("list",d.list);
								element2 = element.lastChild.appendChild(document.createElement("datalist"));
								element2.id = d.list;
								//<option data-id="<%- selvers.id %>" id="<%- selvers.name %>" value="<%- selvers.name %>"><%- selvers.name  %></option> 
								d.options.forEach(function (f) {
									var o = document.createElement("option");
									o.setAttribute("data-id",f.id);
									o.setAttribute("data-value",f.value);
									o.id = f.id;
									o.value = f.value;
									o.textContent = f.slug;
									element2.appendChild(o);
									if (d.default && d.default == f) {
										o.setAttribute("selected", "selected");
									}
								}); 
							}
							if (element2.type === 'color'){
								// <label> als Kindelement für Beschriftung
								element2.setAttribute('data-change',false);
								if (d.default && d.default !== '') {
									element2.value = d.default;
									element2.setAttribute('data-change',true);
								}
								element2.addEventListener('change', (event) => {
									event.target.setAttribute('data-change',true);
									colorchange = true;
								});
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
					}
					// Einfachauswahl mit Data List
					if (data[prop].type && data[prop].type == "datalist") {
						// <label> als Kindelement für Beschriftung
						element = p.appendChild(document.createElement("label"));
						element.classList.add('gri_label');
						element.setAttribute("for",prop);
						p.lastChild.appendChild(document.createTextNode(data[prop].text + " "));
						// alle Optionen wandern in ein <ul>
						element = p.appendChild(document.createElement("input"));
						element.value = data[prop].default;
						element.classList.add('gri_input');
						element.name = prop;
                        element.id = prop;
                        element.type = 'search';
                        element.setAttribute("list",data[prop].list);
						
                        element = p.lastChild.appendChild(document.createElement("datalist"));
                        element.id = data[prop].list;
                        //<option data-id="<%- selvers.id %>" id="<%- selvers.name %>" value="<%- selvers.name %>"><%- selvers.name  %></option> 
						data[prop].options.forEach(function (d) {
							var o = document.createElement("option");
							// if Abfrage nach prop
							if (data[prop] = 'size'){
								o.setAttribute("data-id",d.id);
								o.setAttribute("data-value",d.value);
								o.id = d.id;
								o.value = d.value;
								o.textContent = d.slug;
							}
							if (data[prop] = 'position'){
								o.setAttribute("data-id",d.id);
								o.setAttribute("data-value",d.value);
								o.id = d.id;
								o.value = d.value;
								o.textContent = d.slug;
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
						element.value = data[prop].default;
						element.name = prop;
						element.id = prop;
						if (data[prop].default) {
							element.textContent = data[prop].default;
						}
					}
					// Texteingabe mit color Picker
					if (data[prop].type && data[prop].type == "color") {
						// <label> als Kindelement für Beschriftung
						element = p.appendChild(document.createElement("label"));
						element.classList.add('gri_label');
						p.lastChild.appendChild(document.createTextNode(data[prop].text));
						element = p.appendChild(document.createElement("input"));
						element.value = data[prop].default;
						element.classList.add('gri_input');
						element.name = prop;
						element.id = prop;
						element.type = 'color';
						element.setAttribute('data-change',false);
						if (data[prop].default) {
							element.value = data[prop].default;
						}
						element.addEventListener('change', (event) => {
							event.target.setAttribute('data-change',true);
							colorchange = true;
						});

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
						} else if (data[prop].type && data[prop].type == "gradient") {	
							result[prop] = [];
							let erg = {};
							data[prop].options.forEach(function (item) {
								elements = Array.prototype.slice.call(dialog.querySelectorAll(
								'[name^="' + item.name + '"]'));
								if (elements[0]) {
									if (elements[0].id === 'colfrom' || elements[0].id === 'colto'){
										let chg = elements[0].getAttribute('data-change');
										if (chg === 'true'){
											erg[item.name] = elements[0].value;
										}
									} else {
										erg[item.name] = elements[0].value;
									}
								}
							})
							result[prop].push(erg);
						} else if (data[prop].type && data[prop].type == "color") {	
							let chg = elements[0].getAttribute('data-change');
							if (chg === 'true'){
								result[prop] = elements[0].value;
							}
						} else {
							if (data[prop].type != "title" && data[prop].type != "info") {
								result[prop] = null;
								if (elements[0]) {
									result[prop] = elements[0].value;
								}
							}
						}
					}
					result['colorchange'] = colorchange;
					// Ergebnisse an die Callback-Funktion zurück geben
					OK(result);
				});
				$('#css-dialog').draggable({
					handle: ".css-dialog"
				});
				dialog.showModal();
			}
	}
  // anzeigen-Button aktivieren
  if (cssbuttons) {
    cssbuttons.forEach((button) => {
      button.addEventListener("click", async function () {
		let fields = await getFieldsButton(button);
        cssDialog(
          // data
		  await getCharToShow(fields),
          // OK
          function (data) {
            let result = [];
            let field = {};
            let rc = [];
            // über data (object) loopen
			for (let prop in data){
				if (prop === 'size' && data[prop] !== ""){
					field['data-background-size'] = data[prop];
				}
				if (prop === 'opacity' && data[prop] !== ""){
					field['data-background-opacity'] = data[prop];
				}
				if (prop === 'position' && data[prop] !== ""){
					field['data-background-position'] = data[prop];
				}
				if (prop === 'color' && data[prop] !== ""){
					if (data.colorchange === true){
						field['data-background-color'] = data[prop];
					}
				}
				if (prop === 'gradient' && data[prop] !== "" && data[prop] !== null){
					let string = null;
					// array mit objekten
					data[prop].forEach((item) => {
						if (item.art === 'linear-gradient') {
							string = item.art+'('+item.direction+', '+item.colfrom+', '+item.colto+')';
						} else if (item.art === 'radial-gradient') {
							string = item.art+'('+item.colfrom+', '+item.colto+')';
						}
					})
					field['data-background-gradient'] = string;
				}
			}
            //result in JSON string wandeln
			let resultstring = JSON.stringify(field);
			console.log(resultstring);
			//JSON string in input css Feld schreiben
			let cssfield = document.getElementById(button.getAttribute('data-field'));
			cssfield.value = resultstring;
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
///////////////////////////////////////////////////////////////////////////////////////
// get options for size (array mit Objekten id value textContent)
///////////////////////////////////////////////////////////////////////////////////////
async function getSizeOptions(image,video){
	return new Promise(async (resolve) => {
	let option = {};
	let result = new Array();
	/////////////////////////
    option.id = 'size1';
	option.value = 'cover';
	option.slug = 'cover';
	result.push(option);
	option = {};
	/////////////////////////
	option.id = 'size2';
	option.value = 'contain';
	option.slug = 'contain';
	result.push(option);
	option = {};
	/////////////////////////
	option.id = 'size3';
	option.value = '30% 30%';
	option.slug = '30% 30%';
	result.push(option);
	option = {};
	/////////////////////////
	option.id = 'size4';
	option.value = '200px 100px';
	option.slug = '200px 100px';
	result.push(option);
	option = {};
	/////////////////////////
	option.id = 'size5';
	option.value = 'auto auto';
	option.slug = 'auto auto';
	result.push(option);
	option = {};
	/////////////////////////
	return resolve(result)
	})
}
///////////////////////////////////////////////////////////////////////////////////////
// get options for position (array mit Objekten id value textContent)
///////////////////////////////////////////////////////////////////////////////////////
async function getPositionOptions(image,video){
	return new Promise(async (resolve) => {
	let option = {};
	let result = new Array();
	/////////////////////////
    option.id = 'position1';
	option.value = 'top';
	option.slug = 'top';
	result.push(option);
	option = {};
	/////////////////////////
	option.id = 'position2';
	option.value = 'left';
	option.slug = 'left';
	result.push(option);
	option = {};
	/////////////////////////
	option.id = 'position3';
	option.value = 'center';
	option.slug = 'center';
	result.push(option);
	option = {};
	/////////////////////////
	option.id = 'position4';
	option.value = '25% 75%';
	option.slug = '25% von links 75% von oben';
	result.push(option);
	option = {};
	/////////////////////////
	option.id = 'position5';
	option.value = 'bottom 50px right 100px';
	option.slug = 'bottom 50px right 100px';
	result.push(option);
	option = {};
	/////////////////////////
	option.id = 'position6';
	option.value = 'right 35% bottom 45%';
	option.slug = 'right 35% bottom 45%';
	result.push(option);
	option = {};
	/////////////////////////
	return resolve(result)
	})
}
///////////////////////////////////////////////////////////////////////////////////////
// get options for gradient (object mit Unterobjekten art direction colfrom colto)
///////////////////////////////////////////////////////////////////////////////////////
async function getGradientOptions(fields){
	return new Promise(async (resolve) => {
	let defaultgradient = await divideGradient(fields.foliobackgroundimagecss['data-background-gradient']);
	let option = {};
	let result = new Array();
	let art = new Object();
	let direction = new Object();
	let colfrom = new Object();
	let colto = new Object();
	art.options = new Array();
	direction.options = new Array();
	/// art /////////////////
	art.type = 'search';
	art.id = 'art';
	art.label = 'art';
	art.name = 'art';
	art.list = 'artlist';
	art.default = defaultgradient.art;
	/////////////////////////
    option.id = 'gradient1';
	option.value = 'linear-gradient';
	option.slug = 'linear-gradient';
	art.options.push(option);
	option = {};
	/////////////////////////
	option.id = 'gradient2';
	option.value = 'radial-gradient';
	option.slug = 'radial-gradient';
	art.options.push(option);
	option = {};
	/// direction ///////////
	direction.type = 'search';
	direction.id = 'direction';
	direction.label = 'direction';
	direction.name = 'direction';
	direction.list = 'directionlist';
	direction.default = defaultgradient.direction;
	/////////////////////////
	option.id = 'gradient3';
	option.value = 'to bottom';
	option.slug = 'to bottom';
	direction.options.push(option);
	option = {};
	/////////////////////////
	option.id = 'gradient4';
	option.value = 'to left';
	option.slug = 'to left';
	direction.options.push(option);
	option = {};
	/////////////////////////
	option.id = 'gradient5';
	option.value = 'to right';
	option.slug = 'to right';
	direction.options.push(option);
	option = {};
	/////////////////////////
	option.id = 'gradient6';
	option.value = 'to top';
	option.slug = 'to top';
	direction.options.push(option);
	option = {};
	/// colfrom /////////////
	colfrom.type = 'color';
	colfrom.id = 'colfrom';
	colfrom.label = 'colfrom';
	colfrom.name = 'colfrom';
	colfrom.default = defaultgradient.colfrom;
	/// colto ///////////////
	colto.type = 'color';
	colto.id = 'colto';
	colto.label = 'colto';
	colto.name = 'colto';
	colto.default = defaultgradient.colto;
	/////////////////////////
	result.push(art);
	result.push(direction);
	result.push(colfrom);
	result.push(colto);
	return resolve(result)
	})
}
///////////////////////////////////////////////////////////////////////////////////////
// get characteristics to show
///////////////////////////////////////////////////////////////////////////////////////
async function getCharToShow(fields){
	return new Promise(async (resolve) => {
	
	let result = new Object();
	// keine Bilddatei gewählt: color, gradient, opacity
	if (fields.image === false && fields.video === false){
		result.opacity = {default: fields.foliobackgroundimagecss["data-background-opacity"],
						  text: 'Opaicty (.5)',
			              type: 'input'};
		result.color = {default: fields.foliobackgroundimagecss["data-background-color"],
						text: 'Color (rgb(70,70,255))',
						type: 'color'};
		result.gradient = {text: 'Gradient (linear-gradient(to bottom, #283b95, #17b2c3))',
							id: 'gradient',
							options: await getGradientOptions(fields),
							type: 'gradient'}
	}
	// Bilddatei = true / video = false
	if (fields.image === true && fields.video === false){
		result.position = {default: fields.foliobackgroundimagecss["data-background-position"],
						   text: 'Position',
			               options: await getPositionOptions(fields.image,fields.video),
						   list: 'positions',
				           type: 'datalist'};

		result.size = { default: fields.foliobackgroundimagecss["data-background-size"],
						text: 'Größe',
						options: await getSizeOptions(fields.image,fields.video),
						list: 'sizes',
						type: 'datalist'};
		
		result.opacity = {default: fields.foliobackgroundimagecss["data-background-opacity"],
						  text: 'Opacity (min .1 max 1)',
			              type: 'input'};

		result.color = {default: fields.foliobackgroundimagecss["data-background-color"],
						text: 'Color (rgb(70,70,255))',
						type: 'color'};
			
		result.gradient = {text: 'Gradient (linear-gradient(to bottom, #283b95, #17b2c3))',
							id: 'gradient',
							options: await getGradientOptions(fields),
							type: 'gradient'}
	}
	// Bilddatei = true / Video = true
	if (fields.image === true && fields.video === true){
		result.opacity = {default: fields.foliobackgroundimagecss["data-background-opacity"],
						  text: 'Opaicty (.5)',
			              type: 'input'};
		result.color = {default: fields.foliobackgroundimagecss["data-background-color"],
						text: 'Color (rgb(70,70,255))',
						type: 'color'};
		result.gradient = {text: 'Gradient (linear-gradient(to bottom, #283b95, #17b2c3))',
							id: 'gradient',
							options: await getGradientOptions(fields),
							type: 'gradient'}
	}


	/////////////////////////
	return resolve(result)
	})
}
///////////////////////////////////////////////////////////////////////////
// ermittelt ob Video getaggt und Backgroundimage befüllt sind
///////////////////////////////////////////////////////////////////////////
async function getFieldsButton(button){
	return new Promise(async (resolve) => {
		let result = new Object();
		result.image = true;
		result.video = true;
		result.foliobackgroundimagecss = {};
		let counter = button.getAttribute('data-counter');
		let foliobackgroundimage = document.getElementById('foliobackgroundimage_'+counter);
		let foliobackgroundimagecss = document.getElementById('foliobackgroundimagecss_'+counter).value
		let folioisvideo = document.getElementById('folioisvideo_'+counter);
		if (foliobackgroundimage.value === null || foliobackgroundimage.value === ''){
			result.image = false;		}
		if (folioisvideo.value === "0" || folioisvideo.value === null || folioisvideo.value === ''){
			result.video = false;
		}
		// Inhalt Feld foliobackgroundimagecss
		if (foliobackgroundimagecss !== '' && foliobackgroundimagecss !== null){
			result.foliobackgroundimagecss = JSON.parse(foliobackgroundimagecss);
		} else {
			result.foliobackgroundimagecss["data-background-position"] = null;
			result.foliobackgroundimagecss["data-background-size"] = null;
			result.foliobackgroundimagecss["data-background-opacity"] = null;
			result.foliobackgroundimagecss["data-background-color"] = null;
			result.foliobackgroundimagecss["data-background-gradient"] = null;
		}
		return resolve(result)
	})
}
//////////////////////////////////////////////////////////////////////////////////////////
/// zerlegt den Gradient String Einzelteile art direction colfrom colto
//////////////////////////////////////////////////////////////////////////////////////////
async function divideGradient(gradient){
	return new Promise(async (resolve) => {
		let result = {};
		if (gradient && gradient !== '' && gradient !== null){
			let posart = gradient.indexOf('(');
			result.art = gradient.slice(0,posart);
			let posdirection = gradient.indexOf(',');
			result.direction = gradient.slice(posart+1,posdirection);
			let poscolfr = gradient.indexOf('#');
			result.colfrom = gradient.slice(poscolfr,poscolfr+7);
			let poscolto = gradient.lastIndexOf('#');
			result.colto = gradient.slice(poscolto,poscolto+7);
		} else {
			result.art = null;
			result.direction = null;
			result.colfrom = null;
			result.colto = null;
		}
		return resolve(result);
	})
}

// {
// instructions: {
// 	text: "Wählen Sie die gewünschten CSS Merkmale",
// 	type: "info"
// },
// title: {
// 	text: "Auswahl CSS Merkmale",
// 	type: "title"
// },
// size: {
// 	text: "data-background-size (30%)",
// 	options: await getSizeOptions(),
// 	type: "datalist",
// },
// opacity: {
// 	text: "Opacity (.5)",
// 	type: "input",
// },
// position: {
// 	text: "Position (top 50px bottom left right center)",
// 	type: "input",
// },
// color: {
// 	text: "Colour (rgb(70,70,255))",
// 	type: "color",
// },
// gradient: {
// 	text: "Gradient (linear-gradient(to bottom, #283b95, #17b2c3))",
// 	type: "input",
// }
// },