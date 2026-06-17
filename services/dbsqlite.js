const Database = require('better-sqlite3');
const dbdata = new Database('./db/data.db');
const dbcollections = new Database('./db/collections.db');
console.log('Connected to the Shout database.');








async function query_all_collections_sections_F4(sql) {
  return new Promise((resolve,reject) => {
    const result = dbcollections.prepare(sql).all();
    return resolve(result);  
  })
   
}



function query_collection_collid_spras(sql,collid,spras) {
  const result = dbcollections.prepare(sql).get(collid,spras);
  return result;   
}






















async function query_section_images_id_spras(sql,values) {
  return new Promise((resolve) => {
    const result = dbcollections.prepare(sql).all(values);
    return resolve(result);
  })
}

async function query_site_text(sql,values){
  return new Promise((resolve) => {
    const result = dbcollections.prepare(sql).all(values);
    return resolve(result);  
  })
   
}

async function query_sectiontexts_collsectid(sql,values) {
  return new Promise((resolve) => {
    const result = dbcollections.prepare(sql).all(values);
    return resolve(result); 
  })
    
}

async function query_sectiontexts_collsectid_counter(sql,values) {
  return new Promise((resolve) => {
    const result = dbcollections.prepare(sql).all(values);
    return resolve(result); 
  })
    
}

async function query_sectiontexts_type_spras(sql,values) {
  return new Promise((resolve) => {
    const result = dbcollections.prepare(sql).all(values);
    return resolve(result); 
  })
    
}

async function query_collections_section(sql,collid,collsectid) {
  return new Promise( async (resolve,reject) => {
    const result = await dbcollections.prepare(sql).get(collid,collsectid);
    return resolve(result);   
  })
  
}



















// update auf einen Satz von collections_section / ersetz mit query_sections_update
//UPDATE collections_section SET sequence = ?, copiedquote = ?, imagepath = ?, imageposition = ?, imagecss = ?, imagewidth = ?, style = ?, authorid = ?  WHERE id = ?";       
async function query_collsect_update(sql,values) {
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ id: values.id,
                              sequence: values.sequence,
                              copiedquote: values.copiedquote,
                              imagepath: values.imagepath,
                              imageposition: values.imageposition,
                              imagecss: values.imagecss,
                              imagewidth: values.imagewidth,
                              style: values.style,
                              type: values.type,
                              authorid: values.authorid,
                              gruppe: values.gruppe,
                              slug: values.slug
                            });
  return resolve(result);  
  })                      
}
/ update auf einen Satz von collections_section / 
//UPDATE collections_section SET sequence = ?, copiedquote = ?, imagepath = ?, imageposition = ?, imagecss = ?, imagewidth = ?, style = ?, authorid = ?  WHERE id = ?";       
async function query_sections_update(sql,values) {
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ id: values.id,
                              copiedquote: values.copiedquote,
                              imagepath: values.imagepath,
                              imageposition: values.imageposition,
                              imagecss: values.imagecss,
                              imagewidth: values.imagewidth,
                              style: values.style,
                              type: values.type,
                              authorid: values.authorid,
                              gruppe: values.gruppe,
                              slug: values.slug
                            });
  return resolve(result);  
  })                      
}
// update auf einen Satz von collections / 

// insert collection  

// löscht eine Collection

// löscht eine Collections_section

//

// secttext insert INSERT INTO sectiontexts VALUES (:collsectionid, :spras, :header, :text, :menutext, :image, :imagetext, :imageposition, :linktext, :link)




//let sql = "UPDATE sectiontexts SET header = :header, text = :text, menutext = :menutext, image = :image, imagetext = :imagetext, imagetextcss = :imagetextcss, type = :type, " + 
//    "imagepositiontext = :imagepositiontext, linktext = :linktext, link = :link , type_style = :type_style, width = :width, height = :height, biblecode = :biblecode WHERE collsectionid = :collsectionid AND spras = :spras and counter = :counter";


async function query_secttext_reassign_update(sql,values){
  return new Promise(async (resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.run({ target: values.target,
                              spras: values.spras,
                              counter: values.counter,
                            });
    return resolve(result);                
  })
}





async function query_secttext_count(sql,id){
  return new Promise((resolve) => {
    const stmt = dbcollections.prepare(sql);
    const result = stmt.get({ collsectionid: id });
    return resolve(result);     
  })           
}








module.exports = {
  query_collsect_delete,
  query_secttext_count,
  query_sectiontexts_collsectid,
  query_section_images_id_spras,
  query_collection_collid_spras,
  query_messages_paragraph,
  query_messages_paragraph_translator,
  query_messages_paragraph_wotranslator,
  query_messages_paragraph_creator,
  query_collections_sections,
  query_collections_sections_spras,
  query_collections_section,
  query_collsect_insert,
  query_collsect_update,
  query_secttext_insert,
  query_secttext_update,
  query_secttext_delete,
  query_secttexts_delete,
  query_sermondata,
  query_quotetext_insert,
  query_site_text,
  query_sectiontexts_type_spras,
  query_sectiontexts_collsectid_counter,
  query_secttext_reassign_update,
  query_all_collections_sections_F4,
  query_sections_update
  
}

