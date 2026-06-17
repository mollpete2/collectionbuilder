let PdfPrinter = require('pdfmake');
const gen = require('../services/generals');

let fonts = {
	Roboto: {
		normal: 'public/assets/fonts/Roboto-Regular.ttf',
		bold: 'public/assets/fonts/Roboto-Bold.ttf',
		italics: 'public/assets/fonts/Roboto-Italic.ttf',
		bolditalics: 'public/assets/fonts/Roboto-BoldItalic.ttf'
	},
    Yesteryear: {
		normal: 'public/assets/fonts/Yesteryear-Regular.ttf',
	},
    Satisfy: {
        normal: 'public/assets/fonts/Satisfy-Regular.ttf',
        bold: 'public/assets/fonts/Satisfy-Regular.ttf'
    },
    Arial: {
      normal: 'Helvetica',
      bold: 'Helvetica-Bold',
      italics: 'Helvetica-Oblique',
      bolditalics: 'Helvetica-BoldOblique'
    },
    OpenSans: {
      normal: 'Helvetica',
      bold: 'Helvetica-Bold',
      italics: 'Helvetica-Oblique',
      bolditalics: 'Helvetica-BoldOblique'
    },
};
let printer = new PdfPrinter(fonts);
let fs = require('fs');
let now = new Date();
let options = {};

const htmlToPdfmake = require('html-to-pdfmake');
const jsdom = require('jsdom');
const { buildBibleLinkFromHeader } = require('./collection_sections');
const { JSDOM } = jsdom;

