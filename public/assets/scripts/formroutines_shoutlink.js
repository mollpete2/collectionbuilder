// holt einen Link aus The Shout und legt ihn auf der DB ab
async function getshoutlink(followup){
    let url = '/getshoutlink';
    // form einlesen
    let searchform = document.getElementById("getshoutlinkform");
    if (!searchform) {
        return alert('Form nicht gefunden');
    }
    let data = new FormData(searchform);
    data.append("action", followup);
    //upload(data) per fetchAPI;
    let request = new Request(url, {
        method: 'POST',
        body: data,
        headers: {"Accept": "application/json"}
    });

    let erg = await postRequest(request);
    console.log(erg);// Zugriff auf erg=promise über erg.then((value) => {value.rc, value.message});
    let code = erg.rc;
    let error = '';
    let collection = erg.collection;
    let newcollsectid = erg.newcollsectid;
    if (followup === 'EDIT'){
        //Weiterleitung nach "/editcollsect/" + newcollsect.collection + '/' + newcollsect.id 
        let targeturl = "/editcollsect/" + collection + '/' + newcollsectid
        window.location.href = targeturl; 
    } else {
        // Formular initialisieren und Message anzeigen
        searchform.reset();
        populateMessage(code,error,erg.message);
    }
}
// setzt Request per fetch API ab
async function postRequest(request) {
    const response = await fetch(request);
    return response.json();
} 
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// zeigt Meldung an
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function populateMessage(code,error,message){
    // wo anzeigen
    let anzeigeelement = document.getElementById("message");
    let anzeigenklasse = '';
    switch(true){
        case (code === 0):
            anzeigenklasse = 'green';
            break;
        case (code > 0):
            anzeigenklasse = 'red';
            break;
    }
    let messagestring = '<span class="'+anzeigenklasse+'">Code: '+code+'/Error: '+error+'/Message: '+message+'</span>';
    anzeigeelement.innerHTML = messagestring;
}
