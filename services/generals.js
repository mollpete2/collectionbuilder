function strip(html){
  
  return html.replace(/<[^>]+>/g, '');
 }

 function formatTimeStamp(date) {
  var d = new Date(date),
      month = '' + (d.getMonth() + 1),
      day = '' + d.getDate(),
      year = d.getFullYear();
      time = d.getTime();

  if (month.length < 2) 
      month = '0' + month;
  if (day.length < 2) 
      day = '0' + day;

  return [year, month, day, time].join('-');
}

module.exports = {
    strip,
    formatTimeStamp
}