// initiate the "window" object in Node
const { window } = new JSDOM('');
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// generate PDF
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function generatePDFMAKE(definition,title){
    return new Promise(async (resolve,reject) => {
      const heute = new Date();
      const stempel = gen.formatTimeStamp(heute);
      let filename = '../collectionbuilder/public/pdfs/' + title + ' '+ stempel + '.pdf';
      let pdfDoc =  printer.createPdfKitDocument(definition, options);    
      pdfDoc.pipe(fs.createWriteStream(filename));
      pdfDoc.end();
      return resolve(new Date() - now);
    })
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// create DOC DEFINITION
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createPDFMAKEDOCDEFINITON(folios){
    return new Promise(async (resolve,reject) => {
      let docDefinition = {};
      // Styles
      docDefinition.styles = await createDocDefinitionStyles('modern');
      docDefinition.pageSize = 'A5';
      docDefinition.pageMargins = [ 40, 40, 40, 80 ],
      docDefinition.footer = function(currentPage, pageCount,pageSize) { 
        if (currentPage !== 1){
        return [
          { canvas: [ 
                { type: 'line', 
                  x1: 0, 
                  y1: 40,
                  x2: pageSize.width, 
                  y2: 40,
                  lineWidth: 1, 
                  lineColor: 'grey'
                } 
              ] ,
            },
            { text: currentPage.toString() + ' of ' + pageCount, 
              alignment: (currentPage % 2) ? 'right' : 'left',
              margin: [20,10,20,0] ,
            },
        ]
      } else {
        return false
      }
      },
      // Content
      docDefinition.content = [];
      for (const section of folios) {
        // Gruppenelemente (e.g. Bilder) hier abfangen und verarbeiten
        // zunächst nur Bildgruppen berücksichtigt
        if (section.sectgruppe === 1 && section.secttype === 8){
          let converted = {};
          converted = await convertImageGroup(section,[0,0,0,0],390);
          docDefinition.content.push(converted);
          continue;
        }
        if (section.groupitems){
          for (const item of section.groupitems) {
            // Initialisierung
            let converted = {};
            let string = '';
            // Titel Main
            if (item.type === 5){
              converted = await convertTitleMain(item,'title_main',[0,0,0,50],[false,true,false,true]);
              converted.headlineLevel = {name: 'title_main',content: false,newpage: false};
              docDefinition.content.push(converted);
            }  
            //Title Sub
            if (item.type === 6){
              string = await changeStringwithptags(item.text);
              converted = htmlToPdfmake(string, { window });
              converted = await addStyletoconvertedelements(converted,'title_sub',[0,0,0,0]);
              converted.headlineLevel = {name: 'title_sub',content: false,newpage: false};
              //converted = await addPageBreakToElements(converted, 'after');
              docDefinition.content.push(converted);
            }  
            // Head1
            if (item.type === 3){
              converted = await convertHead1(item,'head1',[0,0,0,25],[false,true,false,true]);
              converted.headlineLevel = {name: 'head1',content: true,newpage: 'before'};
              docDefinition.content.push(converted);
            }  
            // Head2
            if (item.type === 4){
              converted = await convertHead2(item,'head2',[0,0,0,25],[false,true,false,true]);
              converted.headlineLevel = {name: 'head2',content: true,newpage: 'before'};
              docDefinition.content.push(converted);
            }  
            // Bibelstelle
            if (item.type === 7){
              converted = await convertBibleVerse(item,[0,0,0,0]);
              converted.headlineLevel = {name: 'bibleverse',content: false,newpage: false};
              docDefinition.content.push(converted);
            }
            // Comment
            if (item.type === 2){
              converted = await convertComment(item,[0,0,0,25]);
              converted.headlineLevel = {name: 'comment',content: false,newpage: false};
              docDefinition.content.push(converted);
            }
            // Quote
            if (item.type === 1){
              converted = await convertQuote(item,[0,0,0,0]);
              converted.headlineLevel = {name: 'quote',content: false,newpage: false};
              docDefinition.content.push(converted);
            } 
          }
        }
      };  
      ////////////////////////////////////////////////////////////////////////////////////////
      // Items zur Berechnung von pageBreakBefore:
      // headlineLevel === 1 : Bibel Header
      // headlineLevel === 2 : Quote Header
      // headlineLevel === 3 : Comment Header
      // headlineLevel === 4 : 

      docDefinition.pageBreakBefore = function(currentNode, followingNodesOnPage, nodesOnNextPage, previousNodesOnPage) {
        //return currentNode.headlineLevel === 1 && followingNodesOnPage.length === 0;
        //console.log(followingNodesOnPage.length);
        let rc = false;
        let pageInnerHeight = currentNode.startPosition.pageInnerHeight;
        let top = (currentNode.startPosition.top) ? currentNode.startPosition.top : 0;
        let footerHeight = 40;
        let nodeHeight = 0;

    
        // Berechnung Node Height
        if (followingNodesOnPage && followingNodesOnPage.length) {
          nodeHeight = followingNodesOnPage[0].startPosition.top - top;
        }
        // Prüfungen auf headlineLevel, ist nicht immer vorhanden
        if (currentNode.headlineLevel){
          // Bible Verse
          if (currentNode.headlineLevel.name === 'bibleverse' && (top + nodeHeight + footerHeight > pageInnerHeight - 10)){
            rc = true;
          }
          // Comment Header
          if (currentNode.headlineLevel.name === 'comment' && (top + nodeHeight + footerHeight > pageInnerHeight - 10)){
            rc = true;
          }
          // Quote Header
          if (currentNode.headlineLevel.name === 'quote' && (top + nodeHeight + footerHeight > pageInnerHeight - 10)){
            rc = true;
          }
        }
        // unbreakable wird im sectiontext im type_style als 'xxx' gekennzeichnet
        // TODO: eigenes Feld für unbreakable einfügen
        // Bedingung: wenn Absatz über mehrere Seiten geht und unbreakable wahr ist, dann pageBreakBefore = true
        if (currentNode.pageNumbers.length > 1 && currentNode.unbreakable === true && previousNodesOnPage.length > 0){
        //if (currentNode.unbreakable === true ){
          rc = true;
        }
        
        return rc;     
      }

      return resolve(docDefinition);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// convert TitleMain
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function convertTitleMain(item,style,margins,borders){
  return new Promise(async (resolve) => {
    // Initialisierung
    let change = {};
    // an Anfang und Ende des Textes <p> setzen
    string = await changeStringwithptags(item.text);
    // Text nach pdfmake Regeln zerlegen
    change = htmlToPdfmake(string, { window });
    // Borders gehen nur mit table, also erstmal prüfen, ob border gesetzt werden muss
    if (borders.includes(true)){
      change = await addTableStyleMainTitle(change,style,margins,borders);
    } else { 
      change = await addStyletoconvertedelements(change,style,margins);
    }
    return resolve(change);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// convert Head1
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function convertHead1(item,style,margins,borders){
  return new Promise(async (resolve) => {
    // Initialisierung
    let change = {};
    // an Anfang und Ende des Textes <p> setzen
    string = await changeStringwithptags(item.text);
    // Text nach pdfmake Regeln zerlegen
    change = htmlToPdfmake(string, { window });
    // Borders gehen nur mit table, also erstmal prüfen, ob border gesetzt werden muss
    if (borders.includes(true)){
      change = await addTableStyleHead1(change,style,margins,borders);
    } else { 
      change = await addStyletoconvertedelements(change,style,margins);
    }
    return resolve(change);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// convert Head2
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function convertHead2(item,style,margins,borders){
  return new Promise(async (resolve) => {
    // Initialisierung
    let change = {};
    // an Anfang und Ende des Textes <p> setzen
    string = await changeStringwithptags(item.text);
    // Text nach pdfmake Regeln zerlegen
    change = htmlToPdfmake(string, { window });
    // Borders gehen nur mit table, also erstmal prüfen, ob border gesetzt werden muss
    if (borders.includes(true)){
      change = await addTableStyleHead2(change,style,margins,borders);
    } else { 
      change = await addStyletoconvertedelements(change,style,margins);
    }
    return resolve(change);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// convert Quote
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function convertQuote(item,margins){
  return new Promise(async (resolve) => {
    // Initialisierung
    let change = {};
    // Prüfen ob header / text / link vorhanden und Texte vorbereiten
    erg = {};
    //header und link in einer Zeile
    convheaderlink = await buildHeaderLinkQuote(item,[0,0,0,0]);
    //erg.push(convheaderlink);
    erg.header = convheaderlink;
    //Quote Text
    if (item.text !== null){
      string = await changeStringwithptags(item.text);
      convtext = htmlToPdfmake(string, { window });
      convtext = await addStyletoconvertedQuoteelements(convtext,'quotetext');
      //erg.push(convtext);
      erg.text = convtext;
    }

    if (item.image === null){
      //Aufbau Tabelle
      change = await addTableStyleQuote(erg,item.type_style,[0,0,0,15],[false,false,false,false],'');
    } else {
      // Aufbau Bild Tabelle (Bild mit Unterschrift = 2 Reihen)
      let path = 'D:\\WEBENTWICKLUNG\\restprojects\\collectionbuilder\\public\\assets\\images\\';
      let imgTable = {  border: [false,false,false,false],
                        //widths: ['4'],
                        body: 
                          [
                            [
                            {border: [false,false,false,false],
                            image: path + item.image,
                            width: 100,
                            alignment: 'center'  
                            }
                            ],
                            [
                            {border: [false,false,false,false],
                            text: item.imagetext,
                            style: 'img_description',
                            alignment: 'center'
                            }
                            ]
                          ]
                      };       
      //Aufbau Tabelle
      change = await addTableStyleImgQuote(erg,item.type_style,[0,0,0,15],[false,false,false,false],'',imgTable);
    }
    // Prüfung auf unbreakable
    if (item.type_style.search('xxx') > -1){
      //TODO: wenn node > als Seite verschwindet das Node einfach, wenn unbreakable gesetzt wird
      change.pageBreak = 'before';
    }
    //Rückgabe
    return resolve(change);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// convert Image Gruppe
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function convertImageGroup(section,margins,pagewidth){
  return new Promise(async (resolve) => {
    // Initialisierung
    let usetable = true;
    let change = {};
    let numberImg = section.groupitems.length;
    let path = 'D:\\WEBENTWICKLUNG\\restprojects\\collectionbuilder\\public\\assets\\images\\';
    //
    let images = [];
    for (const item of section.groupitems){
      let bild = {};
      let text = {};
      let imgTable = {};
      bild.image = path + item.image;
      bild.width = pagewidth - 80;
      bild.height = 400;
      if (item.imagetext === null){
        item.imagetext = ' ';
      }
      let string = await changeStringwithptags(item.imagetext);
      // Text nach pdfmake Regeln zerlegen
      let change = htmlToPdfmake(string, { window });
      text.text = change;
       
      if (!usetable){
        bild.pageBreak = 'before';
        images.push(bild);
        images.push(text);
      } else {
        //Aufbau Tabelle
        // bild muss noch in ein array gepackt werden
        let img = [];
        img.push(bild);
        imgTable = await addTableStyleImage(img,text,item.type_style,[0,0,0,15],[false,false,false,false],'');
        images.push(imgTable);
      }
    }
    change = images;





    // // Prüfen ob header / text / link vorhanden und Texte vorbereiten
    // erg = [];
    // //header und link in einer Zeile
    // convheaderlink = await buildHeaderLinkBibleVerse(item,[0,0,0,0]);
    // erg.push(convheaderlink);
    // //Bible Text
    // if (item.text !== null){
    //   string = await changeStringwithptags(item.text);
    //   convtext = htmlToPdfmake(string, { window });
    //   convtext = await addStyletoconvertedBibleelements(convtext,'bibletext');
    //   erg.push(convtext);
    // }
    // //Aufbau Tabelle
    // change = await addTableStyleBibleVerse(erg,item.type_style,[0,0,0,15],[false,false,false,false],'');
    // //Rückgabe
    return resolve(change);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// convert Bibleverse
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function convertBibleVerse(item,margins){
  return new Promise(async (resolve) => {
    // Initialisierung
    let change = {};
    // Prüfen ob header / text / link vorhanden und Texte vorbereiten
    erg = {};
    //header und link in einer Zeile
    convheaderlink = await buildHeaderLinkBibleVerse(item,[0,0,0,0]);
    erg.header = convheaderlink;
    //Bible Text
    if (item.text !== null){
      string = await changeStringwithptags(item.text);
      convtext = htmlToPdfmake(string, { window });
      convtext = await addStyletoconvertedBibleelements(convtext,'bibletext');
      erg.text = convtext;
    }
    if (item.image === null){
      //Aufbau Tabelle
      change = await addTableStyleBibleVerse(erg,item.type_style,[0,0,0,15],[false,false,false,false],'');
    } else {
      // Aufbau Bild Tabelle (Bild mit Unterschrift = 2 Reihen)
      let path = 'D:\\WEBENTWICKLUNG\\restprojects\\collectionbuilder\\public\\assets\\images\\';
      let imgTable = {  border: [false,false,false,false],
                        //widths: ['4'],
                        body: 
                          [
                            [
                            {border: [false,false,false,false],
                             image: path + item.image,
                             width: 100,
                             alignment: 'center'  
                            }
                            ],
                            [
                            {border: [false,false,false,false],
                             text: item.imagetext,
                             style: 'img_description',
                             alignment: 'center'
                            }
                            ]
                          ]
                      };
                      
      //Aufbau Tabelle
      change = await addTableStyleImgBibleVerse(erg,item.type_style,[0,0,0,15],[false,false,false,false],'',imgTable);
    }
    // Prüfung auf unbreakable
    if (item.type_style.search('xxx') > -1){
      change.pageBreak = 'before';
    }
    //Rückgabe
    return resolve(change);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// convert Comment
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function convertComment(item,margins){
  return new Promise(async (resolve) => {
    // Initialisierung
    let change = {};
    // Prüfen ob header / text / link vorhanden und Texte vorbereiten
    erg = [];
              //header
              if (item.header !== null){
                string = await changeStringwithptags(item.header);
                convheader = htmlToPdfmake(string, { window,removeTagClasses: false });
                convheader = await addStyletoconvertedelements(convheader,'commentheader',[0,0,0,0]);
                erg.push(convheader);
              }
              //text
              if (item.text !== null) {
                string = await changeStringwithptags(item.text);
                convtext = htmlToPdfmake(string, { window });
                convtext = await addStyletoconvertedelements(convtext,'commenttext',[0,0,0,0]);
                erg.push(convtext);
              }
              // link
              if (item.linktext !== null){
                string = await changeStringwithptags(item.linktext);
                convlinktext = htmlToPdfmake(string, { window });
                convlinktext = await addStyletoconvertedelements(convlinktext,'commentlink',[0,0,0,0]);
                convlinktext = await addLinktoconvertedelements(convlinktext,item.link);
                erg.push(convlinktext);
              }

    // Prüfung auf item.style, bei comment ohne table,, sonst mit table
    // Table Varianten
    if (item.type_style.search('comment_backgroundcolor') > -1){
      change = await addTableStyleCommentBackground(erg,item.type_style,[0,0,0,25],[false,false,false,false],'#D3DCF9');
    } else 
    if (item.type_style.search('comment_framed') > -1){
      change = await addTableStyleCommentFramed(erg,item.type_style,[0,0,0,25],[true,true,true,true],'#F9F9F9');
    } else 
    if (item.type_style.search('comment') > -1){
      change = await addTableStyleComment(erg,item.type_style,[0,0,0,25],[false,false,false,false],'');
    }
    


    if (item.type_style.search('xxx') > -1){
      change.pageBreak = 'before';
    }
    
    return resolve(change);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// change String
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function changeStringwithptags(string){
  return new Promise(async (resolve) => {
    // const format = /[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/;
    // let change = string; 
    
    change = '<p>' + string + '</p>';
  
    return resolve(change);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style and table to MainTitle
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addTableStyleMainTitle(object,style,margins,borders){
  return new Promise(async (resolve) => {
    // Initialisierung
    let texte = [];
    // Aufbau Texte Array
    for (const item of object){
      if (item.text !== ''){
        delete item.nodeName,
        delete item.style;
        item.style = style;
        texte.push(item);
      }
    }
    // Aufbau Rückgabe Objekt Tabelle
    let newobject = {
      margin: margins,
      table: {
        widths: ['*'],
        body: [
          // Zelle
          [
            // Zelleninhalt
            {	//fillColor: '#eeeeee',
              alignment: 'center',
              border: borders,
              margin: [0,5,0,0],
              text: texte
           	}
          ]
        ]
      },
      layout: {
				hLineWidth: function (i, node) {
					return (i === 0 || i === node.table.body.length) ? 4 : 1;
				},
      }
    };
    return resolve(newobject);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style and table to head1
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addTableStyleHead1(object,style,margins,borders){
  return new Promise(async (resolve) => {
    // Initialisierung
   
    // Aufbau Rückgabe Objekt Tabelle
    let newobject = {
      margin: margins,
      table: {
        widths: ['*'],
        body: [
          // Zelle
          [
            // Zelleninhalt
            {	//fillColor: '#eeeeee',
              alignment: 'center',
              border: borders,
              style: style,
              margin: [0,5,0,0],
              stack: object
           	}
          ]
        ]
      },
      layout: {
				hLineWidth: function (i, node) {
					return (i === 0 || i === node.table.body.length) ? 2 : 1;
				},
      },
      pageBreak: 'before',
    };
    return resolve(newobject);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style and table to head2
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addTableStyleHead2(object,style,margins,borders){
  return new Promise(async (resolve) => {
    // Initialisierung
   
    // Aufbau Rückgabe Objekt Tabelle
    let newobject = {
      margin: margins,
      table: {
        widths: ['*'],
        body: [
          // Zelle
          [
            // Zelleninhalt
            {	//fillColor: '#eeeeee',
              alignment: 'center',
              border: borders,
              style: style,
              margin: [0,5,0,0],
              stack: object
           	}
          ]
        ]
      },
      layout: {
				hLineWidth: function (i, node) {
					return (i === 0 || i === node.table.body.length) ? 2 : 1;
				},
      },
      pageBreak: 'before',
    };
    return resolve(newobject);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style and table to comment
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addTableStyleComment(object,style,margins,borders,color){
  return new Promise(async (resolve) => {
    // // Initialisierung
   
    // Aufbau Rückgabe Objekt Tabelle
    
    let newobject = {
      // headlineLevel: {name: 'comment', content: false, newpage: false},
      margin: margins,
      table: {
        widths: ['*'],
        body: [
          // Zelle
          [
            // Zelleninhalt
            {	fillColor: color,
              alignment: 'left',
              border: borders,
              style: style,
              margin: [0,5,0,0],
              stack: object
           	}
          ]
        ]
      },
      // layout: {
			// 	hLineWidth: function (i, node) {
			// 		return (i === 0 || i === node.table.body.length) ? 1 : 1;
			// 	},
      //   vLineWidth: function (i, node) {
			// 		return (i === 0 || i === node.table.body.length) ? 1 : 1;
			// 	},
      // }
    };
    return resolve(newobject);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style and table to quote
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addTableStyleQuote(object,style,margins,borders,color){
  return new Promise(async (resolve) => {
    // Initialisierung
    let cellheader = [];
    let celltext = [];
    let cellobject = {};
    // Aufbau Header
    cellobject = {};
    cellobject.fillColor = color;
    cellobject.alignment = 'left';
    cellobject.border = [false,false,false,false];
    cellobject.style = 'quoteheader';
    cellobject.margin = [0,5,0,0];
    cellobject.stack = object.header;
    cellheader.push(cellobject);
    // Aufbau Text
    cellobject = {};
    cellobject.fillColor = color;
    cellobject.alignment = 'left';
    cellobject.border = [false,false,false,false];
    cellobject.style = 'quoteheader';
    cellobject.margin = [0,0,0,0];
    cellobject.stack = object.text;
    celltext.push(cellobject);
    
    
    // Aufbau Rückgabe Objekt Tabelle
    
    let newobject = {
      headlineLevel: {name: 'quote', content: false, newpage: false},
      margin: margins,
      table: {
        widths: ['*'],
        body: [
          // Zellen
            [
              // Zelleninhalt Header
              {	fillColor: color,
                alignment: 'left',
                border: [false,false,false,false],
                style: style,
                margin: [-5,5,0,0],
                stack: cellheader
              },
            ],[
              {	fillColor: color,
                alignment: 'left',
                border: [true,false,false,false],
                borderColor: ['#a0a0a0', '#a0a0a0', '#a0a0a0', '#a0a0a0'],
                style: style,
                margin: [0,0,0,0],
                stack: celltext
              }
            ]
            
        ]
      },
      layout: {
				// hLineWidth: function (i, node) {
				// 	return (i === 0 || i === node.table.body.length) ? 1 : 1;
				// },
        vLineWidth: function (i, node) {
					return (i === 0 || i === node.table.body.length) ? 1 : 1;
				},
      }
    };
    return resolve(newobject);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style and table to bibleverse
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addTableStyleBibleVerse(object,style,margins,borders,color){
  return new Promise(async (resolve) => {
    // Initialisierung
    let cellheader = [];
    let celltext = [];
    let cellobject = {};
    // Aufbau Header
    cellobject = {};
    cellobject.fillColor = color;
    cellobject.alignment = 'left';
    cellobject.border = [false,false,false,false];
    cellobject.style = '';
    cellobject.margin = [0,5,0,0];
    cellobject.stack = object.header;
    cellheader.push(cellobject);
    // Aufbau Text
    cellobject = {};
    cellobject.fillColor = color;
    cellobject.alignment = 'left';
    cellobject.border = [true,true,false,false];
    cellobject.style = '';
    cellobject.margin = [0,0,0,0];
    cellobject.stack = object.text;  
    celltext.push(cellobject);

    // Aufbau Rückgabe Objekt Tabelle
    let newobject = {};
   
    newobject = {
      margin: margins,
      table: {
        widths: ['*'],
        body: [
          // Zellen
            [
              // Zelleninhalt Header
              {	fillColor: color,
                alignment: 'left',
                border: [false,false,false,false],
                style: style,
                margin: [-5,5,0,0],
                stack: cellheader
              },
            ],
            [
              {	fillColor: color,
                alignment: 'left',
                border: [true,true,false,false],
                style: style,
                margin: [0,0,0,0],
                stack: celltext
              }
            ]
            
        ]
      },
      // layout: {
      // 	hLineWidth: function (i, node) {
      // 		return (i === 0 || i === node.table.body.length) ? 1 : 1;
      // 	},
      //   vLineWidth: function (i, node) {
      // 		return (i === 0 || i === node.table.body.length) ? 1 : 1;
      // 	},
      // }
    };
  
    return resolve(newobject);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style and table with Image to bibleverse
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addTableStyleImgBibleVerse(object,style,margins,borders,color,imgTable){
  return new Promise(async (resolve) => {
    // Initialisierung
    let cellheader = [];
    let celltext = [];
    
    // Aufbau Rückgabe Objekt Tabelle
    let newobject = {};
   
    newobject = {
      margin: margins,
      table: {
        widths: [200,'*'],
        body: [
          // Zellen
            [ { border: [false,false,false,false],
                margin: [-5,5,0,0],
                stack: object.header, colSpan: 2},
              {}
              
            ],
            [
              { border: [true,true,false,false],
                stack: object.text},
              { border: [false,true,false,false],
								table: imgTable
							}
            ]
        ]
      },
      // layout: {
      // 	hLineWidth: function (i, node) {
      // 		return (i === 0 || i === node.table.body.length) ? 1 : 1;
      // 	},
      //   vLineWidth: function (i, node) {
      // 		return (i === 0 || i === node.table.body.length) ? 1 : 1;
      // 	},
      // }
    };
  
    return resolve(newobject);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style and table with Image to bibleverse
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addTableStyleImgQuote(object,style,margins,borders,color,imgTable){
  return new Promise(async (resolve) => {
    // Initialisierung
    let cellheader = [];
    let celltext = [];
    
    // Aufbau Rückgabe Objekt Tabelle
    let newobject = {};
   
    newobject = {
      margin: margins,
      table: {
        widths: [200,'*'],
        body: [
          // Zellen
            [ { border: [false,false,false,false],
                margin: [-5,5,0,0],
                stack: object.header, colSpan: 2},
              {}
              
            ],
            [
              { border: [true,false,false,false],
                borderColor: ['#a0a0a0', '#a0a0a0', '#a0a0a0', '#a0a0a0'],
                stack: object.text},
              { border: [false,false,false,false],
								table: imgTable
							}
            ]
        ]
      },
      // layout: {
      // 	hLineWidth: function (i, node) {
      // 		return (i === 0 || i === node.table.body.length) ? 1 : 1;
      // 	},
      //   vLineWidth: function (i, node) {
      // 		return (i === 0 || i === node.table.body.length) ? 1 : 1;
      // 	},
      // }
    };
  
    return resolve(newobject);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style and table to image
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addTableStyleImage(bild,text,style,margins,borders,color){
  return new Promise(async (resolve) => {
    // 
    let newobject = {
      headlineLevel: {name: 'image', content: false, newpage: false},
      table: {
        widths: ['*'],
        body: [
            // 1. Reihe
            [
              // 1. Reihe Zelle
              {	fillColor: color,
                 alignment: 'center',
                 border: [false,false,false,false],
                 style: style,
                 margin: [0,0,0,0],
                 stack: [bild]
              }
              
            ],
            // 2.Reihe
            [
              // 2. Reihe Zelle
              {	fillColor: color,
                alignment: 'center',
                border: [false,false,false,false],
                style: style,
                margin: [0,0,0,0],
                stack: [text]
              }
            ]
            
        ]
      }
      // layout: {
			// 	hLineWidth: function (i, node) {
			// 		return (i === 0 || i === node.table.body.length) ? 1 : 1;
			// 	},
      //   vLineWidth: function (i, node) {
			// 		return (i === 0 || i === node.table.body.length) ? 1 : 1;
			// 	},
      // }
    };
    return resolve(newobject);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style and table to comment_background
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addTableStyleCommentBackground(object,style,margins,borders,color){
  return new Promise(async (resolve) => {
    // // Initialisierung
   
    // Aufbau Rückgabe Objekt Tabelle
    
    let newobject = {
      margin: margins,
      table: {
        widths: ['*'],
        body: [
          // Zelle
          [
            // Zelleninhalt
            {	fillColor: color,
              alignment: 'left',
              border: borders,
              style: style,
              margin: [0,5,0,0],
              stack: object
           	}
          ]
        ]
      },
      // layout: {
			// 	hLineWidth: function (i, node) {
			// 		return (i === 0 || i === node.table.body.length) ? 1 : 1;
			// 	},
      //   vLineWidth: function (i, node) {
			// 		return (i === 0 || i === node.table.body.length) ? 1 : 1;
			// 	},
      // }
    };
    return resolve(newobject);
  })
}///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style and table to comment_framed
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addTableStyleCommentFramed(object,style,margins,borders,color){
  return new Promise(async (resolve) => {
    // // Initialisierung
   
    // Aufbau Rückgabe Objekt Tabelle
    
    let newobject = {
      margin: margins,
      table: {
        widths: ['*'],
        body: [
          // Zelle
          [
            // Zelleninhalt
            {	fillColor: color,
              alignment: 'left',
              border: borders,
              style: style,
              margin: [0,5,0,0],
              stack: object
           	}
          ]
        ]
      },
      layout: {
				hLineWidth: function (i, node) {
					return (i === 0 || i === node.table.body.length) ? 1 : 1;
				},
        vLineWidth: function (i, node) {
					return (i === 0 || i === node.table.body.length) ? 1 : 1;
				},
        hLineColor: function (i, node) {
					return (i === 0 || i === node.table.body.length) ? 'blue' : 'gray';
				},
				vLineColor: function (i, node) {
					return (i === 0 || i === node.table.widths.length) ? 'blue' : 'gray';
				}
      }
    };
    return resolve(newobject);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// build one line from header and link in Quote
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function buildHeaderLinkQuote(object,margins){
  return new Promise(async (resolve) => {
    // Initialisierung
    let newobject = {};
    let stack = [];
    // Header lesen und wandeln
    if (object.header !== null){
      string = await changeStringwithptags(object.header);
      convheader = htmlToPdfmake(string + ' ', { window,removeTagClasses: false });
      convheader = await addStyletoconvertedQuoteelements(convheader,'quoteheader');
      //convheader.headlineLevel = 1;
    }
    // Link lesen und wandeln
    if (object.linktext !== null){
      string = await changeStringwithptags(object.linktext);
      // Paragraph=Linktext in eckige Klammern
      string = '[' + string + '] ';
      convlinktext = htmlToPdfmake(string, { window });
      convlinktext = await addStyletoconvertedQuoteelements(convlinktext,'quotelink');
      convlinktext = await addQuoteLinktoQuoteLinkText(convlinktext,object.link);
    }
    // aus Header und Link eine Zeile bauen 
    newobject = await mergeElementsToLine(convlinktext,convheader,margins)
    // Rückgabe
    return resolve(newobject);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// build one line from header and link
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function buildHeaderLinkBibleVerse(object,margins){
  return new Promise(async (resolve) => {
    // Initialisierung
    let newobject = {};
    let stack = [];
    // Header lesen und wandeln
    if (object.header !== null){
      string = await changeStringwithptags(object.header);
      convheader = htmlToPdfmake(string + ' ', { window,removeTagClasses: false });
      convheader = await addStyletoconvertedBibleelements(convheader,'bibleheader');
      //convheader.headlineLevel = 1;
    }
    // Link lesen und wandeln
    if (object.linktext !== null){
      string = await changeStringwithptags(object.linktext);
      convlinktext = htmlToPdfmake(string, { window });
      convlinktext = await addStyletoconvertedBibleelements(convlinktext,'biblelink');
      convlinktext = await addBibleLinktoBibleLinkText(convlinktext,object.link);
    }
    // aus Header und Link eine Zeile bauen 
    newobject = await mergeElementsToLine(convheader,convlinktext,margins)
    // Rückgabe
    return resolve(newobject);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style to converted elements
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addStyletoconvertedelements(object,style,margins){
  return new Promise(async (resolve) => {
    let newobject = {};
    if (Array.isArray(object)){
      let stack = [];
      for (const item of object) {
       //if (item.text !== ''){ 
       if (item.style){
        const newstyle = await checkstyle(item.style,style);
        item.style = newstyle;
       } else if (item.text){
        item.style = style;
       }
        stack.push(item);
       //}
      }
      newobject.stack = stack;
      //newobject.style = style;
      newobject.margin = margins;
    }
    
    return resolve(newobject);
  })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style to converted elements ohne Stack
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addStyletoconvertedQuoteelements(object,style){
  return new Promise(async (resolve) => {
    let newobject = [];
    if (Array.isArray(object)){
      for (const item of object) {
       //if (item.text !== ''){ 
       if (item.style){
        const newstyle = await checkstyle(item.style,style);
        item.style = newstyle;
       } else if (item.text){
        item.style = style;
       }
        newobject.push(item);
       //}
      }
    }
    return resolve(newobject);
  })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style to converted elements ohne Stack
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addStyletoconvertedQuoteelements(object,style){
  return new Promise(async (resolve) => {
    let newobject = [];
    if (Array.isArray(object)){
      for (const item of object) {
       //if (item.text !== ''){ 
       if (item.style){
        const newstyle = await checkstyle(item.style,style);
        item.style = newstyle;
       } else if (item.text){
        item.style = style;
       }
        newobject.push(item);
       //}
      }
    }
    return resolve(newobject);
  })
}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add style to converted elements ohne Stack
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addStyletoconvertedBibleelements(object,style){
  return new Promise(async (resolve) => {
    let newobject = [];
    if (Array.isArray(object)){
      for (const item of object) {
       //if (item.text !== ''){ 
       if (item.style){
        const newstyle = await checkstyle(item.style,style);
        item.style = newstyle;
       } else if (item.text){
        item.style = style;
       }
        newobject.push(item);
       //}
      }
    }
    return resolve(newobject);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// merge Elements to line (e.g. Bible Header + Bible Link)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function mergeElementsToLine(object,addobject,margins){
  return new Promise(async (resolve) => {
    let erg = [];
    let text = {};
    let texts = [];
    for (const item of object){
      texts.push(item);
    }
    for (const item of addobject){
      texts.push(item);
    }
    text.text = texts;
    text.margin = margins;
    text.lineHeight = 1.25;
    erg.push(text);
    return resolve(erg);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add second part of line
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addElementToLine(object,addobject,margins){
  return new Promise(async (resolve) => {
    let erg = [];
    let text = {};
    let texts = [];
    for (const item of object.stack){
      texts.push(item);
    }
    for (const item of addobject.stack){
      texts.push(item);
    }
    text.text = texts;
    text.margin = margins;
    text.lineHeight = 1.25;
    erg.push(text);
    return resolve(erg);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add pageBreak
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addPageBreakToElements(object,type){
  return new Promise(async (resolve) => {
    if (object.stack){
      var last = object.stack.length - 1;
      object.stack[last].pageBreak = type;
    } else {
      object.pageBreak = type;
    }  
   
    return resolve(object);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add pageBreak
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addMarginsToLastElement(object,margins){
  return new Promise(async (resolve) => {
    if (Array.isArray(object)){
      var last = object.length - 1;
      if (last > 0){
        object.margin = margins;
      } else {
        object[last].margin = margins;
      }
    }
    return resolve(object);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add Quotelink to QuoteLinktext
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addQuoteLinktoQuoteLinkText(object,link){
  return new Promise(async (resolve) => {
      for (const item of object) {
        if (item.text) { 
          item.link = link;
        } 
      }
    return resolve(object);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add Biblelink to BibleLinktext
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addBibleLinktoBibleLinkText(object,link){
  return new Promise(async (resolve) => {
      for (const item of object) {
        if (item.text) { 
          item.link = link;
        } 
      }
    return resolve(object);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// add link to converted elements text
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addLinktoconvertedelements(object,link){
  return new Promise(async (resolve) => {
      for (const item of object.stack) {
        if (item.text) { 
          item.link = link;
        } 
      }
    return resolve(object);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// create docDefinition.styles
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function createDocDefinitionStyles(type){
  return new Promise(async (resolve) => {
    let styles = {};
    if (type === 'scripty'){
      styles =  {
        title_main: {
          font: 'Yesteryear',
          fontSize: 48,
          bold: false
        },
        title_sub: {
          font: 'Yesteryear',
          fontSize: 24,
          bold: false
        },
        head1: {
          font: 'Roboto',
          fontSize: 24,
          bold: true
        },
        head2: {
          font: 'Roboto',
          fontSize: 18,
          bold: true
        },
        quote: {
         font: 'Arial',
         fontSize: 14,
         bold: false
        },
        quoteheader: {
         font: 'Arial',
         fontSize: 10,
         italics: true,
         bold: false
        },
        quotetext: {
         font: 'Arial',
         fontSize: 14,
         bold: false
        },
        quotelink: {
          font: 'Arial',
          fontSize: 6,
          bold: false
         },
        bibleverse: {
          font: 'Satisfy',
          fontSize: 12,
          bold: false
        },
        bibleheader: {
         font: 'Satisfy',
         fontSize: 12,
         bold: false
       },
       bibletext: {
         font: 'Satisfy',
         fontSize: 12,
         bold: false
       },
       biblelink: {
         font: 'Satisfy',
         fontSize: 12,
         bold: false
       },
        comment: {
        font: 'Satisfy',
        fontSize: 12,
        bold: false
        },
        commentheader: {
        font: 'Satisfy',
        fontSize: 12,
        bold: false
        },
        commenttext: {
          font: 'Satisfy',
          fontSize: 12,
          bold: false
        },
        commentlink: {
          font: 'Satisfy',
          fontSize: 12,
          bold: false
        },
        comment_backgroundcolor: {
          font: 'Satisfy',
          fontSize: 12,
          bold: false
        },
        comment_framed: {
          font: 'Satisfy',
          fontSize: 12,
          bold: false
        },
      };
    }
    if (type === 'modern'){
      styles =  {
        title_main: {
          font: 'Arial',
          fontSize: 48,
          margin: [0, 0, 0, 0],
          bold: true
        },
        title_sub: {
          font: 'Arial',
          fontSize: 36,
          bold: true
        },
        head1: {
          font: 'Arial',
          fontSize: 24,
          bold: true
        },
        head2: {
          font: 'Arial',
          fontSize: 18,
          italics: true,
          bold: true
        },
        quote: {
         font: 'Arial',
         fontSize: 14,
         bold: false,
         margin: [0, 0, 0, 180]
        },
        quoteheader: {
         font: 'Arial',
         fontSize: 8,
         italics: true, 
         bold: false
        },
        quotetext: {
         font: 'Arial',
         fontSize: 14,
         lineHeight: 1.25,
         bold: false
        },
        quotelink: {
          font: 'Arial',
          fontSize: 8,
          sup: false,
          bold: false
         },
        bibleverse: {
          font: 'Arial',
          fontSize: 14,
          lineHeight: 1.25,
          bold: false
        },
        bibleheader: {
         font: 'Arial',
         fontSize: 12,
         italics: true,
         bold: true
       },
       bibletext: {
         font: 'Arial',
         fontSize: 14,
         lineHeight: 1.25,
         bold: false
       },
       biblelink: {
         font: 'Arial',
         fontSize: 8,
         italics: true,
         bold: false
       },
       comment: {
        font: 'Arial',
        fontSize: 12,
        lineHeight: 1.25,
        bold: false,
        color: 'blue',
        italics: true,
      },
      commentheader: {
       font: 'Arial',
       fontSize: 14,
       italics: true,
       bold: true,
       color: 'blue'
     },
     commenttext: {
       font: 'Arial',
       fontSize: 12,
       lineHeight: 1.25,
       bold: false,
       color: 'blue',
       italics: true
     },
     commentlink: {
       font: 'Arial',
       fontSize: 8,
       italics: true,
       bold: false,
       color: 'blue'
     },
       comment_backgroundcolor: {
         font: 'Arial',
         fontSize: 12,
         lineHeight: 1.25,
         bold: false,
         color: 'blue',
         italics: true
       },
       comment_framed: {
         font: 'Arial',
         fontSize: 12,
         lineHeight: 1.25,
         bold: false,
         color: 'blue',
         italics: true
       },
       img_description: {
        font: 'Arial',
        fontSize: 6,
        lineHeight: 1.25,
        bold: false,
        color: '',
        italics: true
      },
      };
    }
    return resolve(styles);
  })
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// check style is array or string and add style
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function checkstyle(object,style){
  return new Promise(async (resolve) => {
    let newobject = [];
    if (Array.isArray(object)){
      object.push(style);
      return resolve(object);
    } else if (typeof object === 'string'){
      newobject.push(object);
      newobject.push(style); 
      return resolve(newobject);
    }
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    generatePDFMAKE,
    createPDFMAKEDOCDEFINITON
}