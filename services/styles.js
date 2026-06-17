const dbsqlite = require('./dbsqlite');
const helper = require('../helper');

// alle Styles einlesen
async function getAllStyles(){
    return new Promise( async (resolve,reject) => {
        let sql = "SELECT * FROM styles ORDER BY styles.class";
        const rows = await dbsqlite.query_all_styles(sql); 
        const data = await helper.emptyOrRows(rows);
        return resolve(data);
    })
    
}


module.exports = {
    getAllStyles
}