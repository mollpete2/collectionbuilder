const dbsqlite = require('./dbsqlite');
const helper = require('../helper');
const sectiontexts = require('../services/sectiontexts');
////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt die Menüeinträge und Texte der Collection
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getMenuCollectionSection(id,spras,sections){
  return new Promise(async (resolve) => {
    let menuitems = [];
    for (const section of sections) {
      let groupitems = [];
      let gritems =await sectiontexts.getMultipleTextsForSectionSpras(section.sectid,spras);
      if (gritems.length > 0){      
        // if (section.sectgruppe === 0){
        //   for (item of gritems){
        //     section["spras"] = item.spras;
        //     section["counter"] = item.counter;
        //     section["texttype"] = item.type;
        //     section["texttype_style"] = item.type_style;
        //     section["header"] = item.header;
        //     section["header_style"] = item.header_style;
        //     section["text"] = item.text;
        //     section["text_style"] = item.text_style;
        //     section["menutext"] = item.menutext;
        //     section["menutext_style"] = item.menutext_style;
        //     section["image"] = item.image;
        //     section["imagetext"] = item.imagetext;
        //     section["imagetext_style"] = item.imagetext_style;
        //     section["imagepositiontext"] = item.imagepositiontext;
        //     section["linktext"] = item.linktext;
        //     section["linktext_style"] = item.linktext_style;
        //     section["link"] = item.link;
        //     section["width"] = item.width;
        //     section["height"] = item.height;
        //   }
        // } else if (section.sectgruppe === 1) {
          for (item of gritems){
            groupitems.push(item);
            // Menueinträge aufbauen
            if (item.menutext !== null) {
              menuitems.push(item);
            }      
          }
          // Gruppe in section einhängen
          if (groupitems.length > 0){
              section.groupitems = groupitems;
          }
        // }
      } 
      
    }; 
    return resolve(menuitems);
  })
  
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt den Text zum Author
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getAuthorText(id,spras){
  return new Promise(async(resolve) => {
    let sql = "SELECT c.gruppe, t.*, s.class FROM collections_section AS c join sectiontexts AS t ON c.id = t.collsectionid " +
    "left join styles AS s ON t.style = s.id " +
    "WHERE c.collection = :id AND t.spras = :spras  and c.type = :type ORDER BY c.sequence";
    let values = {id: id, spras: spras, type: 11 };         
    const rows = await dbsqlite.query_site_text(sql,values);
    const data = await helper.emptyOrRows(rows);
    // id lesen
    return resolve(data);
  })
  
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt den Text zum HowTo
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getHowToText(id,spras){
  return new Promise(async(resolve) => {
    let sql = "SELECT c.*,t.* FROM collections_section AS c join sectiontexts AS t ON c.id = t.collsectionid " +
            "JOIN section_types AS s ON c.type = s.id " +
            "WHERE c.collection = :id AND t.spras = :spras  and s.type = :type ORDER BY t.counter";
    let values = {id: id, spras: spras, type: 'howto' };     
    const rows = await dbsqlite.query_site_text(sql, values);
    const data = await helper.emptyOrRows(rows);
    // id lesen
    return resolve(data);
  })
}
////////////////////////////////////////////////////////////////////////////////////////////////////////
// holt den Text zum Impressum
////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getImpressumText(id,spras){
  return new Promise(async(resolve) => {
    let sql = "SELECT c.*,t.* FROM collections_section AS c join sectiontexts AS t ON c.id = t.collsectionid " +
    "JOIN section_types AS s ON c.type = s.id " +
    "WHERE c.collection = :id AND t.spras = :spras  and s.type = :type ORDER BY t.counter"; 
    let values = {id: id, spras: spras, type: 'impressum' };     
    const rows = await dbsqlite.query_site_text(sql,values);
    const data = await helper.emptyOrRows(rows);
    // id lesen
    return resolve(data);
  })
  
}


module.exports = {
    getMenuCollectionSection,
    getAuthorText,
    getHowToText,
    getImpressumText
}