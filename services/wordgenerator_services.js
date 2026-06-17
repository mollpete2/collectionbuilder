const path = require('path');
const fs = require("fs");
const servImages = require('./images_services');
const {Packer, UnderlineType} = require("docx");
const {Document} = require("docx");

const {Paragraph} = require("docx");
const {FrameAnchorType} = require("docx");
const {HorizontalPositionAlign} = require("docx");
const {HorizontalPositionRelativeFrom} = require("docx");
const {VerticalPositionAlign} = require("docx");
const {VerticalPositionRelativeFrom} = require("docx");
const {TextWrappingType} = require("docx");
const {TextWrappingSide} = require("docx");
const {TextRun} = require("docx");
const {ImageRun} = require("docx");
const {ExternalHyperlink} = require("docx");
const {convertMillimetersToTwip} = require("docx");
const {TabStopType} = require("docx");
const {LevelFormat} = require("docx");
const {AlignmentType} = require("docx");
const {WidthType} = require("docx");
const {Table,TableRow,TableCell} = require("docx"); 
const {BorderStyle,ShadingType} = require("docx");
const {HeadingLevel} = require("docx");
const {TableOfContents} = require("docx");
const {StyleLevel} = require("docx");
const htmlToPdfmake = require('html-to-pdfmake');
const jsdom = require('jsdom');
const { table } = require('console');
const col_comment = '00008b';
//const col_background = 'c8dbfa'; 
const col_background = 'f1f0fa';
const col_titlemain_line = '000000';
const col_header_line = '000000';
const col_subheader_line = '000000';
const col_heading1 = '000000';
const col_blendout = 'D3D3D3';
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define Title Main
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineTitleMain(input){
    return new Promise(async (resolve) => {
        const { JSDOM } = jsdom;
        const { window } = new JSDOM('');
        //Rückgabe: Array von Paragraphen
        let result = [];
        let children = [];
        for (let item of input.groupitems){
            // Header 
            if (item.header !== '' && item.header !== null){
                let convertedheader = htmlToPdfmake(item.header, { window });
                let pchildrenheader = await buildChildren(convertedheader,item,false,children);
                result.push(
                    new Paragraph({
                        children: pchildrenheader,
                        style: 'titlemainheader',
                        spacing: {
                            // 6 PTS
                            after: 40,
                        },
                    })
                )
                children = [];
            }
            //Text evtl. mit Bild
            if (item.text !== '' && item.text !== null){
                let convertedtext = htmlToPdfmake(item.text, { window });
                if (Array.isArray(convertedtext)){
                    let pchildrentext = [];
                    let cnt = 1;
                    let anzahl = convertedtext.length;
                    for (let itemtxt of convertedtext){
                        if (itemtxt.nodeName === 'BR'){
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    spacing: {
                                        // 6 PTS
                                        after: 120,
                                    },
                                    style: 'titlemain',
                                    border: {
                                        top: {
                                            color: col_titlemain_line,
                                            space: 5,
                                            style: "single",
                                            size: 60,
                                        },
                                        bottom: {
                                            color: col_titlemain_line,
                                            space: 5,
                                            style: "single",
                                            size: 60,
                                        },
                                    },
                                })
                            )
                            children = [];
                        } else {
                            if (cnt === 1){
                                pchildrentext = await buildChildren(itemtxt,item,true,children);
                            } else {
                                pchildrentext = await buildChildren(itemtxt,item,false,children); 
                            }
                        }
                        if (cnt === anzahl){
                            // letzter Durchgang
                            let valign = AlignmentType.LEFT;
                            if (itemtxt.alignment){
                                valign = itemtxt.alignment;
                            }
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    spacing: {
                                        // 6 PTS
                                        after: 120,
                                    },
                                    style: 'titlemain',
                                    border: {
                                        top: {
                                            color: col_titlemain_line,
                                            space: 5,
                                            style: "single",
                                            size: 60,
                                        },
                                        bottom: {
                                            color: col_titlemain_line,
                                            space: 5,
                                            style: "single",
                                            size: 60,
                                        },
                                    },
                                    alignment: valign,
                                })
                            )
                        }
                        cnt++;
                    }
                } else {
                    let pchildrentext = await buildChildren(convertedtext,item,true,children);
                    result.push(
                        new Paragraph({
                            children: pchildrentext,
                            spacing: {
                                // 6 PTS
                                after: 120,
                            },
                            border: {
                                top: {
                                    color: col_titlemain_line,
                                    space: 5,
                                    style: "single",
                                    size: 60,
                                },
                                bottom: {
                                    color: col_titlemain_line,
                                    space: 5,
                                    style: "single",
                                    size: 60,
                                },
                            },
                            alignment: AlignmentType.CENTER,
                            style: 'titlemain',
                        })
                    )
                }
                children = [];
            }
            // Title Main Link
            if (item.link !== '' && item.link !== null){
                let pchildrenlink = await buildLink(item,'titlemainlink',children);
                result.push(
                    new Paragraph({
                        children: pchildrenlink,
                        style: 'titlemainlink',
                    })
                )
            }
            // Leerzeile
            result.push(
                new Paragraph({
                    break: 1,
                })
            )
        }
        return resolve(result);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define Title Sub
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineTitleSub(input){
    return new Promise(async (resolve) => {
        const { JSDOM } = jsdom;
        const { window } = new JSDOM('');
        //Rückgabe: Array von Paragraphen
        let result = [];
        let children = [];
        for (let item of input.groupitems){
            // Header 
            if (item.header !== '' && item.header !== null){
                let convertedheader = htmlToPdfmake(item.header, { window });
                let pchildrenheader = await buildChildren(convertedheader,item,false,children);
                result.push(
                    new Paragraph({
                        children: pchildrenheader,
                        style: 'titlesubheader',
                        spacing: {
                            // 6 PTS
                            after: 40,
                        },
                    })
                )
                children = [];
            }
            //Text evtl. mit Bild
            if (item.text !== '' && item.text !== null){
                let convertedtext = htmlToPdfmake(item.text, { window });
                if (Array.isArray(convertedtext)){
                    let pchildrentext = [];
                    let cnt = 1;
                    let anzahl = convertedtext.length;
                    for (let itemtxt of convertedtext){
                        if (itemtxt.nodeName === 'BR'){
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    spacing: {
                                        // 6 PTS
                                        after: 120,
                                    },
                                    style: 'titlesub',
                                })
                            )
                            children = [];
                        } else {
                            if (cnt === 1){
                                pchildrentext = await buildChildren(itemtxt,item,true,children);
                            } else {
                                pchildrentext = await buildChildren(itemtxt,item,false,children); 
                            }
                        }
                        if (cnt === anzahl){
                            // letzter Durchgang
                            let valign = AlignmentType.LEFT;
                            if (itemtxt.alignment){
                                valign = itemtxt.alignment;
                            }
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    spacing: {
                                        // 6 PTS
                                        after: 120,
                                    },
                                    style: 'titlesub',
                                    alignment: valign,
                                })
                            )
                        }
                        cnt++;
                    }
                } else {
                    let pchildrentext = await buildChildren(convertedtext,item,true,children);
                    result.push(
                        new Paragraph({
                            children: pchildrentext,
                            spacing: {
                                // 6 PTS
                                after: 120,
                            },
                            alignment: AlignmentType.CENTER,
                            style: 'titlesub',
                        })
                    )
                }
                children = [];
            }
            // Title Sub Link
            if (item.link !== '' && item.link !== null && item.link !== 'null'){
                let pchildrenlink = await buildLink(item,'titlemainlink',children);
                result.push(
                    new Paragraph({
                        children: pchildrenlink,
                        style: 'titlesublink',
                    })
                )
            }
            // Leerzeile
            result.push(
                new Paragraph({
                    break: 1,
                })
            )
            // Inhaltsverzeichnis
            result.push(
                new Paragraph({
                    pageBreakBefore: true,
                }),
                new TableOfContents("Summary", {
                    hyperlink: true,
                    headingStyleRange: "1-5",
                    stylesWithLevels: [new StyleLevel("ContentStyle", 1),new StyleLevel("ContentStyle2", 2)],
                }),
            )
        }
        return resolve(result);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define Header
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineHeader(input){
    return new Promise(async (resolve) => {
        const { JSDOM } = jsdom;
        const { window } = new JSDOM('');
        //Rückgabe: Array von Paragraphen
        let result = [];
        let children = [];
        for (let item of input.groupitems){
            // Header 
            if (item.header !== '' && item.header !== null){
                let convertedheader = htmlToPdfmake(item.header, { window });
                let pchildrenheader = await buildChildren(convertedheader,item,false,children);
                result.push(
                    new Paragraph({
                        children: pchildrenheader,
                        style: 'header_header',
                        spacing: {
                            // 6 PTS
                            after: 40,
                        },
                    })
                )
                children = [];
            }
            //Text evtl. mit Bild
            if (item.text !== '' && item.text !== null){
                let convertedtext = htmlToPdfmake(item.text, { window });
                let valign = AlignmentType.LEFT;
                if (Array.isArray(convertedtext)){
                    let pchildrentext = [];
                    let cnt = 1;
                    let anzahl = convertedtext.length;
                    for (let itemtxt of convertedtext){
                        if (itemtxt.nodeName === 'BR'){
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    spacing: {
                                        // 6 PTS
                                        after: 120,
                                    },
                                    style: 'Heading1',
                                    heading: HeadingLevel.HEADING_1,
                                    border: {
                                        top: {
                                            color: col_header_line,
                                            space: 5,
                                            style: "single",
                                            size: 30,
                                        },
                                        bottom: {
                                            color: col_header_line,
                                            space: 5,
                                            style: "single",
                                            size: 30,
                                        },
                                    },
                                    alignment: valign,
                                })
                            )
                            children = [];
                        } else {
                            if (cnt === 1){
                                pchildrentext = await buildChildren(itemtxt,item,true,children);
                            } else {
                                pchildrentext = await buildChildren(itemtxt,item,false,children); 
                            }
                        }
                        if (cnt === anzahl){
                            // letzter Durchgang
                            if (itemtxt.alignment){
                                valign = itemtxt.alignment;
                            }
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    spacing: {
                                        // 6 PTS
                                        after: 120,
                                    },
                                    style: 'Heading1',
                                    heading: HeadingLevel.HEADING_1,
                                    border: {
                                        top: {
                                            color: col_header_line,
                                            space: 5,
                                            style: "single",
                                            size: 30,
                                        },
                                        bottom: {
                                            color: col_header_line,
                                            space: 5,
                                            style: "single",
                                            size: 30,
                                        },
                                    },
                                    alignment: valign,
                                })
                            )
                        }
                        cnt++;
                    }
                } else {
                    let pchildrentext = await buildChildren(convertedtext,item,true,children);
                    result.push(
                        new Paragraph({
                            children: pchildrentext,
                            spacing: {
                                // 6 PTS
                                after: 120,
                            },
                            alignment:valign,
                            style: 'Heading1',
                            heading: HeadingLevel.HEADING_1,
                            border: {
                                top: {
                                    color: col_header_line,
                                    space: 5,
                                    style: "single",
                                    size: 30,
                                },
                                bottom: {
                                    color: col_header_line,
                                    space: 5,
                                    style: "single",
                                    size: 30,
                                },
                            },
                        })
                    )
                }
                children = [];
            }
            // Header Link
            if (item.link !== '' && item.link !== null && item.link !== 'null'){
                let pchildrenlink = await buildLink(item,'titlemainlink',children);
                result.push(
                    new Paragraph({
                        children: pchildrenlink,
                        style: 'headerlink',
                    })
                )
            }
            // Leerzeile
            result.push(
                new Paragraph({
                    break: 1,
                })
            )
        }
        return resolve(result);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define Sub-Header
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineSubHeader(input){
    return new Promise(async (resolve) => {
        const { JSDOM } = jsdom;
        const { window } = new JSDOM('');
        //Rückgabe: Array von Paragraphen
        let result = [];
        let children = [];
        for (let item of input.groupitems){
            // Header 
            if (item.header !== '' && item.header !== null){
                let convertedheader = htmlToPdfmake(item.header, { window });
                let pchildrenheader = await buildChildren(convertedheader,item,false,children);
                result.push(
                    new Paragraph({
                        children: pchildrenheader,
                        style: 'subheader_header',
                        spacing: {
                            // 6 PTS
                            after: 40,
                        },
                    })
                )
                children = [];
            }
            //Text evtl. mit Bild
            if (item.text !== '' && item.text !== null){
                let convertedtext = htmlToPdfmake(item.text, { window });
                let valign = AlignmentType.LEFT;
                if (Array.isArray(convertedtext)){
                    let pchildrentext = [];
                    let cnt = 1;
                    let anzahl = convertedtext.length;
                    for (let itemtxt of convertedtext){
                        if (itemtxt.nodeName === 'BR'){
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    spacing: {
                                        // 6 PTS
                                        after: 120,
                                    },
                                    style: 'SubHeaderStyle',
                                    heading: HeadingLevel.HEADING_2,
                                    border: {
                                        top: {
                                            color: col_subheader_line,
                                            space: 5,
                                            style: "single",
                                            size: 15,
                                        },
                                        bottom: {
                                            color: col_subheader_line,
                                            space: 5,
                                            style: "single",
                                            size: 15,
                                        },
                                    },
                                })
                            )
                            children = [];
                        } else {
                            if (cnt === 1){
                                pchildrentext = await buildChildren(itemtxt,item,true,children);
                            } else {
                                pchildrentext = await buildChildren(itemtxt,item,false,children); 
                            }
                        }
                        if (cnt === anzahl){
                            // letzter Durchgang
                            if (itemtxt.alignment){
                                valign = itemtxt.alignment;
                            }
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    spacing: {
                                        // 6 PTS
                                        after: 120,
                                    },
                                    style: 'SubHeaderStyle',
                                    heading: HeadingLevel.HEADING_2,
                                    alignment: valign,
                                    border: {
                                        top: {
                                            color: col_subheader_line,
                                            space: 5,
                                            style: "single",
                                            size: 15,
                                        },
                                        bottom: {
                                            color: col_subheader_line,
                                            space: 5,
                                            style: "single",
                                            size: 15,
                                        },
                                    },
                                })
                            )
                        }
                        cnt++;
                    }
                } else {
                    let pchildrentext = await buildChildren(convertedtext,item,true,children);
                    result.push(
                        new Paragraph({
                            children: pchildrentext,
                            spacing: {
                                // 6 PTS
                                after: 120,
                            },
                            alignment:valign,
                            style: 'SubHeaderStyle',
                            heading: HeadingLevel.HEADING_2,
                            border: {
                                top: {
                                    color: col_subheader_line,
                                    space: 5,
                                    style: "single",
                                    size: 15,
                                },
                                bottom: {
                                    color: col_subheader_line,
                                    space: 5,
                                    style: "single",
                                    size: 15,
                                },
                            },
                        })
                    )
                }
                children = [];
            }
            // SubHeader Link
            if (item.link !== '' && item.link !== null && item.link !== 'null'){
                let pchildrenlink = await buildLink(item,'titlemainlink',children);
                result.push(
                    new Paragraph({
                        children: pchildrenlink,
                        style: 'subheaderlink',
                    })
                )
            }
            // Leerzeile
            result.push(
                new Paragraph({
                    break: 1,
                })
            )
        }
        return resolve(result);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define BibleVerse
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineBibleVerse(input){
    return new Promise(async (resolve) => {
        const { JSDOM } = jsdom;
        const { window } = new JSDOM('');
        //Rückgabe: Array von Paragraphen
        let result = [];
        let children = [];
        if ( Array.isArray(input.groupitems)){
            for (let item of input.groupitems){
                // Header 
                let convertedheader = htmlToPdfmake(item.header, { window });
                let pchildrenheader = await buildChildren(convertedheader,item,false,children);
                result.push(
                    new Paragraph({
                        children: pchildrenheader,
                        style: 'bibleverseheader',
                        border: {
                            left: {
                                color: '766ffc',
                                space: 5,
                                style: "single",
                                size: 60,
                            },
                        },
                        margins: [60,0,0,0],
                        spacing: {
                            // 6 PTS
                            after: 40,
                        },
                        indent: {
                            left: 720,
                        },
                    })
                )
                children = [];
                //Text evtl. mit Bild
                let convertedtext = htmlToPdfmake(item.text, { window });
                if (Array.isArray(convertedtext)){
                    let pchildrentext = [];
                    let cnt = 1;
                    let anzahl = convertedtext.length;
                    for (let itemtxt of convertedtext){
                        if (itemtxt.nodeName === 'BR'){
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    spacing: {
                                        // 6 PTS
                                        after: 120,
                                    },
                                    border: {
                                        left: {
                                            color: '766ffc',
                                            space: 5,
                                            style: "single",
                                            size: 60,
                                        },
                                    },
                                    indent: {
                                        left: 720,
                                    },
                                    style: 'bibleverse',
                                })
                            )
                            children = [];
                        } else {
                            if (cnt === 1){
                                pchildrentext = await buildChildren(itemtxt,item,true,children);
                            } else {
                                pchildrentext = await buildChildren(itemtxt,item,false,children); 
                            }
                        }
                        if (cnt === anzahl){
                            // letzter Durchgang
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    spacing: {
                                        // 6 PTS
                                        after: 120,
                                    },
                                    border: {
                                        left: {
                                            color: '766ffc',
                                            space: 5,
                                            style: "single",
                                            size: 60,
                                        },
                                    },
                                    indent: {
                                        left: 720,
                                    },
                                    style: 'bibleverse',
                                })
                            )
                        }
                        cnt++;
                    }
                } else {
                    let pchildrentext = await buildChildren(convertedtext,item,true,children);
                    result.push(
                        new Paragraph({
                            children: pchildrentext,
                            spacing: {
                                // 6 PTS
                                after: 120,
                            },
                            border: {
                                left: {
                                    color: '766ffc',
                                    space: 5,
                                    style: "single",
                                    size: 60,
                                },
                            },
                            indent: {
                                left: 720,
                            },
                            style: 'bibleverse',
                        })
                    )
                }
                children = [];
                // Bible Link
                let pchildrenlink = await buildLink(item,'biblelink',children);
                result.push(
                    new Paragraph({
                        children: pchildrenlink,
                        style: 'biblelink',
                        border: {
                            left: {
                                color: '766ffc',
                                space: 5,
                                style: "single",
                                size: 60,
                            },
                        },
                        indent: {
                            left: 720,
                        },
                    })
                )
                // Leerzeile
                result.push(
                    new Paragraph({
                        break: 1,
                    })
                )
            }
        } else {
            // kein sectiontext vorhaden
            result = false;
        }
        return resolve(result);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define Quote
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineQuote(input){
    return new Promise(async (resolve) => {
        const { JSDOM } = jsdom;
        const { window } = new JSDOM('');
        //Rückgabe: Array von Paragraphen
        let result = [];
        
        for (item of input.groupitems){
            // Header
            let convertedheader = htmlToPdfmake(item.header, { window });
            let children = [];
            let pchildrenheader = await buildChildren(convertedheader,item,false,children);
            result.push(
                new Paragraph({
                    children: pchildrenheader,
                    style: 'quoteheader',
                    spacing: {
                        // 6 PTS
                        after: 40,
                    },
                    border: {
                        bottom: {
                            color: "auto",
                            space: 5,
                            style: "single",
                            size: 6,
                        },
                    },
                    indent: {
                        left: 0,
                    },
                })
            )
            children = [];
            //Text evtl. mit Bild
            let convertedtext = htmlToPdfmake(item.text, { window });
            // Link zum voranstellen
            children = await buildLink(item,'quotelink',children);
            if (Array.isArray(convertedtext)){
                let pchildrentext = [];
                let cnt = 1;
                let anzahl = convertedtext.length;
                for (let itemtxt of convertedtext){
                    if (itemtxt.nodeName === 'BR'){
                        result.push(
                            new Paragraph({
                                children: pchildrentext,
                                style: 'quote',
                            })
                        )
                        pchildrentext = [];
                        children = []; 
                    } else {
                        if (cnt === 1){
                            pchildrentext = await buildChildren(itemtxt,item,true,children);
                        } else {
                            pchildrentext = await buildChildren(itemtxt,item,false,children); 
                        }
                    }
                    if (cnt === anzahl){
                        // letzter Durchgang
                        result.push(
                            new Paragraph({
                                children: pchildrentext,
                                style: 'quote',
                                spacing: {
                                    after: 400,
                                },
                            })
                        )
                        pchildrentext = [];
                        children = []; 
                    }
                    cnt++;
                }
            } else {
                let pchildrentext = await buildChildren(convertedtext,item,true,children);
                result.push(
                    new Paragraph({
                        children: pchildrentext,
                        style: 'quote',
                        spacing: {
                            after: 400,
                        },
                    })
                )
            }
        }
        // Leerzeile
        result.push(
            new Paragraph({
                break: 1,
            })
        )
        return resolve(result);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define Comment
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineComment(input,olinstance){
    return new Promise(async (resolve) => {
        const { JSDOM } = jsdom;
        const { window } = new JSDOM('');
        //Rückgabe: Array von Paragraphen
        let result = [];
        const col = '00008b';
        
        for (item of input.groupitems){
            // Header
            if (item.header !== '' && item.header !== null){
                let convertedheader = htmlToPdfmake(item.header, { window });
                let children = [];
                let pchildrenheader = await buildChildren(convertedheader,item,false,children);
                result.push(
                    new Paragraph({
                        children: pchildrenheader,
                        style: 'commentheader',
                        spacing: {
                            // 6 PTS
                            after: 40,
                        },
                        indent: {
                            left: 0,
                        },
                    })
                )
            }
            children = [];
            ////////////////////////////////////////////////////////////////////////////////////////
            //Text evtl. mit Bild
            ////////////////////////////////////////////////////////////////////////////////////////
            let convertedtext = htmlToPdfmake(item.text, { window });
            if (Array.isArray(convertedtext)){
                let pchildrentext = [];
                let cnt = 1;
                let anzahl = convertedtext.length;
                for (let itemtxt of convertedtext){
                    // einfache Zeilenschaltung
                    if (itemtxt.nodeName === 'BR'){
                        result.push(
                            new Paragraph({
                                children: pchildrentext,
                                style: 'comment',
                            })
                        )
                        pchildrentext = [];
                        children = [];
                    // DIV bei z.B. Aufzählungen mit Einrückungen    
                    } else if (itemtxt.nodeName === 'DIV') {
                        // z.B. bei Aufzählungen mit Einrückung
                        let pindent = {left: 0};
                        // wenn pchildrentext Eintrag hat vom vorherigen Durchlauf, dann schreiben und leeren und dann DIV Eintrag erzeugen
                        if (pchildrentext.length > 0){
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    style: 'comment',
                                })
                            )
                            pchildrentext = [];
                            children = [];
                        }
                        pchildrentext = await buildChildren(itemtxt,item,false,children); 
                        if (itemtxt.marginLeft){
                            pindent.left = itemtxt.marginLeft * 4;
                        }
                        result.push(
                            new Paragraph({
                                children: pchildrentext,
                                style: 'comment',
                                indent: pindent,
                            })
                        )
                        pchildrentext = [];
                        children = [];
                    // numerierte Listen    
                    } else if (itemtxt.nodeName === 'OL') {
                        // erst mal vorhergehenden Paragraph übernehmen
                        result.push(
                            new Paragraph({
                                children: pchildrentext,
                                style: 'comment',
                            })
                        )
                        pchildrentext = [];
                        children = [];
                        // Loop über itemtxt.ol
                        for (let itemol of itemtxt.ol){
                            pchildrentext = await buildChildren(itemol,item,false,children);
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    style: 'comment',
                                    numbering: {
                                        reference: "SortListDecimal",
                                        level: 0,
                                        instance: olinstance,
                                    },
                                })
                            )
                            pchildrentext = [];
                            children = []; 
                        }

                    // unsortierte Listen (Bullet Points)    
                    } else if (itemtxt.nodeName === 'UL') {  
                        // erst mal vorhergehenden Paragraph übernehmen
                        result.push(
                            new Paragraph({
                                children: pchildrentext,
                                style: 'comment',
                            })
                        )
                        pchildrentext = [];
                        children = []; 
                        for (let itemul of itemtxt.ul){
                            pchildrentext = await buildChildren(itemul,item,false,children);
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    style: 'comment_bullet',
                                    numbering: {
                                        reference: "ListBullet1",
                                        level: 0,
                                    },
                                })
                            )
                            pchildrentext = [];
                            children = []; 
                        }
                    } else {    
                        if (cnt === 1){
                            pchildrentext = await buildChildren(itemtxt,item,true,children);
                        } else {
                            pchildrentext = await buildChildren(itemtxt,item,false,children); 
                        }
                    }
                    if (cnt === anzahl){
                        // letzter Durchgang
                        result.push(
                            new Paragraph({
                                children: pchildrentext,
                                style: 'comment',
                            })
                        )
                    }
                    cnt++;
                }
            } else {
                let pchildrentext = await buildChildren(convertedtext,item,true,children);
                result.push(
                    new Paragraph({
                        children: pchildrentext,
                        style: 'comment',
                    })
                )
            }
            
            if (item.link !== '' && item.link !== null){
                children = [];
                children = await buildLink(item,'commentlink',children);
                result.push(
                    new Paragraph({
                        children: children,
                        spacing: {
                            // 6 PTS
                            after: 480,
                        },
                        style: 'commentlink',
                    })
                )
            }
            // Leerzeile
            result.push(
                new Paragraph({
                    break: 1,
                })
            )
        }
        return resolve(result);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define Comment with Table
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineCommentTable(input,olinstance){
    return new Promise(async (resolve) => {
        const { JSDOM } = jsdom;
        const { window } = new JSDOM('');
        let olstackinstance = 1000 + olinstance;
        //Rückgabe: Array von Paragraphen
        let result = [];
        const col = '00008b';
        let borders = {};
        let shading = {};
        let valign = AlignmentType.LEFT;
        for (let item of input.groupitems){
            // Header
            if (item.header !== '' && item.header !== null){
                let convertedheader = htmlToPdfmake(item.header, { window });
                let children = [];
                let pchildrenheader = await buildChildren(convertedheader,item,false,children);
                result.push(
                    new Paragraph({
                        children: pchildrenheader,
                        style: 'commentheader',
                        spacing: {
                            // 6 PTS
                            after: 40,
                        },
                        indent: {
                            left: 0,
                        },
                    })
                )
            }
            children = [];
            ////////////////////////////////////////////////////////////////////////////////////////
            //Text evtl. mit Bild
            ////////////////////////////////////////////////////////////////////////////////////////
            let convertedtext = htmlToPdfmake(item.text, { window });
            if (Array.isArray(convertedtext)){
                let pchildrentext = [];
                let cnt = 1;
                let anzahl = convertedtext.length;
                
                for (let itemtxt of convertedtext){
                    if (itemtxt.alignment === 'center'){
                        valign = AlignmentType.CENTER;
                    } else if (itemtxt.alignment === 'right'){
                        valign = AlignmentType.RIGHT;
                    }
                    // einfache Zeilenschaltung
                    if (itemtxt.nodeName === 'BR'){
                        result.push(
                            new Paragraph({
                                children: pchildrentext,
                                style: 'comment',
                                alignment: valign
                            })
                        )
                        pchildrentext = [];
                        children = [];
                    // DIV bei z.B. Aufzählungen mit Einrückungen    
                    } else if (itemtxt.nodeName === 'DIV') {
                        // z.B. bei Aufzählungen mit Einrückung
                        let pindent = {left: 0};
                        // wenn pchildrentext Eintrag hat vom vorherigen Durchlauf, dann schreiben und leeren und dann DIV Eintrag erzeugen
                        if (pchildrentext.length > 0){
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    style: 'comment',
                                })
                            )
                            pchildrentext = [];
                            children = [];
                        }
                        pchildrentext = await buildChildren(itemtxt,item,false,children); 
                        if (itemtxt.marginLeft){
                            pindent.left = itemtxt.marginLeft * 4;
                        }
                        result.push(
                            new Paragraph({
                                children: pchildrentext,
                                style: 'comment',
                                indent: pindent,
                                alignment: valign,
                            })
                        )
                        pchildrentext = [];
                        children = [];
                    // numerierte Listen    
                    } else if (itemtxt.nodeName === 'OL') {
                        // Instanz hochzählen, könnte in einer Section ja mehrmals vorkommen
                        olinstance++;
                        // erst mal vorhergehenden Paragraph übernehmen
                        result.push(
                            new Paragraph({
                                children: pchildrentext,
                                style: 'comment',
                            })
                        )
                        pchildrentext = [];
                        children = [];
                        // Loop über itemtxt.ol
                        for (let itemol of itemtxt.ol){
                            if (itemol.stack){
                                console.log('stack vorhanden');
                                // Im stack gibt es text = das ist noch die vorherige Ebene
                                // und OL = das ist die Ebene darunter
                                for (let stackitem of itemol.stack){
                                    if (stackitem.text){
                                        pchildrentext = await buildChildren(stackitem,item,false,children);
                                        result.push(
                                            new Paragraph({
                                                children: pchildrentext,
                                                style: 'comment',
                                                numbering: {
                                                    reference: "SortListDecimal",
                                                    level: 0,
                                                    instance: olinstance,
                                                },
                                            })
                                        )
                                        pchildrentext = [];
                                        children = []; 
                                    } else if (stackitem.nodeName === 'OL'){
                                        // Loop über itemtxt.ol
                                        for (let itemstackol of stackitem.ol){
                                            pchildrentext = await buildChildren(itemstackol,item,false,children);
                                            result.push(
                                                new Paragraph({
                                                    children: pchildrentext,
                                                    style: 'comment',
                                                    numbering: {
                                                        reference: "SortListDecimal",
                                                        level: 1,
                                                        instance: olstackinstance,
                                                    },
                                                })
                                            )
                                            pchildrentext = [];
                                            children = [];  
                                        }
                                        olstackinstance++;
                                    }
                                }
                            } else {
                                pchildrentext = await buildChildren(itemol,item,false,children);
                                result.push(
                                    new Paragraph({
                                        children: pchildrentext,
                                        style: 'comment',
                                        numbering: {
                                            reference: "SortListDecimal",
                                            level: 0,
                                            instance: olinstance,
                                        },
                                    })
                                )
                                pchildrentext = [];
                                children = []; 
                            }
                        }

                    // unsortierte Listen (Bullet Points)    
                    } else if (itemtxt.nodeName === 'UL') {  
                        // erst mal vorhergehenden Paragraph übernehmen
                        result.push(
                            new Paragraph({
                                children: pchildrentext,
                                style: 'comment',
                            })
                        )
                        pchildrentext = [];
                        children = []; 
                        for (let itemul of itemtxt.ul){
                            // kann stack enthalten oder eine weiter ul
                            if (itemul.stack){
                                console.log('stackul vorhanden');
                                // Im stack gibt es text = das ist noch die vorherige Ebene
                                // und UL = das ist die Ebene darunter
                                for (let stackitemul of itemul.stack){
                                    if (stackitemul.text){
                                        pchildrentext = await buildChildren(stackitemul,item,false,children);
                                        result.push(
                                            new Paragraph({
                                                children: pchildrentext,
                                                style: 'comment_bullet0',
                                                // numbering: {
                                                //     reference: "ListBullet",
                                                //     level: 0,
                                                // },                                              
                                            })
                                        )
                                        pchildrentext = [];
                                        children = []; 
                                    } else if (stackitemul.nodeName === 'UL'){
                                        // Loop über itemtxt.ul
                                        for (let itemstackul of stackitemul.ul){
                                            pchildrentext = await buildChildren(itemstackul,item,false,children);
                                            result.push(
                                                new Paragraph({
                                                    children: pchildrentext,
                                                    style: 'comment_bullet1',
                                                    // numbering: {
                                                    //     reference: "ListBullet",
                                                    //     level: 1,
                                                    // }
                                                })
                                            )
                                            pchildrentext = [];
                                            children = [];  
                                        }
                                    }
                                }
                            } else if (itemul.ul) {
                                for (let ul2 of itemul.ul){
                                    pchildrentext = await buildChildren(ul2.text,itemul.ul,false,children);
                                    result.push(
                                        new Paragraph({
                                            children: pchildrentext,
                                            style: 'comment_bullet1',
                                            // numbering: {
                                            //     reference: "ListBullet",
                                            //     level: 0,
                                            // }
                                        })
                                    ) 
                                    pchildrentext = [];
                                    children = [];  
                                }
                                console.log("2. Ebene UL" + input);
                             
                            } else {
                                pchildrentext = await buildChildren(itemul,item,false,children);
                                result.push(
                                    new Paragraph({
                                        children: pchildrentext,
                                        style: 'comment_bullet0',
                                        // numbering: {
                                        //     reference: "ListBullet",
                                        //     level: 0,
                                        // }
                                    })
                                )
                                pchildrentext = [];
                                children = []; 
                            }  
                        }
                    } else {    
                        if (cnt === 1){
                            pchildrentext = await buildChildren(itemtxt,item,true,children);
                        } else {
                            pchildrentext = await buildChildren(itemtxt,item,false,children); 
                        }
                    }
                    if (cnt === anzahl){
                        // letzter Durchgang, nur wenn pchildrentext Eintrag hat
                        if (pchildrentext.length >0){
                            result.push(
                                new Paragraph({
                                    children: pchildrentext,
                                    style: 'comment',
                                    alignment: valign,
                                })
                            )
                        }
                    }
                    cnt++;
                }
            } else {
                let pchildrentext = await buildChildren(convertedtext,item,true,children);
                result.push(
                    new Paragraph({
                        children: pchildrentext,
                        style: 'comment',
                        alignment: valign,
                    })
                )
            }
            // Link vorhanden?
            if (item.link){
                if (item.link !== '' && item.link !== null){
                    children = [];
                    children = await buildLink(item,'commentlink',children);
                    result.push(
                        new Paragraph({
                            children: children,
                            spacing: {
                                // 6 PTS
                                after: 480,
                            },
                            style: 'commentlink',
                        })
                    )
                }
            }
            
            // type_style abfragen und Variable belegen
            if (item.type_style){
                if (item.type_style.search('comment_backgroundcolor') > -1){
                    borders = {
                        top: {style: BorderStyle.NIL},
                        bottom: {style: BorderStyle.NIL},
                        left: {style: BorderStyle.NIL},
                        right: {style: BorderStyle.NIL},
                    };
                    shading = {
                        fill: col_background,
                        type: ShadingType.REVERSE,
                        color: "auto",
                    };
                } else if (item.type_style.search('comment_framed') > -1){
                    borders = {
                        top: {style: BorderStyle.SINGLE, size: 15, color: col_comment},
                        bottom: {style: BorderStyle.SINGLE, size: 15, color: col_comment},
                        left: {style: BorderStyle.SINGLE, size: 15, color: col_comment},
                        right: {style: BorderStyle.SINGLE, size: 15, color: col_comment},
                    };
                    shading = {};
                } else {
                    borders = {
                        top: {style: BorderStyle.NIL},
                        bottom: {style: BorderStyle.NIL},
                        left: {style: BorderStyle.NIL},
                        right: {style: BorderStyle.NIL},
                    };
                    shading = {};
                }
            }

        }
        //////////////////////////////////////////////////////////////////////
        // jetzt Tabelle mit einer Zelle erzeugen
        /////////////////////////////////////////////////////////////////////
        const table = new Table({
            width: {
                size: 100,
                type: WidthType.PERCENTAGE,
            },
            rows: [
                new TableRow({
                    children: [
                        new TableCell({
                            children: result,
                            margins: {
                                top: convertMillimetersToTwip(5),
                                bottom: convertMillimetersToTwip(5),
                                left: convertMillimetersToTwip(5),
                                right: convertMillimetersToTwip(5),
                            },
                            shading: shading,
                            borders: borders,
                        })
                    ]
                })
            ]
        })
        let erg = [];
        erg.push(table);
        // Leerzeile
        erg.push(
            new Paragraph({
                break: 1,
            })
        )
        //return resolve([table]);
        return resolve(erg);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define Text Group
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineTextsGroup(item,paper,olinstance){
    return new Promise(async (resolve) => {
        const { JSDOM } = jsdom;
        const { window } = new JSDOM('');
        // Ermittlung Anzahl Texte (alle types und auch innerhalb Text können Header, Bilder, Links vorkommen)
        const numbertxt = item.groupitems.length;
        // Vorgabe Anzahl Texte pro Reihe, default = 1
        let txtperrow = 1;
        if (numbertxt !== 1){
            // Routine sucht nach row: und Zahl danach bestimmt Anzahl der Texte pro Reihe 
            if (item.sstyle !== '' && item.sstyle !== null){
                txtperrow = await servImages.getItemsPerRow(item.sstyle);
                if (txtperrow === 0){
                    // im sstyle string wurde kein row: gefunden, default = 1
                    txtperrow = 1;
                }
            }
        }
        //////////////////////////////////////////////////////////////////////////////
        // 
        //////////////////////////////////////////////////////////////////////////////
        let counterkpl = 0;
        let counterrow = 0;
        
        // errechnete Breite / einzelne Texte
        
        let tablesize = 0;
        let crows = 0;
        let cells = [];
        let rows = [];
        // Borders der Table Zellen
        let borders = {
            top: {style: BorderStyle.SINGLE, size: 15, color: col_comment},
            bottom: {style: BorderStyle.SINGLE, size: 15, color: col_comment},
            left: {style: BorderStyle.SINGLE, size: 15, color: col_comment},
            right: {style: BorderStyle.SINGLE, size: 15, color: col_comment},
        };
        // let borders = { 
        //     top: {style: BorderStyle.NIL},
        //     bottom: {style: BorderStyle.NIL},
        //     left: {style: BorderStyle.NIL},
        //     right: {style: BorderStyle.SINGLE},
        // };
        let shading = {};
        
        // Anzahl ROWS berechnen
        if (numbertxt <= txtperrow){
            crows = 1;
        } else if (numbertxt > txtperrow){
            let quotient = Math.floor(numbertxt/txtperrow);
            let remainder = numbertxt % txtperrow;
            if (remainder > 0){
                crows = quotient + 1;
            } else {
                crows = quotient;
            }
        }

        if (paper === 'A4'){
           if (numbertxt <= txtperrow){
            tablesize = 100 / numbertxt;
           }
           if (numbertxt > txtperrow){
            tablesize = 100 / txtperrow;
           }
        }
        // Durchlauf über alle Texte mit Erstellen der Table
        for (let txt of item.groupitems){
            // Initialisierungen
            let resultparagraphs = [];
            // Border setzten, immer rechts naben den Text, bis auf den letzten
            borders = {
                top: {style: BorderStyle.NIL, size: 15, color: col_comment},
                bottom: {style: BorderStyle.NIL, size: 15, color: col_comment},
                left: {style: BorderStyle.NIL, size: 15, color: col_comment},
                right: {style: BorderStyle.SINGLE, size: 25, color: col_comment},
            };
            // Zähler hochzählen
            counterrow++
            counterkpl++
            // title = 5
            if (txt.type === 5){
                // txt in Array pushen
                let texte = {};
                texte.groupitems = [];
                texte.groupitems.push(txt);
                resultparagraphs = await defineTitleMain(texte);  
            }
            // sub_title = 6
            if (txt.type === 6){
                // txt in Array pushen
                let texte = {};
                texte.groupitems = [];
                texte.groupitems.push(txt);
                resultparagraphs = await defineTitleSub(texte);  
            }
            // header 3
            if (txt.type === 3){
                // txt in Array pushen
                let texte = {};
                texte.groupitems = [];
                texte.groupitems.push(txt);
                resultparagraphs = await defineHeader(texte);  
            }
            // sub-header 4
            if (txt.type === 4){
                // txt in Array pushen
                let texte = {};
                texte.groupitems = [];
                texte.groupitems.push(txt);
                resultparagraphs = await defineSubHeader(texte);  
            }
            // quote (ohne Table)
            if (txt.type === 1){
                let texte = {};
                texte.groupitems = [];
                texte.groupitems.push(txt);
                resultparagraphs = await defineQuote(texte);  
            }
            // Bibleverse 7 (ohne Table)
            if (txt.type === 7){
                let texte = {};
                texte.groupitems = [];
                texte.groupitems.push(txt);
                resultparagraphs = await defineBibleVerse(texte);  
            }
            // comment 2 (mit Table)
            if (txt.type === 2){
                let hilfe = {};
                hilfe.groupitems = [];
                hilfe.groupitems.push(txt);
                resultparagraphs = await defineCommentTable(hilfe,olinstance);  
                olinstance++;
            }
            // bei letzter Zelle der Reihe keine rechte Border
            if (counterrow === txtperrow){ 
                borders = { 
                    top: {style: BorderStyle.NIL},
                    bottom: {style: BorderStyle.NIL},
                    left: {style: BorderStyle.NIL},
                    right: {style: BorderStyle.NIL}
                };
            }
            
            cells.push(new TableCell({
                children: resultparagraphs,
                shading: shading,
                borders: borders,
                width: {
                    size: tablesize,
                    type: WidthType.PERCENTAGE,
                },
            }))
            
            if (counterkpl === numbertxt){
                // Alle verarbeitet, Differenz fehlender Zellen ermitteln
                let emptycells = txtperrow - counterrow;
                if (emptycells > 0){
                    borders = { 
                        top: {style: BorderStyle.NIL},
                        bottom: {style: BorderStyle.NIL},
                        left: {style: BorderStyle.NIL},
                        right: {style: BorderStyle.NIL}
                    };
                    for ( let i=0; i< emptycells; i++ ) {
                        cells.push(new TableCell({
                            children: [],
                            shading: shading,
                            borders: borders,
                            width: {
                                size: tablesize,
                                type: WidthType.PERCENTAGE,
                            },
                        }))
                        counterrow++;
                    }
                }
            }
            if (counterrow === txtperrow){
                // ROW erstellen
                rows.push(new TableRow({
                    children: cells,
                }))
                cells = [];
                counterrow = 0;
            }
        }
        //////////////////////////////////////////////////////////////////////////////
        // Aufbau und Rückgabe Tabelle
        //////////////////////////////////////////////////////////////////////////////
        return resolve([new Table({
            rows: rows,
            width: {
                    size: tablesize,
                    type: WidthType.PERCENTAGE,
                    },
        })]);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define Mixed Group
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineMixedGroup(item,paper,olinstance){
    return new Promise(async (resolve) => {
        const { JSDOM } = jsdom;
        const { window } = new JSDOM('');
        // Ermittlung Anzahl Objekte
        const numberobj = item.groupitems.length;
        // Vorgabe Anzahl Objekte pro Reihe
        let objperrow = 1;
        if (numberobj !== 1){
            if (item.sstyle){
                objperrow = await servImages.getItemsPerRow(item.sstyle);
            }
            if (objperrow === 0){
                if (numberobj < 4){
                    objperrow = numberobj;
                } else {
                    objperrow = 2;
                }
            }
        }
        //////////////////////////////////////////////////////////////////////////////
        // 
        //////////////////////////////////////////////////////////////////////////////
        let counterkpl = 0;
        let counterrow = 0;
        
        // errechnete Breite / einzelne Objekte
        
        let tablesize = 0;
        let crows = 0;
        let cells = [];
        let rows = [];
        // Borders der Table Zellen
        let borders = {
            top: {style: BorderStyle.NIL, size: 15, color: col_comment},
            bottom: {style: BorderStyle.NIL, size: 15, color: col_comment},
            left: {style: BorderStyle.NIL, size: 15, color: col_comment},
            right: {style: BorderStyle.NIL, size: 15, color: col_comment},
        };
        
        let shading = {};
        
        // Anzahl ROWS berechnen
        if (numberobj <= objperrow){
            crows = 1;
        } else if (numberobj > objperrow){
            let quotient = Math.floor(numberobj/objperrow);
            let remainder = numberobj % objperrow;
            if (remainder > 0){
                crows = quotient + 1;
            } else {
                crows = quotient;
            }
        }

        if (paper === 'A4'){
           if (numberobj <= objperrow){
            tablesize = 100 / numberobj;
           }
           if (numberobj > objperrow){
            tablesize = 100 / objperrow;
           }
        }
        // Durchlauf über alle Objekte mit Erstellen der Table
        for (let obj of item.groupitems){
            // Initialisierungen
            let resultparagraphs = [];
            // Border setzten
            borders = {
                top: {style: BorderStyle.NIL, size: 15, color: col_comment},
                bottom: {style: BorderStyle.NIL, size: 15, color: col_comment},
                left: {style: BorderStyle.NIL, size: 15, color: col_comment},
                right: {style: BorderStyle.NIL, size: 25, color: col_comment},
            };
            // Zähler hochzählen
            counterrow++
            counterkpl++
            // quote (ohne Table)
            if (obj.type === 1){
                let hilfe = {};
                hilfe.groupitems = [];
                hilfe.groupitems.push(obj);
                resultparagraphs = await defineQuote(hilfe);  
            }
            // Bibleverse 7 (ohne Table)
            if (obj.type === 7){
                let hilfe = {};
                hilfe.groupitems = [];
                hilfe.groupitems.push(obj);
                resultparagraphs = await defineBibleVerse(hilfe);  
            }
            // comment 2 (mit Table)
            if (obj.type === 2){
                let hilfe = {};
                hilfe.groupitems = [];
                hilfe.groupitems.push(obj);
                resultparagraphs = await defineCommentTable(hilfe,olinstance);  
                olinstance++;
            }
            // Bild (mit Tabelle)
            if (obj.type === 8){
                let bild = {width: 600, height: 900};
                let cwidth = 0;
                
                if (paper === 'A4'){
                    if (numberobj <= objperrow){
                     cwidth = bild.width / numberobj;
                     //Höhe wird durch Bilddaten berechnet cheight = bild.height / numberimg;
                     tablesize = 100 / numberobj;
                    }
                    if (numberobj > objperrow){
                     cwidth = bild.width / objperrow;
                     //Höhe wird durch Bilddaten berechnet cheight = bild.height /imgperrow;
                     tablesize = 100 / objperrow;
                    }
                 }
                resultparagraphs = await defineTableWithImage(obj,cwidth,Math.floor(tablesize))
            }
            // bei letzter Zelle der Reihe keine rechte Border
            if (counterrow === objperrow){ 
                borders = {
                    top: {style: BorderStyle.NIL, size: 15, color: col_comment},
                    bottom: {style: BorderStyle.NIL, size: 15, color: col_comment},
                    left: {style: BorderStyle.NIL, size: 15, color: col_comment},
                    right: {style: BorderStyle.NIL, size: 25, color: col_comment},
                };
            }
            
            cells.push(new TableCell({
                children: resultparagraphs,
                shading: shading,
                borders: borders,
                width: {
                    size: tablesize,
                    type: WidthType.PERCENTAGE,
                },
            }))
            
            if (counterkpl === numberobj){
                // Alle verarbeitet, Differenz fehlender Zellen ermitteln
                let emptycells = objperrow - counterrow;
                if (emptycells > 0){
                    borders = {
                        top: {style: BorderStyle.NIL, size: 15, color: col_comment},
                        bottom: {style: BorderStyle.NIL, size: 15, color: col_comment},
                        left: {style: BorderStyle.NIL, size: 15, color: col_comment},
                        right: {style: BorderStyle.NIL, size: 25, color: col_comment},
                    };
                    for ( let i=0; i< emptycells; i++ ) {
                        cells.push(new TableCell({
                            children: [],
                            shading: shading,
                            borders: borders,
                            width: {
                                size: tablesize,
                                type: WidthType.PERCENTAGE,
                            },
                        }))
                        counterrow++;
                    }
                }
            }
            if (counterrow === objperrow){
                // ROW erstellen
                rows.push(new TableRow({
                    children: cells,
                }))
                cells = [];
                counterrow = 0;
            }
        }
        //////////////////////////////////////////////////////////////////////////////
        // Aufbau und Rückgabe Tabelle
        //////////////////////////////////////////////////////////////////////////////
        return resolve([new Table({
            rows: rows,
            width: {
                    size: tablesize,
                    type: WidthType.PERCENTAGE,
                    },
        })]);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define Images Group
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineImagesGroup(item,paper){
    return new Promise(async (resolve) => {
        const { JSDOM } = jsdom;
        const { window } = new JSDOM('');
        // Ermittlung Anzahl Bilder
        const numberimg = item.groupitems.length;
        // Vorgabe Anzahl Bilder pro Reihe
        let imgperrow = 1;
        if (numberimg !== 1){
            imgperrow = await servImages.getItemsPerRow(item.sstyle);
            if (imgperrow === 0){
                if (numberimg < 4){
                    imgperrow = numberimg;
                } else {
                    imgperrow = 3;
                }
            }
        }
        //////////////////////////////////////////////////////////////////////////////
        // Bildgrösse abhängig vom Papier (immer max 3 Bilder pro Reihe bei DIN A4)
        //////////////////////////////////////////////////////////////////////////////
        let counterkpl = 0;
        let counterrow = 0;
        // Verfügbar für Bilder
        let bild = {width: 600, height: 900};
        // errechnete Breite / Höhe für einzelne Bilder
        let cwidth = 0;
        let cheight = 0;
        let tablesize = 0;
        let crows = 0;
        let cells = [];
        let rows = [];
        // Borders der Table Zellen
        let borders = { 
            top: {style: BorderStyle.NIL},
            bottom: {style: BorderStyle.NIL},
            left: {style: BorderStyle.NIL},
            right: {style: BorderStyle.NIL},
        };
        let shading = {};
        
        // Anzahl ROWS berechnen
        if (numberimg <= imgperrow){
            crows = 1;
        } else if (numberimg > imgperrow){
            let quotient = Math.floor(numberimg/imgperrow);
            let remainder = numberimg % imgperrow;
            if (remainder > 0){
                crows = quotient + 1;
            } else {
                crows = quotient;
            }
        }

        if (paper === 'A4'){
           if (numberimg <= imgperrow){
            cwidth = bild.width / numberimg;
            //Höhe wird durch Bilddaten berechnet cheight = bild.height / numberimg;
            tablesize = 100 / numberimg;
           }
           if (numberimg > imgperrow){
            cwidth = bild.width / imgperrow;
            //Höhe wird durch Bilddaten berechnet cheight = bild.height /imgperrow;
            tablesize = 100 / imgperrow;
           }
        }
        // Durchlauf über alle Bilder mit Erstellen der Table
        for (let img of item.groupitems){
       
        //////////////////////////////////////////////////////////////////////////////
        // Aufbau 1 Table with 1 Image (max 3 rows = Header, Image, Imagetext + evtl. Link)
        //////////////////////////////////////////////////////////////////////////////
            let tableimg = await defineTableWithImage(img,cwidth,Math.floor(tablesize))
            cells.push(new TableCell({
                children: tableimg,
                shading: shading,
                borders: borders
            }))
            counterrow++
            counterkpl++
            if (counterkpl === numberimg){
                // Differenz fehlender Zellen ermitteln
                let emptycells = imgperrow - counterrow;
                if (emptycells > 0){
                    for ( let i=0; i< emptycells; i++ ) {
                        cells.push(new TableCell({
                            children: [],
                            shading: shading,
                            borders: borders
                        }))
                        counterrow++;
                    }
                }
            }
            if (counterrow === imgperrow){
                // ROW mit 3 Zellen erstellen
                rows.push(new TableRow({
                    children: cells,
                }))
                cells = [];
                counterrow = 0;
            }
        }
        //////////////////////////////////////////////////////////////////////////////
        // Aufbau und Rückgabe Tabelle
        //////////////////////////////////////////////////////////////////////////////
        return resolve([new Table({
            rows: rows,
            width: {
                size: 100,
                type: WidthType.PERCENTAGE,
            },
        })]);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define Table with Text
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineTableWithText(item,tsize){
    return new Promise(async (resolve) => {
        const { JSDOM } = jsdom;
        const { window } = new JSDOM('');
        let cwidth = 200;
        let cheight = 200;
        //Rückgabe: Array von Paragraphen
        let result = [];
        let images = [];
        let tablerows = [];
        const col = '00008b';
        let borders = { 
            top: {style: BorderStyle.NIL},
            bottom: {style: BorderStyle.NIL},
            left: {style: BorderStyle.NIL},
            right: {style: BorderStyle.NIL},
        };
        let shading = {};
        let rowscollect = [];
        //////////////////////////////////////////////////////////////////////////////
        // Image Header Text
        //////////////////////////////////////////////////////////////////////////////
        if (item.header){
            let convertedheader = htmlToPdfmake(item.header, { window });
            let children = [];
            let pchildrenheader = await buildChildren(convertedheader,item,false,children);
            tablerows.push(new TableRow({
                children: [
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: pchildrenheader,
                            })
                        ],
                        shading: shading,
                        borders: borders
                    })
                ]
            })) 
        }
        //////////////////////////////////////////////////////////////////////////////
        // Image
        //////////////////////////////////////////////////////////////////////////////
        if (item.image){
            //let path = 'D:\\WEBENTWICKLUNG\\restprojects\\collectionbuilder\\public\\assets\\images\\';
            var relativePath = path.join(process.cwd(),"../public/assets/images/"+item.image);
            images.push(new ImageRun({
                data: fs.readFileSync(relativePath),
                altText: {
                    title: "This is an ultimate title",
                    description: "This is an ultimate image",
                    name: "My Ultimate Image",
                },
                transformation: {
                    width: cwidth,
                    height: cheight,
                },
            }));  
            tablerows.push(new TableRow({
                children: [
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: images,
                            })
                        ],
                        shading: shading,
                        borders: borders
                    })
                ]
            })) 
        }
        //////////////////////////////////////////////////////////////////////////////
        // Image Text
        //////////////////////////////////////////////////////////////////////////////
        if (item.imagetext){
            let convertedimgtext = htmlToPdfmake(item.imagetext, { window });
            let children = [];
            let pchildrenimgtext = await buildChildren(convertedimgtext,item,false,children);
            tablerows.push(new TableRow({
                children: [
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: pchildrenimgtext,
                                alignment: AlignmentType.CENTER
                            })
                        ],
                        shading: shading,
                        borders: borders
                    })
                ]
            })) 
        }
        //////////////////////////////////////////////////////////////////////////////
        // Tabellendefinition
        //////////////////////////////////////////////////////////////////////////////
        result.push(new Table({
            width: {
                size: tsize,
                type: WidthType.PERCENTAGE,
            },
            rows: tablerows,
        }))
        
        return resolve(result);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define Table with Image
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineTableWithImage(item,cwidth,tsize){
    return new Promise(async (resolve) => {
        const { JSDOM } = jsdom;
        const { window } = new JSDOM('');
        // Ermitteln der Grössen
        let imagesize = await servImages.getImageWidthandHeight(item.image);  
        // Errechnen der cHeight
        let cheight = Math.floor(imagesize.height * cwidth / imagesize.width);  
        //Rückgabe: Array von Paragraphen
        let result = [];
        let images = [];
        let tablerows = [];
        const col = '00008b';
        let borders = { 
            top: {style: BorderStyle.NIL},
            bottom: {style: BorderStyle.NIL},
            left: {style: BorderStyle.NIL},
            right: {style: BorderStyle.NIL},
        };
        let shading = {};
        let rowscollect = [];
        //////////////////////////////////////////////////////////////////////////////
        // Image Header Text
        //////////////////////////////////////////////////////////////////////////////
        if (item.header){
            let convertedheader = htmlToPdfmake(item.header, { window });
            let children = [];
            let pchildrenheader = await buildChildren(convertedheader,item,false,children);
            tablerows.push(new TableRow({
                children: [
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: pchildrenheader,
                            })
                        ],
                        shading: shading,
                        borders: borders
                    })
                ]
            })) 
        }
        //////////////////////////////////////////////////////////////////////////////
        // Image
        //////////////////////////////////////////////////////////////////////////////
        if (item.image){
            //let path = 'D:\\WEBENTWICKLUNG\\restprojects\\collectionbuilder\\public\\assets\\images\\';
            var relativePath = path.join(process.cwd(),"/public/assets/images/"+item.image);
            // Prüfen ob SVG
            //let svgtrue = item.image.search(".svg");
            
                images.push(new ImageRun({
                    data: fs.readFileSync(relativePath),
                    altText: {
                        title: "This is an ultimate title",
                        description: "This is an ultimate image",
                        name: "My Ultimate Image",
                    },
                    transformation: {
                        width: cwidth,
                        height: cheight,
                    },
                }));  
            
            tablerows.push(new TableRow({
                children: [
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: images,
                            })
                        ],
                        shading: shading,
                        borders: borders
                    })
                ]
            })) 
        }
        //////////////////////////////////////////////////////////////////////////////
        // Image Text
        //////////////////////////////////////////////////////////////////////////////
        if (item.imagetext){
            let convertedimgtext = htmlToPdfmake(item.imagetext, { window });
            let children = [];
            let pchildrenimgtext = await buildChildren(convertedimgtext,item,false,children);
            tablerows.push(new TableRow({
                children: [
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: pchildrenimgtext,
                                alignment: AlignmentType.CENTER
                            })
                        ],
                        shading: shading,
                        borders: borders
                    })
                ]
            })) 
        }
        //////////////////////////////////////////////////////////////////////////////
        // Tabellendefinition
        //////////////////////////////////////////////////////////////////////////////
        result.push(new Table({
            width: {
                size: 100,
                type: WidthType.PERCENTAGE,
            },
            rows: tablerows,
        }))
        
        return resolve(result);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// build children from htmltopdfmake converted with image (optional) with hyperlink (optional)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function buildChildren(converted,fields,checkimg,children){
    return new Promise(async (resolve) => {
        
        ////////////////////////////////////////////
        // Prüfung Image
        ////////////////////////////////////////////
        if (fields.image !== '' && fields.image !== null && checkimg === true && fields.isvideo === null){
            //let path = 'D:\\WEBENTWICKLUNG\\restprojects\\collectionbuilder\\public\\assets\\images\\';
            var relativePath = path.join(process.cwd(),"/public/assets/images/"+fields.image);
            // get image orignal width and height
            let cwidth = 150;
            let imgdata = await servImages.getImageWidthandHeight(fields.image);
            let cheight = Math.floor(imgdata.height * cwidth / imgdata.width);  
            // Bild Position links oder rechts
            if (fields.imagepositiontext === 'inline_right'){
                let image = new ImageRun({
                    data: fs.readFileSync(relativePath),
                    altText: {
                        title: "This is an ultimate title",
                        description: "This is an ultimate image",
                        name: "My Ultimate Image",
                    },
                    transformation: {
                        width: cwidth,
                        height: cheight,
                    },
                    floating: {
                        horizontalPosition: {
                            relative: HorizontalPositionRelativeFrom.COLUMN,
                            align: HorizontalPositionAlign.RIGHT,
                        },
                        verticalPosition: {
                            relative: VerticalPositionRelativeFrom.LINE,
                            //align: VerticalPositionAlign.OUTSIDE,
                            offset: 360000
                        },
                        wrap: {
                            type: TextWrappingType.SQUARE,
                            side: TextWrappingSide.LEFT,
                        },
                        margins: {
                            left: 201440,
                        },
                    },
                })
                children.push(image);
            }
            if (fields.imagepositiontext === 'inline_left'){
                let image = new ImageRun({
                    data: fs.readFileSync(relativePath),
                    altText: {
                        title: "This is an ultimate title",
                        description: "This is an ultimate image",
                        name: "My Ultimate Image",
                    },
                    transformation: {
                        width: cwidth,
                        height: cheight,
                    },
                    floating: {
                        horizontalPosition: {
                            relative: HorizontalPositionRelativeFrom.COLUMN,
                            align: HorizontalPositionAlign.LEFT
                        },
                        verticalPosition: {
                            relative: VerticalPositionRelativeFrom.LINE,
                            //align: VerticalPositionAlign.OUTSIDE,
                            offset: 360000
                        },
                        wrap: {
                            type: TextWrappingType.SQUARE,
                            side: TextWrappingSide.BOTH_SIDES,
                        },
                        margins: {
                            right: 201440,
                        },
                    },
                })
                children.push(image);
            }
            
        }
        
        //////////////////////////////////////////////////////
        // Text (kann Header sein oder Text) und Array
        //////////////////////////////////////////////////////    
        if (converted.text){
            if (Array.isArray(converted.text)){
                for (let txt of converted.text){
                    if (Array.isArray(txt.text)){
                        for (let vtxt of txt.text){
                            let checktext = await checkText(vtxt);
                            children.push(checktext.tr); 
                        }
                    } else {
                        let checktext = await checkText(txt);
                        children.push(checktext.tr); 
                    }
                }
            } else {
                let checktext = await checkText(converted);
                children.push(checktext.tr); 
            }
        } else if (Array.isArray(converted)){
            for (let txt of converted){
                let checktext = await checkText(txt);
                children.push(checktext.tr); 
            }
        } else  {
            let checktext = await checkText(converted);
            children.push(checktext.tr); 
        }
    
        return resolve(children);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// build children from htmltopdfmake converted with image (optional) with hyperlink (optional)
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function buildLink(fields,style,children){
    return new Promise(async (resolve) => {
        ////////////////////////////////////////////////////////
        // Link
        ////////////////////////////////////////////////////////
        if (fields.link !== '' && fields.link !== null && fields.linktext !== ''){
            let str = fields.link.replace(/\s+/g, '');
            children.push(
                new ExternalHyperlink({
                    children: [
                        new TextRun({
                            text: fields.linktext + ' ',
                            color: '010DFF',
                            superScript: true,
                        }),
                    ],
                    link: str,
                }),
            )
        }  
        return resolve(children);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// check text on array up to the last item
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function checkText(text){
    return new Promise(async (resolve) => {
        let result = {};
        result.goon = false;
        
        
        if (Array.isArray(text.text)){
           for (item of text.text){
            result = await checkText(item);
            if ( result.goon === true ) {
                return resolve({
                    tr: result.tr,
                    goon: result.goon,
                }); 
            }
           }
        } else if (text.text) {
           
            // Text ist kein Array
            // \n setzt Leerzeichen, deshalb raus, break = 1 macht neue Zeile
            if (text.text !== '\n'){
                result.text = text.text;
            }
            if (text.bold){
                if (text.bold === true){
                    result.bold = true;
                }
            }
            if (text.italics){
                if (text.italics === true){
                result.italics = true;
                }
            }
            if (text.decoration){
                if (text.decoration.includes('underline')){
                    result.underline = {type: UnderlineType.SINGLE};;
                }
            }
            if (text.nodeName === 'BR'){
                result.break = 1;
            }
            if (text.style){
                if (text.style.includes('blendout')){
                    result.color = col_blendout;
                }
                if (text.style.includes('v')){
                    result.superScript = true;
                }
            }
            // if (text.nodeName === 'DIV' && text.marginLeft > 0){
            
            //     result.break = 1;
                
            // }   
            goon = true;
            
        } else {
            result.text = text;
        }

        return resolve({
            tr: new TextRun(result),
            goon: goon
        });
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define / add word sections
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineSection(paragraphs,properies,wordsections){
    return new Promise(async (resolve) => {
        wordsections = paragraphs;
        return resolve(wordsections);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// define Doc 
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function defineDoc(wordsections){
    return new Promise(async (resolve) => {
        
        let doc = new Document({
            creator: 'Peter Mollekopf',
            title: 'God\'s seed come true',
            description: 'From the first Adam to the Bride of Christ',
            // gerade und ungerade Fusszeilen
            evenAndOddHeaderAndFooters: true,
            // für Content
            features: {
                updateFields: true,
            },
            ///////////////////////////////////////////////////////////////////////////////////////////////////////////
            // für Listen und Bullet Points
            //////////////////////////////////////////////////////////////////////////////////////////////////////////
            numbering: {
                config: [
                    {
                        reference: "SortListRoman",
                        levels: [
                            {
                                level: 0,
                                format: LevelFormat.UPPER_ROMAN,
                                text: "%1.",
                                alignment: AlignmentType.START,
                                style: {
                                    paragraph: {
                                        indent: { left: convertMillimetersToTwip(10), hanging: convertMillimetersToTwip(7) },
                                    },
                                },
                            },
                        ],
                    },
                    {
                        reference: "SortListDecimal",
                        levels: [
                            {
                                level: 0,
                                format: LevelFormat.DECIMAL,
                                text: "%1.",
                                alignment: AlignmentType.START,
                                style: {
                                    paragraph: {
                                        indent: { left: convertMillimetersToTwip(10), hanging: convertMillimetersToTwip(7) },
                                    },
                                },
                            },
                            {
                                level: 1,
                                format: LevelFormat.DECIMAL,
                                text: "%2.",
                                alignment: AlignmentType.START,
                                style: {
                                    paragraph: {
                                        indent: { left: convertMillimetersToTwip(16), hanging: convertMillimetersToTwip(7) },
                                    },
                                },
                            },
                        ],
                    },
                    {
                        reference: "ListBullet",
                        levels: [
                            {
                                level: 0,
                                format: LevelFormat.BULLET,
                                text: "\u2022",
                                alignment: AlignmentType.LEFT,
                                style: {
                                    paragraph: {
                                        indent: { left: convertMillimetersToTwip(10), hanging: convertMillimetersToTwip(7) },
                                    },
                                },
                            },
                            {
                                level: 1,
                                format: LevelFormat.BULLET,
                                text: "\u2023",
                                alignment: AlignmentType.LEFT,
                                style: {
                                    paragraph: {
                                        indent: { left: convertMillimetersToTwip(16), hanging: convertMillimetersToTwip(7) },
                                    },
                                },
                            },
                        ],
                    },
                ],
            },
            styles:{
                paragraphStyles: [
                    {
                        id: "titlemain",
                        name: "Title Main Style",
                        basedOn: "Normal",
                        next: "Normal",
                        run: {
                            font: "Arial",
                            size: "36pt",
                            bold: true,
                        },
                    },
                    {
                        id: "titlesub",
                        name: "Title Sub Style",
                        basedOn: "Normal",
                        next: "Normal",
                        run: {
                            font: "Arial",
                            size: "24pt",
                            bold: true,
                            italics: true,
                        },
                    },
                    {
                        id: 'Heading1',
                        name: "Heading1",
                        basedOn: "Heading1",
                        next: "Normal",
                        run: {
                            font: "Arial",
                            size: "20pt",
                            bold: true,
                            italics: false,
                            color: col_heading1,
                        },
                    },
                    {
                        id: "ContentStyle",
                        name: "Content Style",
                        basedOn: "Normal",
                        next: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Arial",
                            size: "12pt",
                            bold: true,
                            italics: true,
                        },
                    },
                    {
                        id: "SubHeaderStyle",
                        name: "Sub Header Style",
                        basedOn: "Normal",
                        next: "Normal",
                        run: {
                            font: "Arial",
                            size: "18pt",
                            bold: false,
                            italics: true,
                        },
                    },
                    {
                        id: "quote",
                        name: "Quote Style",
                        basedOn: "Normal",
                        next: "Normal",
                        run: {
                            font: "Arial",
                            size: "14pt",
                        },
                    },
                    {
                        id: "quoteheader",
                        name: "Quote Header Style",
                        basedOn: "Normal",
                        next: "Normal",
                        run: {
                            font: "Arial",
                            size: "10pt",
                            italics: true,
                        }
                    },
                    {
                        id: "bibleverse",
                        name: "Bibleverse Style",
                        basedOn: "Normal",
                        next: "Normal",
                        run: {
                            font: "Arial",
                            size: "14pt",
                        },
                    },
                    {
                        id: "bibleverseheader",
                        name: "Bible Header Style",
                        basedOn: "Normal",
                        next: "Normal",
                        run: {
                            font: "Arial",
                            size: "10pt",
                            italics: true,
                        }
                    },
                    {
                        id: "biblelink",
                        name: "Bible Link Style",
                        basedOn: "Normal",
                        next: "Normal",
                        run: {
                            font: "Arial",
                            size: "8pt",
                            italics: true,
                        }
                    },
                    {
                        id: "comment",
                        name: "Comment Style",
                        basedOn: "Normal",
                        next: "Normal",
                        run: {
                            font: "Arial",
                            size: "12pt",
                            color: col_comment,
                        },
                        
                    },
                    {
                        id: "commentheader",
                        name: "Comment Header Style",
                        basedOn: "Normal",
                        next: "Normal",
                        run: {
                            font: "Arial",
                            size: "14pt",
                            italics: true,
                            bold: true,
                            color: col_comment,
                            underline: {
                                type: UnderlineType.SINGLE,
                            },
                        },
                        
                    },
                    {
                        id: "commentlink",
                        name: "Comment Link Style",
                        basedOn: "Normal",
                        next: "Normal",
                        run: {
                            font: "Arial",
                            size: "10pt",
                            italics: true,
                            color: col_comment,
                        },
                    },
                    {
                        id: "comment_bullet0",
                        name: "Comment Bullet Style Level 0",
                        basedOn: "comment_bullet0",
                        next: "comment_bullet0",
                        run: {
                            font: "Arial",
                            size: "12pt",
                            color: col_comment,
                        },
                        paragraph: {
                            numbering: {
                                reference: 'ListBullet',
                                level: 0,
                            },
                        },  
                    },
                    {
                        id: "comment_bullet1",
                        name: "Comment Bullet Style Level 1",
                        basedOn: "comment_bullet0",
                        next: "comment_bullet1",
                        run: {
                            font: "Arial",
                            size: "12pt",
                            color: col_comment,
                        },
                        paragraph: {
                            numbering: {
                                reference: 'ListBullet',
                                level: 1,
                            },
                        },  
                    },
                ]
            },
            sections: wordsections,
        });


        return resolve(doc);
    })
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// generate WORD DOCUMENT
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function generateWORD(doc,filename){
    return new Promise(async (resolve) => {
        // Used to export the file into a .docx file
        Packer.toBuffer(doc).then((buffer) => {
          const pdfsDir = process.env.PDFS_OUTPUT_DIR || path.join(__dirname, '../public/pdfs');
          fs.writeFileSync(path.join(pdfsDir, filename), buffer);
        });
        return resolve('WORD DOCUMENT '+filename+' CREATED');
    })
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    defineTitleMain,
    defineTitleSub,
    defineHeader,
    defineSubHeader,
    defineBibleVerse,
    defineQuote,
    defineComment,
    defineCommentTable,
    defineTextsGroup,
    defineImagesGroup,
    defineMixedGroup,
    defineTableWithText,
    defineTableWithImage,
    buildChildren,
    defineSection,
    defineDoc,
    generateWORD,
    buildLink
}