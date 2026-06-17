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
// übersetzt Text mit Libre translate
///////////////////////////////////////////////////////////////////////////////////////////////////
async function translateTextWithLibre(text,targetLanguage){
    return new Promise( async (resolve) => {
        const res = await fetch("https://de.libretranslate.com/translate", {
            method: "POST",
            body: JSON.stringify({
                q: text,
                source: "auto",
                target: targetLanguage,
                format: "text",
                alternatives: 1,
                api_key: ""
            }),
            headers: { "Content-Type": "application/json" }
        });

        return resolve(res.json());
    })
}

///////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    translateTextWithGoogle,
    translateTextWithLibre
}