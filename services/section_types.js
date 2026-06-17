const dbsqlite = require('./dbsqlite');
const helper = require('../helper');

// alle Autoren einlesen
async function getAllSectionTypes(){
    return new Promise( async (resolve,reject) => {
        let sql = "SELECT * FROM sections_types";
        const rows = await dbsqlite.query_all_sectiontypes(sql); 
        const data = await helper.emptyOrRows(rows);
        return resolve(data);
    })
}


module.exports = {
    getAllSectionTypes
}