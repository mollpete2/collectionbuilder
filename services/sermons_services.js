const path = require('path');
const helper = require('../helper');
const Database = require('better-sqlite3');
const dbcollections = new Database('./db/collections.db');
const customizing = require('./customizing_services');

///////////////////////////////////////////////////////////////////////////////////////////////////
// holt zu einer Sermon Id und Sprache die Sermondaten und Text
///////////////////////////////////////////////////////////////////////////////////////////////////
async function getSermonData(sermonId,spras=1){
  return new Promise( async (resolve) => {
    let sql =   "SELECT sermons.id AS sermonid, authors.vorname AS authorvorname, authors.nachname AS authornachname, day.daytext AS weekday, sermons.date AS sermondate, daytime.timeshort AS daytimeshort, " +
    "sermons.place AS sermonplace, sermons.country AS sermoncountry, sermons.nation AS sermonnation, sermonstitle.title AS sermontitle " +
    "FROM sermons LEFT JOIN authors ON authors.id = sermons.author " +
    "LEFT JOIN day ON day.id = sermons.day " +
    "LEFT JOIN daytime ON daytime.id = sermons.daytime " +
    "LEFT JOIN sermonstitle ON sermonstitle.id = sermons.id " +
    "WHERE sermons.id = " + sermonId + " AND day.spras = " + spras + " AND daytime.spras = " + spras + " AND sermonstitle.spras = " + spras + "";
    const rows = await query_sermondata(sql);
    const data = await helper.emptyOrRows(rows);   
    return resolve(data);         
  })
}

async function query_sermondata(sql) {
  return new Promise( async (resolve) => {
    const result = await dbcollections.prepare(sql).get();
    return resolve(result);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// build header line  eg. for section texts
///////////////////////////////////////////////////////////////////////////////////////////////////
async function buildQuoteTextHeader(sermon){
  return new Promise((resolve) => {
    let header = '';
    if (sermon.sermonplace !== null && sermon.sermoncountry !== null && sermon.sermonnation !== null && sermon.sermondate !== null && sermon.daytimeshort !== null){
      header = sermon.sermontitle + '_' + sermon.sermonplace + '/' + sermon.sermoncountry + '/' + sermon.sermonnation + '_' + sermon.sermondate + sermon.daytimeshort;
    } else {
      header = sermon.sermontitle;
    }
    return resolve(header);
  })
}
///////////////////////////////////////////////////////////////////////////////////////////////////
// exports
///////////////////////////////////////////////////////////////////////////////////////////////////
module.exports = {
    getSermonData,
    buildQuoteTextHeader
  }