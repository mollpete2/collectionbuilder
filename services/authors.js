const dbsqlite = require('./dbsqlite');
const helper = require('../helper');

// alle Autoren einlesen
async function getAllAuthors(){
    return new Promise( async (resolve,reject) => {
        let sql = "SELECT * FROM authors ORDER BY authors.id";
        const rows = await dbsqlite.query_all_authors(sql); 
        const data = await helper.emptyOrRows(rows);
        return resolve(data);
    })
}


module.exports = {
    getAllAuthors
}