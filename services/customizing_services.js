const helper = require('../helper');
const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
///////////////////////////////////////////////////////////////////////////////////////////////////
// liest den Feldwert zum File (=Klasse), Klasse kann ein Filename sein oder * = alle
// also immer zuerst lex specialis = filename, wenn kein Wert dann lex generalis = *
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getFieldValue(field,name){
    return new Promise( async (resolve,reject) => {
        let sql = "SELECT value FROM customizing WHERE field = ? and class = ?" 
        let vfield = field;
        let vname = name;
        rows = await query_customizing_field_class(sql,vfield,vname);
        let data = await helper.emptyOrRows(rows);
        if (data === false){
            vname = '*';
            rows = await query_customizing_field_class(sql,vfield,vname);
            let data = await helper.emptyOrRows(rows); 
            return resolve(data.value);    
        } else {
            return resolve(data.value);    
        }
    }) 
}

async function query_customizing_field_class(sql,vfield,vname){
    return new Promise((resolve) => {
        const result = dbcollections.prepare(sql).get(vfield,vname);
        return resolve(result);   
    })                   
} 
///////////////////////////////////////////////////////////////////////////////////////////////////
// liest den Feldwert zum File (=Klasse), Klasse kann ein Filename sein oder * = alle
// also immer zuerst lex specialis = filename, wenn kein Wert dann lex generalis = *
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getFieldValuesForClass(name){
    return new Promise( async (resolve,reject) => {
        // Initialization
        let result = new Object();
        // get values
        let sql = "SELECT field, value FROM customizing WHERE class = ?" 
        rows = await query_customizing_class(sql,name);
        let data = await helper.emptyOrRows(rows);
        if (data !== false && data.length > 0){
            data.forEach(element => {
               result[element.field] = element.value ;
            });
        } else {
            result = false;
        }
        return resolve(result);
    }) 
}

async function query_customizing_class(sql,name){
    return new Promise((resolve) => {
        const result = dbcollections.prepare(sql).all(name);
        return resolve(result);   
    })                   
} 

///////////////////////////////////////////////////////////////////////////////////////////////////
// export
///////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    getFieldValue,
    getFieldValuesForClass
}