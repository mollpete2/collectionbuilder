const {Translate} = require('@google-cloud/translate').v2;
require('dotenv').config();
// Credentials
const CREDENTIALS = JSON.parse(process.env.CREDENTIALS);
// Configuration Client
const translate = new Translate({
    credentials: CREDENTIALS,
    projectId: CREDENTIALS.projectId
});
///////////////////////////////////////////////////////////////////////////////////////////////////
// übersetzt Text mit Google translate
///////////////////////////////////////////////////////////////////////////////////////////////////
async function translateTextWithGoogle(text,targetLanguage){
    try {
        let [response] = await translate.translate(text, targetLanguage);
        return response;
    } catch (error) {
        console.log(`Error at translateTextWithGoggle --> ${error} ` );
        return '';
    }
}

///////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    translateTextWithGoogle
}