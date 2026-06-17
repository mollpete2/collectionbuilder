const path = require('path');
const fs = require("fs");
var sizeOf = require('image-size');
////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getImageWidthandHeight(img) {
  return new Promise(async (resolve,reject) => {

    let result = {};
    //let path = 'D:\\WEBENTWICKLUNG\\restprojects\\collectionbuilder\\public\\assets\\images\\';
    var relativePath = path.join(process.cwd(),"/public/assets/images/"+img);
    const dimensions = await sizeOf(relativePath);
    
    result.height = dimensions.height;
    result.width = dimensions.width;

    return resolve(result);
  })
  
}

////////////////////////////////////////////////////////////////////////////////////////////////////////////
// für Wordausgabe: wieviele Bilder in eine Reihe
////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getItemsPerRow(string){
  return new Promise((resolve,reject) => {
    let erg = 0;
    // string nach : durchsuchen, Zahl dahinter ist die Anzahl
    let index = string.indexOf("row:");
    if (index !== -1){
      let char = string.charAt(index+4);
      erg = parseInt(char);
    } 
    
    return resolve(parseInt(erg));
  })
}
module.exports = {
    getImageWidthandHeight,
    getItemsPerRow
}