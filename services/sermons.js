const dbsqlite = require('./dbsqlite');
const helper = require('../helper');

// holt zu einer Sermon Id und Sprache die Sermondaten und Text
async function getSermonData(sermonId,spras){
  return new Promise( async (resolve) => {
    let sql =   "SELECT sermons.id AS sermonid, authors.vorname AS authorvorname, authors.nachname AS authornachname, day.daytext AS weekday, sermons.date AS sermondate, daytime.timeshort AS daytimeshort, " +
    "sermons.place AS sermonplace, sermons.country AS sermoncountry, sermons.nation AS sermonnation, sermonstitle.title AS sermontitle " +
    "FROM sermons LEFT JOIN authors ON authors.id = sermons.author " +
    "LEFT JOIN day ON day.id = sermons.day " +
    "LEFT JOIN daytime ON daytime.id = sermons.daytime " +
    "LEFT JOIN sermonstitle ON sermonstitle.id = sermons.id " +
    "WHERE sermons.id = " + sermonId + " AND day.spras = " + spras + " AND daytime.spras = " + spras + " AND sermonstitle.spras = " + spras + "";
    const rows = await dbsqlite.query_sermondata(sql);
    const data = await helper.emptyOrRows(rows);   
    return resolve(data);         
  })
}
// build header line  eg. for section texts
async function buildSectTextHeader(sermon){
  return new Promise((resolve) => {
    let header = sermon.sermontitle + '_' + sermon.sermonplace + '/' + sermon.sermoncountry + '/' + sermon.sermonnation + '_' + sermon.sermondate + sermon.daytimeshort;
    return resolve(header);
  })
}




module.exports = {
    getSermonData,
    buildSectTextHeader
  }