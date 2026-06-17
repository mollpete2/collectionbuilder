let PdfPrinter = require('pdfmake');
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
    },
};
let printer = new PdfPrinter(fonts);
let fs = require('fs');
let now = new Date();
let options = {};
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// generate PDF
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function generatePDF(definition){
    return new Promise(async (resolve) => {
        var pdfDoc = printer.createPdfKitDocument(definition, options);
        pdfDoc.pipe(fs.createWriteStream('../collectionbuilder/public/pdfs/basics.pdf'));
        pdfDoc.end();
        return resolve(new Date() - now);
    })
}

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    generatePDF
}