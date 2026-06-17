// API Key
const deepl = require('deepl-node');
const servSprachen = require('../services/sprachen_services');
const authKey = '5816b255-cc1c-46cc-a76a-8245ea6c4cab:fx';
const translator = new deepl.Translator(authKey);


async function translateTextWithDeepl(text,sprasfr,sprasto) {
  let von = {};
  let nach = {};
  let result = {};
  result.messages = [];
  let message = {};
  sprasfr = parseInt(sprasfr);
  sprasto = parseInt(sprasto);
  if (typeof sprasfr === 'number' ){
    von = await servSprachen.getSprasfromId(sprasfr);
  } else {
    von.spras = sprasfr;
  }
  if (typeof sprasto === 'number' ){
    nach = await servSprachen.getSprasfromId(sprasto);
  } else {
    nach.spras = sprasto;
  }

  if (nach.spras === 'en'){
    nach.spras = 'en-US';
  }
  
  
  // if (nach.spras === 'de'){
  //   result.text = 'Dies wäre der Übersetzungstext';
  // } else if (nach.spras === 'en'){
  //   result.text = 'This is the translated text';
  // } else if (nach.spras === 'fr'){
  //   result.text = 'Ce la text traduissez';
  // } else if (nach.spras === 'es'){
  //   result.text = 'Ola la texto al hambra';
  // } 
  //result.rc = 0; //später auskommentieren 
  await translator.translateText(text, von.spras, nach.spras)
    .then ((erg) => {
        result.text = erg.text;
        result.rc = 0;
    })
    .catch((error) => {
        message.rc = 8;
        message.type = 'error';
        message.text = 'DeeplAPI: ' + error.message;
        result.messages.push(message);
        result.rc = 8;
    });
  
  return result; 
}

module.exports = {
    translateTextWithDeepl
}
