const helper = require('../helper');
const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
///////////////////////////////////////////////////////////////////////////////////////////////////
// liest die existierenden Nachrichten aus und löscht diese
// 
///////////////////////////////////////////////////////////////////////////////////////////////////
async function displayMessagesAll(messarray){
    return new Promise( async (resolve,reject) => {
        let messages = await getMessagesAll();
        if (messages.length < 1){
            // keine Nachricht vorhanden
            return resolve(false);
        }
        messages.forEach((item) => {
            let message = {};
            message.rc = item.rc;
            message.type = item.type;
            message.text = 'Message from ' + item.origin + ': ' + item.text;
            messarray.push(message);
        })
        let rcdel = await deleteMessagesAll();
        return resolve(messarray);
    }) 
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// liest die existierenden Nachrichten aus 
// 
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getMessagesAll(){
    return new Promise( async (resolve,reject) => {
        let sql = "SELECT * FROM messages" 
        let rows = await query_getmessages_all(sql);
        let data = await helper.emptyOrRows(rows);
        return resolve(data);
    }) 
}

async function query_getmessages_all(sql){
    return new Promise((resolve) => {
        const result = dbcollections.prepare(sql).all();
        return resolve(result);   
    })                   
} 
///////////////////////////////////////////////////////////////////////////////////////////////////
// löscht alle Nachrichten
// 
///////////////////////////////////////////////////////////////////////////////////////////////////
async function deleteMessagesAll(){
    return new Promise( async (resolve,reject) => {
        let sql = "DELETE FROM messages" 
        rows = await query_delete_messages_all(sql);
        let data = await helper.emptyOrRows(rows);
        return resolve(data.value);    
    }) 
}

async function query_delete_messages_all(sql){
    return new Promise((resolve) => {
        const result = dbcollections.prepare(sql).run();
        return resolve(result);   
    })                   
} 
///////////////////////////////////////////////////////////////////////////////////////////////////
// schreibt Nachricht in DB
// 
///////////////////////////////////////////////////////////////////////////////////////////////////
async function insertMessage(values){
    return new Promise( async (resolve,reject) => {
        let sql = "INSERT INTO messages VALUES(:id, :origin, :rc, :type, :text)" 
        rows = await query_insert_message(sql,values);
        let data = await helper.emptyOrRows(rows);
        return resolve(data.value);    
    }) 
}

async function query_insert_message(sql,values){
    return new Promise((resolve) => {
        const stmt = dbcollections.prepare(sql);
        const result = stmt.run({ id: null,
                                  origin: values.origin,
                                  rc: values.rc,
                                  type: values.type,
                                  text: values.text
          });
        return resolve(result);   
    })                   
} 

///////////////////////////////////////////////////////////////////////////////////////////////////
// export
///////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    getMessagesAll,
    deleteMessagesAll,
    insertMessage,
    displayMessagesAll
}