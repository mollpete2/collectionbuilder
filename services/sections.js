const dbsqlite = require('./dbsqlite');
const helper = require('../helper');
const sermons = require('../services/sermons');
const secttexts = require('../services/sectiontexts');
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// macht update auf eine existierende Section
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function updateSections(data){
  return new Promise(async(resolve) => {
    let sql = "UPDATE sections SET copiedquote = :copiedquote, style = :style, authorid = :authorid, type = :type, gruppe = :gruppe, slug = :slug " +
    "WHERE id = :id";

    let values = new Array();
    values['id'] = data.id;
    values['type'] = data.type;
    values['copiedquote'] = data.copiedquote; 
    values['style'] = data.type_style;
    values['authorid'] = data.authorid;     
    values['gruppe'] = data.gruppe; 
    values['slug'] = data.slug;  
    const rows = await dbsqlite.query_sections_update(sql,values);
    const rcdata = await helper.emptyOrRows(rows);
    return resolve(rcdata);
  })
}


    
//////////////////////////////////////////////////////////////////////////////////////
// export
//////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    updateSections
}